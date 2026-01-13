import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Heart, Trash2, Calendar, ThumbsUp, ThumbsDown, Palette, Star, Film, Tv } from 'lucide-react';
import { SQLiteService } from '@/services/sqliteService';
import { TMDBService } from '@/services/tmdbService';
import { UserSession, UserFavorite, UserPreference } from '@/types';
import { toast } from 'sonner';

interface MyAccountProps {
  userId: string;
  username: string;
}

export function MyAccount({ userId, username }: MyAccountProps) {
  const [sessions, setSessions] = useState<UserSession[]>([]);
  const [favorites, setFavorites] = useState<UserFavorite[]>([]);
  const [preferences, setPreferences] = useState<UserPreference[]>([]);
  const [loading, setLoading] = useState(true);

  const sqliteService = SQLiteService.getInstance();
  const tmdbService = TMDBService.getInstance();

  useEffect(() => {
    loadUserData();
  }, [userId]);

  const loadUserData = async () => {
    setLoading(true);
    try {
      const [userSessions, userFavorites, userPreferences] = await Promise.all([
        sqliteService.getUserSessions(userId, 20),
        sqliteService.getUserFavorites(userId),
        sqliteService.getUserPreferences(userId)
      ]);

      setSessions(userSessions);
      setFavorites(userFavorites);
      setPreferences(userPreferences);
    } catch (error) {
      console.error('Error loading user data:', error);
      toast.error('Failed to load account data');
    } finally {
      setLoading(false);
    }
  };

  const handleRemoveFavorite = async (itemId: number, itemType: 'movie' | 'tv') => {
    try {
      const success = await sqliteService.removeFromFavorites(userId, itemId, itemType);
      if (success) {
        setFavorites(prev => prev.filter(fav => !(fav.item_id === itemId && fav.item_type === itemType)));
        toast.success('Removed from favorites');
      }
    } catch (error) {
      console.error('Error removing favorite:', error);
      toast.error('Failed to remove favorite');
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getPreferenceStats = () => {
    const liked = preferences.filter(p => p.feedback_type === 'liked').length;
    const disliked = preferences.filter(p => p.feedback_type === 'disliked').length;
    
    const genreStats: Record<string, { liked: number; disliked: number }> = {};
    preferences.forEach(pref => {
      if (pref.genre) {
        if (!genreStats[pref.genre]) {
          genreStats[pref.genre] = { liked: 0, disliked: 0 };
        }
        genreStats[pref.genre][pref.feedback_type === 'liked' ? 'liked' : 'disliked']++;
      }
    });

    return { liked, disliked, genreStats };
  };

  if (loading) {
    return (
      <div className="min-h-screen w-screen pt-20 p-4 bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-blue-900 dark:to-indigo-900">
        <div className="max-w-4xl mx-auto">
          <Card className="shadow-lg border-0 bg-white/95 dark:bg-gray-800/95 backdrop-blur-sm">
            <CardContent className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
              <span className="ml-2">Loading your account...</span>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  const stats = getPreferenceStats();

  return (
    <div className="min-h-screen w-screen pt-20 p-4 bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-blue-900 dark:to-indigo-900">
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Header */}
        <Card className="shadow-lg border-0 bg-white/95 dark:bg-gray-800/95 backdrop-blur-sm">
          <CardHeader>
            <CardTitle className="text-3xl font-bold bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent">
              My Account
            </CardTitle>
            <CardDescription className="text-lg">
              Welcome back, {username}! Here's your movie journey overview.
            </CardDescription>
            
            {/* Quick Stats */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4">
              <div className="text-center p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                <div className="text-2xl font-bold text-green-600">{sessions.length}</div>
                <div className="text-xs text-green-700 dark:text-green-400">Sessions</div>
              </div>
              <div className="text-center p-3 bg-red-50 dark:bg-red-900/20 rounded-lg">
                <div className="text-2xl font-bold text-red-600">{favorites.length}/10</div>
                <div className="text-xs text-red-700 dark:text-red-400">Favorites</div>
              </div>
              <div className="text-center p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <div className="text-2xl font-bold text-blue-600">{stats.liked}</div>
                <div className="text-xs text-blue-700 dark:text-blue-400">Liked</div>
              </div>
              <div className="text-center p-3 bg-gray-50 dark:bg-gray-900/20 rounded-lg">
                <div className="text-2xl font-bold text-gray-600">{stats.disliked}</div>
                <div className="text-xs text-gray-700 dark:text-gray-400">Disliked</div>
              </div>
            </div>
          </CardHeader>
        </Card>

        {/* Tabs */}
        <Tabs defaultValue="favorites" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3 lg:grid-cols-3">
            <TabsTrigger value="favorites" className="flex items-center space-x-2">
              <Heart className="h-4 w-4" />
              <span>Favorites</span>
            </TabsTrigger>
            <TabsTrigger value="history" className="flex items-center space-x-2">
              <Calendar className="h-4 w-4" />
              <span>History</span>
            </TabsTrigger>
            <TabsTrigger value="preferences" className="flex items-center space-x-2">
              <Palette className="h-4 w-4" />
              <span>Preferences</span>
            </TabsTrigger>
          </TabsList>

          {/* Favorites Tab */}
          <TabsContent value="favorites">
            <Card className="shadow-lg border-0 bg-white/95 dark:bg-gray-800/95 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Heart className="h-5 w-5 text-red-500" />
                  <span>My Favorites ({favorites.length}/10)</span>
                </CardTitle>
                <CardDescription>
                  Your favorite movies and TV shows. You can save up to 10 favorites.
                </CardDescription>
              </CardHeader>
              <CardContent>
                {favorites.length === 0 ? (
                  <div className="text-center py-12 text-gray-500 dark:text-gray-400">
                    <Heart className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No favorites yet. Start adding some from your recommendations!</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                    {favorites.map((favorite) => (
                      <div key={`${favorite.item_type}-${favorite.item_id}`} className="relative group">
                        <div className="bg-white dark:bg-gray-700 rounded-lg shadow-md overflow-hidden">
                          <div className="aspect-[2/3] overflow-hidden">
                            <img
                              src={favorite.poster_path 
                                ? tmdbService.getImageUrl(favorite.poster_path, 'w300')
                                : 'https://images.unsplash.com/photo-1489599363568-76db2c9e2a72?w=300&h=450&fit=crop'
                              }
                              alt={favorite.title}
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                const target = e.target as HTMLImageElement;
                                target.src = 'https://images.unsplash.com/photo-1489599363568-76db2c9e2a72?w=300&h=450&fit=crop';
                              }}
                            />
                          </div>
                          
                          <div className="p-3">
                            <h3 className="font-semibold text-sm line-clamp-2 mb-2">
                              {favorite.title}
                            </h3>
                            <div className="flex items-center justify-between">
                              <div className="flex items-center space-x-1">
                                {favorite.item_type === 'movie' ? (
                                  <Film className="h-3 w-3 text-blue-500" />
                                ) : (
                                  <Tv className="h-3 w-3 text-purple-500" />
                                )}
                                <span className="text-xs capitalize text-gray-600 dark:text-gray-400">
                                  {favorite.item_type}
                                </span>
                              </div>
                              <div className="flex items-center space-x-1">
                                <Star className="h-3 w-3 fill-yellow-400 text-yellow-400" />
                                <span className="text-xs text-gray-600 dark:text-gray-400">
                                  {favorite.vote_average?.toFixed(1)}
                                </span>
                              </div>
                            </div>
                            <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                              Added {formatDate(favorite.added_at)}
                            </div>
                          </div>

                          {/* Remove Button */}
                          <Button
                            variant="destructive"
                            size="sm"
                            className="absolute top-2 right-2 opacity-0 group-hover:opacity-100 transition-opacity p-1 h-auto"
                            onClick={() => handleRemoveFavorite(favorite.item_id, favorite.item_type)}
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* History Tab */}
          <TabsContent value="history">
            <Card className="shadow-lg border-0 bg-white/95 dark:bg-gray-800/95 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Calendar className="h-5 w-5 text-blue-500" />
                  <span>Recommendation History</span>
                </CardTitle>
                <CardDescription>
                  Your past emotion selections and recommendation sessions.
                </CardDescription>
              </CardHeader>
              <CardContent>
                {sessions.length === 0 ? (
                  <div className="text-center py-12 text-gray-500 dark:text-gray-400">
                    <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
                    <p>No recommendation history yet. Start by selecting your mood!</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {sessions.map((session) => (
                      <div key={session.session_id} className="border rounded-lg p-4 bg-gray-50 dark:bg-gray-700/50">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-2 sm:space-y-0">
                          <div className="space-y-2">
                            <div className="flex items-center space-x-2">
                              <Badge variant="outline" className="text-xs">
                                {formatDate(session.session_date)}
                              </Badge>
                              <Badge className="text-xs">
                                {session.recommendations_count} recommendations
                              </Badge>
                            </div>
                            <div>
                              <p className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                Emotions: {session.emotions_names}
                              </p>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          {/* Preferences Tab */}
          <TabsContent value="preferences">
            <Card className="shadow-lg border-0 bg-white/95 dark:bg-gray-800/95 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Palette className="h-5 w-5 text-purple-500" />
                  <span>Your Preferences</span>
                </CardTitle>
                <CardDescription>
                  Your likes and dislikes help us improve recommendations.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                {/* Genre Preferences */}
                <div>
                  <h3 className="text-lg font-semibold mb-3">Genre Preferences</h3>
                  {Object.keys(stats.genreStats).length === 0 ? (
                    <p className="text-gray-500 dark:text-gray-400">
                      No genre preferences recorded yet. Like or dislike some recommendations to see your patterns!
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {Object.entries(stats.genreStats)
                        .sort(([,a], [,b]) => (b.liked - b.disliked) - (a.liked - a.disliked))
                        .map(([genre, counts]) => (
                          <div key={genre} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                            <span className="font-medium text-sm">{genre}</span>
                            <div className="flex items-center space-x-2">
                              <div className="flex items-center space-x-1">
                                <ThumbsUp className="h-3 w-3 text-green-500" />
                                <span className="text-xs text-green-600">{counts.liked}</span>
                              </div>
                              <div className="flex items-center space-x-1">
                                <ThumbsDown className="h-3 w-3 text-red-500" />
                                <span className="text-xs text-red-600">{counts.disliked}</span>
                              </div>
                            </div>
                          </div>
                        ))}
                    </div>
                  )}
                </div>

                {/* Recent Activity */}
                <div>
                  <h3 className="text-lg font-semibold mb-3">Recent Activity</h3>
                  {preferences.length === 0 ? (
                    <p className="text-gray-500 dark:text-gray-400">
                      No activity yet. Start rating some recommendations!
                    </p>
                  ) : (
                    <div className="space-y-2 max-h-60 overflow-y-auto">
                      {preferences.slice(0, 10).map((pref, index) => (
                        <div key={index} className="flex items-center justify-between p-2 bg-gray-50 dark:bg-gray-700/50 rounded text-sm">
                          <div className="flex items-center space-x-2">
                            {pref.feedback_type === 'liked' ? (
                              <ThumbsUp className="h-3 w-3 text-green-500" />
                            ) : (
                              <ThumbsDown className="h-3 w-3 text-red-500" />
                            )}
                            <span className="capitalize">{pref.feedback_type}</span>
                            <span className="text-gray-600 dark:text-gray-400">
                              {pref.item_type === 'movie' ? 'Movie' : 'TV Show'}
                            </span>
                            {pref.genre && (
                              <Badge variant="outline" className="text-xs">
                                {pref.genre}
                              </Badge>
                            )}
                          </div>
                          <span className="text-xs text-gray-500">
                            {formatDate(pref.timestamp)}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}