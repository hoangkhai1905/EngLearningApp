
export interface DictionaryEntry {
  word: string;
  phonetic?: string;
  phonetics: Array<{ text?: string; audio?: string }>;
  meanings: Array<{
    partOfSpeech: string;
    definitions: Array<{
      definition: string;
      example?: string;
    }>;
  }>;
}

export const dictionaryAPI = {
  async getDefinition(word: string): Promise<DictionaryEntry> {
    const response = await fetch(
      `https://api.dictionaryapi.dev/api/v2/entries/en/${word}`
    );
    if (!response.ok) throw new Error('Word not found');
    const data = await response.json();
    return data[0];
  },
};

export const randomWordsAPI = {
  async getRandomWords(count: number = 10): Promise<string[]> {
    try {
      const response = await fetch(
        `https://random-word-api.vercel.app/api?words=${count * 2}`
      );
      return await response.json();
    } catch {
      return ['apple', 'book', 'cat', 'dog', 'elephant', 'flower', 'garden', 'house', 'journey', 'kingdom'];
    }
  },
};

// DeepL API configuration
const DEEPL_API_KEY = 'b6946459-785b-44b7-a328-0135e3e328d9:fx';
const DEEPL_API_URL = 'https://api-free.deepl.com/v2/translate';

export const translateAPI = {
  async translate(text: string): Promise<string> {
    try {
      const response = await fetch(DEEPL_API_URL, {
        method: 'POST',
        headers: {
          'Authorization': `DeepL-Auth-Key ${DEEPL_API_KEY}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text: [text],
          source_lang: 'EN',
          target_lang: 'VI',
        }),
      });

      if (!response.ok) {
        throw new Error(`DeepL API error: ${response.status}`);
      }

      const data = await response.json();
      return data.translations[0].text;
    } catch (error) {
      console.error('Translation error:', error);
      return text;
    }
  },
};
// ...existing code...