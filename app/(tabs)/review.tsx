import { useFocusEffect } from 'expo-router';
import React, { useState } from 'react';
import { ActivityIndicator, Alert, FlatList, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { WordDetailModal } from '../../components/WordDetailModal';
import { useTheme } from '../../context/ThemeContext';
import { dictionaryAPI, DictionaryEntry } from '../../services/api';
import { db, Word } from '../../services/database';

export default function ReviewScreen() {
  const { theme, isDark } = useTheme();
  const [unknownWords, setUnknownWords] = useState<Word[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedWord, setSelectedWord] = useState<DictionaryEntry | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  useFocusEffect(
    React.useCallback(() => {
      loadData();
    }, [])
  );

  const loadData = async () => {
    setLoading(true);
    try {
      const unknown = await db.getUnknownWords();
      setUnknownWords(unknown);
    } catch (error) {
      console.error('Error loading review data:', error);
    } finally {
      setLoading(false);
    }
  };

  const markAsKnown = async (wordId: number) => {
    Alert.alert(
      'Đánh dấu đã biết',
      'Bạn đã thuộc từ này rồi chứ?',
      [
        { text: 'Chưa', style: 'cancel' },
        {
          text: 'Rồi',
          onPress: async () => {
            await db.updateWordStatus(wordId, 'known');
            loadData();
          },
        },
      ]
    );
  };

  const showWordDetail = async (word: string) => {
    try {
      const data = await dictionaryAPI.getDefinition(word);
      setSelectedWord(data);
      setModalVisible(true);
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể tải thông tin từ này');
    }
  };

  const renderWordItem = ({ item }: { item: Word }) => {
    let meanings = [];
    try {
      meanings = JSON.parse(item.meanings_json);
    } catch {}

    const firstMeaning = meanings[0]?.definitions?.[0]?.definition || 'No definition';

    return (
      <TouchableOpacity
        style={[styles.wordCard, { backgroundColor: theme.card }]}
        onPress={() => showWordDetail(item.word)}
      >
        <View style={styles.wordHeader}>
          <View style={styles.wordInfo}>
            <Text style={[styles.wordTitle, { color: theme.text }]}>
              {item.word}
            </Text>
            {item.phonetic && (
              <Text style={[styles.phonetic, { color: theme.textSecondary }]}>
                {item.phonetic}
              </Text>
            )}
          </View>
          <TouchableOpacity
            style={[styles.checkButton, { backgroundColor: theme.primary }]}
            onPress={(e) => {
              e.stopPropagation();
              markAsKnown(item.id);
            }}
          >
            <Text style={styles.checkButtonText}>✓</Text>
          </TouchableOpacity>
        </View>
        <Text style={[styles.meaning, { color: theme.textSecondary }]} numberOfLines={2}>
          {firstMeaning}
        </Text>
        <View style={styles.metaRow}>
          <Text style={[styles.meta, { color: theme.textSecondary }]}>
            Xem {item.times_seen} lần
          </Text>
          <Text style={[styles.arrow, { color: theme.textSecondary }]}>›</Text>
        </View>
      </TouchableOpacity>
    );
  };

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      
      <View style={styles.headerSection}>
        <View>
          <Text style={[styles.title, { color: theme.text }]}>
            Từ chưa biết
          </Text>
          <Text style={[styles.subtitle, { color: theme.textSecondary }]}>
            {unknownWords.length} từ cần ôn tập
          </Text>
        </View>
      </View>

      {loading ? (
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color={theme.primary} />
        </View>
      ) : unknownWords.length === 0 ? (
        <View style={styles.centerContainer}>
          <Text style={styles.emptyIcon}>🎉</Text>
          <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
            Tuyệt vời! Không có từ nào chưa biết
          </Text>
          <Text style={[styles.emptySubtext, { color: theme.textSecondary }]}>
            Hãy học thêm từ mới trong Flashcard
          </Text>
        </View>
      ) : (
        <FlatList
          data={unknownWords}
          renderItem={renderWordItem}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.list}
        />
      )}

      <WordDetailModal
        visible={modalVisible}
        onClose={() => setModalVisible(false)}
        word={selectedWord}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  headerSection: { padding: 16, paddingBottom: 8 },
  title: { fontSize: 28, fontWeight: 'bold', marginBottom: 4 },
  subtitle: { fontSize: 16 },
  list: { padding: 16 },
  wordCard: { padding: 16, borderRadius: 12, marginBottom: 12 },
  wordHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 8 },
  wordInfo: { flex: 1 },
  wordTitle: { fontSize: 20, fontWeight: 'bold', marginBottom: 4 },
  phonetic: { fontSize: 14 },
  checkButton: { width: 36, height: 36, borderRadius: 18, justifyContent: 'center', alignItems: 'center' },
  checkButtonText: { color: '#fff', fontSize: 20 },
  meaning: { fontSize: 15, lineHeight: 22, marginBottom: 8 },
  metaRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  meta: { fontSize: 12 },
  arrow: { fontSize: 24 },
  centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 32 },
  emptyIcon: { fontSize: 64, marginBottom: 16 },
  emptyText: { fontSize: 18, textAlign: 'center', marginBottom: 8 },
  emptySubtext: { fontSize: 14, textAlign: 'center' },
});