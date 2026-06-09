import React, { useMemo, useState } from 'react';
import { Alert, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ProgressBar } from '../components/ProgressBar';
import { StatCard } from '../components/StatCard';
import { colors, radius, spacing } from '../constants/theme';
import { useAppContext } from '../context/AppContext';
import { StatsPeriod } from '../types/task';
import { getDateRangeValidationError } from '../utils/dates';
import { buildStatistics } from '../utils/statistics';

const periods: Array<{ label: string; value: StatsPeriod }> = [
  { label: 'Сегодня', value: 'today' },
  { label: 'Вчера', value: 'yesterday' },
  { label: 'Неделя', value: 'week' },
  { label: 'Месяц', value: 'month' },
  { label: 'Всё время', value: 'all' },
  { label: 'Период', value: 'custom' },
];

export function StatisticsScreen() {
  const { tasks, resetAllData } = useAppContext();
  const [period, setPeriod] = useState<StatsPeriod>('week');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');

  const customRangeError = useMemo(() => {
    return period === 'custom' ? getDateRangeValidationError(customStart, customEnd) : null;
  }, [customEnd, customStart, period]);

  const statistics = useMemo(
    () =>
      buildStatistics(
        tasks,
        period,
        customRangeError ? undefined : customStart.trim(),
        customRangeError ? undefined : customEnd.trim(),
      ),
    [customEnd, customRangeError, customStart, period, tasks],
  );

  const confirmReset = () => {
    Alert.alert('Сбросить все данные', 'Вы уверены, что хотите удалить все задачи и прогресс?', [
      { text: 'Отмена', style: 'cancel' },
      {
        text: 'Сбросить',
        style: 'destructive',
        onPress: async () => {
          await resetAllData();
          Alert.alert('Данные сброшены');
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Статистика</Text>

        <View style={styles.periodBlock}>
          <Text style={styles.sectionTitle}>Период</Text>
          <View style={styles.periodRow}>
            {periods.map((option) => {
              const active = period === option.value;
              return (
                <Pressable
                  key={option.value}
                  style={[styles.periodButton, active && styles.periodButtonActive]}
                  onPress={() => setPeriod(option.value)}
                >
                  <Text style={[styles.periodText, active && styles.periodTextActive]}>
                    {option.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {period === 'custom' ? (
            <View style={styles.inputsRow}>
              <TextInput
                value={customStart}
                onChangeText={setCustomStart}
                placeholder="начало YYYY-MM-DD"
                placeholderTextColor={colors.mutedText}
                style={styles.input}
                autoCapitalize="none"
              />
              <TextInput
                value={customEnd}
                onChangeText={setCustomEnd}
                placeholder="конец YYYY-MM-DD"
                placeholderTextColor={colors.mutedText}
                style={styles.input}
                autoCapitalize="none"
              />
            </View>
          ) : null}
          {customRangeError ? <Text style={styles.validationText}>{customRangeError}</Text> : null}
        </View>

        <View style={styles.statsGrid}>
          <StatCard title="Создано задач" value={statistics.createdCount} />
          <StatCard title="Выполнено задач" value={statistics.completedCount} />
          <StatCard title="Невыполнено задач" value={statistics.uncompletedCount} />
          <StatCard title="Процент выполнения" value={`${statistics.completionPercent}%`} />
          <StatCard title="Заработано очков" value={statistics.pointsEarned} />
          <StatCard title="Средние очки" value={statistics.averagePoints} />
          <StatCard title="Просрочено задач" value={statistics.overdueCount} />
        </View>

        <View style={styles.progressCard}>
          <View style={styles.progressHeader}>
            <Text style={styles.sectionTitle}>Выполнение за период</Text>
            <Text style={styles.progressPercent}>{statistics.completionPercent}%</Text>
          </View>
          <ProgressBar progress={statistics.completionPercent} />
        </View>

        <Pressable style={styles.resetButton} onPress={confirmReset}>
          <Text style={styles.resetButtonText}>Сбросить все данные</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
    gap: spacing.lg,
  },
  title: {
    color: colors.text,
    fontSize: 28,
    fontWeight: '900',
  },
  sectionTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '900',
  },
  periodBlock: {
    gap: spacing.sm,
  },
  periodRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  periodButton: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.card,
  },
  periodButtonActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primaryLight,
  },
  periodText: {
    color: colors.mutedText,
    fontSize: 13,
    fontWeight: '800',
  },
  periodTextActive: {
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
  validationText: {
    color: colors.danger,
    fontSize: 13,
    fontWeight: '800',
    lineHeight: 18,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  progressCard: {
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    backgroundColor: colors.card,
    gap: spacing.md,
  },
  progressHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  progressPercent: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: '900',
  },
  resetButton: {
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.lg,
    backgroundColor: colors.danger,
  },
  resetButtonText: {
    color: colors.card,
    fontSize: 16,
    fontWeight: '900',
  },
});
