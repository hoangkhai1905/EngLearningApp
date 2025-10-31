// app/(tabs)/saved.tsx
import SavedWordItem from '@/components/SavedWordItem';
import SearchBar from '@/components/SearchBar';
import { COLORS, SIZES } from '@/constants/config';
import { useWords } from '@/hooks/useWords';
import type { Word } from '@/types';
import { useFocusEffect, useRouter } from 'expo-router';
import React, { useCallback } from 'react';
import {
  FlatList,
  RefreshControl,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

export default function SavedWordsScreen() {
  const router = useRouter();
  const {
    words,
    loading,
    deleteWord,
    toggleFavorite,
    refreshWords,
    searchLocalWords,
  } = useWords();

  // Refresh khi màn hình được focus
  useFocusEffect(
    useCallback(() => {
      refreshWords();
    }, [])
  );

  const handleWordPress = (word: Word) => {
    router.push(`/word/${word.id}`);
  };

  const handleSearch = (query: string) => {
    searchLocalWords(query);
  };

  const renderItem = ({ item }: { item: Word }) => (
    <SavedWordItem
      word={item}
      onPress={() => handleWordPress(item)}
      onDelete={() => deleteWord(item.id)}
      onToggleFavorite={() => toggleFavorite(item.id)}
    />
  );

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <Text style={styles.emptyIcon}>📚</Text>
      <Text style={styles.emptyTitle}>Chưa có từ nào</Text>
      <Text style={styles.emptyText}>
        Hãy tìm kiếm và lưu những từ vựng bạn muốn học
      </Text>
      <TouchableOpacity
        style={styles.addButton}
        onPress={() => router.push('/(tabs)/search')}
      >
        <Text style={styles.addButtonText}>Thêm từ mới</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <SearchBar
        onSearch={handleSearch}
        placeholder="Tìm trong danh sách đã lưu..."
        loading={loading}
      />

      <View style={styles.statsContainer}>
        <Text style={styles.statsText}>
          Tổng số từ: <Text style={styles.statsNumber}>{words.length}</Text>
        </Text>
      </View>

      <FlatList
        data={words}
        renderItem={renderItem}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={renderEmpty}
        refreshControl={
          <RefreshControl
            refreshing={loading}
            onRefresh={refreshWords}
            colors={[COLORS.primary]}
            tintColor={COLORS.primary}
          />
        }
        showsVerticalScrollIndicator={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  statsContainer: {
    backgroundColor: COLORS.white,
    paddingHorizontal: SIZES.md,
    paddingVertical: SIZES.sm,
    marginHorizontal: SIZES.md,
    marginBottom: SIZES.sm,
    borderRadius: SIZES.radiusMedium,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  statsText: {
    fontSize: SIZES.fontMedium,
    color: COLORS.textSecondary,
  },
  statsNumber: {
    fontWeight: 'bold',
    color: COLORS.primary,
    fontSize: SIZES.fontLarge,
  },
  listContent: {
    padding: SIZES.md,
    flexGrow: 1,
  },
  emptyContainer: {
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
    paddingHorizontal: SIZES.xl,
  },
  addButton: {
    backgroundColor: COLORS.primary,
    paddingHorizontal: SIZES.xl,
    paddingVertical: SIZES.md,
    borderRadius: SIZES.radiusMedium,
  },
  addButtonText: {
    color: COLORS.white,
    fontSize: SIZES.fontLarge,
    fontWeight: '600',
  },
});