import { Emotion } from '@/types';

export const EMOTIONS: Emotion[] = [
  { id: 'admiration', name: 'Admiration', color: '#ADD8E6' },
  { id: 'adoration', name: 'Adoration', color: '#FFB6C1' },
  { id: 'aesthetic-appreciation', name: 'Aesthetic Appreciation', color: '#DDA0DD' },
  { id: 'amusement', name: 'Amusement', color: '#F0E68C' },
  { id: 'anger', name: 'Anger', color: '#FF0000' },
  { id: 'anxiety', name: 'Anxiety', color: '#8B0000' },
  { id: 'awe', name: 'Awe', color: '#4B0082' },
  { id: 'awkwardness', name: 'Awkwardness', color: '#DDA0DD' },
  { id: 'boredom', name: 'Boredom', color: '#808080' },
  { id: 'calmness', name: 'Calmness', color: '#B3CEE5' },
  { id: 'confusion', name: 'Confusion', color: '#D4ABAB' },
  { id: 'craving', name: 'Craving', color: '#FF8C00' },
  { id: 'disgust', name: 'Disgust', color: '#556B2F' },
  { id: 'empathic-pain', name: 'Empathic Pain', color: '#8B0000' },
  { id: 'entrancement', name: 'Entrancement', color: '#8A2BE2' },
  { id: 'excitement', name: 'Excitement', color: '#FF4500' },
  { id: 'fear', name: 'Fear', color: '#000000' },
  { id: 'horror', name: 'Horror', color: '#2F0B3A' },
  { id: 'interest', name: 'Interest', color: '#808000' },
  { id: 'joy', name: 'Joy', color: '#FFD700' },
  { id: 'nostalgia', name: 'Nostalgia', color: '#CD853F' },
  { id: 'relief', name: 'Relief', color: '#90EE90' },
  { id: 'romance', name: 'Romance', color: '#FF69B4' },
  { id: 'sadness', name: 'Sadness', color: '#4682B4' },
  { id: 'satisfaction', name: 'Satisfaction', color: '#228B22' },
  { id: 'sexual-desire', name: 'Sexual Desire', color: '#DC143C' },
  { id: 'surprise', name: 'Surprise', color: '#FFFF00' }
];

// Emotion to genre mapping for TMDB genres
export const EMOTION_GENRE_MAPPING: Record<string, number[]> = {
  'joy': [35, 16, 10402, 10751, 10749], // Comedy, Animation, Music, Family, Romance
  'admiration': [99, 18, 36], // Documentary, Drama, History
  'awe': [878, 14, 12], // Science Fiction, Fantasy, Adventure
  'excitement': [28, 53, 12, 878], // Action, Thriller, Adventure, Science Fiction
  'interest': [9648, 99, 878], // Mystery, Documentary, Science Fiction
  'calmness': [18, 99], // Drama, Documentary
  'relief': [53, 27, 28], // Thriller, Horror, Action
  'satisfaction': [35, 10749, 18, 28], // Comedy, Romance, Drama, Action
  'entrancement': [14, 878, 16, 10402], // Fantasy, Science Fiction, Animation, Music
  'romance': [10749, 35], // Romance, Comedy
  'sadness': [18, 10752, 99], // Drama, War, Documentary
  'fear': [27, 53, 878], // Horror, Thriller, Science Fiction
  'disgust': [27, 80], // Horror, Crime
  'anger': [28, 80, 18], // Action, Crime, Drama
  'anxiety': [53, 27, 9648], // Thriller, Horror, Mystery
  'awkwardness': [35, 18], // Comedy, Drama
  'confusion': [9648, 878, 53], // Mystery, Science Fiction, Thriller
  'craving': [10749, 18], // Romance, Drama
  'empathic-pain': [18, 10752, 99], // Drama, War, Documentary
  'surprise': [53, 27, 9648, 35, 28], // Thriller, Horror, Mystery, Comedy, Action
  'nostalgia': [18, 10751, 35], // Drama, Family, Comedy
  'sexual-desire': [10749, 18], // Romance, Drama
  'boredom': [35, 28, 12], // Comedy, Action, Adventure
  'aesthetic-appreciation': [16, 99, 18], // Animation, Documentary, Drama
  'amusement': [35, 16, 10751], // Comedy, Animation, Family
  'adoration': [10749, 18, 10751], // Romance, Drama, Family
  'horror': [27, 53] // Horror, Thriller
};

// Emotion to book subject mapping for Open Library
export const EMOTION_BOOK_SUBJECT_MAPPING: Record<string, string[]> = {
  'interest': ['Fiction', 'Fantasy', 'Science Fiction', 'Mystery', 'Biography', 'Autobiography', 'History', 'Self-Help', 'Philosophy', 'Psychology', 'True Crime', 'Travel', 'Cooking', 'Art', 'Science', 'Technology', 'Business', 'Religion', 'Politics'],
  'satisfaction': ['Fiction', 'Romance', 'Self-Help', 'Psychology', 'Religion'],
  'sadness': ['Fiction', 'Historical Fiction', 'Biography', 'Autobiography', 'History', 'Poetry', 'Young Adult'],
  'joy': ['Fiction', 'Romance', 'Biography', 'Autobiography', 'Children', 'Poetry', 'Young Adult', 'Humor', 'Politics'],
  'awe': ['Fantasy', 'Science Fiction', 'Philosophy', 'Art', 'Science', 'Technology', 'Religion', 'Poetry'],
  'excitement': ['Fantasy', 'Mystery', 'Thriller', 'Romance', 'Travel', 'Science', 'Technology', 'Business', 'Young Adult', 'Humor'],
  'entrancement': ['Fantasy', 'Science Fiction'],
  'fear': ['Science Fiction', 'Thriller', 'Horror', 'True Crime', 'Anxiety'],
  'anxiety': ['Science Fiction', 'Mystery', 'Thriller', 'Horror', 'True Crime', 'Young Adult', 'Business'],
  'confusion': ['Science Fiction', 'Philosophy', 'Psychology'],
  'relief': ['Thriller', 'Self-Help', 'Politics'],
  'romance': ['Romance', 'Poetry', 'Young Adult'],
  'craving': ['Romance'],
  'admiration': ['Historical Fiction', 'Biography', 'Autobiography', 'History', 'Art', 'Poetry'],
  'empathic-pain': ['Historical Fiction', 'Biography', 'Autobiography', 'History', 'Politics'],
  'calmness': ['Philosophy', 'Psychology', 'Art', 'Poetry', 'Children', 'Religion'],
  'disgust': ['Horror', 'True Crime', 'Politics'],
  'anger': ['Politics'],
  'surprise': ['Young Adult'],
  'nostalgia': ['Poetry'],
  'embarrassment': ['Humor', 'Young Adult'],
  'awkwardness': ['Humor', 'Young Adult'],
  'sexual-desire': ['Romance'],
  'boredom': [], // Will use fallback
  'aesthetic-appreciation': ['Art'],
  'amusement': ['Children', 'Humor'],
  'adoration': ['Children'],
  'horror': ['Horror']
};

// Emotion similarity mapping for fallback recommendations
export const EMOTION_SIMILARITY: Record<string, string[]> = {
  'joy': ['amusement', 'satisfaction', 'excitement', 'romance'],
  'admiration': ['awe', 'satisfaction', 'aesthetic-appreciation'],
  'awe': ['admiration', 'surprise', 'entrancement'],
  'excitement': ['joy', 'surprise', 'anticipation'],
  'interest': ['curiosity', 'surprise', 'confusion'],
  'calmness': ['relief', 'satisfaction', 'peace'],
  'relief': ['calmness', 'satisfaction', 'joy'],
  'satisfaction': ['joy', 'relief', 'contentment'],
  'entrancement': ['awe', 'aesthetic-appreciation', 'fascination'],
  'romance': ['joy', 'adoration', 'sexual-desire'],
  'sadness': ['empathic-pain', 'nostalgia', 'melancholy'],
  'fear': ['anxiety', 'horror', 'worry'],
  'disgust': ['anger', 'revulsion'],
  'anger': ['disgust', 'frustration', 'rage'],
  'anxiety': ['fear', 'worry', 'nervousness'],
  'awkwardness': ['embarrassment', 'discomfort'],
  'confusion': ['perplexity', 'uncertainty'],
  'craving': ['desire', 'longing', 'sexual-desire'],
  'empathic-pain': ['sadness', 'sympathy', 'compassion'],
  'surprise': ['amazement', 'shock', 'excitement'],
  'nostalgia': ['sadness', 'longing', 'wistfulness'],
  'sexual-desire': ['craving', 'romance', 'passion'],
  'boredom': ['restlessness', 'dissatisfaction'],
  'aesthetic-appreciation': ['admiration', 'beauty', 'entrancement'],
  'amusement': ['joy', 'entertainment', 'humor'],
  'adoration': ['love', 'romance', 'devotion'],
  'horror': ['fear', 'terror', 'dread']
};

// Fallback popular genres when no emotion mapping works
export const FALLBACK_GENRES = [35, 28, 18, 53, 12]; // Comedy, Action, Drama, Thriller, Adventure

// Fallback popular book subjects when no emotion mapping works
export const FALLBACK_BOOK_SUBJECTS = ['Fiction', 'Romance', 'Mystery', 'Science Fiction', 'Fantasy'];