import { useFocusEffect } from 'expo-router';
import React, { useState } from 'react';
import { Alert, FlatList, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { WordDetailModal } from '../../components/WordDetailModal';
import { useTheme } from '../../context/ThemeContext';
import { dictionaryAPI, DictionaryEntry } from '../../services/api';
import { db, SearchHistory } from '../../services/database';

export default function HistoryScreen() {
  const { theme, isDark } = useTheme();
  const [history, setHistory] = useState<SearchHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedWord, setSelectedWord] = useState<DictionaryEntry | null>(null);
  const [modalVisible, setModalVisible] = useState(false);

  useFocusEffect(
    React.useCallback(() => {
      loadHistory();
    }, [])
  );

  const loadHistory = async () => {
    setLoading(true);
    try {
      const data = await db.getSearchHistory();
      setHistory(data);
    } catch (error) {
      console.error('Error loading history:', error);
    } finally {
      setLoading(false);
    }
  };

  const clearHistory = () => {
    Alert.alert(
      'Xóa lịch sử',
      'Bạn có chắc muốn xóa toàn bộ lịch sử tra từ?',
      [
        { text: 'Hủy', style: 'cancel' },
        {
          text: 'Xóa',
          style: 'destructive',
          onPress: async () => {
            await db.clearData();
            loadHistory();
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

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diff = now.getTime() - date.getTime();
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (minutes < 1) return 'Vừa xong';
    if (minutes < 60) return `${minutes} phút trước`;
    if (hours < 24) return `${hours} giờ trước`;
    if (days < 7) return `${days} ngày trước`;
    return date.toLocaleDateString('vi-VN');
  };

  const renderItem = ({ item }: { item: SearchHistory }) => (
    <TouchableOpacity
      style={[styles.historyItem, { backgroundColor: theme.card }]}
      onPress={() => showWordDetail(item.word || item.query_text)}
    >
      <View style={styles.historyContent}>
        <View>
          <Text style={[styles.wordText, { color: theme.text }]}>
            {item.word || item.query_text}
          </Text>
          <Text style={[styles.dateText, { color: theme.textSecondary }]}>
            {formatDate(item.searched_at)}
          </Text>
        </View>
        <Text style={[styles.arrow, { color: theme.textSecondary }]}>›</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      
      {history.length > 0 && (
        <View style={styles.headerSection}>
          <Text style={[styles.title, { color: theme.text }]}>
            Lịch sử tra từ
          </Text>
          <TouchableOpacity
            style={[styles.clearButton, { backgroundColor: theme.danger }]}
            onPress={clearHistory}
          >
            <Text style={styles.clearButtonText}>Xóa tất cả</Text>
          </TouchableOpacity>
        </View>
      )}

      {loading ? (
        <View style={styles.emptyContainer}>
          <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
            Đang tải...
          </Text>
        </View>
      ) : history.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyIcon}>📚</Text>
          <Text style={[styles.emptyText, { color: theme.textSecondary }]}>
            Chưa có lịch sử tra từ
          </Text>
          <Text style={[styles.emptySubtext, { color: theme.textSecondary }]}>
            Hãy bắt đầu tra từ để xem lịch sử tại đây
          </Text>
        </View>
      ) : (
        <FlatList
          data={history}
          renderItem={renderItem}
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
  headerSection: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', padding: 16 },
  title: { fontSize: 24, fontWeight: 'bold' },
  clearButton: { paddingHorizontal: 16, paddingVertical: 8, borderRadius: 8 },
  clearButtonText: { color: '#fff', fontWeight: '600' },
  list: { padding: 16 },
  historyItem: { padding: 16, borderRadius: 12, marginBottom: 12 },
  historyContent: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  wordText: { fontSize: 18, fontWeight: '600', marginBottom: 4 },
  dateText: { fontSize: 14 },
  arrow: { fontSize: 24 },
  emptyContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32 },
  emptyIcon: { fontSize: 64, marginBottom: 16 },
  emptyText: { fontSize: 18, marginBottom: 8 },
  emptySubtext: { fontSize: 14, textAlign: 'center' },
});