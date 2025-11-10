import { Audio } from 'expo-av';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useTheme } from '../context/ThemeContext';
import { DictionaryEntry, translateAPI } from '../services/api';

interface Props {
  result: DictionaryEntry;
}

export function WordResult({ result }: Props) {
  const { theme } = useTheme();
  const [sound, setSound] = useState<Audio.Sound | null>(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [translations, setTranslations] = useState<{ [key: string]: string }>({});
  const [loadingTranslations, setLoadingTranslations] = useState<{ [key: string]: boolean }>({});
  const [wordTranslation, setWordTranslation] = useState<string>('');
  const [loadingWordTranslation, setLoadingWordTranslation] = useState(false);

  useEffect(() => {
    // Tự động dịch từ khi component mount
    translateWord();
  }, [result.word]);

  const translateWord = async () => {
    if (wordTranslation) return;
    
    setLoadingWordTranslation(true);
    try {
      const translated = await translateAPI.translate(result.word);
      setWordTranslation(translated);
    } catch (error) {
      console.error('Translation error:', error);
    } finally {
      setLoadingWordTranslation(false);
    }
  };

  const playAudio = async () => {
    try {
      const audioUrl = result.phonetics.find(p => p.audio)?.audio;
      if (!audioUrl) {
        alert('Không có âm thanh cho từ này');
        return;
      }

      setIsPlaying(true);
      const { sound: newSound } = await Audio.Sound.createAsync(
        { uri: audioUrl },
        { shouldPlay: true }
      );
      
      setSound(newSound);
      
      newSound.setOnPlaybackStatusUpdate((status) => {
        if (status.isLoaded && status.didJustFinish) {
          setIsPlaying(false);
        }
      });
    } catch (error) {
      console.error('Error playing audio:', error);
      setIsPlaying(false);
      alert('Không thể phát âm thanh');
    }
  };

  const translateDefinition = async (definition: string, key: string) => {
    if (translations[key]) return;
    
    setLoadingTranslations(prev => ({ ...prev, [key]: true }));
    try {
      const translated = await translateAPI.translate(definition);
      setTranslations(prev => ({ ...prev, [key]: translated }));
    } catch (error) {
      console.error('Translation error:', error);
    } finally {
      setLoadingTranslations(prev => ({ ...prev, [key]: false }));
    }
  };

  React.useEffect(() => {
    return sound
      ? () => {
          sound.unloadAsync();
        }
      : undefined;
  }, [sound]);

  return (
    <ScrollView style={styles.container}>
      <View style={[styles.card, { backgroundColor: theme.card }]}>
        <View style={styles.header}>
          <View style={styles.wordInfo}>
            <View style={styles.wordRow}>
              <Text style={[styles.wordTitle, { color: theme.text }]}>
                {result.word}
              </Text>
              {loadingWordTranslation ? (
                <ActivityIndicator size="small" color={theme.accent} style={styles.wordLoader} />
              ) : wordTranslation && wordTranslation !== result.word ? (
                <Text style={[styles.wordTranslation, { color: theme.accent }]}>
                  ({wordTranslation})
                </Text>
              ) : null}
            </View>
            {result.phonetic && (
              <Text style={[styles.phonetic, { color: theme.textSecondary }]}>
                {result.phonetic}
              </Text>
            )}
          </View>
          
          <TouchableOpacity
            style={[styles.audioButton, { backgroundColor: theme.primary }]}
            onPress={playAudio}
            disabled={isPlaying}
          >
            <Text style={styles.audioButtonText}>
              {isPlaying ? '▶️' : '🔊'}
            </Text>
          </TouchableOpacity>
        </View>

        {result.meanings.map((meaning, idx) => (
          <View key={idx} style={styles.meaningSection}>
            <Text style={[styles.partOfSpeech, { color: theme.primary }]}>
              {meaning.partOfSpeech}
            </Text>
            {meaning.definitions.slice(0, 3).map((def, defIdx) => {
              const key = `${idx}-${defIdx}`;
              return (
                <View key={defIdx} style={styles.definition}>
                  <Text style={[styles.number, { color: theme.textSecondary }]}>
                    {defIdx + 1}.
                  </Text>
                  <View style={styles.defContent}>
                    <Text style={[styles.defText, { color: theme.text }]}>
                      {def.definition}
                    </Text>
                    
                    {translations[key] && (
                      <Text style={[styles.translation, { color: theme.accent }]}>
                        🇻🇳 {translations[key]}
                      </Text>
                    )}
                    
                    {!translations[key] && (
                      <TouchableOpacity
                        onPress={() => translateDefinition(def.definition, key)}
                        disabled={loadingTranslations[key]}
                      >
                        {loadingTranslations[key] ? (
                          <ActivityIndicator size="small" color={theme.accent} />
                        ) : (
                          <Text style={[styles.translateButton, { color: theme.accent }]}>
                            Dịch sang tiếng Việt
                          </Text>
                        )}
                      </TouchableOpacity>
                    )}
                    
                    {def.example && (
                      <Text style={[styles.example, { color: theme.textSecondary }]}>
                        💬 {def.example}
                      </Text>
                    )}
                  </View>
                </View>
              );
            })}
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  card: { margin: 16, padding: 16, borderRadius: 12 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 },
  wordInfo: { flex: 1 },
  wordRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap', marginBottom: 4 },
  wordTitle: { fontSize: 32, fontWeight: 'bold', marginRight: 8 },
  wordTranslation: { fontSize: 20, fontWeight: '600', fontStyle: 'italic' },
  wordLoader: { marginLeft: 8 },
  phonetic: { fontSize: 18 },
  audioButton: { width: 48, height: 48, borderRadius: 24, justifyContent: 'center', alignItems: 'center' },
  audioButtonText: { fontSize: 20 },
  meaningSection: { marginBottom: 20 },
  partOfSpeech: { fontSize: 18, fontWeight: '600', marginBottom: 8 },
  definition: { flexDirection: 'row', marginBottom: 16 },
  number: { fontSize: 16, marginRight: 8, marginTop: 2 },
  defContent: { flex: 1 },
  defText: { fontSize: 16, lineHeight: 24, marginBottom: 8 },
  translation: { fontSize: 15, lineHeight: 22, marginBottom: 8, fontStyle: 'italic' },
  translateButton: { fontSize: 14, marginBottom: 8, textDecorationLine: 'underline' },
  example: { fontSize: 14, marginTop: 4, fontStyle: 'italic' },
});