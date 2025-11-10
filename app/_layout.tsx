import { Stack } from 'expo-router';
import { useEffect, useState } from 'react';
import { Animated, StyleSheet, Text, View } from 'react-native';
import { ThemeProvider } from '../context/ThemeContext';
import { db } from '../services/database';

function SplashScreen({ onFinish }: { onFinish: () => void }) {
  const fadeAnim = new Animated.Value(0);

  useEffect(() => {
    Animated.sequence([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.delay(1000),
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 500,
        useNativeDriver: true,
      }),
    ]).start(() => onFinish());
  }, []);

  return (
    <View style={styles.splash}>
      <Animated.View style={{ opacity: fadeAnim }}>
        <Text style={styles.splashTitle}>📚 VocabMaster</Text>
        <Text style={styles.splashSubtitle}>Learn English Vocabulary</Text>
      </Animated.View>
    </View>
  );
}

export default function RootLayout() {
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    db.init().then(() => {
      setTimeout(() => setIsReady(true), 2000);
    });
  }, []);

  if (!isReady) {
    return <SplashScreen onFinish={() => {}} />;
  }

  return (
    <ThemeProvider>
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
      </Stack>
    </ThemeProvider>
  );
}

const styles = StyleSheet.create({
  splash: {
    flex: 1,
    backgroundColor: '#4CAF50',
    justifyContent: 'center',
    alignItems: 'center',
  },
  splashTitle: { fontSize: 48, fontWeight: 'bold', color: '#fff' },
  splashSubtitle: { fontSize: 18, color: '#fff', marginTop: 8 },
});