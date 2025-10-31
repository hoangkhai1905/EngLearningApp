// constants/config.ts - Updated với API switch
import Constants from 'expo-constants';

// ⚙️ API Configuration Switch
export const USE_FREE_DICTIONARY_API = true; // Đổi thành false khi có Oxford credentials hợp lệ

export const OXFORD_CONFIG = {
  APP_ID: Constants.expoConfig?.extra?.oxfordAppId || '919f6691',
  APP_KEY: Constants.expoConfig?.extra?.oxfordAppKey || 'aans3brc2tas138z17t0tz26mhxqw9t2',
  BASE_URL: 'https://od-api-sandbox.oxforddictionaries.com/api/v2',
  LANGUAGE: 'en-gb',
  TIMEOUT: 10000, 
};

export const COLORS = {
  primary: '#2196F3',
  primaryDark: '#1976D2',
  primaryLight: '#BBDEFB',
  secondary: '#FF9800',
  secondaryDark: '#F57C00',
  secondaryLight: '#FFE0B2',
  success: '#4CAF50',
  successLight: '#C8E6C9',
  error: '#F44336',
  errorLight: '#FFCDD2',
  warning: '#FFC107',
  warningLight: '#FFECB3',
  info: '#00BCD4',
  infoLight: '#B2EBF2',
  background: '#F5F5F5',
  card: '#FFFFFF',
  white: '#FFFFFF',
  text: '#212121',
  textSecondary: '#757575',
  textLight: '#9E9E9E',
  border: '#E0E0E0',
  divider: '#BDBDBD',
  overlay: 'rgba(0, 0, 0, 0.5)',
};

export const SIZES = {
  // Padding & Margin
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
  
  // Border Radius
  radiusSmall: 8,
  radiusMedium: 12,
  radiusLarge: 16,
  radiusRound: 999,
  
  // Icon Sizes
  iconSmall: 20,
  iconMedium: 24,
  iconLarge: 32,
  iconXLarge: 48,
  
  // Font Sizes
  fontSmall: 12,
  fontMedium: 14,
  fontLarge: 16,
  fontXLarge: 20,
  fontTitle: 24,
  fontHeader: 32,
};

export const FONTS = {
  regular: 'System',
  medium: 'System',
  bold: 'System',
  light: 'System',
};

export const SPACING = {
  screenHorizontal: SIZES.md,
  screenVertical: SIZES.md,
  cardPadding: SIZES.md,
  itemSpacing: SIZES.sm,
  sectionSpacing: SIZES.lg,
};

export const DATABASE_CONFIG = {
  name: 'english_learning.db',
  version: 1,
  maxCacheSize: 100, // MB
};

export const QUIZ_CONFIG = {
  questionsPerSession: 10,
  optionsPerQuestion: 4,
  timePerQuestion: 30, // seconds
  passingScore: 70, // percentage
  masteryThreshold: 5, // correct answers in a row
};

export const PAGINATION = {
  defaultLimit: 20,
  maxLimit: 100,
};

export const CACHE_CONFIG = {
  maxAge: 24 * 60 * 60 * 1000, // 24 hours in milliseconds
  maxSize: 50, // number of cached items
};

export const AUDIO_CONFIG = {
  cacheEnabled: true,
  maxCacheSize: 50, // MB
  playbackSpeed: 1.0,
  defaultVolume: 1.0,
};

export const ANIMATION = {
  fast: 200,
  medium: 300,
  slow: 500,
};

export const DIFFICULTY_LEVELS = {
  EASY: { min: 0, max: 5, label: 'Dễ' },
  MEDIUM: { min: 6, max: 10, label: 'Trung bình' },
  HARD: { min: 11, max: Infinity, label: 'Khó' },
};

export const MASTERY_LEVELS = {
  LEARNING: { min: 0, max: 30, label: 'Đang học', color: COLORS.warning },
  PRACTICING: { min: 31, max: 70, label: 'Luyện tập', color: COLORS.info },
  MASTERED: { min: 71, max: 100, label: 'Thành thạo', color: COLORS.success },
};

export const ERROR_MESSAGES = {
  NETWORK_ERROR: 'Lỗi kết nối mạng. Vui lòng kiểm tra internet.',
  API_ERROR: 'Không thể lấy dữ liệu từ server.',
  NOT_FOUND: 'Không tìm thấy từ này.',
  DATABASE_ERROR: 'Lỗi cơ sở dữ liệu.',
  VALIDATION_ERROR: 'Dữ liệu không hợp lệ.',
  AUDIO_ERROR: 'Không thể phát âm thanh.',
  PERMISSION_ERROR: 'Không có quyền truy cập.',
};

export const SUCCESS_MESSAGES = {
  WORD_SAVED: 'Đã lưu từ thành công!',
  WORD_DELETED: 'Đã xóa từ!',
  QUIZ_COMPLETED: 'Hoàn thành bài kiểm tra!',
  PROGRESS_SAVED: 'Đã lưu tiến độ!',
};