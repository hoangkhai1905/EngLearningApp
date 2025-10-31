// types/index.ts

export interface Word {
  id: number;
  word: string;
  definition: string;
  pronunciation: string;
  lexicalCategory: string;
  audioUrl: string;
  examples: string[];
  createdAt: string;
}

export interface SavedWord extends Word {
  isFavorite?: boolean;
}

export interface Progress {
  id: number;
  wordId: number;
  correctCount: number;
  wrongCount: number;
  masteryLevel: number; // 0-100
  lastPracticed: string;
}

export interface StudySession {
  id: number;
  sessionDate: string;
  wordsStudied: number;
  quizScore: number;
  duration: number; // minutes
}

export interface OxfordResponse {
  id: string;
  word: string;
  results: Array<{
    id: string;
    language: string;
    lexicalEntries: Array<{
      lexicalCategory: {
        id: string;
        text: string;
      };
      entries: Array<{
        pronunciations?: Array<{
          phoneticSpelling: string;
          audioFile: string;
          phoneticNotation?: string;
        }>;
        senses: Array<{
          definitions?: string[];
          examples?: Array<{ text: string }>;
          synonyms?: Array<{ text: string }>;
          antonyms?: Array<{ text: string }>;
        }>;
      }>;
    }>;
  }>;
}

export interface ParsedWordData {
  word: string;
  pronunciation: string;
  audioUrl: string;
  definition: string;  
  examples: string[];
  lexicalCategory: string;
  synonyms?: string[];
  antonyms?: string[];
}

export interface QuizQuestion {
  id: number;
  word: Word;
  question: string;
  options: string[];
  correctAnswer: string;
  type: QuizType;
}

export type QuizType = 'definition' | 'example' | 'pronunciation' | 'usage';

export interface QuizResult {
  questionId: number;
  wordId: number;
  isCorrect: boolean;
  selectedAnswer: string;
  correctAnswer: string;
  timeSpent: number; // seconds
}

export interface QuizSession {
  id: number;
  startTime: string;
  endTime?: string;
  totalQuestions: number;
  correctAnswers: number;
  score: number; // percentage
  results: QuizResult[];
}

export interface DatabaseError {
  message: string;
  code?: string;
  details?: any;
}

export interface APIError {
  message: string;
  status?: number;
  data?: any;
}

export interface SearchFilters {
  lexicalCategory?: string;
  difficulty?: 'easy' | 'medium' | 'hard';
  dateAdded?: 'today' | 'week' | 'month' | 'all';
  masteryLevel?: 'learning' | 'practicing' | 'mastered';
}

export interface SortOptions {
  field: 'word' | 'createdAt' | 'masteryLevel' | 'lastPracticed';
  order: 'asc' | 'desc';
}

export interface PaginationParams {
  page: number;
  limit: number;
  offset: number;
}

export interface StatisticsData {
  totalWords: number;
  masteredWords: number;
  learningWords: number;
  totalSessions: number;
  averageScore: number;
  streak: number; // days
  weeklyProgress: Array<{
    date: string;
    wordsStudied: number;
  }>;
}