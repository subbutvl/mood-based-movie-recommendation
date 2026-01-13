export interface Emotion {
  id: string;
  name: string;
  color: string;
  selected?: boolean;
}

export interface Movie {
  id: number;
  title: string;
  overview: string;
  poster_path: string;
  release_date: string;
  vote_average: number;
  genre_ids: number[];
}

export interface TVShow {
  id: number;
  name: string;
  overview: string;
  poster_path: string;
  first_air_date: string;
  vote_average: number;
  genre_ids: number[];
}

export interface Book {
  key: string;
  title: string;
  authors?: Array<{
    name: string;
    key: string;
  }>;
  first_publish_year?: number;
  cover_id?: number;
  cover_edition_key?: string;
  subject?: string[];
  ia_loaded_id?: string[];
  ia_box_id?: string[];
  printdisabled_s?: string;
  lending_edition_s?: string;
  edition_count?: number;
  has_fulltext?: boolean;
  public_scan_b?: boolean;
  readinglog_count?: number;
  want_to_read_count?: number;
  currently_reading_count?: number;
  already_read_count?: number;
  publisher?: string[];
  language?: string[];
  publisher_facet?: string[];
  subject_facet?: string[];
  person_facet?: string[];
  place_facet?: string[];
  time_facet?: string[];
}

export interface Recommendation {
  id: number | string;
  title: string;
  overview: string;
  poster_path: string;
  release_date: string;
  vote_average: number;
  type: 'movie' | 'tv' | 'book';
  genre_ids?: number[];
  // Book-specific fields
  authors?: string;
  publish_year?: number;
  subjects?: string[];
  // Random content flag
  isRandomFiller?: boolean;
}

export interface UserPreference {
  user_id: string;
  genre: string;
  emotion: string;
  item_id: number | string;
  item_type: 'movie' | 'tv' | 'book';
  feedback_type: 'liked' | 'disliked';
  timestamp: string;
}

export interface TMDBGenre {
  id: number;
  name: string;
}

// New types for user account system
export interface User {
  user_id: string;
  username: string;
  created_at: string;
}

export interface UserSession {
  session_id: string;
  user_id: string;
  emotions_selected: string; // JSON string of emotion IDs
  emotions_names: string; // Display names
  session_date: string;
  recommendations_count: number;
}

export interface UserRecommendation {
  recommendation_id: string;
  session_id: string;
  user_id: string;
  item_id: number | string;
  item_type: 'movie' | 'tv' | 'book';
  title: string;
  poster_path: string;
  genres: string;
  vote_average: number;
  recommended_at: string;
}

export interface UserFavorite {
  favorite_id: string;
  user_id: string;
  item_id: number | string;
  item_type: 'movie' | 'tv' | 'book';
  title: string;
  poster_path: string;
  vote_average: number;
  added_at: string;
}