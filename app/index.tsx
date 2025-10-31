// app/index.tsx
import { COLORS, SIZES } from '@/constants/config';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useRouter } from 'expo-router';
import React, { useEffect } from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

export default function WelcomeScreen() {
  const router = useRouter();

  useEffect(() => {
    // Auto navigate sau 2 giây (có thể bỏ nếu muốn user tự click)
    const timer = setTimeout(() => {
      router.replace('/(tabs)/search');
    }, 2000);

    return () => clearTimeout(timer);
  }, []);

  const handleGetStarted = () => {
    router.replace('/(tabs)/search');
  };

  return (
    <View style={styles.container}>
      <LinearGradient
        colors={[COLORS.primary, COLORS.primaryDark]}
        style={styles.gradient}
      >
        <View style={styles.content}>
          {/* Icon */}
          <View style={styles.iconContainer}>
            <Ionicons
              name="book"
              size={100}
              color={'white'}
            />
          </View>

          {/* Title */}
          <Text style={styles.title}>English Learning</Text>
          <Text style={styles.subtitle}>
            Học tiếng Anh hiệu quả với Oxford Dictionary
          </Text>

          {/* Features */}
          <View style={styles.featuresContainer}>
            <View style={styles.feature}>
              <Ionicons name="search" size={24} color={'white'} />
              <Text style={styles.featureText}>Tìm kiếm từ vựng</Text>
            </View>
            <View style={styles.feature}>
              <Ionicons name="bookmark" size={24} color={'white'} />
              <Text style={styles.featureText}>Lưu từ yêu thích</Text>
            </View>
            <View style={styles.feature}>
              <Ionicons name="game-controller" size={24} color={'white'} />
              <Text style={styles.featureText}>Luyện tập Quiz</Text>
            </View>
            <View style={styles.feature}>
              <Ionicons name="stats-chart" size={24} color={'white'} />
              <Text style={styles.featureText}>Theo dõi tiến độ</Text>
            </View>
          </View>

          {/* Button */}
          <TouchableOpacity
            style={styles.button}
            onPress={handleGetStarted}
          >
            <Text style={styles.buttonText}>Bắt đầu học</Text>
            <Ionicons name="arrow-forward" size={24} color={COLORS.primary} />
          </TouchableOpacity>
        </View>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  gradient: {
    flex: 1,
  },
  content: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: SIZES.lg,
  },
  iconContainer: {
    width: 150,
    height: 150,
    borderRadius: 75,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: SIZES.xl,
  },
  title: {
    fontSize: 36,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: SIZES.sm,
  },
  subtitle: {
    fontSize: SIZES.fontLarge,
    color: 'white',
    textAlign: 'center',
    opacity: 0.9,
    marginBottom: SIZES.xxl,
  },
  featuresContainer: {
    width: '100%',
    marginBottom: SIZES.xxl,
  },
  feature: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SIZES.md,
    paddingLeft: SIZES.xl,
  },
  featureText: {
    fontSize: SIZES.fontLarge,
    color: 'white',
    marginLeft: SIZES.md,
  },
  button: {
    flexDirection: 'row',
    backgroundColor: 'white',
    paddingHorizontal: SIZES.xl,
    paddingVertical: SIZES.md,
    borderRadius: SIZES.radiusMedium,
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  buttonText: {
    fontSize: SIZES.fontXLarge,
    fontWeight: 'bold',
    color: COLORS.primary,
    marginRight: SIZES.sm,
  },
});