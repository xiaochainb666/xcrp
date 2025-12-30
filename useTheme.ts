import { useState, useEffect } from 'react';

type Theme = 'light' | 'dark';

export function useTheme() {
  // 初始化主题状态，优先从localStorage获取，否则使用暗色主题
  const [theme, setTheme] = useState<Theme>(() => {
    try {
      const savedTheme = localStorage.getItem('theme') as Theme;
      return savedTheme || 'dark';
    } catch (error) {
      console.error('获取主题配置失败:', error);
      return 'dark';
    }
  });

  // 应用主题到DOM
  useEffect(() => {
    try {
      document.documentElement.classList.remove('light', 'dark');
      document.documentElement.classList.add(theme);
      localStorage.setItem('theme', theme);
    } catch (error) {
      console.error('应用主题失败:', error);
    }
  }, [theme]);

  // 切换主题函数
  const toggleTheme = () => {
    setTheme(prevTheme => prevTheme === 'light' ? 'dark' : 'light');
  };

  return {
    theme,
    toggleTheme,
    isDark: theme === 'dark'
  };
}