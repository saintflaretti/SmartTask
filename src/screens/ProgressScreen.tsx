import React, { useCallback, useMemo } from 'react';
import { ActivityIndicator, Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ProgressBar } from '../components/ProgressBar';
import { StatCard } from '../components/StatCard';
import { colors, radius, spacing } from '../constants/theme';
import { useAppContext } from '../context/AppContext';
import { isToday } from '../utils/dates';
import {
  getLevel,
  getLevelProgressPercent,
  getPointsToNextLevel,
} from '../utils/levels';
import { calculateCompletionPercent, calculatePointsForCompletedTasks } from '../utils/statistics';

export function ProgressScreen() {
  const { tasks, progress, isLoading, getDailyBonusStatus, claimDailyBonus } = useAppContext();

  const todayTasks = useMemo(() => tasks.filter((task) => isToday(task.deadline)), [tasks]);
  const completedTodayTasks = useMemo(
    () => todayTasks.filter((task) => task.completed),
    [todayTasks],
  );
  const remainingTasks = todayTasks.length - completedTodayTasks.length;
  const completionPercent = calculateCompletionPercent(todayTasks.length, completedTodayTasks.length);
  const pointsToday = calculatePointsForCompletedTasks(completedTodayTasks);
  const dailyBonusStatus = getDailyBonusStatus();
  const level = getLevel(progress.totalPoints);
  const levelProgress = getLevelProgressPercent(progress.totalPoints);
  const pointsToNextLevel = getPointsToNextLevel(progress.totalPoints);

  const bonusText = useMemo(() => {
    if (dailyBonusStatus === 'no-tasks') {
      return 'На сегодня задач нет';
    }

    if (dailyBonusStatus === 'received') {
      return 'Бонус за сегодня уже получен';
    }

    if (dailyBonusStatus === 'available') {
      return 'Можно завершить день и получить бонус';
    }

    return 'Бонус доступен после выполнения всех задач на сегодня';
  }, [dailyBonusStatus]);

  const handleClaimDailyBonus = useCallback(async () => {
    const result = await claimDailyBonus();

    if (result.status === 'no-tasks') {
      Alert.alert('На сегодня нет задач. Бонус не начислен.');
      return;
    }

    if (result.status === 'incomplete') {
      Alert.alert(
        'Не все задачи на сегодня выполнены. Завершите оставшиеся задачи, чтобы получить бонус.',
      );
      return;
    }

    if (result.status === 'received') {
      Alert.alert('Бонус за сегодня уже получен.');
      return;
    }

    Alert.alert(`День завершён! Вы получили бонус ${result.pointsAwarded} очков.`);
  }, [claimDailyBonus]);

  if (isLoading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.title}>Ежедневный прогресс</Text>

        <View style={styles.levelCard}>
          <View style={styles.levelHeader}>
            <View>
              <Text style={styles.levelTitle}>Уровень {level}</Text>
              <Text style={styles.levelSubtitle}>{progress.totalPoints} очков всего</Text>
            </View>
            <Text style={styles.levelHint}>{pointsToNextLevel} до следующего</Text>
          </View>
          <ProgressBar progress={levelProgress} />
        </View>

        <View style={styles.statsGrid}>
          <StatCard title="Задач на сегодня" value={todayTasks.length} />
          <StatCard title="Выполнено" value={completedTodayTasks.length} />
          <StatCard title="Осталось" value={remainingTasks} />
          <StatCard title="Выполнение" value={`${completionPercent}%`} />
          <StatCard title="Очков сегодня" value={pointsToday} subtitle="Без учёта ежедневного бонуса" />
        </View>

        <View style={styles.bonusCard}>
          <Text style={styles.bonusTitle}>Ежедневный бонус</Text>
          <Text style={styles.bonusText}>{bonusText}</Text>
          {remainingTasks > 0 ? (
            <Text style={styles.bonusHint}>Осталось выполнить: {remainingTasks}</Text>
          ) : null}
          <Pressable style={styles.finishDayButton} onPress={handleClaimDailyBonus}>
            <Text style={styles.finishDayButtonText}>Завершить день</Text>
          </Pressable>
        </View>

        <View style={styles.completionCard}>
          <View style={styles.completionHeader}>
            <Text style={styles.completionTitle}>Прогресс задач на сегодня</Text>
            <Text style={styles.completionPercent}>{completionPercent}%</Text>
          </View>
          <ProgressBar progress={completionPercent} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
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
  levelCard: {
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    backgroundColor: colors.card,
    gap: spacing.md,
  },
  levelHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  levelTitle: {
    color: colors.text,
    fontSize: 22,
    fontWeight: '900',
  },
  levelSubtitle: {
    marginTop: spacing.xs,
    color: colors.mutedText,
    fontSize: 13,
    fontWeight: '700',
  },
  levelHint: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: '900',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.md,
  },
  bonusCard: {
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.warning,
    borderRadius: radius.lg,
    backgroundColor: colors.warningLight,
    gap: spacing.sm,
  },
  bonusTitle: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '900',
  },
  bonusText: {
    color: colors.text,
    fontSize: 14,
    lineHeight: 20,
    fontWeight: '700',
  },
  bonusHint: {
    color: colors.mutedText,
    fontSize: 13,
    fontWeight: '700',
  },
  finishDayButton: {
    minHeight: 46,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    backgroundColor: colors.primary,
  },
  finishDayButtonText: {
    color: colors.card,
    fontSize: 15,
    fontWeight: '900',
  },
  completionCard: {
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    backgroundColor: colors.card,
    gap: spacing.md,
  },
  completionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  completionTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '900',
  },
  completionPercent: {
    color: colors.primary,
    fontSize: 16,
    fontWeight: '900',
  },
});
