// app/(tabs)/progress.tsx
import { COLORS, MASTERY_LEVELS, SIZES } from '@/constants/config';
import { ProgressQueries, SessionQueries, WordQueries } from '@/database/queries';
import { Ionicons } from '@expo/vector-icons';
import React, { useCallback, useEffect, useState } from 'react';
import {
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';

export default function ProgressScreen() {
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState({
    totalWords: 0,
    masteredWords: 0,
    learningWords: 0,
    practicingWords: 0,
    averageScore: 0,
  });
  const [weeklyData, setWeeklyData] = useState<any[]>([]);

  const loadProgress = useCallback(async () => {
    try {
      setLoading(true);

      // Lấy tất cả từ
      const words = await WordQueries.getAllWords();
      const allProgress = await ProgressQueries.getAllProgress();

      // Tính toán thống kê
      let mastered = 0;
      let learning = 0;
      let practicing = 0;

      allProgress.forEach((p) => {
        if (p.masteryLevel >= MASTERY_LEVELS.MASTERED.min) {
          mastered++;
        } else if (p.masteryLevel >= MASTERY_LEVELS.PRACTICING.min) {
          practicing++;
        } else {
          learning++;
        }
      });

      // Lấy dữ liệu theo tuần
      const weekly = await SessionQueries.getWeeklyStats();

      setStats({
        totalWords: words.length,
        masteredWords: mastered,
        learningWords: learning,
        practicingWords: practicing,
        averageScore: weekly.length > 0
          ? weekly.reduce((sum, w) => sum + (w.avgScore || 0), 0) / weekly.length
          : 0,
      });

      setWeeklyData(weekly);
    } catch (error) {
      console.error('Error loading progress:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadProgress();
  }, [loadProgress]);

  const getProgressPercentage = (value: number, total: number) => {
    return total > 0 ? Math.round((value / total) * 100) : 0;
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      refreshControl={
        <RefreshControl
          refreshing={loading}
          onRefresh={loadProgress}
          colors={[COLORS.primary]}
          tintColor={COLORS.primary}
        />
      }
    >
      {/* Overall Stats */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Tổng quan</Text>
        
        <View style={styles.statGrid}>
          <View style={styles.statItem}>
            <View style={[styles.statIcon, { backgroundColor: COLORS.primaryLight }]}>
              <Ionicons name="book" size={32} color={COLORS.primary} />
            </View>
            <Text style={styles.statValue}>{stats.totalWords}</Text>
            <Text style={styles.statLabel}>Tổng từ</Text>
          </View>

          <View style={styles.statItem}>
            <View style={[styles.statIcon, { backgroundColor: COLORS.successLight }]}>
              <Ionicons name="checkmark-circle" size={32} color={COLORS.success} />
            </View>
            <Text style={styles.statValue}>{stats.masteredWords}</Text>
            <Text style={styles.statLabel}>Thành thạo</Text>
          </View>

          <View style={styles.statItem}>
            <View style={[styles.statIcon, { backgroundColor: COLORS.infoLight }]}>
              <Ionicons name="repeat" size={32} color={COLORS.info} />
            </View>
            <Text style={styles.statValue}>{stats.practicingWords}</Text>
            <Text style={styles.statLabel}>Luyện tập</Text>
          </View>

          <View style={styles.statItem}>
            <View style={[styles.statIcon, { backgroundColor: COLORS.warningLight }]}>
              <Ionicons name="school" size={32} color={COLORS.warning} />
            </View>
            <Text style={styles.statValue}>{stats.learningWords}</Text>
            <Text style={styles.statLabel}>Đang học</Text>
          </View>
        </View>
      </View>

      {/* Mastery Progress */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Tiến độ nắm vững</Text>
        
        <View style={styles.progressItem}>
          <View style={styles.progressHeader}>
            <Text style={styles.progressLabel}>Thành thạo</Text>
            <Text style={styles.progressValue}>
              {getProgressPercentage(stats.masteredWords, stats.totalWords)}%
            </Text>
          </View>
          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${getProgressPercentage(stats.masteredWords, stats.totalWords)}%`,
                  backgroundColor: COLORS.success,
                },
              ]}
            />
          </View>
        </View>

        <View style={styles.progressItem}>
          <View style={styles.progressHeader}>
            <Text style={styles.progressLabel}>Luyện tập</Text>
            <Text style={styles.progressValue}>
              {getProgressPercentage(stats.practicingWords, stats.totalWords)}%
            </Text>
          </View>
          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${getProgressPercentage(stats.practicingWords, stats.totalWords)}%`,
                  backgroundColor: COLORS.info,
                },
              ]}
            />
          </View>
        </View>

        <View style={styles.progressItem}>
          <View style={styles.progressHeader}>
            <Text style={styles.progressLabel}>Đang học</Text>
            <Text style={styles.progressValue}>
              {getProgressPercentage(stats.learningWords, stats.totalWords)}%
            </Text>
          </View>
          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressFill,
                {
                  width: `${getProgressPercentage(stats.learningWords, stats.totalWords)}%`,
                  backgroundColor: COLORS.warning,
                },
              ]}
            />
          </View>
        </View>
      </View>

      {/* Weekly Activity */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Hoạt động 7 ngày</Text>
        
        {weeklyData.length > 0 ? (
          <View style={styles.weeklyContainer}>
            {weeklyData.map((day, index) => (
              <View key={index} style={styles.weeklyItem}>
                <Text style={styles.weeklyDate}>
                  {new Date(day.date).toLocaleDateString('vi-VN', {
                    day: '2-digit',
                    month: '2-digit',
                  })}
                </Text>
                <View style={styles.weeklyBar}>
                  <View
                    style={[
                      styles.weeklyBarFill,
                      {
                        height: `${Math.min(day.wordsStudied * 10, 100)}%`,
                      },
                    ]}
                  />
                </View>
                <Text style={styles.weeklyCount}>{day.wordsStudied}</Text>
              </View>
            ))}
          </View>
        ) : (
          <View style={styles.emptyState}>
            <Ionicons name="bar-chart-outline" size={48} color={COLORS.textLight} />
            <Text style={styles.emptyText}>Chưa có dữ liệu</Text>
          </View>
        )}
      </View>

      {/* Average Score */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Điểm trung bình</Text>
        <View style={styles.scoreContainer}>
          <Text style={styles.scoreValue}>
            {stats.averageScore.toFixed(1)}%
          </Text>
          <View style={styles.scoreIndicator}>
            <Ionicons
              name={
                stats.averageScore >= 80
                  ? 'trending-up'
                  : stats.averageScore >= 50
                  ? 'trending-down'
                  : 'arrow-down'
              }
              size={24}
              color={
                stats.averageScore >= 80
                  ? COLORS.success
                  : stats.averageScore >= 50
                  ? COLORS.warning
                  : COLORS.error
              }
            />
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  content: {
    padding: SIZES.md,
  },
  card: {
    backgroundColor: 'white',
    borderRadius: SIZES.radiusMedium,
    padding: SIZES.md,
    marginBottom: SIZES.md,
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
  statGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  statItem: {
    width: '48%',
    alignItems: 'center',
    marginBottom: SIZES.md,
  },
  statIcon: {
    width: 64,
    height: 64,
    borderRadius: 32,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SIZES.sm,
  },
  statValue: {
    fontSize: SIZES.fontHeader,
    fontWeight: 'bold',
    color: COLORS.text,
  },
  statLabel: {
    fontSize: SIZES.fontSmall,
    color: COLORS.textSecondary,
  },
  progressItem: {
    marginBottom: SIZES.md,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SIZES.xs,
  },
  progressLabel: {
    fontSize: SIZES.fontMedium,
    color: COLORS.text,
    fontWeight: '500',
  },
  progressValue: {
    fontSize: SIZES.fontMedium,
    color: COLORS.primary,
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
  weeklyContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    height: 120,
  },
  weeklyItem: {
    flex: 1,
    alignItems: 'center',
    marginHorizontal: 2,
  },
  weeklyDate: {
    fontSize: SIZES.fontSmall,
    color: COLORS.textSecondary,
    marginBottom: SIZES.xs,
  },
  weeklyBar: {
    flex: 1,
    width: '100%',
    backgroundColor: COLORS.border,
    borderRadius: SIZES.radiusSmall,
    overflow: 'hidden',
    justifyContent: 'flex-end',
  },
  weeklyBarFill: {
    width: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: SIZES.radiusSmall,
  },
  weeklyCount: {
    fontSize: SIZES.fontSmall,
    color: COLORS.text,
    fontWeight: '500',
    marginTop: SIZES.xs,
  },
  scoreContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  scoreValue: {
    fontSize: 48,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginRight: SIZES.sm,
  },
  scoreIndicator: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: COLORS.background,
    justifyContent: 'center',
    alignItems: 'center',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: SIZES.xl,
  },
  emptyText: {
    fontSize: SIZES.fontMedium,
    color: COLORS.textLight,
    marginTop: SIZES.sm,
  },
});