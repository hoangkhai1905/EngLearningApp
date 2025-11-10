import React, { createContext, ReactNode, useContext, useState } from 'react';
import { getTheme, Theme } from '../constants/theme';

interface ThemeContextType {
  theme: Theme;
  isDark: boolean;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [isDark, setIsDark] = useState(false);
  
  return (
    <ThemeContext.Provider 
      value={{ 
        theme: getTheme(isDark), 
        isDark, 
        toggleTheme: () => setIsDark(!isDark) 
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error('useTheme must be used within ThemeProvider');
  return context;
}