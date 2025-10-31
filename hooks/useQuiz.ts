// hooks/useQuiz.ts
import { QUIZ_CONFIG } from '@/constants/config';
import { ProgressQueries, SessionQueries, WordQueries } from '@/database/queries';
import type { QuizQuestion, QuizResult, QuizType, Word } from '@/types';
import { useEffect, useRef, useState } from 'react';
import { Alert } from 'react-native';

interface UseQuizReturn {
  currentQuestion: QuizQuestion | null;
  questionIndex: number;
  totalQuestions: number;
  score: number;
  isQuizActive: boolean;
  timeLeft: number;
  startQuiz: (wordCount?: number) => Promise<void>;
  answerQuestion: (answer: string) => Promise<void>;
  skipQuestion: () => void;
  endQuiz: () => Promise<void>;
  loading: boolean;
}

export function useQuiz(): UseQuizReturn {
  const [questions, setQuestions] = useState<QuizQuestion[]>([]);
  const [currentQuestion, setCurrentQuestion] = useState<QuizQuestion | null>(null);
  const [questionIndex, setQuestionIndex] = useState(0);
  const [score, setScore] = useState(0);
  const [isQuizActive, setIsQuizActive] = useState(false);
  const [timeLeft, setTimeLeft] = useState(QUIZ_CONFIG.timePerQuestion);
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState<QuizResult[]>([]);
  const [sessionId, setSessionId] = useState<number | null>(null);
  const [startTime, setStartTime] = useState<number>(0);
  
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Timer effect
  useEffect(() => {
    if (isQuizActive && timeLeft > 0) {
      timerRef.current = setTimeout(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0 && currentQuestion) {
      // Hết giờ, tự động bỏ qua
      skipQuestion();
    }

    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, [isQuizActive, timeLeft, currentQuestion]);

  // Cleanup timer khi unmount
  useEffect(() => {
    return () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    };
  }, []);

  // Bắt đầu quiz
  const startQuiz = async (wordCount: number = QUIZ_CONFIG.questionsPerSession) => {
    try {
      setLoading(true);
      
      // Lấy từ ngẫu nhiên từ database
      const allWords = await WordQueries.getAllWords();
      
      if (allWords.length < 4) {
        Alert.alert('Thông báo', 'Bạn cần ít nhất 4 từ để bắt đầu quiz');
        return;
      }

      // Shuffle và lấy số lượng từ cần thiết
      const shuffled = allWords.sort(() => 0.5 - Math.random());
      const selectedWords = shuffled.slice(0, Math.min(wordCount, allWords.length));

      // Tạo câu hỏi
      const quizQuestions = await generateQuestions(selectedWords, allWords);
      
      setQuestions(quizQuestions);
      setCurrentQuestion(quizQuestions[0]);
      setQuestionIndex(0);
      setScore(0);
      setResults([]);
      setIsQuizActive(true);
      setTimeLeft(QUIZ_CONFIG.timePerQuestion);
      setStartTime(Date.now());
      
      // Tạo session
      const newSessionId = await SessionQueries.createSession(0, 0, 0);
      setSessionId(newSessionId);
      
    } catch (err) {
      console.error('Error starting quiz:', err);
      Alert.alert('Lỗi', 'Không thể bắt đầu quiz');
    } finally {
      setLoading(false);
    }
  };

  // Trả lời câu hỏi
  const answerQuestion = async (answer: string) => {
    if (!currentQuestion) return;

    const isCorrect = answer === currentQuestion.correctAnswer;
    const timeSpent = QUIZ_CONFIG.timePerQuestion - timeLeft;

    // Cập nhật điểm
    if (isCorrect) {
      setScore((prev) => prev + 1);
    }

    // Cập nhật progress cho từ
    await ProgressQueries.updateProgress(currentQuestion.word.id, isCorrect);

    // Lưu kết quả quiz vào database
    if (sessionId) {
      await SessionQueries.saveQuizResult(
        sessionId,
        currentQuestion.word.id,
        currentQuestion.type,
        isCorrect,
        answer,
        currentQuestion.correctAnswer,
        timeSpent
      );
    }

    // Lưu kết quả tạm
    const result: QuizResult = {
      questionId: currentQuestion.id,
      wordId: currentQuestion.word.id,
      isCorrect,
      selectedAnswer: answer,
      correctAnswer: currentQuestion.correctAnswer,
      timeSpent,
    };
    setResults((prev) => [...prev, result]);

    // Chuyển câu hỏi tiếp theo
    if (questionIndex < questions.length - 1) {
      const nextIndex = questionIndex + 1;
      setQuestionIndex(nextIndex);
      setCurrentQuestion(questions[nextIndex]);
      setTimeLeft(QUIZ_CONFIG.timePerQuestion);
    } else {
      // Kết thúc quiz
      await endQuiz();
    }
  };

  // Bỏ qua câu hỏi
  const skipQuestion = () => {
    if (currentQuestion) {
      answerQuestion(''); // Trả lời sai (empty answer)
    }
  };

  // Kết thúc quiz
  const endQuiz = async () => {
    setIsQuizActive(false);
    
    // Clear timer
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    
    const finalScore = Math.round((score / questions.length) * 100);
    const duration = Math.floor((Date.now() - startTime) / 1000); // seconds
    
    // Cập nhật session với kết quả cuối cùng
    if (sessionId) {
      try {
        // Note: Cần thêm method updateSession trong SessionQueries
        // await SessionQueries.updateSession(sessionId, questions.length, finalScore, duration);
      } catch (error) {
        console.error('Error updating session:', error);
      }
    }

    // Hiển thị kết quả
    const isPassed = finalScore >= QUIZ_CONFIG.passingScore;
    
    Alert.alert(
      isPassed ? 'Chúc mừng! 🎉' : 'Cố gắng lên! 💪',
      `Điểm số: ${score}/${questions.length} (${finalScore}%)\n\n` +
      `${isPassed ? 'Bạn đã đạt yêu cầu!' : 'Hãy ôn lại các từ và thử lại nhé!'}`,
      [{ text: 'OK' }]
    );
  };

  return {
    currentQuestion,
    questionIndex,
    totalQuestions: questions.length,
    score,
    isQuizActive,
    timeLeft,
    startQuiz,
    answerQuestion,
    skipQuestion,
    endQuiz,
    loading,
  };
}

// Helper: Tạo câu hỏi từ danh sách từ
async function generateQuestions(
  selectedWords: Word[],
  allWords: Word[]
): Promise<QuizQuestion[]> {
  const questions: QuizQuestion[] = [];
  const quizTypes: QuizType[] = ['definition', 'example', 'usage'];

  for (let i = 0; i < selectedWords.length; i++) {
    const word = selectedWords[i];
    const type = quizTypes[Math.floor(Math.random() * quizTypes.length)];

    let question: string;
    let correctAnswer: string;
    let options: string[];

    switch (type) {
      case 'definition':
        question = `Nghĩa của từ "${word.word}" là gì?`;
        correctAnswer = word.definition;
        options = generateOptions(
          word.definition,
          allWords.map(w => w.definition).filter(d => d),
          QUIZ_CONFIG.optionsPerQuestion
        );
        break;

      case 'example':
        if (word.examples && word.examples.length > 0) {
          const example = word.examples[0];
          question = `Từ nào phù hợp với câu: "${example.replace(word.word, '___')}"?`;
          correctAnswer = word.word;
          options = generateOptions(
            word.word,
            allWords.map(w => w.word).filter(w => w),
            QUIZ_CONFIG.optionsPerQuestion
          );
        } else {
          // Fallback to definition if no examples
          question = `Nghĩa của từ "${word.word}" là gì?`;
          correctAnswer = word.definition;
          options = generateOptions(
            word.definition,
            allWords.map(w => w.definition).filter(d => d),
            QUIZ_CONFIG.optionsPerQuestion
          );
        }
        break;

      case 'usage':
      default:
        question = `Từ nào có nghĩa: "${word.definition}"?`;
        correctAnswer = word.word;
        options = generateOptions(
          word.word,
          allWords.map(w => w.word).filter(w => w),
          QUIZ_CONFIG.optionsPerQuestion
        );
        break;
    }

    questions.push({
      id: i + 1,
      word,
      question,
      options: shuffleArray(options),
      correctAnswer,
      type,
    });
  }

  return questions;
}

// Helper: Tạo các lựa chọn
function generateOptions(
  correctAnswer: string,
  allOptions: string[],
  count: number
): string[] {
  const options = [correctAnswer];
  const filtered = allOptions.filter(opt => opt !== correctAnswer && opt);

  while (options.length < count && filtered.length > 0) {
    const randomIndex = Math.floor(Math.random() * filtered.length);
    const option = filtered[randomIndex];
    if (!options.includes(option)) {
      options.push(option);
    }
    filtered.splice(randomIndex, 1);
  }

  // Nếu không đủ options, thêm placeholder
  while (options.length < count) {
    options.push(`Option ${options.length + 1}`);
  }

  return options;
}

// Helper: Shuffle array
function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}