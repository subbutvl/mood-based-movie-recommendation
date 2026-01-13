import { Movie, TVShow, Recommendation, TMDBGenre } from '@/types';

const API_KEY = '09e25cfb2f9ddcdb0e30281372e31cba'; // Replace with your TMDB API key
const BASE_URL = 'https://api.themoviedb.org/3';

export class TMDBService {
  private static instance: TMDBService;
  private genreCache: Map<string, TMDBGenre[]> = new Map();
  private lastFetchTimestamp: number = 0;
  private currentPage: number = 1;
  private usedPages: Set<number> = new Set();
  private usedSortOptions: Set<string> = new Set();

  static getInstance(): TMDBService {
    if (!TMDBService.instance) {
      TMDBService.instance = new TMDBService();
    }
    return TMDBService.instance;
  }

  private async fetchWithErrorHandling(url: string): Promise<any> {
    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      return await response.json();
    } catch (error) {
      console.error('TMDB API Error:', error);
      throw new Error('Failed to fetch data from TMDB. Please check your API key and internet connection.');
    }
  }

  async getGenres(type: 'movie' | 'tv'): Promise<TMDBGenre[]> {
    const cacheKey = `${type}_genres`;
    if (this.genreCache.has(cacheKey)) {
      return this.genreCache.get(cacheKey)!;
    }

    const url = `${BASE_URL}/genre/${type}/list?api_key=${API_KEY}`;
    const data = await this.fetchWithErrorHandling(url);
    
    this.genreCache.set(cacheKey, data.genres);
    return data.genres;
  }

  private getVariedPage(): number {
    // Generate random page between 1 and 20 for maximum variety
    // Avoid recently used pages when possible
    const maxPage = 20;
    const availablePages = [];
    
    for (let i = 1; i <= maxPage; i++) {
      if (!this.usedPages.has(i)) {
        availablePages.push(i);
      }
    }
    
    // If we've used all pages, reset and start over
    if (availablePages.length === 0) {
      this.usedPages.clear();
      for (let i = 1; i <= maxPage; i++) {
        availablePages.push(i);
      }
    }
    
    const selectedPage = availablePages[Math.floor(Math.random() * availablePages.length)];
    this.usedPages.add(selectedPage);
    
    console.log(`🎯 Selected page ${selectedPage} for variety (used pages: ${Array.from(this.usedPages).join(', ')})`);
    return selectedPage;
  }

  private getVariedSortOption(): string {
    const sortOptions = [
      'popularity.desc',
      'vote_average.desc',
      'release_date.desc',
      'revenue.desc',
      'vote_count.desc',
      'primary_release_date.desc'
    ];
    
    // Try to avoid recently used sort options
    const availableSorts = sortOptions.filter(sort => !this.usedSortOptions.has(sort));
    
    if (availableSorts.length === 0) {
      this.usedSortOptions.clear();
      availableSorts.push(...sortOptions);
    }
    
    const selectedSort = availableSorts[Math.floor(Math.random() * availableSorts.length)];
    this.usedSortOptions.add(selectedSort);
    
    console.log(`📊 Selected sort option: ${selectedSort}`);
    return selectedSort;
  }

  private getRandomDateRange(): { minDate: string; maxDate: string } {
    const currentYear = new Date().getFullYear();
    const ranges = [
      { min: `${currentYear - 2}-01-01`, max: `${currentYear}-12-31` }, // Recent
      { min: `${currentYear - 5}-01-01`, max: `${currentYear - 2}-12-31` }, // Mid-recent
      { min: `${currentYear - 10}-01-01`, max: `${currentYear - 5}-12-31` }, // Classic-modern
      { min: `${currentYear - 20}-01-01`, max: `${currentYear - 10}-12-31` }, // Classic
      { min: '1980-01-01', max: `${currentYear - 20}-12-31` } // Vintage
    ];
    
    const selectedRange = ranges[Math.floor(Math.random() * ranges.length)];
    console.log(`📅 Selected date range: ${selectedRange.min} to ${selectedRange.max}`);
    return { minDate: selectedRange.min, maxDate: selectedRange.max };
  }

  async discoverMoviesByGenre(
    genreId: number, 
    count: number, 
    excludeIds: number[] = [], 
    forceRefresh: boolean = false
  ): Promise<Movie[]> {
    const page = forceRefresh ? this.getVariedPage() : 1;
    const sortBy = forceRefresh ? this.getVariedSortOption() : 'popularity.desc';
    
    // Add date range for variety when refreshing
    let url = `${BASE_URL}/discover/movie?api_key=${API_KEY}&with_genres=${genreId}&sort_by=${sortBy}&page=${page}&vote_count.gte=100`;
    
    if (forceRefresh) {
      const { minDate, maxDate } = this.getRandomDateRange();
      url += `&primary_release_date.gte=${minDate}&primary_release_date.lte=${maxDate}`;
      
      // Add random runtime filter occasionally for more variety
      if (Math.random() > 0.7) {
        const runtimeRanges = [
          { min: 80, max: 120 }, // Short films
          { min: 90, max: 150 }, // Standard length
          { min: 120, max: 200 } // Long films
        ];
        const runtimeRange = runtimeRanges[Math.floor(Math.random() * runtimeRanges.length)];
        url += `&with_runtime.gte=${runtimeRange.min}&with_runtime.lte=${runtimeRange.max}`;
        console.log(`⏱️ Added runtime filter: ${runtimeRange.min}-${runtimeRange.max} minutes`);
      }
    }
    
    const data = await this.fetchWithErrorHandling(url);
    let allMovies = data.results || [];
    
    // Try additional pages if we need more variety
    if (allMovies.length < count && forceRefresh) {
      const extraPages = [page + 1, page + 2].filter(p => p <= 20);
      
      for (const extraPage of extraPages) {
        try {
          const extraUrl = url.replace(`page=${page}`, `page=${extraPage}`);
          const extraData = await this.fetchWithErrorHandling(extraUrl);
          allMovies = [...allMovies, ...(extraData.results || [])];
          
          if (allMovies.length >= count * 2) break; // Get enough for good filtering
        } catch (error) {
          console.warn(`Failed to fetch additional page ${extraPage}:`, error);
        }
      }
    }
    
    // Enhanced filtering and shuffling
    const filteredMovies = allMovies
      .filter(movie => 
        movie.poster_path && 
        !excludeIds.includes(movie.id) &&
        movie.overview && 
        movie.overview.length > 50 // Ensure good quality descriptions
      );
    
    // Shuffle for randomness
    const shuffledMovies = this.shuffleArray(filteredMovies);
    
    console.log(`🎬 Genre ${genreId}: ${shuffledMovies.length} movies available, returning ${Math.min(count, shuffledMovies.length)}`);
    return shuffledMovies.slice(0, count);
  }

  async discoverTVShows(
    genreIds: number[], 
    excludeIds: number[] = [], 
    forceRefresh: boolean = false
  ): Promise<TVShow[]> {
    const genreString = genreIds.join(',');
    const page = forceRefresh ? this.getVariedPage() : 1;
    const sortBy = forceRefresh ? this.getVariedSortOption() : 'popularity.desc';
    
    let url = `${BASE_URL}/discover/tv?api_key=${API_KEY}&with_genres=${genreString}&sort_by=${sortBy}&page=${page}&vote_count.gte=50`;
    
    if (forceRefresh) {
      const { minDate, maxDate } = this.getRandomDateRange();
      url += `&first_air_date.gte=${minDate}&first_air_date.lte=${maxDate}`;
      
      // Add network variety occasionally
      if (Math.random() > 0.8) {
        const networks = [213, 49, 174, 2, 6, 4, 47]; // HBO, Netflix, AMC, ABC, NBC, CBS, Fox
        const randomNetwork = networks[Math.floor(Math.random() * networks.length)];
        url += `&with_networks=${randomNetwork}`;
        console.log(`📺 Added network filter: ${randomNetwork}`);
      }
    }

    const data = await this.fetchWithErrorHandling(url);
    let allShows = data.results || [];
    
    // Get additional variety for TV shows
    if (allShows.length < 8 && forceRefresh) {
      try {
        const extraPage = page + 1;
        const extraUrl = url.replace(`page=${page}`, `page=${extraPage}`);
        const extraData = await this.fetchWithErrorHandling(extraUrl);
        allShows = [...allShows, ...(extraData.results || [])];
      } catch (error) {
        console.warn('Failed to fetch additional TV show page:', error);
      }
    }
    
    const filteredShows = allShows
      .filter(show => 
        show.poster_path && 
        !excludeIds.includes(show.id) &&
        show.overview &&
        show.overview.length > 30
      );
    
    return this.shuffleArray(filteredShows);
  }

  // NEW: Get top popular movies as filler content
  async getTopPopularMovies(count: number, excludeIds: number[] = []): Promise<Movie[]> {
    try {
      console.log(`🎲 Fetching ${count} top popular movies as filler content`);
      
      // Get multiple pages to have variety
      const pages = [1, 2, 3];
      const moviePromises = pages.map(page => 
        this.fetchWithErrorHandling(`${BASE_URL}/movie/popular?api_key=${API_KEY}&page=${page}`)
      );
      
      const results = await Promise.all(moviePromises);
      const allMovies = results.flatMap(result => result.results || []);
      
      // Filter and shuffle
      const filteredMovies = allMovies
        .filter(movie => 
          movie.poster_path && 
          !excludeIds.includes(movie.id) &&
          movie.overview && 
          movie.overview.length > 50 &&
          movie.vote_average >= 6.0 // High quality threshold
        );
      
      const shuffledMovies = this.shuffleArray(filteredMovies);
      
      console.log(`✨ Selected ${Math.min(count, shuffledMovies.length)} popular movies as filler`);
      return shuffledMovies.slice(0, count);
      
    } catch (error) {
      console.error('Error fetching top popular movies:', error);
      return [];
    }
  }

  // NEW: Get top popular TV shows as filler content
  async getTopPopularTVShows(count: number, excludeIds: number[] = []): Promise<TVShow[]> {
    try {
      console.log(`🎲 Fetching ${count} top popular TV shows as filler content`);
      
      // Get multiple pages for variety
      const pages = [1, 2, 3];
      const showPromises = pages.map(page => 
        this.fetchWithErrorHandling(`${BASE_URL}/tv/popular?api_key=${API_KEY}&page=${page}`)
      );
      
      const results = await Promise.all(showPromises);
      const allShows = results.flatMap(result => result.results || []);
      
      // Filter and shuffle
      const filteredShows = allShows
        .filter(show => 
          show.poster_path && 
          !excludeIds.includes(show.id) &&
          show.overview && 
          show.overview.length > 30 &&
          show.vote_average >= 6.5 // High quality threshold
        );
      
      const shuffledShows = this.shuffleArray(filteredShows);
      
      console.log(`✨ Selected ${Math.min(count, shuffledShows.length)} popular TV shows as filler`);
      return shuffledShows.slice(0, count);
      
    } catch (error) {
      console.error('Error fetching top popular TV shows:', error);
      return [];
    }
  }

  async getRecommendations(
    genreWeights: { genreId: number; genreName: string; count: number }[], 
    tvGenreIds: number[],
    excludeIds: number[] = [], 
    forceRefresh: boolean = false,
    currentRecommendations: Recommendation[] = []
  ): Promise<{movies: Recommendation[], tvShows: Recommendation[]}> {
    try {
      // Create comprehensive exclusion list
      const currentIds = new Set(currentRecommendations.map(r => r.id));
      const allExcludeIds = [...excludeIds, ...Array.from(currentIds)];
      
      console.log('🚀 Starting variety-enhanced recommendations...');
      console.log(`📊 Excluding ${allExcludeIds.length} previously seen items`);
      console.log('🎭 Genre weights:', genreWeights);
      
      if (forceRefresh) {
        console.log('🔄 Force refresh mode: Using randomized parameters');
      }
      
      // Fetch movies with enhanced variety
      const moviePromises = genreWeights.map(async ({ genreId, genreName, count }) => {
        console.log(`🎬 Fetching ${count} varied movies for: ${genreName} (ID: ${genreId})`);
        
        const movies = await this.discoverMoviesByGenre(
          genreId, 
          count * 2, // Get more to filter from
          allExcludeIds, 
          forceRefresh
        );
        
        // Take requested count after filtering
        const selectedMovies = movies.slice(0, count);
        console.log(`✅ Selected ${selectedMovies.length} movies for ${genreName}`);
        return selectedMovies;
      });

      // Fetch TV shows with variety
      console.log('📺 Fetching varied TV shows for combined genres:', tvGenreIds);
      const tvShowsPromise = this.discoverTVShows(tvGenreIds, allExcludeIds, forceRefresh);

      const [movieResults, tvShowsData] = await Promise.all([
        Promise.all(moviePromises),
        tvShowsPromise
      ]);

      // Process results with additional randomization
      const allMovies = movieResults.flat();
      const uniqueMovies = this.removeDuplicatesById(allMovies);
      let finalMovies = this.shuffleArray(uniqueMovies).slice(0, 10);

      const uniqueTVShows = tvShowsData.filter((show, index, arr) => 
        arr.findIndex(s => s.id === show.id) === index
      );
      let finalTVShows = this.shuffleArray(uniqueTVShows).slice(0, 5);

      // **NEW: Fill gaps with top popular content**
      const movieGap = 10 - finalMovies.length;
      const tvGap = 5 - finalTVShows.length;
      
      if (movieGap > 0) {
        console.log(`🎲 Filling ${movieGap} movie gaps with top popular content`);
        const usedMovieIds = [...allExcludeIds, ...finalMovies.map(m => m.id)];
        const fillerMovies = await this.getTopPopularMovies(movieGap, usedMovieIds);
        finalMovies = [...finalMovies, ...fillerMovies];
      }
      
      if (tvGap > 0) {
        console.log(`🎲 Filling ${tvGap} TV show gaps with top popular content`);
        const usedTVIds = [...allExcludeIds, ...finalTVShows.map(s => s.id)];
        const fillerTVShows = await this.getTopPopularTVShows(tvGap, usedTVIds);
        finalTVShows = [...finalTVShows, ...fillerTVShows];
      }

      // Convert to Recommendation format with filler flags
      const movies: Recommendation[] = finalMovies.map((movie, index) => ({
        id: movie.id,
        title: movie.title,
        overview: movie.overview,
        poster_path: movie.poster_path,
        release_date: movie.release_date,
        vote_average: movie.vote_average,
        type: 'movie' as const,
        genre_ids: movie.genre_ids,
        isRandomFiller: index >= (10 - movieGap) // Mark filler content
      }));

      const tvShows: Recommendation[] = finalTVShows.map((show, index) => ({
        id: show.id,
        title: show.name,
        overview: show.overview,
        poster_path: show.poster_path,
        release_date: show.first_air_date,
        vote_average: show.vote_average,
        type: 'tv' as const,
        genre_ids: show.genre_ids,
        isRandomFiller: index >= (5 - tvGap) // Mark filler content
      }));

      const fillerInfo = movieGap > 0 || tvGap > 0 
        ? ` (${movieGap} movie fillers + ${tvGap} TV fillers added)`
        : '';
      
      console.log(`🎯 Final variety results: ${movies.length} movies, ${tvShows.length} TV shows${fillerInfo}`);
      console.log(`🔄 Refresh mode: ${forceRefresh ? 'ON - Used randomized parameters' : 'OFF - Used standard parameters'}`);
      
      return { movies, tvShows };
    } catch (error) {
      console.error('Error getting varied recommendations:', error);
      throw error;
    }
  }

  private removeDuplicatesById<T extends { id: number }>(items: T[]): T[] {
    const seen = new Set<number>();
    return items.filter(item => {
      if (seen.has(item.id)) {
        return false;
      }
      seen.add(item.id);
      return true;
    });
  }

  private shuffleArray<T>(array: T[]): T[] {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
  }

  getImageUrl(path: string, size: string = 'w500'): string {
    return `https://image.tmdb.org/t/p/${size}${path}`;
  }

  // Enhanced reset with variety tracking
  resetVarietyTracking(): void {
    this.currentPage = 1;
    this.lastFetchTimestamp = Date.now();
    // Don't clear used pages/sorts immediately - let them provide variety
    
    // Reset variety tracking periodically (every 50 uses)
    if (this.usedPages.size > 15) {
      console.log('🔄 Resetting page variety tracking for fresh randomization');
      this.usedPages.clear();
    }
    
    if (this.usedSortOptions.size > 4) {
      console.log('🔄 Resetting sort variety tracking for fresh randomization');
      this.usedSortOptions.clear();
    }
  }

  // Legacy method for backward compatibility
  resetPagination(): void {
    this.resetVarietyTracking();
  }
}