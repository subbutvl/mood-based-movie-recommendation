import { useState, useEffect, useCallback } from 'react';
import { ThemeProvider } from 'next-themes';
import { Toaster } from '@/components/ui/sonner';
import { Navigation } from '@/components/Navigation';
import { UserRegistration } from '@/components/UserRegistration';
import { WelcomeScreen } from '@/components/WelcomeScreen';
import { EmotionSelection } from '@/components/EmotionSelection';
import { RecommendationList } from '@/components/RecommendationList';
import { LoadingScreen } from '@/components/LoadingScreen';
import { ErrorScreen } from '@/components/ErrorScreen';
import { MyAccount } from '@/components/MyAccount';
import { TMDBService } from '@/services/tmdbService';
import { OpenLibraryService } from '@/services/openLibraryService';
import { SQLiteService } from '@/services/sqliteService';
import { EMOTION_GENRE_MAPPING, EMOTION_BOOK_SUBJECT_MAPPING, EMOTION_SIMILARITY, FALLBACK_GENRES, FALLBACK_BOOK_SUBJECTS } from '@/constants/emotions';
import { Emotion, Recommendation, UserPreference } from '@/types';
import { toast } from 'sonner';

type AppState = 'welcome' | 'emotion-selection' | 'loading' | 'recommendations' | 'error';
type ViewState = 'app' | 'account';

interface GenreWeight {
  genreId: number;
  genreName: string;
  count: number;
  emotions: string[];
}

interface BookSubjectWeight {
  subject: string;
  count: number;
  emotions: string[];
}

function App() {
  // User state
  const [currentUser, setCurrentUser] = useState<{ userId: string; username: string } | null>(null);
  const [currentView, setCurrentView] = useState<ViewState>('app');
  
  // App state
  const [currentState, setCurrentState] = useState<AppState>('welcome');
  const [selectedEmotions, setSelectedEmotions] = useState<Emotion[]>([]);
  const [genreWeights, setGenreWeights] = useState<GenreWeight[]>([]);
  const [bookSubjectWeights, setBookSubjectWeights] = useState<BookSubjectWeight[]>([]);
  const [recommendations, setRecommendations] = useState<{
    movies: Recommendation[];
    tvShows: Recommendation[];
    books: Recommendation[];
  }>({ movies: [], tvShows: [], books: [] });
  const [error, setError] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);
  const [currentSession, setCurrentSession] = useState<string | null>(null);

  const tmdbService = TMDBService.getInstance();
  const openLibraryService = OpenLibraryService.getInstance();
  const sqliteService = SQLiteService.getInstance();

  // Initialize SQLite on app start
  useEffect(() => {
    const initializeDatabase = async () => {
      try {
        await sqliteService.initialize();
      } catch (error) {
        console.error('Failed to initialize database:', error);
        toast.error('Failed to initialize local database');
      }
    };
    
    initializeDatabase();
  }, []);

  const handleUserCreated = useCallback((userId: string, username: string) => {
    setCurrentUser({ userId, username });
  }, []);

  const handleViewChange = useCallback((view: ViewState) => {
    setCurrentView(view);
  }, []);

  const handleStart = useCallback(() => {
    setCurrentState('emotion-selection');
  }, []);

  const handleBack = useCallback(() => {
    if (currentState === 'emotion-selection') {
      setCurrentState('welcome');
    } else if (currentState === 'recommendations' || currentState === 'error') {
      setCurrentState('emotion-selection');
    }
  }, [currentState]);

  const calculateGenreWeights = useCallback(async (emotions: Emotion[]): Promise<{ movieWeights: GenreWeight[], tvGenreIds: number[] }> => {
    console.log('🎯 Calculating genre weights for emotions:', emotions.map(e => e.name));
    
    // Genre ID to name mapping
    const genreMap: Record<number, string> = {
      35: 'Comedy', 28: 'Action', 18: 'Drama', 27: 'Horror', 10749: 'Romance',
      53: 'Thriller', 878: 'Science Fiction', 14: 'Fantasy', 16: 'Animation',
      10751: 'Family', 9648: 'Mystery', 80: 'Crime', 99: 'Documentary',
      12: 'Adventure', 10402: 'Music', 10752: 'War', 36: 'History'
    };
    
    // Step 1: Map each emotion to its genres and count frequency
    const genreFrequency: Record<number, { count: number; emotions: string[] }> = {};
    
    emotions.forEach(emotion => {
      const genresForEmotion = EMOTION_GENRE_MAPPING[emotion.id] || [];
      console.log(`📋 ${emotion.name} → [${genresForEmotion.map(id => genreMap[id] || id).join(', ')}]`);
      
      genresForEmotion.forEach(genreId => {
        if (!genreFrequency[genreId]) {
          genreFrequency[genreId] = { count: 0, emotions: [] };
        }
        genreFrequency[genreId].count++;
        genreFrequency[genreId].emotions.push(emotion.name);
      });
    });

    // Step 2: If no genres found, use fallback logic
    let finalGenreFrequency = genreFrequency;
    
    if (Object.keys(finalGenreFrequency).length === 0) {
      console.log('⚠️ No direct genre mapping found, trying similarity fallback...');
      
      emotions.forEach(emotion => {
        const similarEmotions = EMOTION_SIMILARITY[emotion.id] || [];
        similarEmotions.forEach(similarEmotion => {
          const similarGenres = EMOTION_GENRE_MAPPING[similarEmotion] || [];
          similarGenres.forEach(genreId => {
            if (!finalGenreFrequency[genreId]) {
              finalGenreFrequency[genreId] = { count: 0, emotions: [] };
            }
            finalGenreFrequency[genreId].count++;
            finalGenreFrequency[genreId].emotions.push(`${emotion.name} (via ${similarEmotion})`);
          });
        });
      });
      
      if (Object.keys(finalGenreFrequency).length > 0) {
        toast.info('Using similar emotions to find recommendations...');
      }
    }

    // Step 3: Final fallback to popular genres
    if (Object.keys(finalGenreFrequency).length === 0) {
      console.log('🚨 No emotions mapped, using fallback genres...');
      FALLBACK_GENRES.forEach(genreId => {
        finalGenreFrequency[genreId] = { count: 1, emotions: ['Fallback'] };
      });
      toast.info('Using popular genres to ensure recommendations...');
    }

    // Step 4: Calculate weighted distribution for 10 movies
    const totalFrequency = Object.values(finalGenreFrequency).reduce((sum, { count }) => sum + count, 0);
    const targetMovieCount = 10;
    
    console.log(`📊 Genre frequency analysis (Total frequency: ${totalFrequency}):`);
    
    const movieWeights: GenreWeight[] = [];
    let allocatedMovies = 0;
    
    // Sort genres by frequency (highest first) to prioritize popular ones
    const sortedGenres = Object.entries(finalGenreFrequency)
      .sort(([,a], [,b]) => b.count - a.count);
    
    sortedGenres.forEach(([genreIdStr, { count, emotions: emotionList }], index) => {
      const genreId = parseInt(genreIdStr);
      const genreName = genreMap[genreId] || `ID:${genreId}`;
      
      // Calculate movies for this genre based on its frequency
      let movieCount;
      if (index === sortedGenres.length - 1) {
        // Last genre gets remaining movies
        movieCount = targetMovieCount - allocatedMovies;
      } else {
        // Calculate proportional count, minimum 1 movie per genre
        movieCount = Math.max(1, Math.round((count / totalFrequency) * targetMovieCount));
        
        // Ensure we don't exceed total
        if (allocatedMovies + movieCount > targetMovieCount) {
          movieCount = targetMovieCount - allocatedMovies;
        }
      }
      
      if (movieCount > 0) {
        movieWeights.push({
          genreId,
          genreName,
          count: movieCount,
          emotions: emotionList
        });
        
        allocatedMovies += movieCount;
        
        console.log(`🎬 ${genreName}: ${movieCount} movies (frequency: ${count}, emotions: ${emotionList.join(', ')})`);
      }
    });

    // Step 5: Get all genre IDs for TV shows (combined approach)
    const tvGenreIds = Object.keys(finalGenreFrequency).map(id => parseInt(id));

    // Step 6: Enhance with user preferences if user is available
    if (currentUser) {
      try {
        const likedGenres = await sqliteService.getLikedGenres(currentUser.userId);
        const dislikedGenres = await sqliteService.getDislikedGenres(currentUser.userId);

        // Reverse genre name to ID mapping
        const reverseGenreMap: Record<string, number> = {};
        Object.entries(genreMap).forEach(([id, name]) => {
          reverseGenreMap[name] = parseInt(id);
        });

        // Add bonus movies for liked genres
        const likedGenreIds = likedGenres.map(genre => reverseGenreMap[genre]).filter(Boolean);
        likedGenreIds.forEach(genreId => {
          const existingWeight = movieWeights.find(w => w.genreId === genreId);
          if (existingWeight) {
            existingWeight.count = Math.min(existingWeight.count + 1, 4); // Boost but cap at 4
            console.log(`💖 Boosted ${existingWeight.genreName} to ${existingWeight.count} movies (user liked)`);
          }
        });

        // Remove disliked genres
        const dislikedGenreIds = dislikedGenres.map(genre => reverseGenreMap[genre]).filter(Boolean);
        const filteredWeights = movieWeights.filter(weight => !dislikedGenreIds.includes(weight.genreId));
        
        if (filteredWeights.length < movieWeights.length) {
          console.log(`👎 Removed ${movieWeights.length - filteredWeights.length} disliked genres`);
        }

        return { 
          movieWeights: filteredWeights.length > 0 ? filteredWeights : movieWeights, 
          tvGenreIds: tvGenreIds.filter(id => !dislikedGenreIds.includes(id))
        };
      } catch (error) {
        console.warn('Could not enhance with user preferences:', error);
      }
    }

    return { movieWeights, tvGenreIds };
  }, [currentUser]);

  const calculateBookSubjectWeights = useCallback(async (emotions: Emotion[]): Promise<BookSubjectWeight[]> => {
    console.log('📚 Calculating book subject weights for emotions:', emotions.map(e => e.name));
    
    // Step 1: Map each emotion to its book subjects and count frequency
    const subjectFrequency: Record<string, { count: number; emotions: string[] }> = {};
    
    emotions.forEach(emotion => {
      const subjectsForEmotion = EMOTION_BOOK_SUBJECT_MAPPING[emotion.id] || [];
      console.log(`📖 ${emotion.name} → [${subjectsForEmotion.join(', ')}]`);
      
      subjectsForEmotion.forEach(subject => {
        if (!subjectFrequency[subject]) {
          subjectFrequency[subject] = { count: 0, emotions: [] };
        }
        subjectFrequency[subject].count++;
        subjectFrequency[subject].emotions.push(emotion.name);
      });
    });

    // Step 2: If no subjects found, use fallback logic
    let finalSubjectFrequency = subjectFrequency;
    
    if (Object.keys(finalSubjectFrequency).length === 0) {
      console.log('⚠️ No direct book subject mapping found, trying similarity fallback...');
      
      emotions.forEach(emotion => {
        const similarEmotions = EMOTION_SIMILARITY[emotion.id] || [];
        similarEmotions.forEach(similarEmotion => {
          const similarSubjects = EMOTION_BOOK_SUBJECT_MAPPING[similarEmotion] || [];
          similarSubjects.forEach(subject => {
            if (!finalSubjectFrequency[subject]) {
              finalSubjectFrequency[subject] = { count: 0, emotions: [] };
            }
            finalSubjectFrequency[subject].count++;
            finalSubjectFrequency[subject].emotions.push(`${emotion.name} (via ${similarEmotion})`);
          });
        });
      });
    }

    // Step 3: Final fallback to popular subjects
    if (Object.keys(finalSubjectFrequency).length === 0) {
      console.log('🚨 No emotions mapped to book subjects, using fallback subjects...');
      FALLBACK_BOOK_SUBJECTS.forEach(subject => {
        finalSubjectFrequency[subject] = { count: 1, emotions: ['Fallback'] };
      });
      toast.info('Using popular book subjects to ensure recommendations...');
    }

    // Step 4: Create subject weights array
    const bookSubjectWeights: BookSubjectWeight[] = [];
    
    // Sort subjects by frequency (highest first)
    const sortedSubjects = Object.entries(finalSubjectFrequency)
      .sort(([,a], [,b]) => b.count - a.count);
    
    sortedSubjects.forEach(([subject, { count, emotions: emotionList }]) => {
      bookSubjectWeights.push({
        subject,
        count,
        emotions: emotionList
      });
      
      console.log(`📚 ${subject}: weight ${count} (emotions: ${emotionList.join(', ')})`);
    });

    return bookSubjectWeights;
  }, []);

  const fetchRecommendations = useCallback(async (emotions: Emotion[], forceRefresh: boolean = false) => {
    if (!currentUser) return;
    
    setIsLoading(true);
    setCurrentState('loading');
    setError('');

    try {
      // Create session for tracking
      const session = await sqliteService.createSession(currentUser.userId, emotions);
      setCurrentSession(session.session_id);

      const [{ movieWeights, tvGenreIds }, bookSubjectWeights] = await Promise.all([
        calculateGenreWeights(emotions),
        calculateBookSubjectWeights(emotions)
      ]);
      
      // Store weights for display
      setGenreWeights(movieWeights);
      setBookSubjectWeights(bookSubjectWeights);
      
      if (movieWeights.length === 0 && bookSubjectWeights.length === 0) {
        setRecommendations({ movies: [], tvShows: [], books: [] });
        setCurrentState('recommendations');
        toast.warning('No suitable genres or subjects found. Showing empty recommendations.');
        return;
      }

      console.log(`🚀 Making ${forceRefresh ? 'VARIETY-ENHANCED' : 'standard'} API requests for ${movieWeights.length} movie genres and ${bookSubjectWeights.length} book subjects`);

      // Get enhanced excluded items with emotion context for variety
      const emotionIds = emotions.map(e => e.id);
      const excludedIds = await sqliteService.getExcludedItemIds(currentUser.userId, emotionIds);
      
      // Pass current recommendations to avoid duplicates when refreshing
      const currentRecommendations = forceRefresh ? [...recommendations.movies, ...recommendations.tvShows, ...recommendations.books] : [];
      
      // Enhanced variety mode
      if (forceRefresh) {
        console.log('🔄 VARIETY MODE: Resetting recommendation tracking for maximum diversity');
        tmdbService.resetVarietyTracking();
        openLibraryService.resetVarietyTracking();
        
        toast.info('🎲 Searching for fresh recommendations with variety algorithms...');
      }
      
      // Fetch all recommendations in parallel with variety enhancements
      const [moviesAndTVData, booksData] = await Promise.all([
        tmdbService.getRecommendations(
          movieWeights,
          tvGenreIds,
          excludedIds.filter(id => typeof id === 'number'), 
          forceRefresh,
          currentRecommendations.filter(r => r.type !== 'book')
        ),
        fetchBookRecommendations(bookSubjectWeights, excludedIds, currentRecommendations.filter(r => r.type === 'book'), forceRefresh)
      ]);

      const recommendationsData = {
        movies: moviesAndTVData.movies,
        tvShows: moviesAndTVData.tvShows,
        books: booksData
      };

      // Save recommendations to database for variety tracking
      const allRecommendations = [
        ...recommendationsData.movies.map(m => ({
          id: m.id,
          title: m.title,
          type: m.type,
          poster_path: m.poster_path,
          vote_average: m.vote_average,
          genre_ids: m.genre_ids || []
        })),
        ...recommendationsData.tvShows.map(s => ({
          id: s.id,
          title: s.title,
          type: s.type,
          poster_path: s.poster_path,
          vote_average: s.vote_average,
          genre_ids: s.genre_ids || []
        })),
        ...recommendationsData.books.map(b => ({
          id: b.id,
          title: b.title,
          type: b.type,
          poster_path: b.poster_path,
          vote_average: b.vote_average,
          genre_ids: [] // Books don't have genre_ids
        }))
      ];

      if (allRecommendations.length > 0) {
        await sqliteService.saveRecommendations(session.session_id, currentUser.userId, allRecommendations);
      }
      
      // Always go to recommendations state, even if empty
      setRecommendations(recommendationsData);
      setCurrentState('recommendations');
      
      const totalCount = recommendationsData.movies.length + recommendationsData.tvShows.length + recommendationsData.books.length;
      const fillerCount = 
        (recommendationsData.movies.filter(m => m.isRandomFiller).length) +
        (recommendationsData.tvShows.filter(s => s.isRandomFiller).length) +
        (recommendationsData.books.filter(b => b.isRandomFiller).length);
      
      if (totalCount === 0) {
        toast.info('No recommendations found for selected emotions. Try different emotions or get new recommendations.');
      } else {
        const varietyMessage = forceRefresh 
          ? `🎲 Found ${recommendationsData.movies.length} fresh movies, ${recommendationsData.tvShows.length} TV shows, and ${recommendationsData.books.length} books with variety algorithms!`
          : `✨ Found ${recommendationsData.movies.length} movies, ${recommendationsData.tvShows.length} TV shows, and ${recommendationsData.books.length} books perfectly matched to your mood!`;
        
        const fillerMessage = fillerCount > 0 
          ? ` (${fillerCount} premium popular content added to complete your selection)`
          : '';
        
        toast.success(varietyMessage + fillerMessage);
      }
      
    } catch (error) {
      console.error('Error fetching recommendations:', error);
      const errorMessage = error instanceof Error ? error.message : 'Failed to fetch recommendations';
      setError(errorMessage);
      setCurrentState('error');
      toast.error(errorMessage);
    } finally {
      setIsLoading(false);
    }
  }, [calculateGenreWeights, calculateBookSubjectWeights, currentUser, recommendations]);

  const fetchBookRecommendations = useCallback(async (
    subjectWeights: BookSubjectWeight[], 
    excludedIds: (number | string)[], 
    currentBooks: Recommendation[],
    forceVariety: boolean = false
  ): Promise<Recommendation[]> => {
    if (subjectWeights.length === 0) {
      // **NEW: If no subject weights, get trending books to fill the 10 slots**
      console.log('📚 No subject weights found, fetching trending books to fill 10 slots');
      const excludedBookIds = new Set([
        ...excludedIds.filter(id => typeof id === 'string'),
        ...currentBooks.map(book => book.id)
      ]);
      
      const trendingBooks = await openLibraryService.getTopTrendingBooks(10, excludedBookIds);
      return trendingBooks.map(book => openLibraryService.bookToRecommendation(book, true)); // Mark as filler
    }

    try {
      // Enhanced exclusion for books
      const excludedBookIds = new Set([
        ...excludedIds.filter(id => typeof id === 'string'),
        ...currentBooks.map(book => book.id)
      ]);

      // Get recently recommended books for additional exclusion
      if (currentUser && forceVariety) {
        const recentBooks = await sqliteService.getRecentlyRecommendedBooks(currentUser.userId, 60); // Last 60 days
        recentBooks.forEach(bookId => excludedBookIds.add(bookId));
        console.log(`📚 Excluding ${recentBooks.length} recently recommended books for variety`);
      }

      // Get unique subjects and fetch books with variety mode
      const subjects = subjectWeights.map(weight => weight.subject);
      const books = await openLibraryService.getBooksByMultipleSubjects(
        subjects, 
        10, // Target 10 books
        excludedBookIds,
        forceVariety
      );
      
      // Convert to recommendations and mark filler status
      const bookRecommendations = books.map((book, index) => {
        // Determine if this is filler (books beyond the emotion-based count)
        const emotionBasedCount = Math.min(subjectWeights.length * 2, 7); // Rough estimate
        const isRandomFiller = index >= emotionBasedCount;
        return openLibraryService.bookToRecommendation(book, isRandomFiller);
      });

      console.log(`📚 Fetched ${bookRecommendations.length} ${forceVariety ? 'varied' : 'standard'} book recommendations`);
      
      return bookRecommendations.slice(0, 10);
    } catch (error) {
      console.error('Error fetching book recommendations:', error);
      return [];
    }
  }, [currentUser]);

  const handleEmotionsSelected = useCallback(async (emotions: Emotion[]) => {
    setSelectedEmotions(emotions);
    await fetchRecommendations(emotions, false);
  }, [fetchRecommendations]);

  const handleFeedback = useCallback(async (
    itemId: number | string, 
    itemType: 'movie' | 'tv' | 'book', 
    feedbackType: 'liked' | 'disliked'
  ) => {
    if (!currentUser) return;
    
    try {
      // Get the recommendation to extract genre/subject information
      const allRecommendations = [...recommendations.movies, ...recommendations.tvShows, ...recommendations.books];
      const item = allRecommendations.find(r => r.id === itemId);
      
      if (!item) {
        throw new Error('Recommendation not found');
      }

      // Create preference record
      const preference: UserPreference = {
        user_id: currentUser.userId,
        genre: '',
        emotion: selectedEmotions.map(e => e.name).join(','),
        item_id: itemId,
        item_type: itemType,
        feedback_type: feedbackType,
        timestamp: new Date().toISOString()
      };

      // Map genre IDs to genre names or use book subjects
      if (itemType === 'book') {
        // For books, use the first subject as genre
        preference.genre = item.subjects?.[0] || 'Unknown';
      } else {
        // For movies/TV shows, map genre IDs to names
        const genreMap: Record<number, string> = {
          35: 'Comedy', 28: 'Action', 18: 'Drama', 27: 'Horror', 10749: 'Romance',
          53: 'Thriller', 878: 'Science Fiction', 14: 'Fantasy', 16: 'Animation',
          10751: 'Family', 9648: 'Mystery', 80: 'Crime', 99: 'Documentary',
          12: 'Adventure', 10402: 'Music', 10752: 'War', 36: 'History'
        };

        // Get primary genre for this item
        if (item.genre_ids && item.genre_ids.length > 0) {
          preference.genre = genreMap[item.genre_ids[0]] || 'Unknown';
        }
      }

      await sqliteService.addPreference(preference);
      
      const action = feedbackType === 'liked' ? 'liked' : 'disliked';
      const fillerNote = item.isRandomFiller ? ' (This helps improve our recommendations!)' : '';
      toast.success(`${item.title} ${action}! Your preferences have been saved for better variety.${fillerNote}`);
    } catch (error) {
      console.error('Error saving feedback:', error);
      toast.error('Failed to save your feedback. Please try again.');
      throw error;
    }
  }, [recommendations, currentUser, selectedEmotions]);

  const handleNewRecommendations = useCallback(async () => {
    if (selectedEmotions.length > 0) {
      console.log('🎲 User requested new recommendations - activating variety mode!');
      await fetchRecommendations(selectedEmotions, true); // Force refresh = true for VARIETY
    }
  }, [selectedEmotions, fetchRecommendations]);

  const handleRetry = useCallback(async () => {
    if (selectedEmotions.length > 0) {
      await fetchRecommendations(selectedEmotions, false);
    } else {
      setCurrentState('emotion-selection');
    }
  }, [selectedEmotions, fetchRecommendations]);

  // Show user registration if no user is logged in
  if (!currentUser) {
    return (
      <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
        <div className="w-full min-h-screen bg-background">
          <UserRegistration onUserCreated={handleUserCreated} />
          <Toaster richColors position="bottom-right" />
        </div>
      </ThemeProvider>
    );
  }

  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <div className="w-full min-h-screen bg-background">
        <Navigation 
          username={currentUser.username} 
          currentView={currentView}
          onViewChange={handleViewChange}
        />
        
        {currentView === 'account' ? (
          <MyAccount userId={currentUser.userId} username={currentUser.username} />
        ) : (
          <>
            {currentState === 'welcome' && (
              <WelcomeScreen onStart={handleStart} userId={currentUser.userId} />
            )}
            
            {currentState === 'emotion-selection' && (
              <EmotionSelection 
                onEmotionsSelected={handleEmotionsSelected}
                onBack={handleBack}
              />
            )}
            
            {currentState === 'loading' && <LoadingScreen />}
            
            {currentState === 'recommendations' && (
              <RecommendationList
                recommendations={recommendations}
                selectedEmotions={selectedEmotions}
                genreWeights={genreWeights}
                bookSubjectWeights={bookSubjectWeights}
                userId={currentUser.userId}
                onFeedback={handleFeedback}
                onBack={handleBack}
                onNewRecommendations={handleNewRecommendations}
                isLoading={isLoading}
              />
            )}
            
            {currentState === 'error' && (
              <ErrorScreen
                error={error}
                onRetry={handleRetry}
                onBack={handleBack}
              />
            )}
          </>
        )}
        
        <Toaster richColors position="bottom-right" />
      </div>
    </ThemeProvider>
  );
}

export default App;