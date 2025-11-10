import React from 'react';
import { Dimensions, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useTheme } from '../context/ThemeContext';

const { width } = Dimensions.get('window');

interface Props {
  word: string;
  showMeaning: boolean;
  meaning?: string;
  onToggle: () => void;
}

export function FlashCard({ word, showMeaning, meaning, onToggle }: Props) {
  const { theme } = useTheme();

  return (
    <TouchableOpacity
      style={[styles.card, { backgroundColor: theme.card }]}
      onPress={onToggle}
      activeOpacity={0.9}
    >
      <View style={styles.content}>
        <Text style={[styles.word, { color: theme.text }]}>{word}</Text>
        {showMeaning && meaning && (
          <Text style={[styles.meaning, { color: theme.textSecondary }]}>
            {meaning}
          </Text>
        )}
      </View>
      <Text style={[styles.hint, { color: theme.textSecondary }]}>
        {showMeaning ? '👆 Tap để ẩn nghĩa' : '👆 Tap để xem nghĩa'}
      </Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    width: width - 40,
    height: 400,
    borderRadius: 16,
    padding: 24,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
    marginTop: 20,
  },
  content: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  word: { fontSize: 36, fontWeight: 'bold', marginBottom: 20, textAlign: 'center' },
  meaning: { fontSize: 18, textAlign: 'center', lineHeight: 28, paddingHorizontal: 20 },
  hint: { fontSize: 14, marginTop: 16 },
});