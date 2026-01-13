import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ArrowLeft, RotateCcw, Film, Tv, BookOpen, Target, Heart, BarChart3 } from 'lucide-react';
import { RecommendationCard } from './RecommendationCard';
import { Recommendation, Emotion } from '@/types';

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

interface RecommendationListProps {
  recommendations: {
    movies: Recommendation[];
    tvShows: Recommendation[];
    books: Recommendation[];
  };
  selectedEmotions: Emotion[];
  genreWeights: GenreWeight[];
  bookSubjectWeights: BookSubjectWeight[];
  userId: string;
  onFeedback: (id: number | string, type: 'movie' | 'tv' | 'book', feedback: 'liked' | 'disliked') => void;
  onBack: () => void;
  onNewRecommendations: () => void;
  isLoading: boolean;
}

export function RecommendationList({
  recommendations,
  selectedEmotions,
  genreWeights,
  bookSubjectWeights,
  userId,
  onFeedback,
  onBack,
  onNewRecommendations,
  isLoading
}: RecommendationListProps) {
  const { movies, tvShows, books } = recommendations;
  const totalRecommendations = movies.length + tvShows.length + books.length;

  return (
    <div className="min-h-screen w-screen pt-20 p-4 bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-blue-900 dark:to-indigo-900">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <Card className="shadow-lg border-0 bg-white/95 dark:bg-gray-800/95 backdrop-blur-sm">
          <CardHeader>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-4 sm:space-y-0">
              <div className="space-y-2">
                <div className="flex items-center space-x-2">
                  <Button
                    variant="ghost"
                    onClick={onBack}
                    className="flex items-center space-x-2"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    <span>Back</span>
                  </Button>
                </div>
                
                <CardTitle className="text-2xl sm:text-3xl font-bold bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent">
                  Your Personalized Recommendations
                </CardTitle>
                
                <CardDescription className="text-base">
                  Based on your mood: {selectedEmotions.map(e => e.name).join(', ')}
                </CardDescription>
              </div>

              <div className="flex flex-col sm:flex-row items-start sm:items-center space-y-2 sm:space-y-0 sm:space-x-4">
                <Badge variant="outline" className="px-3 py-1">
                  {totalRecommendations} recommendations
                </Badge>
                
                <Button
                  onClick={onNewRecommendations}
                  disabled={isLoading}
                  variant="outline"
                  className="flex items-center space-x-2"
                >
                  <RotateCcw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
                  <span>Get New Recommendations</span>
                </Button>
              </div>
            </div>

            {/* Selected Emotions Display */}
            <div className="flex flex-wrap gap-2 pt-4">
              {selectedEmotions.map((emotion) => (
                <div
                  key={emotion.id}
                  className="px-3 py-1 rounded-full text-xs font-medium text-white shadow-sm flex items-center space-x-1"
                  style={{ backgroundColor: emotion.color }}
                >
                  <Heart className="h-3 w-3" />
                  <span>{emotion.name}</span>
                </div>
              ))}
            </div>

            {/* Weight Distribution Display */}
            <div className="pt-4 border-t">
              <div className="flex items-center space-x-2 mb-3">
                <BarChart3 className="h-4 w-4 text-indigo-600" />
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  Recommendation Algorithm Breakdown:
                </span>
              </div>
              
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                {/* Movie/TV Genre Weights */}
                {genreWeights.length > 0 && (
                  <div>
                    <h4 className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">Movie/TV Genres:</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {genreWeights.map((weight, index) => (
                        <div 
                          key={index} 
                          className="bg-gradient-to-r from-indigo-50 to-purple-50 dark:from-indigo-900/20 dark:to-purple-900/20 p-2 rounded-lg border text-xs"
                        >
                          <div className="flex items-center justify-between mb-1">
                            <Badge variant="secondary" className="text-xs bg-indigo-600 text-white">
                              {weight.genreName}
                            </Badge>
                            <span className="text-xs font-bold text-indigo-700 dark:text-indigo-300">
                              {weight.count}
                            </span>
                          </div>
                          <div className="text-xs text-gray-600 dark:text-gray-400">
                            {weight.emotions.slice(0, 2).join(', ')}
                            {weight.emotions.length > 2 && ` +${weight.emotions.length - 2} more`}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Book Subject Weights */}
                {bookSubjectWeights.length > 0 && (
                  <div>
                    <h4 className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-2">Book Subjects:</h4>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                      {bookSubjectWeights.slice(0, 6).map((weight, index) => (
                        <div 
                          key={index} 
                          className="bg-gradient-to-r from-orange-50 to-red-50 dark:from-orange-900/20 dark:to-red-900/20 p-2 rounded-lg border text-xs"
                        >
                          <div className="flex items-center justify-between mb-1">
                            <Badge variant="secondary" className="text-xs bg-orange-600 text-white">
                              {weight.subject}
                            </Badge>
                            <span className="text-xs font-bold text-orange-700 dark:text-orange-300">
                              {weight.count}
                            </span>
                          </div>
                          <div className="text-xs text-gray-600 dark:text-gray-400">
                            {weight.emotions.slice(0, 2).join(', ')}
                            {weight.emotions.length > 2 && ` +${weight.emotions.length - 2} more`}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
              
              <div className="mt-2 text-xs text-gray-500 dark:text-gray-400">
                💡 Each recommendation type uses weighted algorithms based on your selected emotions
              </div>
            </div>
          </CardHeader>
        </Card>

        {/* Content Tabs */}
        <Tabs defaultValue="movies" className="space-y-6">
          <div className="flex justify-center">
            <TabsList className="grid w-full max-w-md grid-cols-3">
              <TabsTrigger value="movies" className="flex items-center space-x-2">
                <Film className="h-4 w-4" />
                <span>Movies ({movies.length})</span>
              </TabsTrigger>
              <TabsTrigger value="tv" className="flex items-center space-x-2">
                <Tv className="h-4 w-4" />
                <span>TV Shows ({tvShows.length})</span>
              </TabsTrigger>
              <TabsTrigger value="books" className="flex items-center space-x-2">
                <BookOpen className="h-4 w-4" />
                <span>Books ({books.length})</span>
              </TabsTrigger>
            </TabsList>
          </div>

          {/* Movies Tab */}
          <TabsContent value="movies">
            <Card className="shadow-lg border-0 bg-white/95 dark:bg-gray-800/95 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2 text-xl">
                  <Film className="h-5 w-5 text-blue-600" />
                  <span>Movies ({movies.length})</span>
                  <Badge variant="outline" className="text-xs">Weighted by Genre</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {movies.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                    {movies.map((movie) => (
                      <RecommendationCard
                        key={`movie-${movie.id}`}
                        recommendation={movie}
                        userId={userId}
                        onFeedback={onFeedback}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12 text-gray-500 dark:text-gray-400">
                    <Film className="h-16 w-16 mx-auto mb-4 opacity-50" />
                    <p>No movie recommendations found for your emotions.</p>
                    <Button onClick={onNewRecommendations} className="mt-4" variant="outline">
                      Try Different Recommendations
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* TV Shows Tab */}
          <TabsContent value="tv">
            <Card className="shadow-lg border-0 bg-white/95 dark:bg-gray-800/95 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2 text-xl">
                  <Tv className="h-5 w-5 text-purple-600" />
                  <span>TV Shows ({tvShows.length})</span>
                  <Badge variant="outline" className="text-xs">Combined Genres</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {tvShows.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                    {tvShows.map((show) => (
                      <RecommendationCard
                        key={`tv-${show.id}`}
                        recommendation={show}
                        userId={userId}
                        onFeedback={onFeedback}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12 text-gray-500 dark:text-gray-400">
                    <Tv className="h-16 w-16 mx-auto mb-4 opacity-50" />
                    <p>No TV show recommendations found for your emotions.</p>
                    <Button onClick={onNewRecommendations} className="mt-4" variant="outline">
                      Try Different Recommendations
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Books Tab */}
          <TabsContent value="books">
            <Card className="shadow-lg border-0 bg-white/95 dark:bg-gray-800/95 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2 text-xl">
                  <BookOpen className="h-5 w-5 text-orange-600" />
                  <span>Books ({books.length})</span>
                  <Badge variant="outline" className="text-xs">Subject-Based</Badge>
                </CardTitle>
              </CardHeader>
              <CardContent>
                {books.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                    {books.map((book) => (
                      <RecommendationCard
                        key={`book-${book.id}`}
                        recommendation={book}
                        userId={userId}
                        onFeedback={onFeedback}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-12 text-gray-500 dark:text-gray-400">
                    <BookOpen className="h-16 w-16 mx-auto mb-4 opacity-50" />
                    <p>No book recommendations found for your emotions.</p>
                    <Button onClick={onNewRecommendations} className="mt-4" variant="outline">
                      Try Different Recommendations
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Help Text */}
        {totalRecommendations > 0 && (
          <Card className="shadow-lg border-0 bg-white/95 dark:bg-gray-800/95 backdrop-blur-sm">
            <CardContent className="text-center py-6">
              <p className="text-sm text-gray-600 dark:text-gray-400">
                🎯 Our AI uses weighted algorithms to match content with your emotions. 
                Like, dislike, or add favorites (❤️) to improve future suggestions across all content types!
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}