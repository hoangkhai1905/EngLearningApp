export const getTheme = (isDark: boolean) => ({
  isDark,
  background: isDark ? '#1a1a1a' : '#f5f5f5',
  card: isDark ? '#2d2d2d' : '#ffffff',
  text: isDark ? '#ffffff' : '#000000',
  textSecondary: isDark ? '#a0a0a0' : '#666666',
  primary: '#4CAF50',
  accent: '#2196F3',
  danger: '#f44336',
  border: isDark ? '#404040' : '#e0e0e0',
});

export type Theme = ReturnType<typeof getTheme>;