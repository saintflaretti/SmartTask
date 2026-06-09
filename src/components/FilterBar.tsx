import React from 'react';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { colors, radius, spacing } from '../constants/theme';
import { DateFilter } from '../types/task';

type FilterBarProps = {
  value: DateFilter;
  customStart: string;
  customEnd: string;
  onChange: (value: DateFilter) => void;
  onCustomStartChange: (value: string) => void;
  onCustomEndChange: (value: string) => void;
};

const filters: Array<{ label: string; value: DateFilter }> = [
  { label: 'Все', value: 'all' },
  { label: 'Сегодня', value: 'today' },
  { label: 'Завтра', value: 'tomorrow' },
  { label: 'Неделя', value: 'week' },
  { label: 'Период', value: 'custom' },
];

export function FilterBar({
  value,
  customStart,
  customEnd,
  onChange,
  onCustomStartChange,
  onCustomEndChange,
}: FilterBarProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>Фильтр</Text>
      <View style={styles.row}>
        {filters.map((filter) => {
          const active = filter.value === value;
          return (
            <Pressable
              key={filter.value}
              style={[styles.option, active && styles.optionActive]}
              onPress={() => onChange(filter.value)}
            >
              <Text style={[styles.optionText, active && styles.optionTextActive]}>
                {filter.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {value === 'custom' ? (
        <View style={styles.inputsRow}>
          <TextInput
            value={customStart}
            onChangeText={onCustomStartChange}
            placeholder="начало YYYY-MM-DD"
            placeholderTextColor={colors.mutedText}
            style={styles.input}
            autoCapitalize="none"
          />
          <TextInput
            value={customEnd}
            onChangeText={onCustomEndChange}
            placeholder="конец YYYY-MM-DD"
            placeholderTextColor={colors.mutedText}
            style={styles.input}
            autoCapitalize="none"
          />
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    gap: spacing.sm,
  },
  label: {
    color: colors.text,
    fontSize: 16,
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
  inputsRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  input: {
    flex: 1,
    minHeight: 44,
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.card,
    color: colors.text,
    fontSize: 13,
  },
});
