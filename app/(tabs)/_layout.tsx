import { Tabs } from 'expo-router';
import { useTheme } from '../../context/ThemeContext';

export default function TabsLayout() {
  const { theme } = useTheme();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: theme.primary,
        tabBarInactiveTintColor: theme.textSecondary,
        tabBarStyle: { backgroundColor: theme.card },
        headerStyle: { backgroundColor: theme.card },
        headerTintColor: theme.text,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{ title: 'Từ điển', tabBarIcon: () => '📖' }}
      />
      <Tabs.Screen
        name="flashcard"
        options={{ title: 'Flashcard', tabBarIcon: () => '🎴' }}
      />
      <Tabs.Screen
        name="history"
        options={{ title: 'Lịch sử', tabBarIcon: () => '📜' }}
      />
      <Tabs.Screen
        name="review"
        options={{ title: 'Ôn tập', tabBarIcon: () => '📝' }}
      />
      <Tabs.Screen
        name="settings"
        options={{ title: 'Cài đặt', tabBarIcon: () => '⚙️' }}
      />
    </Tabs>
  );
}