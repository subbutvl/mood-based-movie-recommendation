# 🗄️ Mood Movies - Database Documentation

[![SQLite](https://img.shields.io/badge/SQLite-3.36+-003B57.svg)](https://sqlite.org/)
[![sql.js](https://img.shields.io/badge/sql.js-1.11.0-blue.svg)](https://github.com/sql-js/sql.js)
[![Browser Storage](https://img.shields.io/badge/Storage-LocalStorage-orange.svg)](https://developer.mozilla.org/en-US/docs/Web/API/Window/localStorage)

> Comprehensive documentation for the Mood Movies SQLite database schema, relationships, and management.

## 📋 Table of Contents

- [Database Overview](#-database-overview)
- [Database Tables](#-database-tables)
- [Entity Relationships](#-entity-relationships)
- [Data Flow](#-data-flow)
- [Migration System](#-migration-system)
- [Query Patterns](#-query-patterns)
- [Performance Optimization](#-performance-optimization)
- [Data Integrity](#-data-integrity)
- [Backup & Recovery](#-backup--recovery)
- [Security Considerations](#-security-considerations)
- [Troubleshooting](#-troubleshooting)

## 🏗️ Database Overview

### Technology Stack
- **Database Engine**: SQLite 3.36+
- **JavaScript Interface**: sql.js 1.11.0
- **Storage Method**: Browser LocalStorage
- **Data Format**: Binary SQLite database exported as JSON array
- **Persistence**: Client-side only (no server required)

### Architecture Design
- **Local-First**: All data stored in browser
- **Offline Capable**: Works without internet connection
- **Privacy Focused**: No data sent to external servers
- **Cross-Session**: Data persists between browser sessions
- **Single User**: One user per browser/device

### Storage Location
```javascript
// LocalStorage key
localStorage.getItem('moodRecommenderDB')

// File path (conceptual)
Browser → LocalStorage → 'moodRecommenderDB' → Binary SQLite Data
```

## 🗂️ Database Tables

### 1. 👤 **users** - User Management

**Purpose**: Central user identity and authentication

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `user_id` | TEXT | PRIMARY KEY | UUID v4 identifier |
| `username` | TEXT | UNIQUE NOT NULL | User-chosen display name |
| `created_at` | DATETIME | DEFAULT CURRENT_TIMESTAMP | Account creation timestamp |

**SQL Definition**:
```sql
CREATE TABLE IF NOT EXISTS users (
  user_id TEXT PRIMARY KEY,
  username TEXT UNIQUE NOT NULL,
  created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);
```

**Constraints**:
- Username must be unique across all users
- Username minimum 3 characters (enforced in application)
- User ID is auto-generated UUID v4
- Created timestamp auto-populated

**Example Data**:
```sql
INSERT INTO users VALUES (
  'd78af20-ec14-405e-8a97-ab696c3001b6',
  'moviefan123', 
  '2025-01-07 10:30:00'
);
```

### 2. 📝 **user_sessions** - Emotion Selection Sessions

**Purpose**: Track each mood-based recommendation session

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `session_id` | TEXT | PRIMARY KEY | UUID v4 session identifier |
| `user_id` | TEXT | NOT NULL, FK → users | Reference to user |
| `emotions_selected` | TEXT | NOT NULL | JSON array of emotion IDs |
| `emotions_names` | TEXT | NOT NULL | Comma-separated emotion names |
| `session_date` | DATETIME | DEFAULT CURRENT_TIMESTAMP | Session start time |
| `recommendations_count` | INTEGER | DEFAULT 0 | Number of items recommended |

**SQL Definition**:
```sql
CREATE TABLE IF NOT EXISTS user_sessions (
  session_id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  emotions_selected TEXT NOT NULL,
  emotions_names TEXT NOT NULL,
  session_date DATETIME DEFAULT CURRENT_TIMESTAMP,
  recommendations_count INTEGER DEFAULT 0,
  FOREIGN KEY (user_id) REFERENCES users (user_id)
);
```

**Data Examples**:
```sql
-- Example session with multiple emotions
INSERT INTO user_sessions VALUES (
  'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
  'd78af20-ec14-405e-8a97-ab696c3001b6',
  '["joy", "excitement", "romance"]',
  'Joy, Excitement, Romance',
  '2025-01-07 14:22:15',
  15
);
```

**Emotions JSON Structure**:
```json
[
  "joy",
  "excitement", 
  "romance",
  "nostalgia"
]
```

### 3. 🎬 **user_recommendations** - Recommendation History

**Purpose**: Store all movies/TV shows recommended to users

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `recommendation_id` | TEXT | PRIMARY KEY | UUID v4 recommendation identifier |
| `session_id` | TEXT | NOT NULL, FK → user_sessions | Reference to session |
| `user_id` | TEXT | NOT NULL, FK → users | Reference to user |
| `item_id` | INTEGER | NOT NULL | TMDB movie/TV show ID |
| `item_type` | TEXT | NOT NULL | 'movie' or 'tv' |
| `title` | TEXT | NOT NULL | Movie/show title |
| `poster_path` | TEXT | NULL | TMDB poster image path |
| `genres` | TEXT | NULL | Comma-separated genre names |
| `vote_average` | REAL | NULL | TMDB rating (0-10) |
| `recommended_at` | DATETIME | DEFAULT CURRENT_TIMESTAMP | Recommendation timestamp |

**SQL Definition**:
```sql
CREATE TABLE IF NOT EXISTS user_recommendations (
  recommendation_id TEXT PRIMARY KEY,
  session_id TEXT NOT NULL,
  user_id TEXT NOT NULL,
  item_id INTEGER NOT NULL,
  item_type TEXT NOT NULL,
  title TEXT NOT NULL,
  poster_path TEXT,
  genres TEXT,
  vote_average REAL,
  recommended_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (session_id) REFERENCES user_sessions (session_id),
  FOREIGN KEY (user_id) REFERENCES users (user_id)
);
```

**Example Data**:
```sql
INSERT INTO user_recommendations VALUES (
  'rec-550e8400-e29b-41d4-a716-446655440000',
  'a1b2c3d4-e5f6-7890-abcd-ef1234567890',
  'd78af20-ec14-405e-8a97-ab696c3001b6',
  550,
  'movie',
  'Fight Club',
  '/pB8BM7pdSp6B6Ih7QZ4DrQ3PmJK.jpg',
  'Drama, Thriller',
  8.433,
  '2025-01-07 14:22:16'
);
```

### 4. ❤️ **user_favorites** - User Favorites Collection

**Purpose**: Store user's favorite movies/TV shows (limited to 10)

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `favorite_id` | TEXT | PRIMARY KEY | UUID v4 favorite identifier |
| `user_id` | TEXT | NOT NULL, FK → users | Reference to user |
| `item_id` | INTEGER | NOT NULL | TMDB movie/TV show ID |
| `item_type` | TEXT | NOT NULL | 'movie' or 'tv' |
| `title` | TEXT | NOT NULL | Movie/show title |
| `poster_path` | TEXT | NULL | TMDB poster image path |
| `vote_average` | REAL | NULL | TMDB rating (0-10) |
| `added_at` | DATETIME | DEFAULT CURRENT_TIMESTAMP | Favorite added timestamp |

**SQL Definition**:
```sql
CREATE TABLE IF NOT EXISTS user_favorites (
  favorite_id TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  item_id INTEGER NOT NULL,
  item_type TEXT NOT NULL,
  title TEXT NOT NULL,
  poster_path TEXT,
  vote_average REAL,
  added_at DATETIME DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users (user_id),
  UNIQUE(user_id, item_id, item_type)
);
```

**Business Rules**:
- Maximum 10 favorites per user (enforced in application)
- Unique constraint prevents duplicate favorites
- No cascading delete (favorites persist if recommendation deleted)

**Example Data**:
```sql
INSERT INTO user_favorites VALUES (
  'fav-123e4567-e89b-12d3-a456-426614174000',
  'd78af20-ec14-405e-8a97-ab696c3001b6',
  680,
  'movie',
  'Pulp Fiction',
  '/d5iIlFn5s0ImszYzBPb8JPIfbXD.jpg',
  8.9,
  '2025-01-07 15:45:30'
);
```

### 5. 👍👎 **user_preferences** - User Feedback System

**Purpose**: Store user likes/dislikes for recommendation improvement

| Column | Type | Constraints | Description |
|--------|------|-------------|-------------|
| `user_id` | TEXT | NOT NULL, FK → users | Reference to user |
| `genre` | TEXT | NULL | Genre name (mapped from TMDB ID) |
| `emotion` | TEXT | NULL | Emotion context when rated |
| `item_id` | INTEGER | NOT NULL | TMDB movie/TV show ID |
| `item_type` | TEXT | NOT NULL | 'movie' or 'tv' |
| `feedback_type` | TEXT | NOT NULL | 'liked' or 'disliked' |
| `timestamp` | DATETIME | DEFAULT CURRENT_TIMESTAMP | Feedback timestamp |

**Primary Key**: Composite `(user_id, item_id, feedback_type)`

**SQL Definition**:
```sql
CREATE TABLE IF NOT EXISTS user_preferences (
  user_id TEXT NOT NULL,
  genre TEXT,
  emotion TEXT,
  item_id INTEGER,
  item_type TEXT NOT NULL,
  feedback_type TEXT NOT NULL,
  timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (user_id, item_id, feedback_type),
  FOREIGN KEY (user_id) REFERENCES users (user_id)
);
```

**Genre Mapping** (TMDB ID → Name):
```javascript
const genreMap = {
  35: 'Comedy',
  28: 'Action', 
  18: 'Drama',
  27: 'Horror',
  10749: 'Romance',
  53: 'Thriller',
  878: 'Science Fiction',
  14: 'Fantasy',
  16: 'Animation',
  10751: 'Family',
  9648: 'Mystery',
  80: 'Crime',
  99: 'Documentary',
  12: 'Adventure',
  10402: 'Music',
  10752: 'War',
  36: 'History'
};
```

**Example Data**:
```sql
INSERT INTO user_preferences VALUES (
  'd78af20-ec14-405e-8a97-ab696c3001b6',
  'Action',
  'excitement,joy',
  550,
  'movie',
  'liked',
  '2025-01-07 16:20:45'
);
```

## 🔗 Entity Relationships

### Database Schema Diagram

```
┌─────────────┐
│    users    │
│             │
│ user_id (PK)│◄─────────────────────┐
│ username    │                      │
│ created_at  │                      │
└─────────────┘                      │
       ▲                             │
       │                             │
       │                             │
┌─────────────────┐            ┌─────────────────┐
│ user_sessions   │            │ user_favorites  │
│                 │            │                 │
│ session_id (PK) │            │ favorite_id (PK)│
│ user_id (FK)    │◄───────────┤ user_id (FK)    │
│ emotions_...    │            │ item_id         │
│ session_date    │            │ item_type       │
│ rec_count       │            │ title           │
└─────────────────┘            │ poster_path     │
       ▲                       │ vote_average    │
       │                       │ added_at        │
       │                       └─────────────────┘
       │                              ▲
┌──────────────────────┐               │
│ user_recommendations │               │
│                      │               │
│ recommendation_id(PK)│               │
│ session_id (FK)      │               │
│ user_id (FK)         │◄──────────────┘
│ item_id              │
│ item_type            │               ┌─────────────────┐
│ title                │               │ user_preferences│
│ poster_path          │               │                 │
│ genres               │               │ user_id (FK)    │
│ vote_average         │               │ genre           │
│ recommended_at       │               │ emotion         │
└──────────────────────┘               │ item_id         │
                                       │ item_type       │
                                       │ feedback_type   │
                                       │ timestamp       │
                                       └─────────────────┘
```

### Relationship Types

**1. One-to-Many Relationships**:
- `users` → `user_sessions` (1:N)
- `users` → `user_favorites` (1:N, max 10)
- `users` → `user_preferences` (1:N)
- `user_sessions` → `user_recommendations` (1:N)

**2. Foreign Key Constraints**:
```sql
-- All tables reference users
FOREIGN KEY (user_id) REFERENCES users (user_id)

-- Recommendations reference sessions
FOREIGN KEY (session_id) REFERENCES user_sessions (session_id)
```

**3. Unique Constraints**:
```sql
-- One username per user
UNIQUE(username) ON users

-- One favorite per item per user  
UNIQUE(user_id, item_id, item_type) ON user_favorites

-- One preference per item per user
PRIMARY KEY (user_id, item_id, feedback_type) ON user_preferences
```

## 🔄 Data Flow

### 1. User Registration Flow
```
User Input → Username Validation → Generate UUID → Insert users table → Return User Object
```

**SQL Sequence**:
```sql
-- 1. Check username availability
SELECT COUNT(*) FROM users WHERE username = ?;

-- 2. Insert new user
INSERT INTO users (user_id, username, created_at) 
VALUES (?, ?, ?);
```

### 2. Recommendation Session Flow
```
Emotion Selection → Create Session → Calculate Genres → Fetch TMDB Data → Save Recommendations → Display Results
```

**SQL Sequence**:
```sql
-- 1. Create session
INSERT INTO user_sessions (session_id, user_id, emotions_selected, emotions_names) 
VALUES (?, ?, ?, ?);

-- 2. Save each recommendation
INSERT INTO user_recommendations (recommendation_id, session_id, user_id, item_id, item_type, title, poster_path, genres, vote_average) 
VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?);

-- 3. Update session count
UPDATE user_sessions SET recommendations_count = ? WHERE session_id = ?;
```

### 3. User Feedback Flow
```
User Action (Like/Dislike) → Extract Genre → Save Preference → Update Recommendation Algorithm
```

**SQL Sequence**:
```sql
-- Save user feedback
INSERT OR REPLACE INTO user_preferences (user_id, genre, emotion, item_id, item_type, feedback_type, timestamp) 
VALUES (?, ?, ?, ?, ?, ?, ?);
```

### 4. Favorites Management Flow
```
Add Favorite → Check Limit (10) → Check Duplicates → Insert/Remove → Update UI
```

**SQL Sequence**:
```sql
-- Check current count
SELECT COUNT(*) FROM user_favorites WHERE user_id = ?;

-- Add favorite
INSERT INTO user_favorites (favorite_id, user_id, item_id, item_type, title, poster_path, vote_average) 
VALUES (?, ?, ?, ?, ?, ?, ?);

-- Remove favorite
DELETE FROM user_favorites WHERE user_id = ? AND item_id = ? AND item_type = ?;
```

## 🔄 Migration System

### Current Migration Strategy

**No Traditional Migrations**: Since the app uses client-side SQLite, there's no centralized migration system. Instead, the database is created fresh for each user.

### Schema Versioning Approach

**Recommendation**: Implement a version-based migration system:

```sql
-- Add version table
CREATE TABLE IF NOT EXISTS schema_version (
  version INTEGER PRIMARY KEY,
  applied_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Insert current version
INSERT INTO schema_version (version) VALUES (1);
```

### Proposed Migration System

**1. Version Detection**:
```javascript
async checkDatabaseVersion() {
  try {
    const result = this.db.exec('SELECT MAX(version) as version FROM schema_version');
    return result[0]?.values[0]?.[0] || 0;
  } catch {
    return 0; // No version table = version 0
  }
}
```

**2. Migration Files Structure**:
```
migrations/
├── 001_initial_schema.sql
├── 002_add_user_preferences.sql
├── 003_add_favorites_limit.sql
└── 004_add_session_tracking.sql
```

**3. Migration Implementation**:
```javascript
async runMigrations() {
  const currentVersion = await this.checkDatabaseVersion();
  const migrations = [
    { version: 1, file: '001_initial_schema.sql' },
    { version: 2, file: '002_add_user_preferences.sql' },
    // ... more migrations
  ];

  for (const migration of migrations) {
    if (migration.version > currentVersion) {
      await this.executeMigration(migration);
    }
  }
}
```

### Backward Compatibility

**Data Export/Import**:
```javascript
// Export user data
exportUserData(userId) {
  return {
    user: this.getUser(userId),
    sessions: this.getUserSessions(userId),
    favorites: this.getUserFavorites(userId),
    preferences: this.getUserPreferences(userId)
  };
}

// Import user data
importUserData(userData) {
  // Recreate user with preserved data
}
```

## 🔍 Query Patterns

### Common Query Operations

**1. User Authentication**:
```sql
-- Login by username
SELECT * FROM users WHERE username = ?;

-- Get user by ID
SELECT * FROM users WHERE user_id = ?;
```

**2. Session History**:
```sql
-- Recent sessions with recommendation counts
SELECT s.*, COUNT(r.recommendation_id) as actual_count
FROM user_sessions s
LEFT JOIN user_recommendations r ON s.session_id = r.session_id
WHERE s.user_id = ?
GROUP BY s.session_id
ORDER BY s.session_date DESC
LIMIT 20;
```

**3. Recommendation Analytics**:
```sql
-- Most recommended genres
SELECT genres, COUNT(*) as frequency
FROM user_recommendations 
WHERE user_id = ?
GROUP BY genres
ORDER BY frequency DESC;
```

**4. User Preferences Analysis**:
```sql
-- Liked vs disliked genres
SELECT 
  genre,
  SUM(CASE WHEN feedback_type = 'liked' THEN 1 ELSE 0 END) as likes,
  SUM(CASE WHEN feedback_type = 'disliked' THEN 1 ELSE 0 END) as dislikes
FROM user_preferences 
WHERE user_id = ? AND genre IS NOT NULL
GROUP BY genre
ORDER BY likes DESC;
```

**5. Favorites Management**:
```sql
-- Check if item is favorited
SELECT 1 FROM user_favorites 
WHERE user_id = ? AND item_id = ? AND item_type = ?;

-- Get favorites count
SELECT COUNT(*) FROM user_favorites WHERE user_id = ?;
```

### Performance Optimization Queries

**1. Index Creation** (Recommended):
```sql
-- User lookups
CREATE INDEX idx_users_username ON users(username);

-- Session queries
CREATE INDEX idx_sessions_user_date ON user_sessions(user_id, session_date);

-- Recommendation queries
CREATE INDEX idx_recommendations_user ON user_recommendations(user_id);
CREATE INDEX idx_recommendations_session ON user_recommendations(session_id);

-- Favorites queries  
CREATE INDEX idx_favorites_user ON user_favorites(user_id);

-- Preferences queries
CREATE INDEX idx_preferences_user ON user_preferences(user_id);
CREATE INDEX idx_preferences_genre ON user_preferences(genre);
```

**2. Optimized Aggregation Queries**:
```sql
-- Dashboard statistics
SELECT 
  (SELECT COUNT(*) FROM user_sessions WHERE user_id = ?) as session_count,
  (SELECT COUNT(*) FROM user_favorites WHERE user_id = ?) as favorites_count,
  (SELECT COUNT(*) FROM user_preferences WHERE user_id = ? AND feedback_type = 'liked') as likes_count,
  (SELECT COUNT(*) FROM user_preferences WHERE user_id = ? AND feedback_type = 'disliked') as dislikes_count;
```

## ⚡ Performance Optimization

### Database Optimization Strategies

**1. Index Strategy**:
```sql
-- Critical indexes for performance
CREATE INDEX idx_users_username ON users(username);
CREATE INDEX idx_sessions_user_date ON user_sessions(user_id, session_date DESC);
CREATE INDEX idx_recommendations_user_item ON user_recommendations(user_id, item_id);
CREATE INDEX idx_favorites_user_item ON user_favorites(user_id, item_id, item_type);
CREATE INDEX idx_preferences_user_feedback ON user_preferences(user_id, feedback_type);
```

**2. Query Optimization**:
```javascript
// Prepared statements for repeated queries
const getSessionsStmt = db.prepare(`
  SELECT * FROM user_sessions 
  WHERE user_id = ? 
  ORDER BY session_date DESC 
  LIMIT ?
`);

// Batch operations for bulk inserts
const insertRecommendation = db.prepare(`
  INSERT INTO user_recommendations 
  (recommendation_id, session_id, user_id, item_id, item_type, title, poster_path, genres, vote_average) 
  VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
`);
```

**3. Memory Management**:
```javascript
// Regular cleanup of prepared statements
stmt.run(params);
stmt.free(); // Important: free memory

// Database compaction
db.exec('VACUUM;'); // Reclaim space periodically
```

**4. LocalStorage Optimization**:
```javascript
// Compress database export
const compressedData = LZString.compress(JSON.stringify(buffer));
localStorage.setItem('moodRecommenderDB', compressedData);

// Lazy loading for large datasets
async function* getRecommendationsPaginated(userId, pageSize = 50) {
  let offset = 0;
  while (true) {
    const results = await this.getUserRecommendations(userId, pageSize, offset);
    if (results.length === 0) break;
    yield results;
    offset += pageSize;
  }
}
```

### Performance Monitoring

**1. Query Timing**:
```javascript
function timedQuery(sql, params = []) {
  const start = performance.now();
  const result = this.db.exec(sql, params);
  const duration = performance.now() - start;
  
  if (duration > 100) { // Log slow queries
    console.warn(`Slow query (${duration}ms):`, sql);
  }
  
  return result;
}
```

**2. Database Size Monitoring**:
```javascript
function getDatabaseSize() {
  const data = localStorage.getItem('moodRecommenderDB');
  const sizeInBytes = new Blob([data]).size;
  const sizeInMB = (sizeInBytes / (1024 * 1024)).toFixed(2);
  
  console.log(`Database size: ${sizeInMB} MB`);
  return sizeInMB;
}
```

## 🔒 Data Integrity

### Constraint Enforcement

**1. Application-Level Constraints**:
```javascript
// Username validation
validateUsername(username) {
  if (!username || username.length < 3) {
    throw new Error('Username must be at least 3 characters');
  }
  if (!/^[a-zA-Z0-9_-]+$/.test(username)) {
    throw new Error('Username can only contain letters, numbers, hyphens, and underscores');
  }
}

// Favorites limit enforcement
async addToFavorites(userId, itemId, itemType, title, posterPath, voteAverage) {
  const count = await this.getFavoritesCount(userId);
  if (count >= 10) {
    throw new Error('You can only have 10 favorites. Please remove one to add another.');
  }
  // ... proceed with insertion
}
```

**2. Data Validation**:
```javascript
// Validate emotion data
validateEmotions(emotions) {
  const validEmotionIds = [
    'joy', 'sadness', 'anger', 'fear', 'surprise', 'disgust',
    'anticipation', 'trust', 'love', 'guilt', 'shame', 'pride',
    // ... all 27 emotions
  ];
  
  emotions.forEach(emotion => {
    if (!validEmotionIds.includes(emotion.id)) {
      throw new Error(`Invalid emotion ID: ${emotion.id}`);
    }
  });
}

// Validate TMDB data
validateRecommendation(recommendation) {
  if (!recommendation.id || !recommendation.title) {
    throw new Error('Invalid recommendation: missing required fields');
  }
  if (!['movie', 'tv'].includes(recommendation.type)) {
    throw new Error('Invalid recommendation type');
  }
}
```

**3. Transaction Safety**:
```javascript
// Atomic operations for critical updates
async addRecommendationSession(userId, emotions, recommendations) {
  try {
    // Start transaction
    this.db.exec('BEGIN TRANSACTION');
    
    // Create session
    const session = await this.createSession(userId, emotions);
    
    // Add all recommendations
    for (const rec of recommendations) {
      await this.saveRecommendation(session.session_id, userId, rec);
    }
    
    // Update count
    await this.updateSessionCount(session.session_id, recommendations.length);
    
    // Commit transaction
    this.db.exec('COMMIT');
    
    return session;
  } catch (error) {
    // Rollback on error
    this.db.exec('ROLLBACK');
    throw error;
  }
}
```

### Data Consistency Checks

**1. Orphaned Record Detection**:
```sql
-- Find recommendations without sessions
SELECT r.* FROM user_recommendations r
LEFT JOIN user_sessions s ON r.session_id = s.session_id
WHERE s.session_id IS NULL;

-- Find sessions without users
SELECT s.* FROM user_sessions s
LEFT JOIN users u ON s.user_id = u.user_id
WHERE u.user_id IS NULL;
```

**2. Data Cleanup Procedures**:
```javascript
async cleanupOrphanedData() {
  // Remove recommendations for deleted sessions
  this.db.exec(`
    DELETE FROM user_recommendations 
    WHERE session_id NOT IN (SELECT session_id FROM user_sessions)
  `);
  
  // Remove preferences for deleted users
  this.db.exec(`
    DELETE FROM user_preferences 
    WHERE user_id NOT IN (SELECT user_id FROM users)
  `);
  
  // Update recommendation counts
  this.db.exec(`
    UPDATE user_sessions 
    SET recommendations_count = (
      SELECT COUNT(*) FROM user_recommendations 
      WHERE user_recommendations.session_id = user_sessions.session_id
    )
  `);
}
```

## 💾 Backup & Recovery

### Backup Strategies

**1. Manual Export**:
```javascript
async exportUserData(userId) {
  const userData = {
    version: '1.0',
    exported_at: new Date().toISOString(),
    user: await this.getUser(userId),
    sessions: await this.getUserSessions(userId, 1000), // All sessions
    recommendations: await this.getUserRecommendations(userId, 10000),
    favorites: await this.getUserFavorites(userId),
    preferences: await this.getUserPreferences(userId)
  };
  
  // Create downloadable file
  const dataStr = JSON.stringify(userData, null, 2);
  const dataBlob = new Blob([dataStr], { type: 'application/json' });
  const url = URL.createObjectURL(dataBlob);
  
  const link = document.createElement('a');
  link.href = url;
  link.download = `mood-movies-backup-${userId}-${Date.now()}.json`;
  link.click();
  
  return userData;
}
```

**2. Automatic Backup**:
```javascript
// Backup to browser's IndexedDB as secondary storage
async createAutomaticBackup() {
  const dbData = this.db.export();
  const backup = {
    timestamp: Date.now(),
    data: Array.from(dbData),
    version: this.getSchemaVersion()
  };
  
  // Store in IndexedDB
  await this.storeInIndexedDB('mood_movies_backup', backup);
}

// Schedule automatic backups
setInterval(() => {
  this.createAutomaticBackup();
}, 24 * 60 * 60 * 1000); // Daily backups
```

**3. Full Database Export**:
```javascript
async exportFullDatabase() {
  const dbData = this.db.export();
  const exportData = {
    version: this.getSchemaVersion(),
    exported_at: new Date().toISOString(),
    database: Array.from(dbData)
  };
  
  return exportData;
}
```

### Recovery Procedures

**1. Data Import**:
```javascript
async importUserData(userData) {
  try {
    // Validate import data
    this.validateImportData(userData);
    
    // Check for existing user
    const existingUser = await this.getUserByUsername(userData.user.username);
    if (existingUser) {
      throw new Error('User already exists');
    }
    
    // Import user
    await this.createUserFromImport(userData.user);
    
    // Import sessions
    for (const session of userData.sessions) {
      await this.createSessionFromImport(session);
    }
    
    // Import recommendations
    for (const rec of userData.recommendations) {
      await this.createRecommendationFromImport(rec);
    }
    
    // Import favorites
    for (const fav of userData.favorites) {
      await this.createFavoriteFromImport(fav);
    }
    
    // Import preferences
    for (const pref of userData.preferences) {
      await this.createPreferenceFromImport(pref);
    }
    
    this.saveDatabase();
    
  } catch (error) {
    console.error('Import failed:', error);
    throw error;
  }
}
```

**2. Database Recovery**:
```javascript
async recoverFromBackup(backupData) {
  try {
    // Create new database from backup
    const SQL = await initSqlJs();
    const uint8Array = new Uint8Array(backupData.database);
    this.db = new SQL.Database(uint8Array);
    
    // Verify data integrity
    await this.verifyDatabaseIntegrity();
    
    // Save recovered database
    this.saveDatabase();
    
    return true;
  } catch (error) {
    console.error('Recovery failed:', error);
    return false;
  }
}
```

**3. Corruption Recovery**:
```javascript
async handleDatabaseCorruption() {
  try {
    // Try to recover from IndexedDB backup
    const backup = await this.getFromIndexedDB('mood_movies_backup');
    if (backup) {
      return await this.recoverFromBackup(backup);
    }
    
    // If no backup, create fresh database
    await this.initializeFreshDatabase();
    
    // Notify user of data loss
    alert('Database was corrupted and has been reset. Please import your backup if available.');
    
    return false;
  } catch (error) {
    console.error('Corruption recovery failed:', error);
    return false;
  }
}
```

## 🔐 Security Considerations

### Data Protection

**1. Local Storage Security**:
```javascript
// Data is stored locally only - no server transmission
// However, consider these security measures:

// Basic data obfuscation (not encryption, but better than plain text)
function obfuscateData(data) {
  return btoa(JSON.stringify(data));
}

function deobfuscateData(obfuscatedData) {
  return JSON.parse(atob(obfuscatedData));
}
```

**2. Input Sanitization**:
```javascript
// Sanitize user inputs to prevent SQL injection
function sanitizeInput(input) {
  if (typeof input !== 'string') return input;
  
  // Remove potentially dangerous characters
  return input
    .replace(/'/g, "''") // Escape single quotes
    .replace(/;/g, '') // Remove semicolons
    .replace(/--/g, '') // Remove SQL comments
    .replace(/\/\*/g, '') // Remove SQL block comments
    .replace(/\*\//g, '');
}

// Use prepared statements (sql.js supports this)
const stmt = db.prepare('SELECT * FROM users WHERE username = ?');
const result = stmt.get([sanitizedUsername]);
stmt.free();
```

**3. Data Validation**:
```javascript
// Validate all data before database insertion
function validateUserInput(data) {
  // Check data types
  if (typeof data.username !== 'string') {
    throw new Error('Username must be a string');
  }
  
  // Check lengths
  if (data.username.length > 50) {
    throw new Error('Username too long');
  }
  
  // Check patterns
  if (!/^[a-zA-Z0-9_-]+$/.test(data.username)) {
    throw new Error('Invalid username characters');
  }
}
```

### Privacy Protection

**1. Data Minimization**:
```javascript
// Only store necessary data
const minimalUserData = {
  user_id: userData.user_id,
  username: userData.username,
  created_at: userData.created_at
  // Don't store: email, real name, location, etc.
};
```

**2. Data Anonymization**:
```javascript
// For analytics, use anonymized data
function getAnonymizedStats() {
  return {
    total_users: this.getUserCount(),
    total_sessions: this.getSessionCount(),
    popular_emotions: this.getPopularEmotions(),
    // No user-identifiable information
  };
}
```

**3. Secure Data Deletion**:
```javascript
// Secure deletion of user data
async deleteUserCompletely(userId) {
  // Delete in reverse order of dependencies
  await this.db.exec('DELETE FROM user_preferences WHERE user_id = ?', [userId]);
  await this.db.exec('DELETE FROM user_favorites WHERE user_id = ?', [userId]);
  await this.db.exec('DELETE FROM user_recommendations WHERE user_id = ?', [userId]);
  await this.db.exec('DELETE FROM user_sessions WHERE user_id = ?', [userId]);
  await this.db.exec('DELETE FROM users WHERE user_id = ?', [userId]);
  
  // Overwrite localStorage multiple times for secure deletion
  for (let i = 0; i < 3; i++) {
    this.saveDatabase();
  }
}
```

## 🔧 Troubleshooting

### Common Issues

**1. Database Initialization Failure**:
```javascript
// Problem: sql.js fails to load
// Solution: Check CDN availability and fallback
async function initializeWithFallback() {
  try {
    const SQL = await initSqlJs({
      locateFile: (file) => `https://sql.js.org/dist/${file}`
    });
    return SQL;
  } catch (error) {
    console.warn('Primary CDN failed, trying fallback...');
    const SQL = await initSqlJs({
      locateFile: (file) => `https://cdnjs.cloudflare.com/ajax/libs/sql.js/1.6.2/${file}`
    });
    return SQL;
  }
}
```

**2. LocalStorage Quota Exceeded**:
```javascript
// Problem: Browser storage limit reached
// Solution: Implement cleanup and compression
async function handleStorageQuotaExceeded() {
  try {
    // Try to clean up old data
    await this.cleanupOldData();
    
    // Compress database
    await this.compressDatabase();
    
    // Try saving again
    this.saveDatabase();
  } catch (error) {
    // If still failing, offer export option
    alert('Storage limit reached. Please export your data and clear some space.');
    await this.exportUserData();
  }
}

async function cleanupOldData() {
  // Remove sessions older than 1 year
  const oneYearAgo = new Date();
  oneYearAgo.setFullYear(oneYearAgo.getFullYear() - 1);
  
  this.db.exec(`
    DELETE FROM user_recommendations 
    WHERE session_id IN (
      SELECT session_id FROM user_sessions 
      WHERE session_date < ?
    )
  `, [oneYearAgo.toISOString()]);
  
  this.db.exec(`
    DELETE FROM user_sessions 
    WHERE session_date < ?
  `, [oneYearAgo.toISOString()]);
}
```

**3. Database Corruption**:
```javascript
// Problem: Database file corrupted
// Solution: Validation and recovery
async function validateAndRecover() {
  try {
    // Test basic operations
    this.db.exec('SELECT 1');
    this.db.exec('SELECT COUNT(*) FROM users');
    
    // Test table integrity
    const tables = ['users', 'user_sessions', 'user_recommendations', 'user_favorites', 'user_preferences'];
    for (const table of tables) {
      this.db.exec(`SELECT COUNT(*) FROM ${table}`);
    }
    
    return true; // Database is healthy
  } catch (error) {
    console.error('Database corruption detected:', error);
    return await this.handleDatabaseCorruption();
  }
}
```

**4. Performance Issues**:
```javascript
// Problem: Slow queries
// Solution: Query optimization and indexing
async function optimizePerformance() {
  // Add missing indexes
  const indexes = [
    'CREATE INDEX IF NOT EXISTS idx_users_username ON users(username)',
    'CREATE INDEX IF NOT EXISTS idx_sessions_user_date ON user_sessions(user_id, session_date)',
    'CREATE INDEX IF NOT EXISTS idx_recommendations_user ON user_recommendations(user_id)',
    'CREATE INDEX IF NOT EXISTS idx_favorites_user ON user_favorites(user_id)',
    'CREATE INDEX IF NOT EXISTS idx_preferences_user ON user_preferences(user_id)'
  ];
  
  for (const indexSql of indexes) {
    try {
      this.db.exec(indexSql);
    } catch (error) {
      console.warn('Failed to create index:', error);
    }
  }
  
  // Analyze query performance
  this.db.exec('ANALYZE');
}
```

### Debug Tools

**1. Database Inspector**:
```javascript
// Debug tool for inspecting database state
function inspectDatabase() {
  const stats = {
    tables: {},
    indexes: [],
    size: this.getDatabaseSize()
  };
  
  // Get table info
  const tables = this.db.exec("SELECT name FROM sqlite_master WHERE type='table'");
  if (tables.length > 0) {
    tables[0].values.forEach(([tableName]) => {
      const count = this.db.exec(`SELECT COUNT(*) FROM ${tableName}`);
      stats.tables[tableName] = count[0].values[0][0];
    });
  }
  
  // Get index info
  const indexes = this.db.exec("SELECT name FROM sqlite_master WHERE type='index'");
  if (indexes.length > 0) {
    stats.indexes = indexes[0].values.map(row => row[0]);
  }
  
  console.table(stats);
  return stats;
}
```

**2. Query Profiler**:
```javascript
// Profile query performance
function profileQuery(sql, params = []) {
  const start = performance.now();
  const result = this.db.exec(sql, params);
  const duration = performance.now() - start;
  
  console.log(`Query: ${sql}`);
  console.log(`Duration: ${duration.toFixed(2)}ms`);
  console.log(`Rows: ${result[0]?.values?.length || 0}`);
  
  return result;
}
```

**3. Data Validator**:
```javascript
// Validate data integrity
async function validateDataIntegrity() {
  const issues = [];
  
  // Check for orphaned records
  const orphanedRecs = this.db.exec(`
    SELECT COUNT(*) FROM user_recommendations r
    LEFT JOIN user_sessions s ON r.session_id = s.session_id
    WHERE s.session_id IS NULL
  `);
  
  if (orphanedRecs[0].values[0][0] > 0) {
    issues.push('Orphaned recommendations found');
  }
  
  // Check favorites limit
  const overLimitUsers = this.db.exec(`
    SELECT user_id, COUNT(*) as count FROM user_favorites
    GROUP BY user_id
    HAVING count > 10
  `);
  
  if (overLimitUsers.length > 0) {
    issues.push('Users with more than 10 favorites found');
  }
  
  // Check session counts
  const wrongCounts = this.db.exec(`
    SELECT s.session_id, s.recommendations_count, COUNT(r.recommendation_id) as actual_count
    FROM user_sessions s
    LEFT JOIN user_recommendations r ON s.session_id = r.session_id
    GROUP BY s.session_id
    HAVING s.recommendations_count != actual_count
  `);
  
  if (wrongCounts.length > 0) {
    issues.push('Incorrect recommendation counts found');
  }
  
  return issues;
}
```

---

## 📊 Database Statistics

### Current Schema Version: `1.0`
### Total Tables: `5`
### Relationships: `4 Foreign Keys`
### Constraints: `3 Unique Constraints`
### Expected Growth: `~100KB per active user`

---

**For technical support or database-related questions, please refer to the main application repository or create an issue on GitHub.**

**Database Last Updated**: January 2025  
**Documentation Version**: 1.0  
**Compatibility**: SQLite 3.36+, sql.js 1.11.0+