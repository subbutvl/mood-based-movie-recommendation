import initSqlJs, { Database } from 'sql.js';
import { UserPreference, User, UserSession, UserRecommendation, UserFavorite } from '@/types';

export class SQLiteService {
  private static instance: SQLiteService;
  private db: Database | null = null;
  private initialized = false;

  static getInstance(): SQLiteService {
    if (!SQLiteService.instance) {
      SQLiteService.instance = new SQLiteService();
    }
    return SQLiteService.instance;
  }

  async initialize(): Promise<void> {
    if (this.initialized) return;

    try {
      const SQL = await initSqlJs({
        locateFile: (file) => `https://sql.js.org/dist/${file}`
      });

      // Try to load existing database from localStorage
      const savedDb = localStorage.getItem('moodRecommenderDB');
      if (savedDb) {
        const buf = new Uint8Array(JSON.parse(savedDb));
        this.db = new SQL.Database(buf);
      } else {
        this.db = new SQL.Database();
      }
      
      await this.createTables();
      this.initialized = true;
    } catch (error) {
      console.error('Failed to initialize SQLite:', error);
      throw new Error('Failed to initialize database');
    }
  }

  private async createTables(): Promise<void> {
    if (!this.db) throw new Error('Database not initialized');

    const createTablesSQL = `
      -- Users table
      CREATE TABLE IF NOT EXISTS users (
        user_id TEXT PRIMARY KEY,
        username TEXT UNIQUE NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      );

      -- User sessions (emotion selections)
      CREATE TABLE IF NOT EXISTS user_sessions (
        session_id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        emotions_selected TEXT NOT NULL,
        emotions_names TEXT NOT NULL,
        session_date DATETIME DEFAULT CURRENT_TIMESTAMP,
        recommendations_count INTEGER DEFAULT 0,
        FOREIGN KEY (user_id) REFERENCES users (user_id)
      );

      -- User recommendations (what was recommended) - Enhanced for variety tracking
      CREATE TABLE IF NOT EXISTS user_recommendations (
        recommendation_id TEXT PRIMARY KEY,
        session_id TEXT NOT NULL,
        user_id TEXT NOT NULL,
        item_id TEXT NOT NULL, -- Changed to TEXT to support book IDs
        item_type TEXT NOT NULL,
        title TEXT NOT NULL,
        poster_path TEXT,
        genres TEXT,
        vote_average REAL,
        recommended_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (session_id) REFERENCES user_sessions (session_id),
        FOREIGN KEY (user_id) REFERENCES users (user_id)
      );

      -- User favorites (max 10) - Enhanced for variety tracking
      CREATE TABLE IF NOT EXISTS user_favorites (
        favorite_id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        item_id TEXT NOT NULL, -- Changed to TEXT to support book IDs
        item_type TEXT NOT NULL,
        title TEXT NOT NULL,
        poster_path TEXT,
        vote_average REAL,
        added_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users (user_id),
        UNIQUE(user_id, item_id, item_type)
      );

      -- Existing user preferences table (enhanced)
      CREATE TABLE IF NOT EXISTS user_preferences (
        user_id TEXT NOT NULL,
        genre TEXT,
        emotion TEXT,
        item_id TEXT, -- Changed to TEXT to support book IDs
        item_type TEXT NOT NULL,
        feedback_type TEXT NOT NULL,
        timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (user_id, item_id, feedback_type),
        FOREIGN KEY (user_id) REFERENCES users (user_id)
      );

      -- New table for tracking recommendation variety
      CREATE TABLE IF NOT EXISTS user_recommendation_history (
        history_id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        item_id TEXT NOT NULL,
        item_type TEXT NOT NULL,
        emotions_context TEXT NOT NULL, -- JSON of emotions that led to this recommendation
        recommended_count INTEGER DEFAULT 1, -- How many times this item was recommended
        last_recommended DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users (user_id),
        UNIQUE(user_id, item_id, item_type)
      );
    `;

    this.db.exec(createTablesSQL);
    this.saveDatabase();
  }

  private saveDatabase(): void {
    if (!this.db) return;
    
    const data = this.db.export();
    const buffer = Array.from(data);
    localStorage.setItem('moodRecommenderDB', JSON.stringify(buffer));
  }

  // User management
  async createUser(username: string): Promise<User> {
    if (!this.initialized) await this.initialize();
    if (!this.db) throw new Error('Database not initialized');

    const userId = crypto.randomUUID();
    const timestamp = new Date().toISOString();

    const stmt = this.db.prepare(`
      INSERT INTO users (user_id, username, created_at)
      VALUES (?, ?, ?)
    `);

    try {
      stmt.run([userId, username, timestamp]);
      stmt.free();
      this.saveDatabase();

      return {
        user_id: userId,
        username,
        created_at: timestamp
      };
    } catch (error) {
      stmt.free();
      if (error instanceof Error && error.message.includes('UNIQUE constraint failed')) {
        throw new Error('Username already exists. Please choose a different username.');
      }
      throw error;
    }
  }

  async getUser(userId: string): Promise<User | null> {
    if (!this.initialized) await this.initialize();
    if (!this.db) throw new Error('Database not initialized');

    const result = this.db.exec(`
      SELECT * FROM users WHERE user_id = ?
    `, [userId]);

    if (result.length === 0 || result[0].values.length === 0) {
      return null;
    }

    const [user_id, username, created_at] = result[0].values[0];
    return {
      user_id: user_id as string,
      username: username as string,
      created_at: created_at as string
    };
  }

  async getUserByUsername(username: string): Promise<User | null> {
    if (!this.initialized) await this.initialize();
    if (!this.db) throw new Error('Database not initialized');

    const result = this.db.exec(`
      SELECT * FROM users WHERE username = ?
    `, [username]);

    if (result.length === 0 || result[0].values.length === 0) {
      return null;
    }

    const [user_id, username_result, created_at] = result[0].values[0];
    return {
      user_id: user_id as string,
      username: username_result as string,
      created_at: created_at as string
    };
  }

  // Session management
  async createSession(userId: string, emotions: { id: string; name: string }[]): Promise<UserSession> {
    if (!this.initialized) await this.initialize();
    if (!this.db) throw new Error('Database not initialized');

    const sessionId = crypto.randomUUID();
    const emotionsSelected = JSON.stringify(emotions.map(e => e.id));
    const emotionsNames = emotions.map(e => e.name).join(', ');
    const timestamp = new Date().toISOString();

    const stmt = this.db.prepare(`
      INSERT INTO user_sessions (session_id, user_id, emotions_selected, emotions_names, session_date)
      VALUES (?, ?, ?, ?, ?)
    `);

    stmt.run([sessionId, userId, emotionsSelected, emotionsNames, timestamp]);
    stmt.free();
    this.saveDatabase();

    return {
      session_id: sessionId,
      user_id: userId,
      emotions_selected: emotionsSelected,
      emotions_names: emotionsNames,
      session_date: timestamp,
      recommendations_count: 0
    };
  }

  async updateSessionRecommendationCount(sessionId: string, count: number): Promise<void> {
    if (!this.initialized) await this.initialize();
    if (!this.db) throw new Error('Database not initialized');

    const stmt = this.db.prepare(`
      UPDATE user_sessions SET recommendations_count = ? WHERE session_id = ?
    `);

    stmt.run([count, sessionId]);
    stmt.free();
    this.saveDatabase();
  }

  // Enhanced recommendation tracking with variety support
  async saveRecommendations(
    sessionId: string, 
    userId: string, 
    recommendations: Array<{
      id: number | string;
      title: string;
      type: 'movie' | 'tv' | 'book';
      poster_path: string;
      vote_average: number;
      genre_ids: number[];
    }>
  ): Promise<void> {
    if (!this.initialized) await this.initialize();
    if (!this.db) throw new Error('Database not initialized');

    const genreMap: Record<number, string> = {
      35: 'Comedy', 28: 'Action', 18: 'Drama', 27: 'Horror', 10749: 'Romance',
      53: 'Thriller', 878: 'Science Fiction', 14: 'Fantasy', 16: 'Animation',
      10751: 'Family', 9648: 'Mystery', 80: 'Crime', 99: 'Documentary',
      12: 'Adventure', 10402: 'Music', 10752: 'War', 36: 'History'
    };

    // Get emotions context for this session
    const sessionResult = this.db.exec(`
      SELECT emotions_selected FROM user_sessions WHERE session_id = ?
    `, [sessionId]);
    
    const emotionsContext = sessionResult.length > 0 && sessionResult[0].values.length > 0 
      ? sessionResult[0].values[0][0] as string 
      : '[]';

    const stmt = this.db.prepare(`
      INSERT OR REPLACE INTO user_recommendations 
      (recommendation_id, session_id, user_id, item_id, item_type, title, poster_path, genres, vote_average, recommended_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);

    const historyStmt = this.db.prepare(`
      INSERT OR REPLACE INTO user_recommendation_history 
      (history_id, user_id, item_id, item_type, emotions_context, recommended_count, last_recommended)
      VALUES (?, ?, ?, ?, ?, 
        COALESCE((SELECT recommended_count + 1 FROM user_recommendation_history WHERE user_id = ? AND item_id = ? AND item_type = ?), 1),
        ?)
    `);

    recommendations.forEach(rec => {
      const recommendationId = crypto.randomUUID();
      const historyId = crypto.randomUUID();
      const genres = rec.genre_ids.map(id => genreMap[id] || `ID:${id}`).join(', ');
      const timestamp = new Date().toISOString();
      const itemIdStr = String(rec.id);

      // Save recommendation
      stmt.run([
        recommendationId,
        sessionId,
        userId,
        itemIdStr,
        rec.type,
        rec.title,
        rec.poster_path,
        genres,
        rec.vote_average,
        timestamp
      ]);

      // Update variety tracking
      historyStmt.run([
        historyId,
        userId,
        itemIdStr,
        rec.type,
        emotionsContext,
        userId,
        itemIdStr,
        rec.type,
        timestamp
      ]);
    });

    stmt.free();
    historyStmt.free();
    this.saveDatabase();

    // Update session recommendation count
    await this.updateSessionRecommendationCount(sessionId, recommendations.length);
  }

  // Enhanced exclusion methods for variety
  async getExcludedItemIds(userId: string, emotionsContext?: string[]): Promise<(number | string)[]> {
    if (!this.initialized) await this.initialize();
    if (!this.db) throw new Error('Database not initialized');

    // Get recently recommended items (last 30 days) or items recommended multiple times
    let query = `
      SELECT DISTINCT item_id, item_type, recommended_count, last_recommended
      FROM user_recommendation_history 
      WHERE user_id = ? 
      AND (
        datetime(last_recommended) > datetime('now', '-30 days')
        OR recommended_count >= 2
      )
    `;

    const params = [userId];

    // If specific emotions context provided, prioritize excluding items from same emotions
    if (emotionsContext && emotionsContext.length > 0) {
      const emotionsList = emotionsContext.map(e => `"${e}"`).join(',');
      query += ` ORDER BY 
        CASE WHEN emotions_context LIKE '%${emotionsList}%' THEN 0 ELSE 1 END,
        recommended_count DESC, 
        last_recommended DESC
      `;
    } else {
      query += ` ORDER BY recommended_count DESC, last_recommended DESC`;
    }

    const result = this.db.exec(query, params);

    if (result.length === 0) return [];

    const excludedIds: (number | string)[] = [];
    result[0].values.forEach(row => {
      const [itemId, itemType] = row;
      // Convert numeric movie/TV IDs back to numbers, keep book IDs as strings
      if (itemType === 'book') {
        excludedIds.push(itemId as string);
      } else {
        const numericId = parseInt(itemId as string);
        if (!isNaN(numericId)) {
          excludedIds.push(numericId);
        }
      }
    });

    console.log(`🚫 Excluding ${excludedIds.length} previously recommended items for variety`);
    return excludedIds;
  }

  async getRecentlyRecommendedBooks(userId: string, days: number = 30): Promise<string[]> {
    if (!this.initialized) await this.initialize();
    if (!this.db) throw new Error('Database not initialized');

    const result = this.db.exec(`
      SELECT DISTINCT item_id 
      FROM user_recommendation_history 
      WHERE user_id = ? 
      AND item_type = 'book'
      AND datetime(last_recommended) > datetime('now', '-${days} days')
      ORDER BY last_recommended DESC
    `, [userId]);

    if (result.length === 0) return [];

    return result[0].values.map(row => row[0] as string);
  }

  // Favorites management (enhanced for variety)
  async addToFavorites(
    userId: string, 
    itemId: number | string, 
    itemType: 'movie' | 'tv' | 'book', 
    title: string, 
    posterPath: string, 
    voteAverage: number
  ): Promise<boolean> {
    if (!this.initialized) await this.initialize();
    if (!this.db) throw new Error('Database not initialized');

    // Check if user already has 10 favorites
    const countResult = this.db.exec(`
      SELECT COUNT(*) as count FROM user_favorites WHERE user_id = ?
    `, [userId]);

    const currentCount = countResult[0].values[0][0] as number;
    
    if (currentCount >= 10) {
      throw new Error('You can only have 10 favorites. Please remove one to add another.');
    }

    // Check if already favorited
    const itemIdStr = String(itemId);
    const existingResult = this.db.exec(`
      SELECT * FROM user_favorites WHERE user_id = ? AND item_id = ? AND item_type = ?
    `, [userId, itemIdStr, itemType]);

    if (existingResult.length > 0 && existingResult[0].values.length > 0) {
      return false; // Already favorited
    }

    const favoriteId = crypto.randomUUID();
    const timestamp = new Date().toISOString();

    const stmt = this.db.prepare(`
      INSERT INTO user_favorites (favorite_id, user_id, item_id, item_type, title, poster_path, vote_average, added_at)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);

    stmt.run([favoriteId, userId, itemIdStr, itemType, title, posterPath, voteAverage, timestamp]);
    stmt.free();
    this.saveDatabase();

    return true;
  }

  async removeFromFavorites(userId: string, itemId: number | string, itemType: 'movie' | 'tv' | 'book'): Promise<boolean> {
    if (!this.initialized) await this.initialize();
    if (!this.db) throw new Error('Database not initialized');

    const itemIdStr = String(itemId);
    const stmt = this.db.prepare(`
      DELETE FROM user_favorites WHERE user_id = ? AND item_id = ? AND item_type = ?
    `);

    const result = stmt.run([userId, itemIdStr, itemType]);
    stmt.free();
    this.saveDatabase();

    return result.changes > 0;
  }

  async getUserFavorites(userId: string): Promise<UserFavorite[]> {
    if (!this.initialized) await this.initialize();
    if (!this.db) throw new Error('Database not initialized');

    const result = this.db.exec(`
      SELECT * FROM user_favorites WHERE user_id = ? ORDER BY added_at DESC
    `, [userId]);

    if (result.length === 0) return [];

    const favorites: UserFavorite[] = [];
    const { columns, values } = result[0];
    
    values.forEach(row => {
      const favorite: any = {};
      columns.forEach((col, index) => {
        favorite[col] = row[index];
      });
      favorites.push(favorite as UserFavorite);
    });

    return favorites;
  }

  async isFavorite(userId: string, itemId: number | string, itemType: 'movie' | 'tv' | 'book'): Promise<boolean> {
    if (!this.initialized) await this.initialize();
    if (!this.db) throw new Error('Database not initialized');

    const itemIdStr = String(itemId);
    const result = this.db.exec(`
      SELECT 1 FROM user_favorites WHERE user_id = ? AND item_id = ? AND item_type = ?
    `, [userId, itemIdStr, itemType]);

    return result.length > 0 && result[0].values.length > 0;
  }

  // History methods (enhanced)
  async getUserSessions(userId: string, limit: number = 10): Promise<UserSession[]> {
    if (!this.initialized) await this.initialize();
    if (!this.db) throw new Error('Database not initialized');

    const result = this.db.exec(`
      SELECT * FROM user_sessions WHERE user_id = ? ORDER BY session_date DESC LIMIT ?
    `, [userId, limit]);

    if (result.length === 0) return [];

    const sessions: UserSession[] = [];
    const { columns, values } = result[0];
    
    values.forEach(row => {
      const session: any = {};
      columns.forEach((col, index) => {
        session[col] = row[index];
      });
      sessions.push(session as UserSession);
    });

    return sessions;
  }

  async getUserRecommendations(userId: string, limit: number = 50): Promise<UserRecommendation[]> {
    if (!this.initialized) await this.initialize();
    if (!this.db) throw new Error('Database not initialized');

    const result = this.db.exec(`
      SELECT * FROM user_recommendations WHERE user_id = ? ORDER BY recommended_at DESC LIMIT ?
    `, [userId, limit]);

    if (result.length === 0) return [];

    const recommendations: UserRecommendation[] = [];
    const { columns, values } = result[0];
    
    values.forEach(row => {
      const recommendation: any = {};
      columns.forEach((col, index) => {
        recommendation[col] = row[index];
      });
      recommendations.push(recommendation as UserRecommendation);
    });

    return recommendations;
  }

  // Enhanced preference methods
  async addPreference(preference: UserPreference): Promise<void> {
    if (!this.initialized) await this.initialize();
    if (!this.db) throw new Error('Database not initialized');

    const itemIdStr = String(preference.item_id);
    const stmt = this.db.prepare(`
      INSERT OR REPLACE INTO user_preferences 
      (user_id, genre, emotion, item_id, item_type, feedback_type, timestamp)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    stmt.run([
      preference.user_id,
      preference.genre,
      preference.emotion,
      itemIdStr,
      preference.item_type,
      preference.feedback_type,
      preference.timestamp
    ]);

    stmt.free();
    this.saveDatabase();
  }

  async getUserPreferences(userId: string): Promise<UserPreference[]> {
    if (!this.initialized) await this.initialize();
    if (!this.db) throw new Error('Database not initialized');

    const result = this.db.exec(`
      SELECT * FROM user_preferences WHERE user_id = ? ORDER BY timestamp DESC
    `, [userId]);

    if (result.length === 0) return [];

    const preferences: UserPreference[] = [];
    const { columns, values } = result[0];
    
    values.forEach(row => {
      const preference: any = {};
      columns.forEach((col, index) => {
        preference[col] = row[index];
      });
      preferences.push(preference as UserPreference);
    });

    return preferences;
  }

  async getLikedGenres(userId: string): Promise<string[]> {
    const preferences = await this.getUserPreferences(userId);
    const likedGenres = preferences
      .filter(p => p.feedback_type === 'liked' && p.genre)
      .map(p => p.genre);
    
    return [...new Set(likedGenres)];
  }

  async getDislikedGenres(userId: string): Promise<string[]> {
    const preferences = await this.getUserPreferences(userId);
    const dislikedGenres = preferences
      .filter(p => p.feedback_type === 'disliked' && p.genre)
      .map(p => p.genre);
    
    return [...new Set(dislikedGenres)];
  }

  // Variety and recommendation analytics
  async getRecommendationStats(userId: string): Promise<{
    totalRecommendations: number;
    uniqueItems: number;
    mostRecommendedGenres: Array<{ genre: string; count: number }>;
    varietyScore: number;
  }> {
    if (!this.initialized) await this.initialize();
    if (!this.db) throw new Error('Database not initialized');

    // Get basic stats
    const totalResult = this.db.exec(`
      SELECT COUNT(*) as total FROM user_recommendations WHERE user_id = ?
    `, [userId]);

    const uniqueResult = this.db.exec(`
      SELECT COUNT(DISTINCT item_id) as unique_count FROM user_recommendations WHERE user_id = ?
    `, [userId]);

    const total = totalResult[0].values[0][0] as number;
    const unique = uniqueResult[0].values[0][0] as number;

    // Calculate variety score (higher is better)
    const varietyScore = total > 0 ? Math.round((unique / total) * 100) : 0;

    return {
      totalRecommendations: total,
      uniqueItems: unique,
      mostRecommendedGenres: [], // Could be implemented if needed
      varietyScore
    };
  }

  async clearUserData(userId: string): Promise<void> {
    if (!this.initialized) await this.initialize();
    if (!this.db) throw new Error('Database not initialized');

    const tables = ['user_preferences', 'user_favorites', 'user_recommendations', 'user_sessions', 'user_recommendation_history'];
    
    tables.forEach(table => {
      const stmt = this.db!.prepare(`DELETE FROM ${table} WHERE user_id = ?`);
      stmt.run([userId]);
      stmt.free();
    });

    this.saveDatabase();
  }
}