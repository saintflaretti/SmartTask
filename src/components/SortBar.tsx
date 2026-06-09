import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing } from '../constants/theme';
import { SortDirection, SortType } from '../types/task';

type SortBarProps = {
  sortType: SortType;
  direction: SortDirection;
  onSortTypeChange: (value: SortType) => void;
  onDirectionChange: (value: SortDirection) => void;
};

const sortOptions: Array<{ label: string; value: SortType }> = [
  { label: 'Умная', value: 'smart' },
  { label: 'Дедлайн', value: 'deadline' },
  { label: 'Приоритет', value: 'priority' },
  { label: 'Длительность', value: 'duration' },
];

export function SortBar({
  sortType,
  direction,
  onSortTypeChange,
  onDirectionChange,
}: SortBarProps) {
  const toggleDirection = () => {
    onDirectionChange(direction === 'asc' ? 'desc' : 'asc');
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.label}>Сортировка</Text>
        <Pressable style={styles.directionButton} onPress={toggleDirection}>
          <Text style={styles.directionText}>{direction === 'asc' ? '↑' : '↓'}</Text>
        </Pressable>
      </View>
      <View style={styles.row}>
        {sortOptions.map((option) => {
          const active = option.value === sortType;
          return (
            <Pressable
              key={option.value}
              style={[styles.option, active && styles.optionActive]}
              onPress={() => onSortTypeChange(option.value)}
            >
              <Text style={[styles.optionText, active && styles.optionTextActive]}>
                {option.label}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.sm,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  label: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '900',
  },
  directionButton: {
    width: 42,
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    backgroundColor: colors.primary,
  },
  directionText: {
    color: colors.card,
    fontSize: 22,
    fontWeight: '900',
  },
  row: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  option: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.card,
  },
  optionActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight,
  },
  optionText: {
    color: colors.mutedText,
    fontSize: 13,
    fontWeight: '800',
  },
  optionTextActive: {
    color: colors.primary,
  },
});
