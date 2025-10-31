// app/(tabs)/search.tsx
import SearchBar from '@/components/SearchBar';
import WordCard from '@/components/WordCard';
import { COLORS, SIZES } from '@/constants/config';
import { useWords } from '@/hooks/useWords';
import type { ParsedWordData } from '@/types';
import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

export default function SearchScreen() {
  const { searchWord, saveWord, loading } = useWords();
  const [searchResult, setSearchResult] = useState<ParsedWordData | null>(null);

  const handleSearch = async (query: string) => {
    setSearchResult(null);
    const result = await searchWord(query);
    if (result) {
      setSearchResult(result);
    }
  };

  const handleSaveWord = async () => {
    if (searchResult) {
      await saveWord(searchResult);
      setSearchResult(null);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.container}>
        <SearchBar
          onSearch={handleSearch}
          loading={loading}
          autoFocus={false}
        />

        <ScrollView
          style={styles.content}
          contentContainerStyle={styles.contentContainer}
          keyboardShouldPersistTaps="handled"
        >
          {searchResult ? (
            <WordCard
              wordData={searchResult}
              onSave={handleSaveWord}
              showSaveButton={true}
            />
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyIcon}>🔍</Text>
              <Text style={styles.emptyTitle}>Tìm kiếm từ vựng</Text>
              <Text style={styles.emptyText}>
                Nhập từ tiếng Anh bạn muốn tra cứu
              </Text>
              <View style={styles.exampleContainer}>
                <Text style={styles.exampleTitle}>Ví dụ:</Text>
                <Text style={styles.exampleText}>• hello</Text>
                <Text style={styles.exampleText}>• beautiful</Text>
                <Text style={styles.exampleText}>• computer</Text>
              </View>
            </View>
          )}
        </ScrollView>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: SIZES.md,
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: SIZES.xxl,
  },
  emptyIcon: {
    fontSize: 80,
    marginBottom: SIZES.lg,
  },
  emptyTitle: {
    fontSize: SIZES.fontTitle,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SIZES.sm,
  },
  emptyText: {
    fontSize: SIZES.fontMedium,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: SIZES.lg,
  },
  exampleContainer: {
    backgroundColor: 'white',
    padding: SIZES.md,
    borderRadius: SIZES.radiusMedium,
    width: '80%',
  },
  exampleTitle: {
    fontSize: SIZES.fontMedium,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SIZES.sm,
  },
  exampleText: {
    fontSize: SIZES.fontMedium,
    color: COLORS.textSecondary,
    marginLeft: SIZES.sm,
    marginBottom: SIZES.xs,
  },
});