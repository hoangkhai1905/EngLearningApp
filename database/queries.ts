// database/queries.ts
import type { ParsedWordData, Progress, QuizResult, Word } from '@/types';
import db from './db';

export class WordQueries {
  /**
   * Lưu từ mới vào database
   */
  static async saveWord(wordData: ParsedWordData): Promise<number> {
    const { word, definition, pronunciation, audioUrl, lexicalCategory, examples, synonyms, antonyms } = wordData;

    // Lưu từ và lấy ID
    const wordResult = await db.executeSql(
      `INSERT OR REPLACE INTO saved_words 
        (word, definition, pronunciation, lexical_category, audio_url, updated_at)
        VALUES (?, ?, ?, ?, ?, CURRENT_TIMESTAMP)`,
      [word, definition, pronunciation, lexicalCategory, audioUrl]
    );

    // Lấy wordId
    let wordId = wordResult.lastInsertRowId;
    if (!wordId) {
      const existingWord = await db.getFirstAsync<{ id: number }>(
        'SELECT id FROM saved_words WHERE word = ?',
        [word]
      );
      wordId = existingWord?.id || 0;
    }

    // Xóa dữ liệu cũ và thêm mới trong một transaction
    const queries: Array<{ sql: string; params?: any[] }> = [
      { sql: 'DELETE FROM examples WHERE word_id = ?', params: [wordId] },
      { sql: 'DELETE FROM synonyms WHERE word_id = ?', params: [wordId] },
      { sql: 'DELETE FROM antonyms WHERE word_id = ?', params: [wordId] },
    ];

    // Thêm examples
    if (examples && examples.length > 0) {
      examples.forEach(ex => {
        queries.push({
          sql: 'INSERT INTO examples (word_id, example_text) VALUES (?, ?)',
          params: [wordId, ex],
        });
      });
    }

    // Thêm synonyms
    if (synonyms && synonyms.length > 0) {
      synonyms.forEach(syn => {
        queries.push({
          sql: 'INSERT INTO synonyms (word_id, synonym_text) VALUES (?, ?)',
          params: [wordId, syn],
        });
      });
    }

    // Thêm antonyms
    if (antonyms && antonyms.length > 0) {
      antonyms.forEach(ant => {
        queries.push({
          sql: 'INSERT INTO antonyms (word_id, antonym_text) VALUES (?, ?)',
          params: [wordId, ant],
        });
      });
    }

    // Khởi tạo progress
    queries.push({
      sql: 'INSERT OR IGNORE INTO progress (word_id, mastery_level) VALUES (?, 0)',
      params: [wordId],
    });

    await db.transaction(queries);

    return wordId;
  }

  /**
   * Lấy tất cả từ đã lưu
   */
  static async getAllWords(limit?: number, offset?: number): Promise<Word[]> {
  let sql = `
    SELECT 
      w.id, w.word, w.definition, w.pronunciation, 
      w.lexical_category as lexicalCategory,
      w.audio_url as audioUrl,
      w.created_at as createdAt,
      GROUP_CONCAT(e.example_text, '|||') as examples
    FROM saved_words w
    LEFT JOIN examples e ON w.id = e.word_id
    GROUP BY w.id
    ORDER BY w.created_at DESC
  `;

  const params: any[] = [];
  if (limit) {
    sql += ' LIMIT ?';
    params.push(limit);
  }
  if (offset) {
    sql += ' OFFSET ?';
    params.push(offset);
  }

  const rows = await db.getAllAsync<any>(sql, params);

  return rows.map(row => ({
    ...row,
    examples: row.examples ? row.examples.split('|||') : [],
  }));
}
  /**
   * Tìm kiếm từ theo keyword
   */
  static async searchWords(keyword: string): Promise<Word[]> {
    const sql = `
      SELECT 
        w.id, w.word, w.definition, w.pronunciation,
        w.lexical_category as lexicalCategory,
        w.audio_url as audioUrl,
        w.created_at as createdAt,
        GROUP_CONCAT(e.example_text, '|||') as examples
      FROM saved_words w
      LEFT JOIN examples e ON w.id = e.word_id
      WHERE w.word LIKE ? OR w.definition LIKE ?
      GROUP BY w.id
      ORDER BY w.word
    `;

    const searchPattern = `%${keyword}%`;
    const rows = await db.getAllAsync<any>(sql, [searchPattern, searchPattern]);

    return rows.map(row => ({
      ...row,
      examples: row.examples ? row.examples.split('|||') : [],
    }));
  }

  /**
   * Lấy chi tiết từ theo ID
   */
  static async getWordById(id: number): Promise<Word | null> {
    const word = await db.getFirstAsync<any>(
      `SELECT 
        id, word, definition, pronunciation, 
        lexical_category, audio_url, created_at
       FROM saved_words 
       WHERE id = ?`,
      [id]
    );

    if (!word) return null;

    // Lấy examples
    const examplesRows = await db.getAllAsync<{ example_text: string }>(
      'SELECT example_text FROM examples WHERE word_id = ?',
      [id]
    );

    const examples = examplesRows.map(row => row.example_text);

    return {
      id: word.id,
      word: word.word,
      definition: word.definition,
      pronunciation: word.pronunciation,
      lexicalCategory: word.lexical_category,
      audioUrl: word.audio_url,
      createdAt: word.created_at,
      examples,
    };
  }

  /**
   * Xóa từ
   */
  static async deleteWord(id: number): Promise<void> {
    await db.executeSql('DELETE FROM saved_words WHERE id = ?', [id]);
  }

  /**
   * Toggle favorite
   */
  static async toggleFavorite(id: number): Promise<void> {
    await db.executeSql(
      `UPDATE saved_words 
       SET is_favorite = CASE WHEN is_favorite = 1 THEN 0 ELSE 1 END 
       WHERE id = ?`,
      [id]
    );
  }

  /**
   * Lấy từ yêu thích
   */
  static async getFavoriteWords(): Promise<Word[]> {
    const rows = await db.getAllAsync<any>(
      `SELECT 
        w.id, w.word, w.definition, w.pronunciation,
        w.lexical_category as lexicalCategory,
        w.audio_url as audioUrl,
        w.created_at as createdAt,
        GROUP_CONCAT(e.example_text, '|||') as examples
       FROM saved_words w
       LEFT JOIN examples e ON w.id = e.word_id
       WHERE w.is_favorite = 1
       GROUP BY w.id
       ORDER BY w.word`
    );

    return rows.map(row => ({
      ...row,
      examples: row.examples ? row.examples.split('|||') : [],
    }));
  }

  /**
   * Kiểm tra từ đã tồn tại chưa
   */
  static async wordExists(word: string): Promise<boolean> {
    const result = await db.getFirstAsync<{ count: number }>(
      'SELECT COUNT(*) as count FROM saved_words WHERE word = ?',
      [word]
    );
    return (result?.count || 0) > 0;
  }

  /**
   * Đếm tổng số từ
   */
  static async getWordCount(): Promise<number> {
    const result = await db.getFirstAsync<{ count: number }>(
      'SELECT COUNT(*) as count FROM saved_words'
    );
    return result?.count || 0;
  }
}

export class ProgressQueries {
  /**
   * Cập nhật tiến độ học tập
   */
  static async updateProgress(
    wordId: number,
    isCorrect: boolean
  ): Promise<void> {
    const currentProgress = await db.getFirstAsync<{
      correct_count: number;
      wrong_count: number;
    }>(
      'SELECT correct_count, wrong_count FROM progress WHERE word_id = ?',
      [wordId]
    );

    if (!currentProgress) {
      // Tạo mới progress
      await db.executeSql(
        `INSERT INTO progress (word_id, correct_count, wrong_count, mastery_level, last_practiced)
         VALUES (?, ?, ?, ?, CURRENT_TIMESTAMP)`,
        [wordId, isCorrect ? 1 : 0, isCorrect ? 0 : 1, isCorrect ? 10 : 0]
      );
    } else {
      const newCorrect = isCorrect 
        ? currentProgress.correct_count + 1 
        : currentProgress.correct_count;
      const newWrong = !isCorrect 
        ? currentProgress.wrong_count + 1 
        : currentProgress.wrong_count;
      
      // Tính mastery level (0-100)
      const total = newCorrect + newWrong;
      const masteryLevel = total > 0 ? Math.round((newCorrect / total) * 100) : 0;

      await db.executeSql(
        `UPDATE progress 
         SET correct_count = ?, wrong_count = ?, mastery_level = ?, last_practiced = CURRENT_TIMESTAMP
         WHERE word_id = ?`,
        [newCorrect, newWrong, masteryLevel, wordId]
      );
    }
  }

  /**
   * Lấy tiến độ của từ
   */
  static async getProgress(wordId: number): Promise<Progress | null> {
    const result = await db.getFirstAsync<any>(
      'SELECT * FROM progress WHERE word_id = ?',
      [wordId]
    );

    if (!result) return null;

    // Map snake_case từ database sang camelCase
    return {
      id: result.id,
      wordId: result.word_id,
      correctCount: result.correct_count,
      wrongCount: result.wrong_count,
      masteryLevel: result.mastery_level,
      lastPracticed: result.last_practiced,
    };
  }

  /**
   * Lấy tất cả tiến độ
   */
  static async getAllProgress(): Promise<Progress[]> {
    const results = await db.getAllAsync<any>(
      'SELECT * FROM progress ORDER BY mastery_level DESC'
    );

    // Map mỗi row sang camelCase
    return results.map(row => ({
      id: row.id,
      wordId: row.word_id,
      correctCount: row.correct_count,
      wrongCount: row.wrong_count,
      masteryLevel: row.mastery_level,
      lastPracticed: row.last_practiced,
    }));
  }

  /**
   * Lấy từ cần ôn tập (mastery level thấp)
   */
  static async getWordsToReview(limit: number = 10): Promise<Word[]> {
    const rows = await db.getAllAsync<any>(
      `SELECT 
        w.id, w.word, w.definition, w.pronunciation,
        w.lexical_category as lexicalCategory,
        w.audio_url as audioUrl,
        w.created_at as createdAt,
        p.mastery_level as masteryLevel,
        GROUP_CONCAT(e.example_text, '|||') as examples
       FROM saved_words w
       INNER JOIN progress p ON w.id = p.word_id
       LEFT JOIN examples e ON w.id = e.word_id
       WHERE p.mastery_level < 70
       GROUP BY w.id
       ORDER BY p.mastery_level ASC, p.last_practiced ASC
       LIMIT ?`,
      [limit]
    );

    return rows.map(row => ({
      id: row.id,
      word: row.word,
      definition: row.definition,
      pronunciation: row.pronunciation,
      lexicalCategory: row.lexicalCategory,
      audioUrl: row.audioUrl,
      createdAt: row.createdAt,
      examples: row.examples ? row.examples.split('|||') : [],
    }));
  }

  /**
   * Reset tiến độ của một từ
   */
  static async resetProgress(wordId: number): Promise<void> {
    await db.executeSql(
      `UPDATE progress 
       SET correct_count = 0, wrong_count = 0, mastery_level = 0, last_practiced = CURRENT_TIMESTAMP
       WHERE word_id = ?`,
      [wordId]
    );
  }
}

export class SessionQueries {
  /**
   * Tạo study session mới
   */
  static async createSession(
    wordsStudied: number,
    quizScore: number,
    duration: number
  ): Promise<number> {
    const result = await db.executeSql(
      `INSERT INTO study_sessions (words_studied, quiz_score, duration)
       VALUES (?, ?, ?)`,
      [wordsStudied, quizScore, duration]
    );

    return result.lastInsertRowId || 0;
  }

  /**
   * Lưu kết quả quiz
   */
  static async saveQuizResult(
    sessionId: number,
    wordId: number,
    questionType: string,
    isCorrect: boolean,
    selectedAnswer: string,
    correctAnswer: string,
    timeSpent: number
  ): Promise<void> {
    await db.executeSql(
      `INSERT INTO quiz_results 
       (session_id, word_id, question_type, is_correct, selected_answer, correct_answer, time_spent)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        sessionId,
        wordId,
        questionType,
        isCorrect ? 1 : 0,
        selectedAnswer,
        correctAnswer,
        timeSpent,
      ]
    );
  }

  /**
   * Lấy thống kê theo tuần
   */
  static async getWeeklyStats(): Promise<Array<{
    date: string;
    wordsStudied: number;
    avgScore: number;
  }>> {
    return await db.getAllAsync<any>(
      `SELECT 
        session_date as date,
        SUM(words_studied) as wordsStudied,
        AVG(quiz_score) as avgScore
       FROM study_sessions
       WHERE session_date >= date('now', '-7 days')
       GROUP BY session_date
       ORDER BY session_date`
    );
  }

  /**
   * Lấy thống kê tổng quan
   */
  static async getOverallStats(): Promise<{
    totalWords: number;
    totalSessions: number;
    avgScore: number;
    totalStudyTime: number;
  }> {
    const result = await db.getFirstAsync<any>(
      `SELECT 
        COUNT(DISTINCT w.id) as totalWords,
        COUNT(DISTINCT s.id) as totalSessions,
        COALESCE(AVG(s.quiz_score), 0) as avgScore,
        COALESCE(SUM(s.duration), 0) as totalStudyTime
       FROM saved_words w
       LEFT JOIN study_sessions s ON 1=1`
    );

    return {
      totalWords: result?.totalWords || 0,
      totalSessions: result?.totalSessions || 0,
      avgScore: result?.avgScore || 0,
      totalStudyTime: result?.totalStudyTime || 0,
    };
  }

  /**
   * Lấy lịch sử sessions
   */
  static async getRecentSessions(limit: number = 10): Promise<any[]> {
    return await db.getAllAsync<any>(
      `SELECT 
        id,
        session_date as sessionDate,
        words_studied as wordsStudied,
        quiz_score as quizScore,
        duration,
        created_at as createdAt
       FROM study_sessions
       ORDER BY created_at DESC
       LIMIT ?`,
      [limit]
    );
  }

  /**
   * Lấy chi tiết kết quả quiz của một session
   */
  static async getQuizResults(sessionId: number): Promise<QuizResult[]> {
    return await db.getAllAsync<any>(
      `SELECT 
        qr.id,
        qr.word_id as wordId,
        qr.question_type as questionType,
        qr.is_correct as isCorrect,
        qr.selected_answer as selectedAnswer,
        qr.correct_answer as correctAnswer,
        qr.time_spent as timeSpent,
        qr.created_at as createdAt,
        w.word
       FROM quiz_results qr
       INNER JOIN saved_words w ON qr.word_id = w.id
       WHERE qr.session_id = ?
       ORDER BY qr.created_at`,
      [sessionId]
    );
  }

  /**
   * Xóa sessions cũ (giữ lại N sessions gần nhất)
   */
  static async cleanupOldSessions(keepLast: number = 50): Promise<void> {
    await db.executeSql(
      `DELETE FROM study_sessions 
       WHERE id NOT IN (
         SELECT id FROM study_sessions 
         ORDER BY created_at DESC 
         LIMIT ?
       )`,
      [keepLast]
    );
  }
}