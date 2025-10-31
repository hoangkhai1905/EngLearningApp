// components/SavedWordItem.tsx
import { COLORS, SIZES } from '@/constants/config';
import type { SavedWord } from '@/types';
import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import {
  Alert,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

interface SavedWordItemProps {
  word: SavedWord;
  onPress: () => void;
  onDelete: () => void;
  onToggleFavorite?: () => void;
}

export default function SavedWordItem({
  word,
  onPress,
  onDelete,
  onToggleFavorite,
}: SavedWordItemProps) {
  const handleDelete = () => {
    Alert.alert(
      'Xác nhận xóa',
      `Bạn có chắc muốn xóa từ "${word.word}"?`,
      [
        { text: 'Hủy', style: 'cancel' },
        { text: 'Xóa', onPress: onDelete, style: 'destructive' },
      ]
    );
  };

  return (
    <TouchableOpacity style={styles.container} onPress={onPress}>
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.word}>{word.word}</Text>
          {word.pronunciation && (
            <Text style={styles.pronunciation}>/{word.pronunciation}/</Text>
          )}
        </View>

        <Text style={styles.definition} numberOfLines={2}>
          {word.definition}
        </Text>

        {word.examples && word.examples.length > 0 && (
          <Text style={styles.example} numberOfLines={1}>
            "{word.examples[0]}"
          </Text>
        )}

        <View style={styles.footer}>
          {word.lexicalCategory && (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{word.lexicalCategory}</Text>
            </View>
          )}
          <Text style={styles.date}>
            {new Date(word.createdAt).toLocaleDateString('vi-VN')}
          </Text>
        </View>
      </View>

      <View style={styles.actions}>
        {onToggleFavorite && (
          <TouchableOpacity
            onPress={onToggleFavorite}
            style={styles.actionButton}
          >
            <Ionicons
              name={word.isFavorite ? 'heart' : 'heart-outline'}
              size={SIZES.iconMedium}
              color={word.isFavorite ? COLORS.error : COLORS.textSecondary}
            />
          </TouchableOpacity>
        )}

        <TouchableOpacity onPress={handleDelete} style={styles.actionButton}>
          <Ionicons
            name="trash-outline"
            size={SIZES.iconMedium}
            color={COLORS.error}
          />
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    backgroundColor: 'white',
    borderRadius: SIZES.radiusMedium,
    padding: SIZES.md,
    marginBottom: SIZES.sm,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  content: {
    flex: 1,
    marginRight: SIZES.sm,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: SIZES.xs,
  },
  word: {
    fontSize: SIZES.fontXLarge,
    fontWeight: '600',
    color: COLORS.text,
    marginRight: SIZES.sm,
  },
  pronunciation: {
    fontSize: SIZES.fontSmall,
    color: COLORS.textSecondary,
    fontStyle: 'italic',
  },
  definition: {
    fontSize: SIZES.fontMedium,
    color: COLORS.textSecondary,
    marginBottom: SIZES.xs,
    lineHeight: 20,
  },
  example: {
    fontSize: SIZES.fontSmall,
    color: COLORS.textLight,
    fontStyle: 'italic',
    marginBottom: SIZES.sm,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  badge: {
    backgroundColor: COLORS.primaryLight,
    paddingHorizontal: SIZES.sm,
    paddingVertical: SIZES.xs / 2,
    borderRadius: SIZES.radiusSmall,
  },
  badgeText: {
    fontSize: SIZES.fontSmall,
    color: COLORS.primary,
    fontWeight: '500',
  },
  date: {
    fontSize: SIZES.fontSmall,
    color: COLORS.textLight,
  },
  actions: {
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  actionButton: {
    padding: SIZES.sm,
  },
});