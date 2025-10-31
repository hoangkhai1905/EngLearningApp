// hooks/useWords.ts
import { ERROR_MESSAGES, SUCCESS_MESSAGES } from '@/constants/config';
import { WordQueries } from '@/database/queries';
// import oxfordAPI from '@/services/oxford-api';
import dictionaryApi from '@/services/dictionary-api';
import type { ParsedWordData, SavedWord, Word } from '@/types';
import { useCallback, useEffect, useState } from 'react';
import { Alert } from 'react-native';

interface UseWordsReturn {
  words: SavedWord[];
  loading: boolean;
  error: string | null;
  searchWord: (query: string) => Promise<ParsedWordData | null>;
  saveWord: (wordData: ParsedWordData) => Promise<void>;
  deleteWord: (id: number) => Promise<void>;
  toggleFavorite: (id: number) => Promise<void>;
  refreshWords: () => Promise<void>;
  searchLocalWords: (keyword: string) => Promise<void>;
  getWordById: (id: number) => Promise<Word | null>;
}

export function useWords(): UseWordsReturn {
  const [words, setWords] = useState<SavedWord[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadWords();
  }, []);

  // Tải tất cả từ đã lưu
  const loadWords = async () => {
    try {
      setLoading(true);
      const allWords = await WordQueries.getAllWords();
      setWords(allWords);
      setError(null);
    } catch (err) {
      console.error('Error loading words:', err);
      setError(ERROR_MESSAGES.DATABASE_ERROR);
    } finally {
      setLoading(false);
    }
  };

  // Tìm kiếm từ qua Oxford API
  const searchWord = async (query: string): Promise<ParsedWordData | null> => {
    if (!query.trim()) {
      Alert.alert('Lỗi', 'Vui lòng nhập từ cần tìm');
      return null;
    }

    try {
      setLoading(true);
      setError(null);
      const wordData = await dictionaryApi.searchWord(query);
      return wordData;
    } catch (err: any) {
      console.error('Error searching word:', err);
      const errorMessage = err.message || ERROR_MESSAGES.API_ERROR;
      setError(errorMessage);
      Alert.alert('Lỗi', errorMessage);
      return null;
    } finally {
      setLoading(false);
    }
  };

  // Lưu từ vào database
  const saveWord = async (wordData: ParsedWordData): Promise<void> => {
    try {
      setLoading(true);
      await WordQueries.saveWord(wordData);
      await loadWords(); // Refresh danh sách
      setError(null);
      Alert.alert('Thành công', SUCCESS_MESSAGES.WORD_SAVED);
    } catch (err) {
      console.error('Error saving word:', err);
      setError(ERROR_MESSAGES.DATABASE_ERROR);
      Alert.alert('Lỗi', ERROR_MESSAGES.DATABASE_ERROR);
    } finally {
      setLoading(false);
    }
  };

  // Xóa từ
  const deleteWord = async (id: number): Promise<void> => {
    try {
      await WordQueries.deleteWord(id);
      setWords((prev) => prev.filter((w) => w.id !== id));
      Alert.alert('Thành công', SUCCESS_MESSAGES.WORD_DELETED);
    } catch (err) {
      console.error('Error deleting word:', err);
      Alert.alert('Lỗi', ERROR_MESSAGES.DATABASE_ERROR);
    }
  };

  // Toggle favorite - Reload lại danh sách sau khi toggle
  const toggleFavorite = async (id: number): Promise<void> => {
    try {
      await WordQueries.toggleFavorite(id);
      // Reload words để lấy trạng thái favorite mới từ database
      await loadWords();
    } catch (err) {
      console.error('Error toggling favorite:', err);
      Alert.alert('Lỗi', ERROR_MESSAGES.DATABASE_ERROR);
    }
  };

  // Refresh danh sách từ
  const refreshWords = useCallback(async () => {
    await loadWords();
  }, []);

  // Tìm kiếm từ trong database local
  const searchLocalWords = async (keyword: string): Promise<void> => {
    try {
      setLoading(true);
      if (!keyword.trim()) {
        await loadWords();
        return;
      }
      const results = await WordQueries.searchWords(keyword);
      setWords(results);
      setError(null);
    } catch (err) {
      console.error('Error searching local words:', err);
      setError(ERROR_MESSAGES.DATABASE_ERROR);
    } finally {
      setLoading(false);
    }
  };

  // Lấy chi tiết từ theo ID
  const getWordById = async (id: number): Promise<Word | null> => {
    try {
      return await WordQueries.getWordById(id);
    } catch (err) {
      console.error('Error getting word by id:', err);
      return null;
    }
  };

  return {
    words,
    loading,
    error,
    searchWord,
    saveWord,
    deleteWord,
    toggleFavorite,
    refreshWords,
    searchLocalWords,
    getWordById,
  };
}