import React, { createContext, useContext, useState, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const ThemeContext = createContext();

export const lightTheme = {
  dark: false,
  bg: '#F5F7FA',
  card: '#FFFFFF',
  text: '#1A1D2E',
  subtext: '#6B7280',
  border: '#E5E7EB',
  primary: '#6C63FF',
  primaryLight: '#EEF2FF',
  success: '#10B981',
  danger: '#EF4444',
  warning: '#F59E0B',
  holiday: '#374151',
  sunday: '#1F2937',
  inputBg: '#F9FAFB',
};

export const darkTheme = {
  dark: true,
  bg: '#0F1117',
  card: '#1A1D2E',
  text: '#F1F5F9',
  subtext: '#94A3B8',
  border: '#2D3748',
  primary: '#818CF8',
  primaryLight: '#1E1B4B',
  success: '#34D399',
  danger: '#F87171',
  warning: '#FBBF24',
  holiday: '#9CA3AF',
  sunday: '#CBD5E1',
  inputBg: '#0F1117',
};

export function ThemeProvider({ children }) {
  const [isDark, setIsDark] = useState(false);

  useEffect(() => {
    AsyncStorage.getItem('darkMode').then(val => {
      if (val === 'true') setIsDark(true);
    });
  }, []);

  const toggleTheme = async () => {
    const next = !isDark;
    setIsDark(next);
    await AsyncStorage.setItem('darkMode', String(next));
  };

  const theme = isDark ? darkTheme : lightTheme;

  return (
    <ThemeContext.Provider value={{ theme, isDark, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);
