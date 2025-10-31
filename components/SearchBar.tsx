// components/SearchBar.tsx
import { COLORS, SIZES } from '@/constants/config';
import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import {
    ActivityIndicator,
    StyleSheet,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

interface SearchBarProps {
  onSearch: (query: string) => void;
  placeholder?: string;
  loading?: boolean;
  autoFocus?: boolean;
}

export default function SearchBar({
  onSearch,
  placeholder = 'Tìm kiếm từ vựng...',
  loading = false,
  autoFocus = false,
}: SearchBarProps) {
  const [query, setQuery] = useState('');

  const handleSearch = () => {
    if (query.trim()) {
      onSearch(query.trim());
    }
  };

  const handleClear = () => {
    setQuery('');
    onSearch('');
  };

  return (
    <View style={styles.container}>
      <View style={styles.searchBox}>
        <Ionicons
          name="search"
          size={SIZES.iconMedium}
          color={COLORS.textSecondary}
          style={styles.searchIcon}
        />
        
        <TextInput
          style={styles.input}
          value={query}
          onChangeText={setQuery}
          placeholder={placeholder}
          placeholderTextColor={COLORS.textLight}
          onSubmitEditing={handleSearch}
          returnKeyType="search"
          autoCapitalize="none"
          autoCorrect={false}
          autoFocus={autoFocus}
        />

        {loading ? (
          <ActivityIndicator
            size="small"
            color={COLORS.primary}
            style={styles.actionIcon}
          />
        ) : query.length > 0 ? (
          <TouchableOpacity onPress={handleClear} style={styles.actionIcon}>
            <Ionicons
              name="close-circle"
              size={SIZES.iconMedium}
              color={COLORS.textSecondary}
            />
          </TouchableOpacity>
        ) : null}

        <TouchableOpacity
          onPress={handleSearch}
          style={styles.searchButton}
          disabled={!query.trim() || loading}
        >
          <Ionicons
            name="arrow-forward"
            size={SIZES.iconMedium}
            color={'white'}
          />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    paddingHorizontal: SIZES.md,
    paddingVertical: SIZES.sm,
  },
  searchBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: SIZES.radiusMedium,
    paddingHorizontal: SIZES.md,
    elevation: 2,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  searchIcon: {
    marginRight: SIZES.sm,
  },
  input: {
    flex: 1,
    height: 48,
    fontSize: SIZES.fontLarge,
    color: COLORS.text,
  },
  actionIcon: {
    marginLeft: SIZES.sm,
  },
  searchButton: {
    backgroundColor: COLORS.primary,
    width: 36,
    height: 36,
    borderRadius: 18,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: SIZES.sm,
  },
});