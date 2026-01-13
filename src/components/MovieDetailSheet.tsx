import { useState, useEffect } from 'react';
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
} from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { 
  Calendar, 
  Star, 
  Clock, 
  Users, 
  ExternalLink, 
  Play,
  Award,
  Globe,
  DollarSign,
  Building
} from 'lucide-react';
import { TMDBService } from '@/services/tmdbService';
import { Recommendation } from '@/types';

interface MovieDetails {
  id: number;
  title: string;
  overview: string;
  poster_path: string;
  backdrop_path: string;
  release_date: string;
  vote_average: number;
  vote_count: number;
  runtime: number;
  budget: number;
  revenue: number;
  genres: Array<{ id: number; name: string }>;
  production_companies: Array<{ id: number; name: string; logo_path: string }>;
  production_countries: Array<{ iso_3166_1: string; name: string }>;
  spoken_languages: Array<{ iso_639_1: string; name: string }>;
  status: string;
  tagline: string;
  adult: boolean;
  homepage: string;
  imdb_id: string;
  popularity: number;
}

interface TVShowDetails {
  id: number;
  name: string;
  overview: string;
  poster_path: string;
  backdrop_path: string;
  first_air_date: string;
  last_air_date: string;
  vote_average: number;
  vote_count: number;
  episode_run_time: number[];
  number_of_episodes: number;
  number_of_seasons: number;
  genres: Array<{ id: number; name: string }>;
  production_companies: Array<{ id: number; name: string; logo_path: string }>;
  production_countries: Array<{ iso_3166_1: string; name: string }>;
  spoken_languages: Array<{ iso_639_1: string; name: string }>;
  status: string;
  tagline: string;
  adult: boolean;
  homepage: string;
  popularity: number;
  in_production: boolean;
  type: string;
}

interface Cast {
  id: number;
  name: string;
  character: string;
  profile_path: string;
  popularity: number;
  order: number;
}

interface Crew {
  id: number;
  name: string;
  job: string;
  department: string;
  profile_path: string;
  popularity: number;
}

interface MovieDetailSheetProps {
  recommendation: Recommendation | null;
  isOpen: boolean;
  onClose: () => void;
}

export function MovieDetailSheet({ recommendation, isOpen, onClose }: MovieDetailSheetProps) {
  const [details, setDetails] = useState<MovieDetails | TVShowDetails | null>(null);
  const [cast, setCast] = useState<Cast[]>([]);
  const [crew, setCrew] = useState<Crew[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>('');

  const tmdbService = TMDBService.getInstance();

  useEffect(() => {
    if (recommendation && isOpen) {
      fetchMovieDetails();
    }
  }, [recommendation, isOpen]);

  const fetchMovieDetails = async () => {
    if (!recommendation) return;

    setLoading(true);
    setError('');

    try {
      // Fetch detailed information
      const detailsResponse = await fetch(
        `https://api.themoviedb.org/3/${recommendation.type}/${recommendation.id}?api_key=09e25cfb2f9ddcdb0e30281372e31cba`
      );
      
      if (!detailsResponse.ok) {
        throw new Error('Failed to fetch movie details');
      }
      
      const detailsData = await detailsResponse.json();
      setDetails(detailsData);

      // Fetch cast and crew
      const creditsResponse = await fetch(
        `https://api.themoviedb.org/3/${recommendation.type}/${recommendation.id}/credits?api_key=09e25cfb2f9ddcdb0e30281372e31cba`
      );
      
      if (creditsResponse.ok) {
        const creditsData = await creditsResponse.json();
        setCast(creditsData.cast?.slice(0, 8) || []); // Top 8 cast members
        setCrew(creditsData.crew?.filter(member => 
          ['Director', 'Producer', 'Executive Producer', 'Writer', 'Screenplay'].includes(member.job)
        ).slice(0, 6) || []); // Key crew members
      }

    } catch (err) {
      console.error('Error fetching movie details:', err);
      setError(err instanceof Error ? err.message : 'Failed to load movie details');
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);
  };

  const formatRuntime = (minutes: number) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const openTMDBPage = () => {
    if (recommendation) {
      const tmdbUrl = `https://www.themoviedb.org/${recommendation.type}/${recommendation.id}`;
      window.open(tmdbUrl, '_blank', 'noopener,noreferrer');
    }
  };

  const openHomepage = () => {
    if (details && 'homepage' in details && details.homepage) {
      window.open(details.homepage, '_blank', 'noopener,noreferrer');
    }
  };

  if (!recommendation) return null;

  const isMovie = recommendation.type === 'movie';
  const backdropUrl = details?.backdrop_path 
    ? tmdbService.getImageUrl(details.backdrop_path, 'w1280')
    : null;

  const movieTitle = isMovie ? (details as MovieDetails)?.title : (details as TVShowDetails)?.name;
  const displayTitle = movieTitle || recommendation.title;

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent className="w-full sm:max-w-2xl overflow-hidden p-0">
        <div className="flex flex-col h-full">
          {/* Backdrop Header or Regular Header */}
          {backdropUrl ? (
            <div 
              className="relative h-48 bg-cover bg-center"
              style={{ backgroundImage: `url(${backdropUrl})` }}
            >
              <div className="absolute inset-0 bg-black/60" />
              <div className="absolute bottom-4 left-4 right-4">
                <SheetHeader>
                  <SheetTitle className="text-white text-xl font-bold text-left">
                    {displayTitle}
                  </SheetTitle>
                  {details?.tagline && (
                    <SheetDescription className="text-gray-200 text-left">
                      {details.tagline}
                    </SheetDescription>
                  )}
                </SheetHeader>
              </div>
            </div>
          ) : (
            <div className="p-6 pb-0">
              <SheetHeader>
                <SheetTitle className="text-xl font-bold text-left">
                  {displayTitle}
                </SheetTitle>
                {details?.tagline && (
                  <SheetDescription className="text-left">
                    {details.tagline}
                  </SheetDescription>
                )}
              </SheetHeader>
            </div>
          )}

          {/* Content */}
          <ScrollArea className="flex-1">
            <div className="p-6 space-y-6">
              {loading && (
                <div className="flex items-center justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                  <span className="ml-2">Loading details...</span>
                </div>
              )}

              {error && (
                <div className="text-center py-8 text-red-500">
                  <p>{error}</p>
                  <Button variant="outline" onClick={fetchMovieDetails} className="mt-2">
                    Try Again
                  </Button>
                </div>
              )}

              {details && !loading && (
                <>
                  {/* Basic Info */}
                  <div className="flex flex-col sm:flex-row gap-4">
                    <div className="flex-shrink-0">
                      <img
                        src={recommendation.poster_path 
                          ? tmdbService.getImageUrl(recommendation.poster_path, 'w300')
                          : 'https://images.unsplash.com/photo-1489599363568-76db2c9e2a72?w=300&h=450&fit=crop'
                        }
                        alt={recommendation.title}
                        className="w-32 h-48 object-cover rounded-lg shadow-lg"
                      />
                    </div>

                    <div className="flex-1 space-y-3">
                      {/* Rating and Year */}
                      <div className="flex items-center space-x-4">
                        <div className="flex items-center space-x-1">
                          <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                          <span className="font-semibold">{details.vote_average.toFixed(1)}</span>
                          <span className="text-sm text-gray-500">({details.vote_count.toLocaleString()} votes)</span>
                        </div>
                        <Badge variant="secondary">
                          {recommendation.type === 'movie' ? 'Movie' : 'TV Show'}
                        </Badge>
                      </div>

                      {/* Release Date and Runtime */}
                      <div className="space-y-2">
                        <div className="flex items-center space-x-2">
                          <Calendar className="h-4 w-4 text-gray-500" />
                          <span className="text-sm">
                            {isMovie 
                              ? formatDate((details as MovieDetails).release_date)
                              : `${formatDate((details as TVShowDetails).first_air_date)} - ${
                                  (details as TVShowDetails).last_air_date ? formatDate((details as TVShowDetails).last_air_date) : 'Ongoing'
                                }`
                            }
                          </span>
                        </div>

                        {isMovie ? (
                          (details as MovieDetails).runtime && (
                            <div className="flex items-center space-x-2">
                              <Clock className="h-4 w-4 text-gray-500" />
                              <span className="text-sm">{formatRuntime((details as MovieDetails).runtime)}</span>
                            </div>
                          )
                        ) : (
                          <div className="space-y-1">
                            <div className="flex items-center space-x-2">
                              <Clock className="h-4 w-4 text-gray-500" />
                              <span className="text-sm">
                                {(details as TVShowDetails).number_of_seasons} Season{(details as TVShowDetails).number_of_seasons !== 1 ? 's' : ''}, {(details as TVShowDetails).number_of_episodes} Episodes
                              </span>
                            </div>
                            {(details as TVShowDetails).episode_run_time?.length > 0 && (
                              <div className="flex items-center space-x-2">
                                <span className="text-sm text-gray-500 ml-6">
                                  ~{(details as TVShowDetails).episode_run_time[0]} min per episode
                                </span>
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      {/* Status */}
                      <div className="flex items-center space-x-2">
                        <Award className="h-4 w-4 text-gray-500" />
                        <span className="text-sm">{details.status}</span>
                      </div>
                    </div>
                  </div>

                  {/* Genres */}
                  {details.genres?.length > 0 && (
                    <div>
                      <h3 className="font-semibold mb-2">Genres</h3>
                      <div className="flex flex-wrap gap-2">
                        {details.genres.map((genre) => (
                          <Badge key={genre.id} variant="outline">
                            {genre.name}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Overview */}
                  {details.overview && (
                    <div>
                      <h3 className="font-semibold mb-2">Overview</h3>
                      <p className="text-sm leading-relaxed text-gray-700 dark:text-gray-300">
                        {details.overview}
                      </p>
                    </div>
                  )}

                  {/* Cast */}
                  {cast.length > 0 && (
                    <div>
                      <h3 className="font-semibold mb-3 flex items-center">
                        <Users className="h-4 w-4 mr-2" />
                        Cast
                      </h3>
                      <div className="grid grid-cols-2 gap-3">
                        {cast.map((actor) => (
                          <div key={actor.id} className="flex items-center space-x-3">
                            <div className="w-10 h-10 rounded-full overflow-hidden bg-gray-200 flex-shrink-0">
                              {actor.profile_path ? (
                                <img
                                  src={tmdbService.getImageUrl(actor.profile_path, 'w185')}
                                  alt={actor.name}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <div className="w-full h-full flex items-center justify-center">
                                  <Users className="h-4 w-4 text-gray-400" />
                                </div>
                              )}
                            </div>
                            <div className="min-w-0 flex-1">
                              <p className="text-sm font-medium truncate">{actor.name}</p>
                              <p className="text-xs text-gray-500 truncate">{actor.character}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Key Crew */}
                  {crew.length > 0 && (
                    <div>
                      <h3 className="font-semibold mb-3">Key Crew</h3>
                      <div className="grid grid-cols-1 gap-2">
                        {crew.map((member, index) => (
                          <div key={index} className="flex justify-between items-center">
                            <span className="text-sm font-medium">{member.name}</span>
                            <span className="text-xs text-gray-500">{member.job}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Production Info */}
                  {isMovie && (details as MovieDetails).budget > 0 && (
                    <div>
                      <h3 className="font-semibold mb-3">Production</h3>
                      <div className="space-y-2">
                        {(details as MovieDetails).budget > 0 && (
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-2">
                              <DollarSign className="h-4 w-4 text-gray-500" />
                              <span className="text-sm">Budget</span>
                            </div>
                            <span className="text-sm font-medium">
                              {formatCurrency((details as MovieDetails).budget)}
                            </span>
                          </div>
                        )}
                        {(details as MovieDetails).revenue > 0 && (
                          <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-2">
                              <Award className="h-4 w-4 text-gray-500" />
                              <span className="text-sm">Revenue</span>
                            </div>
                            <span className="text-sm font-medium">
                              {formatCurrency((details as MovieDetails).revenue)}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Production Companies */}
                  {details.production_companies?.length > 0 && (
                    <div>
                      <h3 className="font-semibold mb-3 flex items-center">
                        <Building className="h-4 w-4 mr-2" />
                        Production Companies
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {details.production_companies.slice(0, 4).map((company) => (
                          <Badge key={company.id} variant="outline" className="text-xs">
                            {company.name}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Languages and Countries */}
                  {(details.spoken_languages?.length > 0 || details.production_countries?.length > 0) && (
                    <div>
                      <h3 className="font-semibold mb-3 flex items-center">
                        <Globe className="h-4 w-4 mr-2" />
                        Languages & Countries
                      </h3>
                      <div className="space-y-2">
                        {details.spoken_languages?.length > 0 && (
                          <div>
                            <span className="text-sm text-gray-500">Languages: </span>
                            <span className="text-sm">
                              {details.spoken_languages.map(lang => lang.name).join(', ')}
                            </span>
                          </div>
                        )}
                        {details.production_countries?.length > 0 && (
                          <div>
                            <span className="text-sm text-gray-500">Countries: </span>
                            <span className="text-sm">
                              {details.production_countries.map(country => country.name).join(', ')}
                            </span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  <Separator />

                  {/* Action Buttons */}
                  <div className="space-y-3">
                    <Button onClick={openTMDBPage} className="w-full" variant="default">
                      <ExternalLink className="h-4 w-4 mr-2" />
                      View Full Details on TMDB
                    </Button>

                    {details.homepage && (
                      <Button onClick={openHomepage} className="w-full" variant="outline">
                        <Globe className="h-4 w-4 mr-2" />
                        Official Website
                      </Button>
                    )}

                    <p className="text-xs text-gray-500 text-center">
                      Data provided by The Movie Database (TMDB)
                    </p>
                  </div>
                </>
              )}
            </div>
          </ScrollArea>
        </div>
      </SheetContent>
    </Sheet>
  );
}