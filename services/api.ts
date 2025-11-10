import Constants from 'expo-constants';
import { Platform } from 'react-native';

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

// ...existing code...
export const translateAPI = {
  async translate(text: string): Promise<string> {
    const getBaseUrl = () => {
      // prefer explicit config (Expo extra or env)
      const expoExtra = (Constants as any).expoConfig?.extra ?? (Constants as any).manifest?.extra;
      const configured = expoExtra?.API_URL || process.env.REACT_NATIVE_API_URL || process.env.EXPO_API_URL;
      if (configured) return configured.replace(/\/$/, '');

      // Web and iOS simulator: localhost works
      if (Platform.OS === 'web' || Platform.OS === 'ios') return 'http://localhost:5000';

      // Android emulator (default emulator) -> host machine
      if (Platform.OS === 'android' && !((Constants as any).isDevice)) {
        return 'http://10.0.2.2:5000';
      }

      // Physical device (Android/iOS) — try to derive from debuggerHost (Expo dev client)
      const manifest = (Constants as any).manifest || (Constants as any).expoConfig;
      const debuggerHost = manifest?.debuggerHost ?? manifest?.packagerOpts?.host;
      if (debuggerHost) {
        const host = debuggerHost.split(':')[0];
        return `http://${host}:5000`;
      }

      // Last resort: instruct user to configure API_URL
      console.error(
        'No API_URL found. Add your machine IP to expo extra.API_URL in app.json (e.g. "http://192.168.x.x:5000") or use Expo tunnel.'
      );
      return 'http://<YOUR_COMPUTER_IP>:5000';
    };

    const baseUrl = getBaseUrl();

    // if still placeholder, avoid making the request and return original text
    if (baseUrl.includes('<YOUR_COMPUTER_IP>')) {
      return text;
    }

    try {
      const response = await fetch(`${baseUrl}/translate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ q: text, source: 'en', target: 'vi' }),
      });
      const data = await response.json();
      return data.translatedText;
    } catch (error) {
      console.error('Translation error:', error, 'url=', baseUrl);
      return text;
    }
  },
};
// ...existing code...