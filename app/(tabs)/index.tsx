import { useState } from 'react';
import { ActivityIndicator, StatusBar, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { WordResult } from '../../components/WordResult';
import { useTheme } from '../../context/ThemeContext';
import type { DictionaryEntry } from '../../services/api';
import { dictionaryAPI } from '../../services/api';
import { db } from '../../services/database';

export default function DictionaryScreen() {
  const { theme, isDark } = useTheme();
  const [query, setQuery] = useState('');
  const [result, setResult] = useState<DictionaryEntry | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const searchWord = async () => {
    if (!query.trim()) return;

    setLoading(true);
    setError('');
    setResult(null);

    try {
      const data = await dictionaryAPI.getDefinition(query.trim().toLowerCase());
      setResult(data);

      const meaningsJson = JSON.stringify(data.meanings);
      const wordId = await db.insertWord(
        data.word,
        data.phonetic || '',
        data.phonetics?.[0]?.audio || '',
        meaningsJson,
        'searched',
        'dictionary'
      );
      await db.addSearchHistory(wordId, query);
    } catch {
      setError('Không tìm thấy từ này. Vui lòng thử lại!');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      <View style={styles.searchSection}>
        <TextInput
          style={[styles.input, { backgroundColor: theme.card, color: theme.text, borderColor: theme.border }]}
          placeholder="Nhập từ cần tra..."
          placeholderTextColor={theme.textSecondary}
          value={query}
          onChangeText={setQuery}
          onSubmitEditing={searchWord}
          autoCapitalize="none"
        />
        <TouchableOpacity
          style={[styles.button, { backgroundColor: theme.primary }]}
          onPress={searchWord}
        >
          <Text style={styles.buttonText}>Tìm</Text>
        </TouchableOpacity>
      </View>

      {loading && <ActivityIndicator size="large" color={theme.primary} style={{ marginTop: 32 }} />}
      {error && (
        <View style={[styles.errorBox, { backgroundColor: theme.card }]}>
          <Text style={[styles.errorText, { color: theme.danger }]}>{error}</Text>
        </View>
      )}
      {result && <WordResult result={result} />}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  searchSection: { flexDirection: 'row', padding: 16, gap: 8 },
  input: { flex: 1, height: 48, borderRadius: 8, paddingHorizontal: 16, borderWidth: 1 },
  button: { height: 48, paddingHorizontal: 24, borderRadius: 8, justifyContent: 'center' },
  buttonText: { color: '#fff', fontWeight: '600', fontSize: 16 },
  errorBox: { margin: 16, padding: 16, borderRadius: 8 },
  errorText: { fontSize: 16, textAlign: 'center' },
});