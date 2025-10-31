// components/WordCard.tsx
import { COLORS, SIZES } from '@/constants/config';
import audioService from '@/services/audio-service';
import type { ParsedWordData } from '@/types';
import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
    ScrollView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

interface WordCardProps {
  wordData: ParsedWordData;
  onSave?: () => void;
  showSaveButton?: boolean;
}

export default function WordCard({
  wordData,
  onSave,
  showSaveButton = true,
}: WordCardProps) {
  const [isPlayingAudio, setIsPlayingAudio] = useState(false);

  const handlePlayAudio = async () => {
    if (!wordData.audioUrl) return;

    try {
      setIsPlayingAudio(true);
      await audioService.playAudio(wordData.audioUrl);
    } catch (error) {
      console.error('Error playing audio:', error);
    } finally {
      setTimeout(() => setIsPlayingAudio(false), 1000);
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.wordContainer}>
          <Text style={styles.word}>{wordData.word}</Text>
          {wordData.pronunciation && (
            <View style={styles.pronunciationRow}>
              <Text style={styles.pronunciation}>
                /{wordData.pronunciation}/
              </Text>
              {wordData.audioUrl && (
                <TouchableOpacity
                  onPress={handlePlayAudio}
                  style={styles.audioButton}
                  disabled={isPlayingAudio}
                >
                  <Ionicons
                    name={isPlayingAudio ? 'volume-high' : 'volume-medium'}
                    size={SIZES.iconMedium}
                    color={COLORS.primary}
                  />
                </TouchableOpacity>
              )}
            </View>
          )}
          {wordData.lexicalCategory && (
            <Text style={styles.lexicalCategory}>
              {wordData.lexicalCategory}
            </Text>
          )}
        </View>

        {showSaveButton && onSave && (
          <TouchableOpacity onPress={onSave} style={styles.saveButton}>
            <Ionicons
              name="bookmark"
              size={SIZES.iconLarge}
              color={COLORS.primary}
            />
          </TouchableOpacity>
        )}
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
        {/* Definition */}
        {wordData.definition && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Định nghĩa</Text>
            <View style={styles.definitionItem}>
              <Text style={styles.bullet}>•</Text>
              <Text style={styles.definition}>{wordData.definition}</Text>
            </View>
          </View>
        )}

        {/* Examples */}
        {wordData.examples && wordData.examples.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Ví dụ</Text>
            {wordData.examples.map((example, index) => (
              <View key={index} style={styles.exampleItem}>
                <Ionicons
                  name="chatbox-ellipses-outline"
                  size={16}
                  color={COLORS.primary}
                  style={styles.exampleIcon}
                />
                <Text style={styles.example}>{example}</Text>
              </View>
            ))}
          </View>
        )}

        {/* Synonyms */}
        {wordData.synonyms && wordData.synonyms.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Từ đồng nghĩa</Text>
            <View style={styles.tagContainer}>
              {wordData.synonyms.map((synonym, index) => (
                <View key={index} style={styles.tag}>
                  <Text style={styles.tagText}>{synonym}</Text>
                </View>
              ))}
            </View>
          </View>
        )}

        {/* Antonyms */}
        {wordData.antonyms && wordData.antonyms.length > 0 && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Từ trái nghĩa</Text>
            <View style={styles.tagContainer}>
              {wordData.antonyms.map((antonym, index) => (
                <View key={index} style={[styles.tag, styles.antonymTag]}>
                  <Text style={[styles.tagText, styles.antonymText]}>
                    {antonym}
                  </Text>
                </View>
              ))}
            </View>
          </View>
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: 'white',
    borderRadius: SIZES.radiusMedium,
    padding: SIZES.md,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    maxHeight: 500,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: SIZES.md,
    paddingBottom: SIZES.md,
    borderBottomWidth: 1,
    borderBottomColor: COLORS.border,
  },
  wordContainer: {
    flex: 1,
  },
  word: {
    fontSize: 28,
    fontWeight: 'bold',
    color: COLORS.text,
    marginBottom: SIZES.xs,
  },
  pronunciationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SIZES.xs,
  },
  pronunciation: {
    fontSize: SIZES.fontMedium,
    color: COLORS.textSecondary,
    fontStyle: 'italic',
  },
  audioButton: {
    marginLeft: SIZES.sm,
    padding: SIZES.xs,
  },
  lexicalCategory: {
    fontSize: SIZES.fontSmall,
    color: COLORS.primary,
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: SIZES.sm,
    paddingVertical: SIZES.xs,
    borderRadius: SIZES.radiusSmall,
    alignSelf: 'flex-start',
  },
  saveButton: {
    padding: SIZES.sm,
  },
  content: {
    flex: 1,
  },
  section: {
    marginBottom: SIZES.md,
  },
  sectionTitle: {
    fontSize: SIZES.fontLarge,
    fontWeight: '600',
    color: COLORS.text,
    marginBottom: SIZES.sm,
  },
  definitionItem: {
    flexDirection: 'row',
    marginBottom: SIZES.sm,
  },
  bullet: {
    fontSize: SIZES.fontLarge,
    color: COLORS.primary,
    marginRight: SIZES.sm,
  },
  definition: {
    flex: 1,
    fontSize: SIZES.fontMedium,
    color: COLORS.text,
    lineHeight: 22,
  },
  exampleItem: {
    flexDirection: 'row',
    backgroundColor: COLORS.background,
    padding: SIZES.sm,
    borderRadius: SIZES.radiusSmall,
    marginBottom: SIZES.sm,
  },
  exampleIcon: {
    marginRight: SIZES.sm,
    marginTop: 2,
  },
  example: {
    flex: 1,
    fontSize: SIZES.fontMedium,
    color: COLORS.textSecondary,
    lineHeight: 20,
    fontStyle: 'italic',
  },
  tagContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: SIZES.sm,
  },
  tag: {
    backgroundColor: COLORS.successLight,
    paddingHorizontal: SIZES.md,
    paddingVertical: SIZES.xs,
    borderRadius: SIZES.radiusSmall,
  },
  tagText: {
    fontSize: SIZES.fontSmall,
    color: COLORS.success,
    fontWeight: '500',
  },
  antonymTag: {
    backgroundColor: COLORS.errorLight,
  },
  antonymText: {
    color: COLORS.error,
  },
});