// components/QuizCard.tsx
import { COLORS, SIZES } from '@/constants/config';
import type { QuizQuestion } from '@/types';
import React, { useState } from 'react';
import {
    Animated,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

interface QuizCardProps {
  question: QuizQuestion;
  questionNumber: number;
  totalQuestions: number;
  onAnswer: (answer: string) => void;
  disabled?: boolean;
}

export default function QuizCard({
  question,
  questionNumber,
  totalQuestions,
  onAnswer,
  disabled = false,
}: QuizCardProps) {
  const [selectedAnswer, setSelectedAnswer] = useState<string | null>(null);
  const [fadeAnim] = useState(new Animated.Value(0));

  React.useEffect(() => {
    Animated.timing(fadeAnim, {
      toValue: 1,
      duration: 300,
      useNativeDriver: true,
    }).start();
  }, [question]);

  const handleSelectAnswer = (answer: string) => {
    if (disabled || selectedAnswer) return;
    
    setSelectedAnswer(answer);
    setTimeout(() => {
      onAnswer(answer);
      setSelectedAnswer(null);
    }, 500);
  };

  const getOptionStyle = (option: string) => {
    if (!selectedAnswer) return styles.option;
    
    if (option === selectedAnswer) {
      return option === question.correctAnswer
        ? [styles.option, styles.correctOption]
        : [styles.option, styles.wrongOption];
    }
    
    return styles.option;
  };

  return (
    <Animated.View style={[styles.container, { opacity: fadeAnim }]}>
      {/* Progress */}
      <View style={styles.progressContainer}>
        <Text style={styles.progressText}>
          Câu {questionNumber} / {totalQuestions}
        </Text>
        <View style={styles.progressBar}>
          <View
            style={[
              styles.progressFill,
              { width: `${(questionNumber / totalQuestions) * 100}%` },
            ]}
          />
        </View>
      </View>

      {/* Question */}
      <View style={styles.questionContainer}>
        <Text style={styles.question}>{question.question}</Text>
      </View>

      {/* Options */}
      <View style={styles.optionsContainer}>
        {question.options.map((option, index) => (
          <TouchableOpacity
            key={index}
            style={getOptionStyle(option)}
            onPress={() => handleSelectAnswer(option)}
            disabled={disabled || !!selectedAnswer}
            activeOpacity={0.7}
          >
            <View style={styles.optionNumber}>
              <Text style={styles.optionNumberText}>
                {String.fromCharCode(65 + index)}
              </Text>
            </View>
            <Text style={styles.optionText} numberOfLines={3}>
              {option}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'white',
    borderRadius: SIZES.radiusMedium,
    padding: SIZES.lg,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
  },
  progressContainer: {
    marginBottom: SIZES.lg,
  },
  progressText: {
    fontSize: SIZES.fontMedium,
    color: COLORS.textSecondary,
    marginBottom: SIZES.sm,
    textAlign: 'center',
    fontWeight: '500',
  },
  progressBar: {
    height: 6,
    backgroundColor: COLORS.border,
    borderRadius: 3,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: COLORS.primary,
    borderRadius: 3,
  },
  questionContainer: {
    backgroundColor: COLORS.primaryLight,
    padding: SIZES.md,
    borderRadius: SIZES.radiusMedium,
    marginBottom: SIZES.lg,
  },
  question: {
    fontSize: SIZES.fontXLarge,
    color: COLORS.text,
    fontWeight: '600',
    textAlign: 'center',
    lineHeight: 28,
  },
  optionsContainer: {
    gap: SIZES.md,
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: COLORS.background,
    padding: SIZES.md,
    borderRadius: SIZES.radiusMedium,
    borderWidth: 2,
    borderColor: COLORS.border,
  },
  correctOption: {
    backgroundColor: COLORS.successLight,
    borderColor: COLORS.success,
  },
  wrongOption: {
    backgroundColor: COLORS.errorLight,
    borderColor: COLORS.error,
  },
  optionNumber: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: 'white',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: SIZES.md,
  },
  optionNumberText: {
    fontSize: SIZES.fontLarge,
    fontWeight: '600',
    color: COLORS.primary,
  },
  optionText: {
    flex: 1,
    fontSize: SIZES.fontMedium,
    color: COLORS.text,
    lineHeight: 22,
  },
});