import * as SQLite from 'expo-sqlite';

export interface Word {
  id: number;
  word: string;
  phonetic: string;
  audio_url: string;
  meanings_json: string;
  status: 'known' | 'unknown' | 'searched';
  source: 'flashcard' | 'dictionary' | 'both';
  last_seen: string;
  times_seen: number;
}

export interface SearchHistory {
  id: number;
  word_id: number;
  searched_at: string;
  query_text: string;
  word?: string;
}

class Database {
  private db: SQLite.SQLiteDatabase | null = null;

  async init() {
    this.db = await SQLite.openDatabaseAsync('vocab.db');
    
    await this.db.execAsync(`
      CREATE TABLE IF NOT EXISTS words (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        word TEXT UNIQUE,
        phonetic TEXT,
        audio_url TEXT,
        meanings_json TEXT,
        status TEXT CHECK(status IN ('known', 'unknown', 'searched')),
        source TEXT CHECK(source IN ('flashcard', 'dictionary', 'both')),
        last_seen TEXT,
        times_seen INTEGER DEFAULT 0
      );

      CREATE TABLE IF NOT EXISTS search_history (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        word_id INTEGER,
        searched_at TEXT DEFAULT CURRENT_TIMESTAMP,
        query_text TEXT,
        FOREIGN KEY(word_id) REFERENCES words(id)
      );

      CREATE TABLE IF NOT EXISTS review_queue (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        word_id INTEGER,
        next_review TEXT,
        review_count INTEGER DEFAULT 0,
        last_result TEXT,
        FOREIGN KEY(word_id) REFERENCES words(id)
      );
    `);
  }

  async insertWord(
    word: string,
    phonetic: string,
    audioUrl: string,
    meaningsJson: string,
    status: string,
    source: string
  ): Promise<number> {
    const existing = await this.db!.getFirstAsync<Word>(
      'SELECT * FROM words WHERE word = ?',
      [word]
    );

    if (existing) {
      await this.db!.runAsync(
        'UPDATE words SET status = ?, times_seen = times_seen + 1, last_seen = ?, source = ? WHERE id = ?',
        [status, new Date().toISOString(), source, existing.id]
      );
      return existing.id;
    }

    const result = await this.db!.runAsync(
      'INSERT INTO words (word, phonetic, audio_url, meanings_json, status, source, last_seen, times_seen) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [word, phonetic, audioUrl, meaningsJson, status, source, new Date().toISOString(), 1]
    );

    return result.lastInsertRowId;
  }

  async getWord(word: string): Promise<Word | null> {
    return await this.db!.getFirstAsync<Word>(
      'SELECT * FROM words WHERE word = ?',
      [word]
    );
  }

  async addSearchHistory(wordId: number, queryText: string) {
    await this.db!.runAsync(
      'INSERT INTO search_history (word_id, query_text) VALUES (?, ?)',
      [wordId, queryText]
    );
  }

  async getSearchHistory(): Promise<SearchHistory[]> {
    const results = await this.db!.getAllAsync<SearchHistory>(
      `SELECT sh.*, w.word 
       FROM search_history sh 
       LEFT JOIN words w ON sh.word_id = w.id 
       ORDER BY sh.searched_at DESC 
       LIMIT 50`
    );
    return results;
  }

  async getUnknownWords(): Promise<Word[]> {
    return await this.db!.getAllAsync<Word>(
      'SELECT * FROM words WHERE status = ? ORDER BY last_seen DESC',
      ['unknown']
    );
  }

  async updateWordStatus(wordId: number, status: string) {
    await this.db!.runAsync(
      'UPDATE words SET status = ?, last_seen = ? WHERE id = ?',
      [status, new Date().toISOString(), wordId]
    );
  }

  async addToReviewQueue(wordId: number) {
    const exists = await this.db!.getFirstAsync(
      'SELECT * FROM review_queue WHERE word_id = ?',
      [wordId]
    );

    if (!exists) {
      const nextReview = new Date();
      nextReview.setDate(nextReview.getDate() + 1);
      
      await this.db!.runAsync(
        'INSERT INTO review_queue (word_id, next_review, review_count) VALUES (?, ?, ?)',
        [wordId, nextReview.toISOString(), 0]
      );
    }
  }

  async getReviewWords(): Promise<Word[]> {
    const now = new Date().toISOString();
    const results = await this.db!.getAllAsync<Word>(
      `SELECT w.* FROM words w 
       INNER JOIN review_queue rq ON w.id = rq.word_id 
       WHERE rq.next_review <= ? 
       ORDER BY rq.next_review ASC
       LIMIT 20`,
      [now]
    );
    return results;
  }

  async clearData() {
    await this.db!.execAsync(`
      DELETE FROM search_history;
      DELETE FROM review_queue;
      DELETE FROM words;
    `);
  }
}

export const db = new Database();