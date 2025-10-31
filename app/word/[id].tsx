// app/word/[id].tsx
import { COLORS, SIZES } from '@/constants/config';
import { ProgressQueries, WordQueries } from '@/database/queries';
import audioService from '@/services/audio-service';
import type { Progress, Word } from '@/types';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import React, { useCallback, useEffect, useState } from 'react';
import {
    ActivityIndicator,
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

export default function WordDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const [word, setWord] = useState<Word | null>(null);
  const [progress, setProgress] = useState<Progress | null>(null);
  const [loading, setLoading] = useState(true);
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  const loadWordDetail = useCallback(async () => {
    try {
      setLoading(true);
      const wordId = parseInt(id as string);
      
      const wordData = await WordQueries.getWordById(wordId);
      const progressData = await ProgressQueries.getProgress(wordId);
      
      setWord(wordData);
      setProgress(progressData);
    } catch (error) {
      console.error('Error loading word detail:', error);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    loadWordDetail();
  }, [loadWordDetail]);

  const handlePlayAudio = async () => {
    if (!word?.audioUrl) return;

    try {
      setIsPlayingAudio(true);
      await audioService.playAudio(word.audioUrl);
    } catch (error) {
      console.error('Error playing audio:', error);
    } finally {
      setTimeout(() => setIsPlayingAudio(false), 1000);
    }
  };

  const getMasteryLevel = (level: number) => {
    if (level >= 71) return { label: 'Thành thạo', color: COLORS.success };
    if (level >= 31) return { label: 'Luyện tập', color: COLORS.info };
    return { label: 'Đang học', color: COLORS.warning };
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={COLORS.primary} />
      </View>
    );
  }

  if (!word) {
    return (
      <View style={styles.errorContainer}>
        <Text style={styles.errorText}>Không tìm thấy từ</Text>
      </View>
    );
  }

  const masteryInfo = progress ? getMasteryLevel(progress.masteryLevel) : null;

  return (
    <ScrollView style={styles.container}>
      {/* Header Card */}
      <View style={styles.headerCard}>
        <View style={styles.wordHeader}>
          <Text style={styles.word}>{word.word}</Text>
          {word.pronunciation && (
            <View style={styles.pronunciationRow}>
              <Text style={styles.pronunciation}>/{word.pronunciation}/</Text>
              {word.audioUrl && (
                <TouchableOpacity
                  onPress={handlePlayAudio}
                  style={styles.audioButton}
                  disabled={isPlayingAudio}
                >
                  <Ionicons
                    name={isPlayingAudio ? 'volume-high' : 'volume-medium'}
                    size={SIZES.iconLarge}
                    color={COLORS.primary}
                  />
                </TouchableOpacity>
              )}
            </View>
          )}
          {word.lexicalCategory && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{word.lexicalCategory}</Text>
            </View>
          )}
        </View>
      </View>

      {/* Progress Card */}
      {progress && masteryInfo && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Tiến độ học tập</Text>
          
          <View style={styles.progressContainer}>
            <View style={styles.progressItem}>
              <Ionicons name="checkmark-circle" size={24} color={COLORS.success} />
              <Text style={styles.progressLabel}>Đúng: {progress.correctCount}</Text>
            </View>
            <View style={styles.progressItem}>
              <Ionicons name="close-circle" size={24} color={COLORS.error} />
              <Text style={styles.progressLabel}>Sai: {progress.wrongCount}</Text>
            </View>
          </View>

          <View style={styles.masteryContainer}>
            <Text style={styles.masteryLabel}>Mức độ nắm vững:</Text>
            <View style={[styles.masteryBadge, { backgroundColor: masteryInfo.color + '20' }]}>
              <Text style={[styles.masteryText, { color: masteryInfo.color }]}>
                {masteryInfo.label} ({progress.masteryLevel}%)
              </Text>
            </View>
          </View>

          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${progress.masteryLevel}%`,
                  backgroundColor: masteryInfo.color,
                },
              ]}
            />
          </View>
        </View>
      )}

      {/* Definition Card */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Định nghĩa</Text>
        <Text style={styles.definition}>{word.definition}</Text>
      </View>

      {/* Examples Card */}
      {word.examples && word.examples.length > 0 && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Ví dụ</Text>
          {word.examples.map((example, index) => (
            <View key={index} style={styles.exampleItem}>
              <View style={styles.exampleNumber}>
                <Text style={styles.exampleNumberText}>{index + 1}</Text>
              </View>
              <Text style={styles.exampleText}>{example}</Text>
            </View>
          ))}
        </View>
      )}

      {/* Info Card */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Thông tin</Text>
        <View style={styles.infoRow}>
          <Ionicons name="calendar" size={20} color={COLORS.textSecondary} />
          <Text style={styles.infoText}>
            Ngày thêm: {new Date(word.createdAt).toLocaleDateString('vi-VN')}
          </Text>
        </View>
        {progress && (
          <View style={styles.infoRow}>
            <Ionicons name="time" size={20} color={COLORS.textSecondary} />
            <Text style={styles.infoText}>
              Lần ôn cuối: {new Date(progress.lastPracticed).toLocaleDateString('vi-VN')}
            </Text>
          </View>
        )}
      </View>

      <View style={styles.spacer} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
  },
  errorContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
  },
  errorText: {
    fontSize: SIZES.fontLarge,
    color: COLORS.error,
  },
  headerCard: {
    backgroundColor: 'white',
    padding: SIZES.lg,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  wordHeader: {
    alignItems: 'center',
  },
  word: {
    fontSize: 36,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SIZES.sm,
  },
  pronunciationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SIZES.md,
  },
  pronunciation: {
    fontSize: SIZES.fontLarge,
    color: COLORS.textSecondary,
    fontStyle: 'italic',
  },
  audioButton: {
    marginLeft: SIZES.md,
    padding: SIZES.sm,
  },
  badge: {
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: SIZES.md,
    paddingVertical: SIZES.xs,
    borderRadius: SIZES.radiusSmall,
  },
  badgeText: {
    fontSize: SIZES.fontMedium,
    color: COLORS.primary,
    fontWeight: '500',
  },
  card: {
    backgroundColor: 'white',
    margin: SIZES.md,
    padding: SIZES.md,
    borderRadius: SIZES.radiusMedium,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  cardTitle: {
    fontSize: SIZES.fontXLarge,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SIZES.md,
  },
  progressContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    marginBottom: SIZES.md,
  },
  progressItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  progressLabel: {
    fontSize: SIZES.fontMedium,
    color: COLORS.text,
    marginLeft: SIZES.sm,
    fontWeight: '500',
  },
  masteryContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: SIZES.sm,
  },
  masteryLabel: {
    fontSize: SIZES.fontMedium,
    color: COLORS.textSecondary,
  },
  masteryBadge: {
    paddingHorizontal: SIZES.md,
    paddingVertical: SIZES.xs,
    borderRadius: SIZES.radiusSmall,
  },
  masteryText: {
    fontSize: SIZES.fontMedium,
    fontWeight: '600',
  },
  progressBar: {
    height: 12,
    backgroundColor: COLORS.border,
    borderRadius: 6,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    borderRadius: 6,
  },
  definition: {
    fontSize: SIZES.fontLarge,
    color: COLORS.text,
    lineHeight: 26,
  },
  exampleItem: {
    flexDirection: 'row',
    marginBottom: SIZES.md,
    backgroundColor: COLORS.background,
    padding: SIZES.sm,
    borderRadius: SIZES.radiusSmall,
  },
  exampleNumber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: COLORS.primary,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SIZES.sm,
  },
  exampleNumberText: {
    fontSize: SIZES.fontSmall,
    color: 'white',
    fontWeight: 'bold',
  },
  exampleText: {
    flex: 1,
    fontSize: SIZES.fontMedium,
    color: COLORS.textSecondary,
    lineHeight: 22,
    fontStyle: 'italic',
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SIZES.sm,
  },
  infoText: {
    fontSize: SIZES.fontMedium,
    color: COLORS.textSecondary,
    marginLeft: SIZES.sm,
  },
  spacer: {
    height: SIZES.lg,
  },
});