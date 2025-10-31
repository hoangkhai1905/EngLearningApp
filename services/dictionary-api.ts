// services/dictionary-api.ts
import type { APIError, ParsedWordData } from '@/types';
import axios, { AxiosInstance } from 'axios';

// Free Dictionary API Response Type
interface FreeDictionaryResponse {
  word: string;
  phonetic?: string;
  phonetics: Array<{
    text?: string;
    audio?: string;
  }>;
  meanings: Array<{
    partOfSpeech: string;
    definitions: Array<{
      definition: string;
      example?: string;
      synonyms?: string[];
      antonyms?: string[];
    }>;
    synonyms?: string[];
    antonyms?: string[];
  }>;
}

class DictionaryAPIService {
  private static instance: DictionaryAPIService;
  private axiosInstance: AxiosInstance;

  private constructor() {
    this.axiosInstance = axios.create({
      baseURL: 'https://api.dictionaryapi.dev/api/v2/entries/en',
      timeout: 10000,
    });

    // Interceptors
    this.axiosInstance.interceptors.response.use(
      (response) => response,
      (error) => {
        const apiError: APIError = {
          message: error.response?.data?.message || 'API Error',
          status: error.response?.status,
          data: error.response?.data,
        };
        return Promise.reject(apiError);
      }
    );
  }

  public static getInstance(): DictionaryAPIService {
    if (!DictionaryAPIService.instance) {
      DictionaryAPIService.instance = new DictionaryAPIService();
    }
    return DictionaryAPIService.instance;
  }

  /**
   * Tìm kiếm định nghĩa từ
   */
  async searchWord(word: string): Promise<ParsedWordData> {
    try {
      const response = await this.axiosInstance.get<FreeDictionaryResponse[]>(
        `/${word.toLowerCase()}`
      );

      if (!response.data || response.data.length === 0) {
        throw new Error('Không tìm thấy từ này');
      }

      return this.parseWordData(response.data[0]);
    } catch (error: any) {
      if (error.response?.status === 404) {
        throw new Error('Không tìm thấy từ này');
      }
      throw new Error(error.message || 'Lỗi khi tìm kiếm từ');
    }
  }

  /**
   * Lấy thông tin phát âm
   */
  async getPronunciation(word: string): Promise<{
    phoneticSpelling: string;
    audioUrl: string;
  } | null> {
    try {
      const response = await this.axiosInstance.get<FreeDictionaryResponse[]>(
        `/${word.toLowerCase()}`
      );

      if (!response.data || response.data.length === 0) {
        return null;
      }

      const data = response.data[0];
      
      // Tìm audio URL (ưu tiên US pronunciation)
      let audioUrl = '';
      const usAudio = data.phonetics.find(p => p.audio && p.audio.includes('-us.'));
      const ukAudio = data.phonetics.find(p => p.audio && p.audio.includes('-uk.'));
      const anyAudio = data.phonetics.find(p => p.audio);

      audioUrl = usAudio?.audio || ukAudio?.audio || anyAudio?.audio || '';

      return {
        phoneticSpelling: data.phonetic || data.phonetics[0]?.text || '',
        audioUrl,
      };
    } catch (error) {
      console.error('Error getting pronunciation:', error);
      return null;
    }
  }

  /**
   * Lấy từ đồng nghĩa
   */
  async getSynonyms(word: string): Promise<string[]> {
    try {
      const response = await this.axiosInstance.get<FreeDictionaryResponse[]>(
        `/${word.toLowerCase()}`
      );

      if (!response.data || response.data.length === 0) {
        return [];
      }

      const synonyms = new Set<string>();
      const data = response.data[0];

      data.meanings.forEach((meaning) => {
        // Synonyms từ meaning level
        meaning.synonyms?.forEach(syn => synonyms.add(syn));
        
        // Synonyms từ definition level
        meaning.definitions.forEach((def) => {
          def.synonyms?.forEach(syn => synonyms.add(syn));
        });
      });

      return Array.from(synonyms).slice(0, 10);
    } catch (error) {
      console.error('Error getting synonyms:', error);
      return [];
    }
  }

  /**
   * Lấy từ trái nghĩa
   */
  async getAntonyms(word: string): Promise<string[]> {
    try {
      const response = await this.axiosInstance.get<FreeDictionaryResponse[]>(
        `/${word.toLowerCase()}`
      );

      if (!response.data || response.data.length === 0) {
        return [];
      }

      const antonyms = new Set<string>();
      const data = response.data[0];

      data.meanings.forEach((meaning) => {
        // Antonyms từ meaning level
        meaning.antonyms?.forEach(ant => antonyms.add(ant));
        
        // Antonyms từ definition level
        meaning.definitions.forEach((def) => {
          def.antonyms?.forEach(ant => antonyms.add(ant));
        });
      });

      return Array.from(antonyms).slice(0, 10);
    } catch (error) {
      console.error('Error getting antonyms:', error);
      return [];
    }
  }

  /**
   * Lấy câu ví dụ
   */
  async getExamples(word: string, limit: number = 5): Promise<string[]> {
    try {
      const response = await this.axiosInstance.get<FreeDictionaryResponse[]>(
        `/${word.toLowerCase()}`
      );

      if (!response.data || response.data.length === 0) {
        return [];
      }

      const examples: string[] = [];
      const data = response.data[0];

      data.meanings.forEach((meaning) => {
        meaning.definitions.forEach((def) => {
          if (def.example && examples.length < limit) {
            examples.push(def.example);
          }
        });
      });

      return examples;
    } catch (error) {
      console.error('Error getting examples:', error);
      return [];
    }
  }

  /**
   * Parse dữ liệu từ Free Dictionary API response
   */
  private parseWordData(data: FreeDictionaryResponse): ParsedWordData {
    // Pronunciation
    let audioUrl = '';
    const usAudio = data.phonetics.find(p => p.audio && p.audio.includes('-us.'));
    const ukAudio = data.phonetics.find(p => p.audio && p.audio.includes('-uk.'));
    const anyAudio = data.phonetics.find(p => p.audio);
    audioUrl = usAudio?.audio || ukAudio?.audio || anyAudio?.audio || '';

    const phoneticSpelling = data.phonetic || data.phonetics[0]?.text || '';

    // Definitions - Lấy từ meaning đầu tiên
    const firstMeaning = data.meanings[0];
    const definitions = firstMeaning?.definitions
      .slice(0, 3)
      .map(d => d.definition)
      .join('; ') || 'No definition available';

    // Examples
    const examples: string[] = [];
    data.meanings.forEach((meaning) => {
      meaning.definitions.forEach((def) => {
        if (def.example && examples.length < 5) {
          examples.push(def.example);
        }
      });
    });

    // Synonyms
    const synonymsSet = new Set<string>();
    data.meanings.forEach((meaning) => {
      meaning.synonyms?.forEach(syn => synonymsSet.add(syn));
      meaning.definitions.forEach((def) => {
        def.synonyms?.forEach(syn => synonymsSet.add(syn));
      });
    });
    const synonyms = Array.from(synonymsSet).slice(0, 5);

    // Antonyms
    const antonymsSet = new Set<string>();
    data.meanings.forEach((meaning) => {
      meaning.antonyms?.forEach(ant => antonymsSet.add(ant));
      meaning.definitions.forEach((def) => {
        def.antonyms?.forEach(ant => antonymsSet.add(ant));
      });
    });
    const antonyms = Array.from(antonymsSet).slice(0, 5);

    return {
      word: data.word,
      pronunciation: phoneticSpelling,
      audioUrl,
      definition: definitions,
      examples,
      lexicalCategory: firstMeaning?.partOfSpeech || 'unknown',
      synonyms: synonyms.length > 0 ? synonyms : undefined,
      antonyms: antonyms.length > 0 ? antonyms : undefined,
    };
  }

  /**
   * Kiểm tra kết nối API
   */
  async testConnection(): Promise<boolean> {
    try {
      await this.searchWord('hello');
      return true;
    } catch (error) {
      console.error('API connection test failed:', error);
      return false;
    }
  }
}

export default DictionaryAPIService.getInstance();