import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ThumbsUp, ThumbsDown, Star, Calendar, Heart, Info, BookOpen, ExternalLink, Sparkles } from 'lucide-react';
import { Recommendation } from '@/types';
import { TMDBService } from '@/services/tmdbService';
import { OpenLibraryService } from '@/services/openLibraryService';
import { SQLiteService } from '@/services/sqliteService';
import { MovieDetailSheet } from './MovieDetailSheet';
import { BookDetailSheet } from './BookDetailSheet';
import { toast } from 'sonner';

interface RecommendationCardProps {
  recommendation: Recommendation;
  userId: string;
  onFeedback: (id: number | string, type: 'movie' | 'tv' | 'book', feedback: 'liked' | 'disliked') => void;
}

export function RecommendationCard({ recommendation, userId, onFeedback }: RecommendationCardProps) {
  const [feedback, setFeedback] = useState<'liked' | 'disliked' | null>(null);
  const [isFavorite, setIsFavorite] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showDetailSheet, setShowDetailSheet] = useState(false);

  const tmdbService = TMDBService.getInstance();
  const openLibraryService = OpenLibraryService.getInstance();
  const sqliteService = SQLiteService.getInstance();

  const isBook = recommendation.type === 'book';

  useEffect(() => {
    checkFavoriteStatus();
  }, [recommendation.id, recommendation.type, userId]);

  const checkFavoriteStatus = async () => {
    try {
      const favoriteStatus = await sqliteService.isFavorite(userId, recommendation.id, recommendation.type);
      setIsFavorite(favoriteStatus);
    } catch (error) {
      console.error('Error checking favorite status:', error);
    }
  };

  const handleFeedback = async (feedbackType: 'liked' | 'disliked') => {
    if (isLoading) return;
    
    setIsLoading(true);
    setFeedback(feedbackType);
    
    try {
      await onFeedback(recommendation.id, recommendation.type, feedbackType);
    } catch (error) {
      console.error('Error submitting feedback:', error);
      setFeedback(null);
    } finally {
      setIsLoading(false);
    }
  };

  const handleToggleFavorite = async () => {
    if (isLoading) return;
    
    setIsLoading(true);
    
    try {
      if (isFavorite) {
        // Remove from favorites
        const success = await sqliteService.removeFromFavorites(userId, recommendation.id, recommendation.type);
        if (success) {
          setIsFavorite(false);
          toast.success('Removed from favorites');
        }
      } else {
        // Add to favorites
        try {
          const success = await sqliteService.addToFavorites(
            userId,
            recommendation.id,
            recommendation.type,
            recommendation.title,
            recommendation.poster_path,
            recommendation.vote_average
          );
          
          if (success) {
            setIsFavorite(true);
            toast.success('Added to favorites! ❤️');
          }
        } catch (error) {
          if (error instanceof Error && error.message.includes('10 favorites')) {
            toast.error('You can only have 10 favorites. Remove one from your account to add another.');
          } else {
            toast.error('Failed to add to favorites');
          }
        }
      }
    } catch (error) {
      console.error('Error toggling favorite:', error);
      toast.error('Failed to update favorites');
    } finally {
      setIsLoading(false);
    }
  };

  const handlePosterClick = () => {
    // For all content types (movies, TV shows, and books), show detail sheet
    setShowDetailSheet(true);
    const contentType = isBook ? 'book' : recommendation.type === 'tv' ? 'TV show' : 'movie';
    toast.success(`📖 Loading details for "${recommendation.title}"...`);
  };

  const getPosterUrl = () => {
    if (isBook) {
      return recommendation.poster_path || 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=300&h=450&fit=crop';
    } else {
      return recommendation.poster_path 
        ? tmdbService.getImageUrl(recommendation.poster_path, 'w500')
        : 'https://images.unsplash.com/photo-1489599363568-76db2c9e2a72?w=500&h=750&fit=crop';
    }
  };

  const getReleaseYear = () => {
    if (isBook) {
      return recommendation.publish_year || 'Unknown';
    } else {
      return recommendation.release_date 
        ? new Date(recommendation.release_date).getFullYear()
        : 'N/A';
    }
  };

  const rating = recommendation.vote_average 
    ? recommendation.vote_average.toFixed(1)
    : 'N/A';

  const getTypeColor = () => {
    switch (recommendation.type) {
      case 'movie': return 'bg-blue-600';
      case 'tv': return 'bg-purple-600';
      case 'book': return 'bg-orange-600';
      default: return 'bg-gray-600';
    }
  };

  const getTypeIcon = () => {
    switch (recommendation.type) {
      case 'book': return BookOpen;
      default: return Info;
    }
  };

  const TypeIcon = getTypeIcon();

  return (
    <>
      <Card className="group hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 bg-white dark:bg-gray-800 border-0 shadow-lg overflow-hidden">
        <div className="relative">
          <div className="aspect-[2/3] overflow-hidden relative">
            <img
              src={getPosterUrl()}
              alt={recommendation.title}
              className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105 cursor-pointer"
              onClick={handlePosterClick}
              onError={(e) => {
                const target = e.target as HTMLImageElement;
                if (isBook) {
                  target.src = 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=300&h=450&fit=crop';
                } else {
                  target.src = 'https://images.unsplash.com/photo-1489599363568-76db2c9e2a72?w=500&h=750&fit=crop';
                }
              }}
            />
            
            {/* Info overlay that appears on hover */}
            <div 
              className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center cursor-pointer"
              onClick={handlePosterClick}
            >
              <div className="flex flex-col items-center space-y-2 text-white">
                <div className={`${getTypeColor()} rounded-full p-3 shadow-lg`}>
                  <TypeIcon className="h-8 w-8 text-white" />
                </div>
                <span className="text-sm font-medium bg-black/50 px-3 py-1 rounded-full">
                  View Details
                </span>
              </div>
            </div>
          </div>
          
          {/* Content Type Badge */}
          <div className="absolute top-2 left-2">
            <Badge 
              variant={recommendation.type === 'movie' ? 'default' : recommendation.type === 'tv' ? 'secondary' : 'destructive'} 
              className={`capitalize ${getTypeColor()} text-white`}
            >
              {recommendation.type === 'tv' ? 'TV Show' : recommendation.type}
            </Badge>
          </div>

          {/* Random Filler Badge */}
          {recommendation.isRandomFiller && (
            <div className="absolute top-2 right-2 left-2 flex justify-end">
              <Badge 
                variant="outline" 
                className="bg-gradient-to-r from-amber-500 to-orange-500 text-white border-amber-400 text-xs font-bold shadow-lg animate-pulse"
              >
                <Sparkles className="h-3 w-3 mr-1" />
                Popular Pick
              </Badge>
            </div>
          )}

          {/* Rating Badge - adjusted position when filler badge is present */}
          <div className={`absolute ${recommendation.isRandomFiller ? 'top-12' : 'top-2'} right-2 bg-black/70 text-white px-2 py-1 rounded-full text-xs font-medium flex items-center space-x-1`}>
            <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
            <span>{rating}</span>
          </div>

          {/* Favorite Button */}
          <Button
            variant="ghost"
            size="sm"
            onClick={handleToggleFavorite}
            disabled={isLoading}
            className={`absolute bottom-2 right-2 p-2 rounded-full transition-all duration-200 ${
              isFavorite 
                ? 'bg-red-500 text-white hover:bg-red-600' 
                : 'bg-black/70 text-white hover:bg-black/90'
            }`}
          >
            <Heart className={`h-4 w-4 ${isFavorite ? 'fill-current' : ''}`} />
          </Button>
        </div>

        <CardContent className="p-4 space-y-3">
          <div className="space-y-2">
            <h3 className="font-bold text-lg leading-tight line-clamp-2 group-hover:text-primary transition-colors">
              {recommendation.title}
            </h3>
            
            <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
              <Calendar className="h-4 w-4" />
              <span>{getReleaseYear()}</span>
              {isBook && recommendation.authors && (
                <>
                  <span>•</span>
                  <span className="truncate">{recommendation.authors}</span>
                </>
              )}
            </div>
          </div>

          <p className="text-sm text-gray-600 dark:text-gray-300 line-clamp-3 leading-relaxed">
            {recommendation.overview || 'No description available.'}
          </p>

          {/* Random filler explanation */}
          {recommendation.isRandomFiller && (
            <div className="bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-800 rounded-lg p-2">
              <p className="text-xs text-amber-800 dark:text-amber-200 text-center">
                <Sparkles className="h-3 w-3 inline mr-1" />
                Top-rated content added to complete your recommendations
              </p>
            </div>
          )}

          {/* Subjects for books */}
          {isBook && recommendation.subjects && recommendation.subjects.length > 0 && (
            <div className="flex flex-wrap gap-1">
              {recommendation.subjects.slice(0, 3).map((subject, index) => (
                <Badge key={index} variant="outline" className="text-xs">
                  {subject}
                </Badge>
              ))}
              {recommendation.subjects.length > 3 && (
                <Badge variant="outline" className="text-xs">
                  +{recommendation.subjects.length - 3} more
                </Badge>
              )}
            </div>
          )}

          <div className="flex space-x-2 pt-2">
            <Button
              variant={feedback === 'liked' ? 'default' : 'outline'}
              size="sm"
              onClick={() => handleFeedback('liked')}
              disabled={isLoading || feedback !== null}
              className={`flex-1 transition-all duration-200 ${
                feedback === 'liked' 
                  ? 'bg-green-600 hover:bg-green-700 text-white' 
                  : 'hover:bg-green-50 hover:text-green-600 hover:border-green-300'
              }`}
            >
              <ThumbsUp className="h-4 w-4 mr-1" />
              {feedback === 'liked' ? 'Liked!' : 'Like'}
            </Button>
            
            <Button
              variant={feedback === 'disliked' ? 'destructive' : 'outline'}
              size="sm"
              onClick={() => handleFeedback('disliked')}
              disabled={isLoading || feedback !== null}
              className={`flex-1 transition-all duration-200 ${
                feedback === 'disliked' 
                  ? 'bg-red-600 hover:bg-red-700' 
                  : 'hover:bg-red-50 hover:text-red-600 hover:border-red-300'
              }`}
            >
              <ThumbsDown className="h-4 w-4 mr-1" />
              {feedback === 'disliked' ? 'Disliked' : 'Dislike'}
            </Button>
          </div>

          {/* Detail sheet hint */}
          <div className="text-center pt-2">
            <p className="text-xs text-gray-500 dark:text-gray-400">
              {isBook 
                ? '📚 Click cover for detailed book info, author bio & more' 
                : '🎬 Click poster for detailed info, cast & reviews'
              }
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Detail Sheets */}
      {isBook ? (
        <BookDetailSheet
          recommendation={recommendation}
          isOpen={showDetailSheet}
          onClose={() => setShowDetailSheet(false)}
        />
      ) : (
        <MovieDetailSheet
          recommendation={recommendation}
          isOpen={showDetailSheet}
          onClose={() => setShowDetailSheet(false)}
        />
      )}
    </>
  );
}