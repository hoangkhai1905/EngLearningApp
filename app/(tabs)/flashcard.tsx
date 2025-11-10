import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Alert, Animated, Dimensions, PanResponder, StatusBar, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { FlashCard } from '../../components/FlashCard';
import { useTheme } from '../../context/ThemeContext';
import { dictionaryAPI, randomWordsAPI } from '../../services/api';
import { db } from '../../services/database';

const { width: SCREEN_WIDTH } = Dimensions.get('window');
const SWIPE_THRESHOLD = 120;

interface CardData {
  word: string;
  meaning: string;
}

export default function FlashcardScreen() {
  const { theme, isDark } = useTheme();
  const [cards, setCards] = useState<CardData[]>([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showMeaning, setShowMeaning] = useState(false);
  const [loading, setLoading] = useState(true);
  const [unknownWords, setUnknownWords] = useState<string[]>([]);
  const [finished, setFinished] = useState(false);
  const [mode, setMode] = useState<'new' | 'review'>('new'); // Chế độ học
  
  const position = useRef(new Animated.ValueXY()).current;
  const rotate = position.x.interpolate({
    inputRange: [-SCREEN_WIDTH / 2, 0, SCREEN_WIDTH / 2],
    outputRange: ['-10deg', '0deg', '10deg'],
    extrapolate: 'clamp',
  });

  const panResponder = useRef(
    PanResponder.create({
      onStartShouldSetPanResponder: () => true,
      onPanResponderMove: (_, gesture) => {
        position.setValue({ x: gesture.dx, y: gesture.dy });
      },
      onPanResponderRelease: (_, gesture) => {
        if (gesture.dx > SWIPE_THRESHOLD) {
          swipeRight();
        } else if (gesture.dx < -SWIPE_THRESHOLD) {
          swipeLeft();
        } else {
          Animated.spring(position, {
            toValue: { x: 0, y: 0 },
            useNativeDriver: true,
          }).start();
        }
      },
    })
  ).current;

  useEffect(() => {
    showModeSelection();
  }, []);

  const showModeSelection = () => {
    Alert.alert(
      '🎴 Chọn chế độ học',
      'Bạn muốn học gì hôm nay?',
      [
        {
          text: '🆕 Từ mới',
          onPress: () => {
            setMode('new');
            loadNewCards();
          },
        },
        {
          text: '🔄 Ôn tập',
          onPress: async () => {
            const reviewWords = await db.getUnknownWords();
            if (reviewWords.length === 0) {
              Alert.alert(
                'Chưa có từ để ôn',
                'Bạn chưa có từ nào chưa biết. Hãy học từ mới trước!',
                [{ text: 'OK', onPress: () => loadNewCards() }]
              );
              setMode('new');
            } else {
              setMode('review');
              loadReviewCards();
            }
          },
        },
      ],
      { cancelable: false }
    );
  };

  const loadNewCards = async () => {
    setLoading(true);
    try {
      const randomWords = await randomWordsAPI.getRandomWords(30);
      const newCards: CardData[] = [];

      for (const word of randomWords) {
        if (newCards.length >= 10) break;

        const existing = await db.getWord(word);
        if (existing) continue;

        try {
          const definition = await dictionaryAPI.getDefinition(word);
          const meaning = definition.meanings[0]?.definitions[0]?.definition || 'No definition available';
          newCards.push({ word, meaning });
        } catch {
          continue;
        }
      }

      if (newCards.length === 0) {
        Alert.alert('Lỗi', 'Không thể tải từ vựng. Vui lòng thử lại!');
      }

      setCards(newCards);
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể kết nối. Vui lòng kiểm tra mạng!');
    } finally {
      setLoading(false);
    }
  };

  const loadReviewCards = async () => {
    setLoading(true);
    try {
      const reviewWords = await db.getUnknownWords();
      const reviewCards: CardData[] = [];

      // Lấy tối đa 10 từ để ôn
      const wordsToReview = reviewWords.slice(0, 10);

      for (const wordData of wordsToReview) {
        try {
          const meanings = JSON.parse(wordData.meanings_json);
          const meaning = meanings[0]?.definitions?.[0]?.definition || 'No definition';
          reviewCards.push({ word: wordData.word, meaning });
        } catch (error) {
          // Nếu không parse được, thử lấy từ API
          try {
            const definition = await dictionaryAPI.getDefinition(wordData.word);
            const meaning = definition.meanings[0]?.definitions[0]?.definition || 'No definition';
            reviewCards.push({ word: wordData.word, meaning });
          } catch {
            continue;
          }
        }
      }

      setCards(reviewCards);
    } catch (error) {
      Alert.alert('Lỗi', 'Không thể tải từ ôn tập!');
    } finally {
      setLoading(false);
    }
  };

  const swipeRight = async () => {
    const currentCard = cards[currentIndex];
    
    Animated.timing(position, {
      toValue: { x: SCREEN_WIDTH + 100, y: 0 },
      duration: 250,
      useNativeDriver: true,
    }).start(async () => {
      await saveWord(currentCard, 'known');
      nextCard();
    });
  };

  const swipeLeft = async () => {
    const currentCard = cards[currentIndex];
    setUnknownWords(prev => [...prev, currentCard.word]);
    
    Animated.timing(position, {
      toValue: { x: -SCREEN_WIDTH - 100, y: 0 },
      duration: 250,
      useNativeDriver: true,
    }).start(async () => {
      await saveWord(currentCard, 'unknown');
      nextCard();
    });
  };

  const saveWord = async (card: CardData, status: 'known' | 'unknown') => {
    try {
      const wordId = await db.insertWord(
        card.word,
        '',
        '',
        JSON.stringify([{ definitions: [{ definition: card.meaning }] }]),
        status,
        'flashcard'
      );
      
      if (status === 'unknown') {
        await db.addToReviewQueue(wordId);
      }
    } catch (error) {
      console.error('Error saving word:', error);
    }
  };

  const nextCard = () => {
    position.setValue({ x: 0, y: 0 });
    setShowMeaning(false);
    
    if (currentIndex < cards.length - 1) {
      setCurrentIndex(currentIndex + 1);
    } else {
      setFinished(true);
    }
  };

  const restart = () => {
    setCurrentIndex(0);
    setUnknownWords([]);
    setFinished(false);
    setShowMeaning(false);
    position.setValue({ x: 0, y: 0 });
    showModeSelection();
  };

  if (loading) {
    return (
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
        <ActivityIndicator size="large" color={theme.primary} />
        <Text style={[styles.loadingText, { color: theme.text }]}>
          {mode === 'new' ? 'Đang tải từ mới...' : 'Đang tải từ ôn tập...'}
        </Text>
      </View>
    );
  }

  if (finished) {
    const knownCount = cards.length - unknownWords.length;
    
    return (
      <View style={[styles.container, { backgroundColor: theme.background }]}>
        <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
        <View style={styles.finishContainer}>
          <Text style={[styles.finishTitle, { color: theme.text }]}>
            {mode === 'new' ? '🎉 Hoàn thành!' : '✨ Ôn tập xong!'}
          </Text>
          <Text style={[styles.finishText, { color: theme.textSecondary }]}>
            Bạn đã {mode === 'new' ? 'học' : 'ôn'} {cards.length} từ
          </Text>
          <View style={[styles.statsBox, { backgroundColor: theme.card }]}>
            <View style={styles.statItem}>
              <Text style={[styles.statNumber, { color: theme.primary }]}>
                {knownCount}
              </Text>
              <Text style={[styles.statLabel, { color: theme.textSecondary }]}>
                Đã biết
              </Text>
            </View>
            <View style={[styles.statDivider, { backgroundColor: theme.border }]} />
            <View style={styles.statItem}>
              <Text style={[styles.statNumber, { color: theme.danger }]}>
                {unknownWords.length}
              </Text>
              <Text style={[styles.statLabel, { color: theme.textSecondary }]}>
                Chưa biết
              </Text>
            </View>
          </View>
          
          {unknownWords.length > 0 && (
            <View style={[styles.unknownBox, { backgroundColor: theme.card }]}>
              <Text style={[styles.unknownTitle, { color: theme.text }]}>
                📝 Các từ cần ôn lại:
              </Text>
              {unknownWords.map((word, idx) => (
                <Text key={idx} style={[styles.unknownWord, { color: theme.textSecondary }]}>
                  • {word}
                </Text>
              ))}
            </View>
          )}
          
          <View style={styles.buttonGroup}>
            <TouchableOpacity
              style={[styles.actionButtonFinish, { backgroundColor: theme.card, borderColor: theme.border, borderWidth: 1 }]}
              onPress={restart}
            >
              <Text style={[styles.actionButtonTextFinish, { color: theme.text }]}>
                Học tiếp
              </Text>
            </TouchableOpacity>
            
            {unknownWords.length > 0 && (
              <TouchableOpacity
                style={[styles.actionButtonFinish, { backgroundColor: theme.accent }]}
                onPress={() => {
                  setMode('review');
                  setCurrentIndex(0);
                  setFinished(false);
                  setShowMeaning(false);
                  position.setValue({ x: 0, y: 0 });
                  setUnknownWords([]);
                  loadReviewCards();
                }}
              >
                <Text style={styles.actionButtonTextFinish}>
                  Ôn ngay
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </View>
      </View>
    );
  }

  const currentCard = cards[currentIndex];

  return (
    <View style={[styles.container, { backgroundColor: theme.background }]}>
      <StatusBar barStyle={isDark ? 'light-content' : 'dark-content'} />
      
      <View style={styles.header}>
        <View style={styles.modeIndicator}>
          <Text style={[styles.modeText, { color: theme.textSecondary }]}>
            {mode === 'new' ? '🆕 Từ mới' : '🔄 Ôn tập'}
          </Text>
        </View>
        <Text style={[styles.counter, { color: theme.text }]}>
          {currentIndex + 1} / {cards.length}
        </Text>
      </View>

      <View style={styles.cardContainer}>
        <Animated.View
          style={[
            styles.animatedCard,
            {
              transform: [
                { translateX: position.x },
                { translateY: position.y },
                { rotate },
              ],
            },
          ]}
          {...panResponder.panHandlers}
        >
          <FlashCard
            word={currentCard.word}
            showMeaning={showMeaning}
            meaning={currentCard.meaning}
            onToggle={() => setShowMeaning(!showMeaning)}
          />
        </Animated.View>
      </View>

      <View style={styles.actions}>
        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: theme.danger }]}
          onPress={swipeLeft}
        >
          <Text style={styles.actionButtonText}>👎 Chưa biết</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.actionButton, { backgroundColor: theme.primary }]}
          onPress={swipeRight}
        >
          <Text style={styles.actionButtonText}>👍 Đã biết</Text>
        </TouchableOpacity>
      </View>
      
      <Text style={[styles.swipeHint, { color: theme.textSecondary }]}>
        Vuốt trái (chưa biết) hoặc phải (đã biết)
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loadingText: { marginTop: 16, fontSize: 16 },
  header: { position: 'absolute', top: 60, left: 0, right: 0, alignItems: 'center' },
  modeIndicator: { marginBottom: 8 },
  modeText: { fontSize: 16, fontWeight: '600' },
  counter: { fontSize: 24, fontWeight: 'bold' },
  cardContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  animatedCard: { position: 'absolute' },
  actions: { flexDirection: 'row', gap: 16, paddingHorizontal: 20, marginBottom: 16 },
  actionButton: { flex: 1, height: 56, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  actionButtonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  swipeHint: { fontSize: 14, marginBottom: 32, textAlign: 'center' },
  finishContainer: { alignItems: 'center', paddingHorizontal: 32 },
  finishTitle: { fontSize: 48, marginBottom: 16 },
  finishText: { fontSize: 18, marginBottom: 24 },
  statsBox: { flexDirection: 'row', padding: 24, borderRadius: 16, marginBottom: 24, width: '100%' },
  statItem: { flex: 1, alignItems: 'center' },
  statNumber: { fontSize: 36, fontWeight: 'bold', marginBottom: 4 },
  statLabel: { fontSize: 14 },
  statDivider: { width: 1, marginHorizontal: 16 },
  unknownBox: { width: '100%', padding: 20, borderRadius: 12, marginBottom: 24, maxHeight: 200 },
  unknownTitle: { fontSize: 18, fontWeight: '600', marginBottom: 12 },
  unknownWord: { fontSize: 16, marginBottom: 4 },
  buttonGroup: { flexDirection: 'row', gap: 12, width: '100%' },
  actionButtonFinish: { flex: 1, height: 56, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
  actionButtonTextFinish: { color: '#fff', fontSize: 16, fontWeight: '600' },
});