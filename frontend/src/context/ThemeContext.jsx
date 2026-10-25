import React, { createContext, useContext, useState, useEffect } from 'react';

var ThemeContext = createContext(null);

export function ThemeProvider({ children }) {
  var saved = localStorage.getItem('bfsi_theme') || 'light';
  var [theme, setTheme] = useState(saved);

  useEffect(function() {
    localStorage.setItem('bfsi_theme', theme);
    document.body.style.background = theme === 'dark' ? '#0f172a' : '#f1f5f9';
    document.body.style.color      = theme === 'dark' ? '#e2e8f0' : '#1e293b';
  }, [theme]);

  function toggleTheme() {
    setTheme(function(prev) { return prev === 'dark' ? 'light' : 'dark'; });
  }

  return (
    <ThemeContext.Provider value={{ theme: theme, toggleTheme: toggleTheme, isDark: theme === 'dark' }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  var ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be inside ThemeProvider');
  return ctx;
}
