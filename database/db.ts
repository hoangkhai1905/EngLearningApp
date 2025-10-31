// database/db.ts
import { DATABASE_CONFIG } from '@/constants/config';
import * as SQLite from 'expo-sqlite';

class Database {
  private static instance: Database;
  private db: SQLite.SQLiteDatabase | null = null;

  private constructor() {
    // Constructor rỗng, khởi tạo database trong init()
  }

  public static getInstance(): Database {
    if (!Database.instance) {
      Database.instance = new Database();
    }
    return Database.instance;
  }

  /**
   * Khởi tạo database và tạo các bảng
   */
  public async init(): Promise<void> {
    try {
      // Mở database với API mới của Expo SDK 54
      this.db = await SQLite.openDatabaseAsync(DATABASE_CONFIG.name);

      // Tạo các bảng
      await this.db.execAsync(`
        PRAGMA foreign_keys = ON;
        
        -- Bảng từ vựng
        CREATE TABLE IF NOT EXISTS saved_words (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          word TEXT UNIQUE NOT NULL,
          definition TEXT NOT NULL,
          pronunciation TEXT,
          lexical_category TEXT,
          audio_url TEXT,
          is_favorite INTEGER DEFAULT 0,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );

        -- Bảng ví dụ
        CREATE TABLE IF NOT EXISTS examples (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          word_id INTEGER NOT NULL,
          example_text TEXT NOT NULL,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY(word_id) REFERENCES saved_words(id) ON DELETE CASCADE
        );

        -- Bảng từ đồng nghĩa
        CREATE TABLE IF NOT EXISTS synonyms (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          word_id INTEGER NOT NULL,
          synonym_text TEXT NOT NULL,
          FOREIGN KEY(word_id) REFERENCES saved_words(id) ON DELETE CASCADE
        );

        -- Bảng từ trái nghĩa
        CREATE TABLE IF NOT EXISTS antonyms (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          word_id INTEGER NOT NULL,
          antonym_text TEXT NOT NULL,
          FOREIGN KEY(word_id) REFERENCES saved_words(id) ON DELETE CASCADE
        );

        -- Bảng tiến độ học tập
        CREATE TABLE IF NOT EXISTS progress (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          word_id INTEGER UNIQUE NOT NULL,
          correct_count INTEGER DEFAULT 0,
          wrong_count INTEGER DEFAULT 0,
          mastery_level INTEGER DEFAULT 0,
          last_practiced DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY(word_id) REFERENCES saved_words(id) ON DELETE CASCADE
        );

        -- Bảng lịch sử học tập
        CREATE TABLE IF NOT EXISTS study_sessions (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          session_date DATE DEFAULT (date('now')),
          words_studied INTEGER DEFAULT 0,
          quiz_score REAL DEFAULT 0,
          duration INTEGER DEFAULT 0,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP
        );

        -- Bảng kết quả quiz
        CREATE TABLE IF NOT EXISTS quiz_results (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          session_id INTEGER,
          word_id INTEGER NOT NULL,
          question_type TEXT NOT NULL,
          is_correct INTEGER NOT NULL,
          selected_answer TEXT,
          correct_answer TEXT NOT NULL,
          time_spent INTEGER DEFAULT 0,
          created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
          FOREIGN KEY(session_id) REFERENCES study_sessions(id) ON DELETE CASCADE,
          FOREIGN KEY(word_id) REFERENCES saved_words(id) ON DELETE CASCADE
        );

        -- Tạo indexes để tăng tốc query
        CREATE INDEX IF NOT EXISTS idx_word ON saved_words(word);
        CREATE INDEX IF NOT EXISTS idx_word_id ON examples(word_id);
        CREATE INDEX IF NOT EXISTS idx_progress_word ON progress(word_id);
        CREATE INDEX IF NOT EXISTS idx_session_date ON study_sessions(session_date);
      `);

      console.log('Database initialized successfully');
    } catch (error) {
      console.error('Database initialization error:', error);
      throw error;
    }
  }

  /**
   * Execute SQL query với params
   */
  public async executeSql(
    sql: string,
    params: any[] = []
  ): Promise<SQLite.SQLiteRunResult> {
    if (!this.db) {
      throw new Error('Database not initialized. Call init() first.');
    }

    try {
      return await this.db.runAsync(sql, params);
    } catch (error) {
      console.error('SQL execution error:', error);
      throw error;
    }
  }

  /**
   * Execute query và trả về tất cả kết quả
   */
  public async getAllAsync<T = any>(
    sql: string,
    params: any[] = []
  ): Promise<T[]> {
    if (!this.db) {
      throw new Error('Database not initialized. Call init() first.');
    }

    try {
      return await this.db.getAllAsync<T>(sql, params);
    } catch (error) {
      console.error('SQL query error:', error);
      throw error;
    }
  }

  /**
   * Execute query và trả về kết quả đầu tiên
   */
  public async getFirstAsync<T = any>(
    sql: string,
    params: any[] = []
  ): Promise<T | null> {
    if (!this.db) {
      throw new Error('Database not initialized. Call init() first.');
    }

    try {
      return await this.db.getFirstAsync<T>(sql, params);
    } catch (error) {
      console.error('SQL query error:', error);
      throw error;
    }
  }

  /**
   * Execute multiple SQL queries in a transaction
   */
  public async transaction(
    queries: Array<{ sql: string; params?: any[] }>
  ): Promise<void> {
    if (!this.db) {
      throw new Error('Database not initialized. Call init() first.');
    }

    try {
      await this.db.withTransactionAsync(async () => {
        for (const { sql, params = [] } of queries) {
          await this.db!.runAsync(sql, params);
        }
      });
    } catch (error) {
      console.error('Transaction error:', error);
      throw error;
    }
  }

  /**
   * Drop all tables (for testing/reset)
   */
  public async dropAllTables(): Promise<void> {
    if (!this.db) {
      throw new Error('Database not initialized. Call init() first.');
    }

    const tables = [
      'quiz_results',
      'study_sessions',
      'progress',
      'antonyms',
      'synonyms',
      'examples',
      'saved_words',
    ];

    try {
      await this.db.withTransactionAsync(async () => {
        for (const table of tables) {
          await this.db!.execAsync(`DROP TABLE IF EXISTS ${table}`);
        }
      });
    } catch (error) {
      console.error('Drop tables error:', error);
      throw error;
    }
  }

  /**
   * Reset database (drop and recreate)
   */
  public async reset(): Promise<void> {
    await this.dropAllTables();
    await this.init();
  }

  /**
   * Get database instance
   */
  public getDb(): SQLite.SQLiteDatabase {
    if (!this.db) {
      throw new Error('Database not initialized. Call init() first.');
    }
    return this.db;
  }

  /**
   * Close database connection
   */
  public async close(): Promise<void> {
    if (this.db) {
      await this.db.closeAsync();
      this.db = null;
      console.log('Database connection closed');
    }
  }
}

export default Database.getInstance();