// app/(tabs)/quiz.tsx
import QuizCard from '@/components/QuizCard';
import { COLORS, QUIZ_CONFIG, SIZES } from '@/constants/config';
import { useQuiz } from '@/hooks/useQuiz';
import { Ionicons } from '@expo/vector-icons';
import React, { useEffect } from 'react';
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

export default function QuizScreen() {
  const {
    currentQuestion,
    questionIndex,
    totalQuestions,
    score,
    isQuizActive,
    timeLeft,
    startQuiz,
    answerQuestion,
    skipQuestion,
    endQuiz,
    loading,
  } = useQuiz();

  // Timer countdown
  useEffect(() => {
    if (!isQuizActive || timeLeft <= 0) return;

    const timer = setInterval(() => {
      // timeLeft will be updated by the hook
    }, 1000);

    return () => clearInterval(timer);
  }, [isQuizActive, timeLeft]);

  const handleStartQuiz = () => {
    Alert.alert(
      'Bắt đầu Quiz',
      `Bạn sẽ có ${QUIZ_CONFIG.questionsPerSession} câu hỏi. Sẵn sàng chưa?`,
      [
        { text: 'Hủy', style: 'cancel' },
        { text: 'Bắt đầu', onPress: () => startQuiz() },
      ]
    );
  };

  const handleEndQuiz = () => {
    Alert.alert('Kết thúc Quiz', 'Bạn có chắc muốn kết thúc?', [
      { text: 'Tiếp tục', style: 'cancel' },
      { text: 'Kết thúc', onPress: endQuiz, style: 'destructive' },
    ]);
  };

  if (loading) {
    return (
      <View style={styles.centerContainer}>
        <Text style={styles.loadingText}>Đang chuẩn bị quiz...</Text>
      </View>
    );
  }

  if (!isQuizActive) {
    return (
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.startContainer}
      >
        <View style={styles.welcomeCard}>
          <Ionicons
            name="game-controller"
            size={80}
            color={COLORS.primary}
            style={styles.icon}
          />
          <Text style={styles.welcomeTitle}>Luyện tập Quiz</Text>
          <Text style={styles.welcomeText}>
            Kiểm tra kiến thức từ vựng của bạn qua các câu hỏi thú vị
          </Text>

          <View style={styles.infoContainer}>
            <View style={styles.infoItem}>
              <Ionicons name="help-circle" size={24} color={COLORS.primary} />
              <Text style={styles.infoText}>
                {QUIZ_CONFIG.questionsPerSession} câu hỏi
              </Text>
            </View>
            <View style={styles.infoItem}>
              <Ionicons name="time" size={24} color={COLORS.primary} />
              <Text style={styles.infoText}>
                {QUIZ_CONFIG.timePerQuestion}s mỗi câu
              </Text>
            </View>
            <View style={styles.infoItem}>
              <Ionicons name="trophy" size={24} color={COLORS.primary} />
              <Text style={styles.infoText}>
                Đạt {QUIZ_CONFIG.passingScore}% để pass
              </Text>
            </View>
          </View>

          <TouchableOpacity
            style={styles.startButton}
            onPress={handleStartQuiz}
          >
            <Text style={styles.startButtonText}>Bắt đầu</Text>
            <Ionicons name="play" size={24} color={'white'} />
          </TouchableOpacity>
        </View>
      </ScrollView>
    );
  }

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.scoreContainer}>
          <Ionicons name="star" size={20} color={COLORS.warning} />
          <Text style={styles.scoreText}>
            {score}/{totalQuestions}
          </Text>
        </View>

        <View style={styles.timerContainer}>
          <Ionicons name="time" size={20} color={COLORS.error} />
          <Text style={styles.timerText}>{timeLeft}s</Text>
        </View>

        <TouchableOpacity onPress={handleEndQuiz} style={styles.endButton}>
          <Ionicons name="close" size={24} color={COLORS.error} />
        </TouchableOpacity>
      </View>

      {/* Quiz Card */}
      <ScrollView
        style={styles.content}
        contentContainerStyle={styles.contentContainer}
      >
        {currentQuestion && (
          <QuizCard
            question={currentQuestion}
            questionNumber={questionIndex + 1}
            totalQuestions={totalQuestions}
            onAnswer={answerQuestion}
          />
        )}

        <TouchableOpacity style={styles.skipButton} onPress={skipQuestion}>
          <Text style={styles.skipButtonText}>Bỏ qua câu hỏi</Text>
          <Ionicons name="arrow-forward" size={20} color={COLORS.textSecondary} />
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: COLORS.background,
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.background,
  },
  loadingText: {
    fontSize: SIZES.fontLarge,
    color: COLORS.textSecondary,
    marginTop: SIZES.md,
  },
  startContainer: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: SIZES.lg,
  },
  welcomeCard: {
    backgroundColor: 'white',
    borderRadius: SIZES.radiusLarge,
    padding: SIZES.xl,
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },
  icon: {
    marginBottom: SIZES.lg,
  },
  welcomeTitle: {
    fontSize: SIZES.fontHeader,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SIZES.sm,
  },
  welcomeText: {
    fontSize: SIZES.fontMedium,
    color: COLORS.textSecondary,
    textAlign: 'center',
    marginBottom: SIZES.xl,
    lineHeight: 22,
  },
  infoContainer: {
    width: '100%',
    marginBottom: SIZES.xl,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    padding: SIZES.md,
    borderRadius: SIZES.radiusMedium,
    marginBottom: SIZES.sm,
  },
  infoText: {
    fontSize: SIZES.fontMedium,
    color: COLORS.text,
    marginLeft: SIZES.md,
    fontWeight: '500',
  },
  startButton: {
    flexDirection: 'row',
    backgroundColor: COLORS.primary,
    paddingHorizontal: SIZES.xl,
    paddingVertical: SIZES.md,
    borderRadius: SIZES.radiusMedium,
    alignItems: 'center',
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  startButtonText: {
    fontSize: SIZES.fontXLarge,
    fontWeight: 'bold',
    color: 'white',
    marginRight: SIZES.sm,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: 'white',
    padding: SIZES.md,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  scoreContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    paddingHorizontal: SIZES.md,
    paddingVertical: SIZES.sm,
    borderRadius: SIZES.radiusMedium,
  },
  scoreText: {
    fontSize: SIZES.fontLarge,
    fontWeight: 'bold',
    color: COLORS.text,
    marginLeft: SIZES.xs,
  },
  timerContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.errorLight,
    paddingHorizontal: SIZES.md,
    paddingVertical: SIZES.sm,
    borderRadius: SIZES.radiusMedium,
  },
  timerText: {
    fontSize: SIZES.fontLarge,
    fontWeight: 'bold',
    color: COLORS.error,
    marginLeft: SIZES.xs,
  },
  endButton: {
    padding: SIZES.sm,
  },
  content: {
    flex: 1,
  },
  contentContainer: {
    padding: SIZES.md,
  },
  skipButton: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: SIZES.lg,
    padding: SIZES.md,
  },
  skipButtonText: {
    fontSize: SIZES.fontMedium,
    color: COLORS.textSecondary,
    marginRight: SIZES.sm,
  },
});