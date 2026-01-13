# 🎬 Mood Movies - AI-Powered Movie & TV Show Recommendations

[![React](https://img.shields.io/badge/React-18.3.1-blue.svg)](https://reactjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.5.3-blue.svg)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind%20CSS-3.4.13-38B2AC.svg)](https://tailwindcss.com/)
[![Vite](https://img.shields.io/badge/Vite-5.4.8-646CFF.svg)](https://vitejs.dev/)

> Discover your next favorite movie or TV show based on your current mood with our intelligent recommendation engine.

## 🌟 Features

### 🎭 **Emotion-Based Recommendations**
- **27 Unique Emotions**: Select from a comprehensive range of emotions that describe your current state
- **Smart Genre Mapping**: Each emotion is mapped to specific movie genres using TMDB data
- **Weighted Algorithm**: Advanced recommendation system that distributes content based on emotion frequency

### 🎯 **Intelligent Recommendation System**
- **10 Movies + 5 TV Shows**: Carefully curated recommendations per session
- **Weighted Genre Distribution**: Movies allocated proportionally based on selected emotions
- **Quality Filtering**: Only shows content with minimum vote counts for quality assurance
- **Variety Control**: Random page selection and sorting for diverse results

### 👤 **User Account System**
- **Persistent Storage**: SQLite-based local storage for user data
- **Session Tracking**: Complete history of emotion selections and recommendations
- **Favorites Management**: Save up to 10 favorite movies/TV shows
- **Preference Learning**: Like/dislike system that improves future recommendations

### 🎨 **Modern UI/UX**
- **Dark/Light Theme**: System-aware theme switching
- **Responsive Design**: Optimized for mobile, tablet, and desktop
- **Beautiful Animations**: Smooth transitions and micro-interactions
- **Accessibility**: WCAG compliant design patterns

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- npm or yarn
- TMDB API Key (free from [themoviedb.org](https://www.themoviedb.org/settings/api))

### Installation

```bash
# Clone the repository
git clone https://github.com/your-username/mood-movies.git

# Navigate to project directory
cd mood-movies

# Install dependencies
npm install

# Start development server
npm run dev
```

### Configuration

1. **TMDB API Key**: Update the API key in `src/services/tmdbService.ts`:
```typescript
const API_KEY = 'your_tmdb_api_key_here';
```

2. **Access the app**: Open [http://localhost:5173](http://localhost:5173)

## 🎭 Emotion System

### Complete Emotion List (27 Total)

Our system includes 27 carefully selected emotions, each with unique color coding and genre mappings:

| Emotion | Color | Primary Genres | Use Case |
|---------|-------|----------------|-----------|
| **Admiration** | `#ADD8E6` | Documentary, Drama, History | When seeking inspiring content |
| **Adoration** | `#FFB6C1` | Romance, Drama, Family | Feeling loving or affectionate |
| **Aesthetic Appreciation** | `#DDA0DD` | Animation, Documentary, Drama | Craving visual beauty |
| **Amusement** | `#F0E68C` | Comedy, Animation, Family | Want to laugh and be entertained |
| **Anger** | `#FF0000` | Action, Crime, Drama | Need emotional release |
| **Anxiety** | `#8B0000` | Thriller, Horror, Mystery | Feeling stressed or worried |
| **Awe** | `#4B0082` | Science Fiction, Fantasy, Adventure | Seeking wonder and amazement |
| **Awkwardness** | `#DDA0DD` | Comedy, Drama | Feeling socially uncomfortable |
| **Boredom** | `#808080` | Comedy, Action, Adventure | Need stimulation and excitement |
| **Calmness** | `#B3CEE5` | Drama, Documentary | Seeking peace and tranquility |
| **Confusion** | `#D4ABAB` | Mystery, Science Fiction, Thriller | Feeling perplexed or uncertain |
| **Craving** | `#FF8C00` | Romance, Drama | Feeling desire or longing |
| **Disgust** | `#556B2F` | Horror, Crime | Feeling revulsion or aversion |
| **Empathic Pain** | `#8B0000` | Drama, War, Documentary | Feeling others' suffering |
| **Entrancement** | `#8A2BE2` | Fantasy, Science Fiction, Animation | Seeking magical experiences |
| **Excitement** | `#FF4500` | Action, Thriller, Adventure | High energy and anticipation |
| **Fear** | `#000000` | Horror, Thriller, Science Fiction | Seeking controlled scares |
| **Horror** | `#2F0B3A` | Horror, Thriller | Wanting to be terrified |
| **Interest** | `#808000` | Mystery, Documentary, Science Fiction | Intellectually curious |
| **Joy** | `#FFD700` | Comedy, Animation, Music, Family | Pure happiness and celebration |
| **Nostalgia** | `#CD853F` | Drama, Family, Comedy | Longing for the past |
| **Relief** | `#90EE90` | Thriller, Horror, Action | After stress or tension |
| **Romance** | `#FF69B4` | Romance, Comedy | Feeling romantic or loving |
| **Sadness** | `#4682B4` | Drama, War, Documentary | Processing melancholy |
| **Satisfaction** | `#228B22` | Comedy, Romance, Drama, Action | Feeling content and fulfilled |
| **Sexual Desire** | `#DC143C` | Romance, Drama | Romantic or passionate mood |
| **Surprise** | `#FFFF00` | Thriller, Horror, Mystery, Comedy | Wanting unexpected twists |

### Genre Mapping Logic

Each emotion maps to 2-5 specific TMDB genres based on psychological research and user behavior patterns:

```typescript
// Example mapping for Joy
'joy': [35, 16, 10402, 10751, 10749] // Comedy, Animation, Music, Family, Romance

// Example mapping for Fear  
'fear': [27, 53, 878] // Horror, Thriller, Science Fiction
```

### Fallback System

When emotions don't map to available content, the system uses:
1. **Similarity Mapping**: Uses psychologically similar emotions
2. **Popular Fallback**: Defaults to Comedy, Action, Drama, Thriller, Adventure

## 🧮 Recommendation Algorithm

### Weighted Distribution System

The core algorithm distributes 10 movies across genres based on emotion frequency:

```typescript
// Example: User selects [Joy, Excitement, Fear]
// Joy → Comedy (35), Animation (16) 
// Excitement → Action (28), Thriller (53)
// Fear → Horror (27), Thriller (53)

// Result: Thriller appears twice, gets more movies
// Comedy: 3 movies, Action: 3 movies, Thriller: 4 movies
```

### Quality Filters

- **Movies**: Minimum 100 vote count
- **TV Shows**: Minimum 50 vote count
- **Rating Priority**: Balances popularity with quality
- **Poster Requirement**: Only content with poster images

### Personalization Features

1. **User Preferences**: 
   - Liked genres get +1 movie bonus (max 4 per genre)
   - Disliked genres are excluded from recommendations

2. **Exclusion System**:
   - Previously recommended content excluded
   - User-disliked content excluded
   - Refreshed recommendations avoid current content

3. **Variety Enhancement**:
   - Random page selection (1-5)
   - Multiple sort options (popularity, rating, release date, revenue)
   - Genre shuffling for diversity

## 🗄️ Database Schema

### Local SQLite Tables

```sql
-- User Management
users (user_id, username, created_at)

-- Session Tracking  
user_sessions (session_id, user_id, emotions_selected, emotions_names, session_date, recommendations_count)

-- Recommendation History
user_recommendations (recommendation_id, session_id, user_id, item_id, item_type, title, poster_path, genres, vote_average, recommended_at)

-- Favorites System (Max 10)
user_favorites (favorite_id, user_id, item_id, item_type, title, poster_path, vote_average, added_at)

-- User Feedback
user_preferences (user_id, genre, emotion, item_id, item_type, feedback_type, timestamp)
```

## 🏗️ Architecture

### Technology Stack

| Category | Technology | Purpose |
|----------|------------|---------|
| **Frontend** | React 18.3.1 | UI Framework |
| **Language** | TypeScript 5.5.3 | Type Safety |
| **Styling** | Tailwind CSS 3.4.13 | Utility-first CSS |
| **Components** | shadcn/ui | Pre-built components |
| **Icons** | Lucide React | Icon library |
| **Database** | SQLite (sql.js) | Local data storage |
| **API** | TMDB API | Movie/TV data |
| **Build Tool** | Vite 5.4.8 | Fast development |
| **Theme** | next-themes | Dark/light mode |
| **Notifications** | Sonner | Toast notifications |

### Project Structure

```
src/
├── components/          # React components
│   ├── ui/             # shadcn/ui components
│   ├── Navigation.tsx  # App navigation
│   ├── EmotionSelection.tsx
│   ├── RecommendationList.tsx
│   ├── RecommendationCard.tsx
│   ├── MyAccount.tsx
│   └── ...
├── services/           # Business logic
│   ├── tmdbService.ts  # TMDB API integration
│   └── sqliteService.ts # Database operations
├── constants/          # App constants
│   └── emotions.ts     # Emotion definitions
├── types/             # TypeScript definitions
│   └── index.ts
├── hooks/             # Custom React hooks
├── lib/               # Utility functions
└── App.tsx           # Main application
```

## 🎮 Usage Guide

### 1. Create Account
- Enter a unique username (3+ characters)
- Account data stored locally in browser

### 2. Select Emotions
- Choose 1 or more emotions describing your mood
- See live preview of selected emotions
- Get emotion-specific color coding

### 3. View Recommendations
- See weighted genre distribution
- Browse 10 movies + 5 TV shows
- View detailed information and ratings

### 4. Provide Feedback
- Like/dislike recommendations
- Add up to 10 favorites
- System learns from your preferences

### 5. Account Management
- View recommendation history
- Manage favorite movies/shows
- See preference analytics
- Track viewing patterns

## 🔧 Development

### Available Scripts

```bash
npm run dev          # Start development server
npm run build        # Build for production  
npm run preview      # Preview production build
npm run lint         # Run ESLint
```

### API Integration

The app integrates with TMDB API for:
- Movie/TV show discovery
- Genre information
- Poster images
- Ratings and metadata

### Local Storage

All user data is stored locally using SQLite in the browser:
- No server required
- Data persists between sessions
- Privacy-focused approach

## 🎯 Key Features Deep Dive

### Emotion-Genre Intelligence

The system uses psychological research to map emotions to genres:

- **Positive Emotions** → Uplifting content (Comedy, Romance, Adventure)
- **Negative Emotions** → Cathartic content (Drama, Thriller, Horror)  
- **Complex Emotions** → Sophisticated content (Mystery, Documentary, Science Fiction)

### Smart Recommendation Logic

1. **Frequency Analysis**: Emotions appearing multiple times get more weight
2. **Proportional Distribution**: Movies allocated based on emotion frequency
3. **Quality Assurance**: Minimum vote thresholds ensure good content
4. **Diversity Control**: Random elements prevent repetitive suggestions

### User Learning System

- **Implicit Learning**: Tracks user interactions automatically
- **Explicit Feedback**: Like/dislike buttons for direct feedback
- **Genre Preferences**: Builds user profile over time
- **Exclusion Memory**: Remembers and avoids disliked content

## 🌐 Browser Compatibility

- **Chrome**: 90+
- **Firefox**: 88+
- **Safari**: 14+
- **Edge**: 90+

## 📱 Responsive Design

- **Mobile**: 320px - 768px
- **Tablet**: 768px - 1024px  
- **Desktop**: 1024px+
- **Large Desktop**: 1440px+

## 🔒 Privacy & Security

- **Local-First**: All data stored in browser
- **No Tracking**: No external analytics
- **API Safety**: TMDB API calls are read-only
- **Data Control**: Users can clear all data

## 🚀 Future Enhancements

- [ ] Machine learning recommendation improvements
- [ ] Social features (share recommendations)
- [ ] Streaming service integration
- [ ] Advanced filtering options
- [ ] Export/import user data
- [ ] Mobile app version
- [ ] Multi-language support
- [ ] Voice emotion selection

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/amazing-feature`)
3. Commit changes (`git commit -m 'Add amazing feature'`)
4. Push to branch (`git push origin feature/amazing-feature`)
5. Open Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- **TMDB**: Movie and TV show data
- **OpenAI**: Emotion-psychology research
- **shadcn/ui**: Beautiful component library
- **Lucide**: Icon set
- **React Community**: Framework and ecosystem

---

**Built with ❤️ and powered by emotions** 🎭✨

For support or questions, please open an issue on GitHub.