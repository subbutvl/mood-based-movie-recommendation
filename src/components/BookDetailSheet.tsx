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
  Users, 
  ExternalLink, 
  BookOpen,
  Globe,
  Building,
  FileText,
  Download,
  Eye
} from 'lucide-react';
import { OpenLibraryService } from '@/services/openLibraryService';
import { Recommendation } from '@/types';

interface BookDetails {
  key: string;
  title: string;
  description?: string | { value: string };
  covers?: number[];
  authors?: Array<{
    author: {
      key: string;
    };
    type: {
      key: string;
    };
  }>;
  subjects?: string[];
  subject_places?: string[];
  subject_people?: string[];
  subject_times?: string[];
  publishers?: string[];
  publish_date?: string;
  number_of_pages?: number;
  languages?: Array<{
    key: string;
  }>;
  isbn_10?: string[];
  isbn_13?: string[];
  oclc_numbers?: string[];
  lc_classifications?: string[];
  dewey_decimal_class?: string[];
  works?: Array<{
    key: string;
  }>;
  edition_count?: number;
  first_publish_date?: string;
  latest_revision?: number;
  revision?: number;
}

interface AuthorDetails {
  name: string;
  bio?: string | { value: string };
  birth_date?: string;
  death_date?: string;
  wikipedia?: string;
}

interface BookDetailSheetProps {
  recommendation: Recommendation | null;
  isOpen: boolean;
  onClose: () => void;
}

export function BookDetailSheet({ recommendation, isOpen, onClose }: BookDetailSheetProps) {
  const [details, setDetails] = useState<BookDetails | null>(null);
  const [authors, setAuthors] = useState<AuthorDetails[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>('');

  const openLibraryService = OpenLibraryService.getInstance();

  useEffect(() => {
    if (recommendation && isOpen) {
      fetchBookDetails();
    }
  }, [recommendation, isOpen]);

  const fetchBookDetails = async () => {
    if (!recommendation) return;

    setLoading(true);
    setError('');

    try {
      // Fetch book details
      const bookKey = recommendation.id as string;
      const detailsResponse = await fetch(`https://openlibrary.org${bookKey}.json`);
      
      if (!detailsResponse.ok) {
        throw new Error('Failed to fetch book details');
      }
      
      const detailsData = await detailsResponse.json();
      setDetails(detailsData);

      // Fetch author details if available
      if (detailsData.authors && detailsData.authors.length > 0) {
        const authorPromises = detailsData.authors.slice(0, 3).map(async (authorRef: any) => {
          try {
            const authorResponse = await fetch(`https://openlibrary.org${authorRef.author.key}.json`);
            if (authorResponse.ok) {
              return await authorResponse.json();
            }
            return null;
          } catch {
            return null;
          }
        });

        const authorResults = await Promise.all(authorPromises);
        setAuthors(authorResults.filter(Boolean));
      }

    } catch (err) {
      console.error('Error fetching book details:', err);
      setError(err instanceof Error ? err.message : 'Failed to load book details');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString: string) => {
    try {
      return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      });
    } catch {
      return dateString;
    }
  };

  const getDescription = (desc: string | { value: string } | undefined): string => {
    if (!desc) return '';
    if (typeof desc === 'string') return desc;
    if (typeof desc === 'object' && desc.value) return desc.value;
    return '';
  };

  const getBio = (bio: string | { value: string } | undefined): string => {
    return getDescription(bio);
  };

  const openOpenLibraryPage = () => {
    if (recommendation) {
      const openLibraryUrl = openLibraryService.getBookUrl(recommendation.id as string);
      window.open(openLibraryUrl, '_blank', 'noopener,noreferrer');
    }
  };

  const openAuthorPage = (authorKey: string) => {
    window.open(`https://openlibrary.org${authorKey}`, '_blank', 'noopener,noreferrer');
  };

  if (!recommendation) return null;

  const coverUrl = recommendation.poster_path || 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=300&h=450&fit=crop';

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent className="w-full sm:max-w-2xl overflow-hidden p-0">
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="p-6 pb-0">
            <SheetHeader>
              <SheetTitle className="text-xl font-bold text-left">
                {recommendation.title}
              </SheetTitle>
              {recommendation.authors && (
                <SheetDescription className="text-left">
                  by {recommendation.authors}
                </SheetDescription>
              )}
            </SheetHeader>
          </div>

          {/* Content */}
          <ScrollArea className="flex-1">
            <div className="p-6 space-y-6">
              {loading && (
                <div className="flex items-center justify-center py-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
                  <span className="ml-2">Loading book details...</span>
                </div>
              )}

              {error && (
                <div className="text-center py-8 text-red-500">
                  <p>{error}</p>
                  <Button variant="outline" onClick={fetchBookDetails} className="mt-2">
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
                        src={coverUrl}
                        alt={recommendation.title}
                        className="w-32 h-48 object-cover rounded-lg shadow-lg"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.src = 'https://images.unsplash.com/photo-1481627834876-b7833e8f5570?w=300&h=450&fit=crop';
                        }}
                      />
                    </div>

                    <div className="flex-1 space-y-3">
                      {/* Rating and Type */}
                      <div className="flex items-center space-x-4">
                        <div className="flex items-center space-x-1">
                          <Star className="h-4 w-4 fill-yellow-400 text-yellow-400" />
                          <span className="font-semibold">{recommendation.vote_average?.toFixed(1) || 'N/A'}</span>
                          <span className="text-sm text-gray-500">(Community Rating)</span>
                        </div>
                        <Badge variant="secondary">
                          <BookOpen className="h-3 w-3 mr-1" />
                          Book
                        </Badge>
                      </div>

                      {/* Publication Info */}
                      <div className="space-y-2">
                        {(details.first_publish_date || recommendation.publish_year) && (
                          <div className="flex items-center space-x-2">
                            <Calendar className="h-4 w-4 text-gray-500" />
                            <span className="text-sm">
                              First Published: {details.first_publish_date || recommendation.publish_year}
                            </span>
                          </div>
                        )}

                        {details.number_of_pages && (
                          <div className="flex items-center space-x-2">
                            <FileText className="h-4 w-4 text-gray-500" />
                            <span className="text-sm">{details.number_of_pages} pages</span>
                          </div>
                        )}

                        {details.publishers && details.publishers.length > 0 && (
                          <div className="flex items-center space-x-2">
                            <Building className="h-4 w-4 text-gray-500" />
                            <span className="text-sm">{details.publishers.slice(0, 2).join(', ')}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Description */}
                  {getDescription(details.description) && (
                    <div>
                      <h3 className="font-semibold mb-2">Description</h3>
                      <p className="text-sm leading-relaxed text-gray-700 dark:text-gray-300">
                        {getDescription(details.description)}
                      </p>
                    </div>
                  )}

                  {/* Subjects */}
                  {(details.subjects?.length > 0 || recommendation.subjects?.length > 0) && (
                    <div>
                      <h3 className="font-semibold mb-2">Subjects</h3>
                      <div className="flex flex-wrap gap-2">
                        {(details.subjects || recommendation.subjects || []).slice(0, 10).map((subject, index) => (
                          <Badge key={index} variant="outline">
                            {subject}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Authors */}
                  {authors.length > 0 && (
                    <div>
                      <h3 className="font-semibold mb-3 flex items-center">
                        <Users className="h-4 w-4 mr-2" />
                        Author{authors.length > 1 ? 's' : ''}
                      </h3>
                      <div className="space-y-3">
                        {authors.map((author, index) => (
                          <div key={index} className="border rounded-lg p-3">
                            <div className="flex items-center justify-between mb-2">
                              <h4 className="font-medium">{author.name}</h4>
                              {details.authors && details.authors[index] && (
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => openAuthorPage(details.authors![index].author.key)}
                                  className="text-xs"
                                >
                                  <ExternalLink className="h-3 w-3 mr-1" />
                                  View
                                </Button>
                              )}
                            </div>
                            {(author.birth_date || author.death_date) && (
                              <p className="text-xs text-gray-500 mb-2">
                                {author.birth_date && formatDate(author.birth_date)}
                                {author.birth_date && author.death_date && ' - '}
                                {author.death_date && formatDate(author.death_date)}
                              </p>
                            )}
                            {getBio(author.bio) && (
                              <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-3">
                                {getBio(author.bio)}
                              </p>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Additional Details */}
                  {(details.isbn_13?.length > 0 || details.isbn_10?.length > 0 || details.languages?.length > 0) && (
                    <div>
                      <h3 className="font-semibold mb-3">Publication Details</h3>
                      <div className="space-y-2 text-sm">
                        {details.isbn_13 && details.isbn_13.length > 0 && (
                          <div className="flex justify-between">
                            <span className="text-gray-500">ISBN-13:</span>
                            <span className="font-mono">{details.isbn_13[0]}</span>
                          </div>
                        )}
                        {details.isbn_10 && details.isbn_10.length > 0 && (
                          <div className="flex justify-between">
                            <span className="text-gray-500">ISBN-10:</span>
                            <span className="font-mono">{details.isbn_10[0]}</span>
                          </div>
                        )}
                        {details.languages && details.languages.length > 0 && (
                          <div className="flex justify-between">
                            <span className="text-gray-500">Language:</span>
                            <span>{details.languages[0].key.replace('/languages/', '').toUpperCase()}</span>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Subject Places/People/Times */}
                  {(details.subject_places?.length > 0 || details.subject_people?.length > 0 || details.subject_times?.length > 0) && (
                    <div>
                      <h3 className="font-semibold mb-3">Related Topics</h3>
                      <div className="space-y-3">
                        {details.subject_places && details.subject_places.length > 0 && (
                          <div>
                            <h4 className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">Places:</h4>
                            <div className="flex flex-wrap gap-1">
                              {details.subject_places.slice(0, 5).map((place, index) => (
                                <Badge key={index} variant="outline" className="text-xs">
                                  {place}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}
                        
                        {details.subject_people && details.subject_people.length > 0 && (
                          <div>
                            <h4 className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">People:</h4>
                            <div className="flex flex-wrap gap-1">
                              {details.subject_people.slice(0, 5).map((person, index) => (
                                <Badge key={index} variant="outline" className="text-xs">
                                  {person}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}
                        
                        {details.subject_times && details.subject_times.length > 0 && (
                          <div>
                            <h4 className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-1">Time Periods:</h4>
                            <div className="flex flex-wrap gap-1">
                              {details.subject_times.slice(0, 5).map((time, index) => (
                                <Badge key={index} variant="outline" className="text-xs">
                                  {time}
                                </Badge>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  )}

                  <Separator />

                  {/* Action Buttons */}
                  <div className="space-y-3">
                    <Button onClick={openOpenLibraryPage} className="w-full" variant="default">
                      <ExternalLink className="h-4 w-4 mr-2" />
                      View Full Details on Open Library
                    </Button>

                    <p className="text-xs text-gray-500 text-center">
                      Data provided by Open Library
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