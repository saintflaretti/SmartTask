import React, { useMemo, useState } from 'react';
import { ActivityIndicator, Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { EmptyState } from '../components/EmptyState';
import { FilterBar } from '../components/FilterBar';
import { ProgressBar } from '../components/ProgressBar';
import { SortBar } from '../components/SortBar';
import { TaskCard } from '../components/TaskCard';
import { colors, radius, spacing } from '../constants/theme';
import { useAppContext } from '../context/AppContext';
import { RootStackParamList } from '../navigation/AppNavigator';
import { DateFilter, SortDirection, SortType, Task } from '../types/task';
import { getDateRangeValidationError, isInDateRange, isThisWeek, isToday, isTomorrow } from '../utils/dates';
import { getLevel, getLevelProgressPercent, getPointsToNextLevel } from '../utils/levels';
import { getMaxDuration, sortTasks } from '../utils/scoring';

function filterTasks(
  tasks: Task[],
  filter: DateFilter,
  customStart: string,
  customEnd: string,
): Task[] {
  if (filter === 'all') {
    return tasks;
  }

  if (filter === 'today') {
    return tasks.filter((task) => isToday(task.deadline));
  }

  if (filter === 'tomorrow') {
    return tasks.filter((task) => isTomorrow(task.deadline));
  }

  if (filter === 'week') {
    return tasks.filter((task) => isThisWeek(task.deadline));
  }

  return tasks.filter((task) => isInDateRange(task.deadline, customStart.trim(), customEnd.trim()));
}

export function TasksScreen() {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { tasks, progress, isLoading, completeTask, deleteTask, addDemoTasks } = useAppContext();
  const [filter, setFilter] = useState<DateFilter>('all');
  const [customStart, setCustomStart] = useState('');
  const [customEnd, setCustomEnd] = useState('');
  const [sortType, setSortType] = useState<SortType>('smart');
  const [direction, setDirection] = useState<SortDirection>('desc');

  const customRangeError = useMemo(() => {
    return filter === 'custom' ? getDateRangeValidationError(customStart, customEnd) : null;
  }, [customEnd, customStart, filter]);

  const visibleTasks = useMemo(() => {
    if (customRangeError) {
      return [];
    }

    const filteredTasks = filterTasks(tasks, filter, customStart, customEnd);
    return sortTasks(filteredTasks, sortType, direction);
  }, [customEnd, customRangeError, customStart, direction, filter, sortType, tasks]);

  // Task cards use the same visible task set as smart sorting, so displayed Score
  // matches the priority order the user sees after filtering.
  const maxDuration = useMemo(() => getMaxDuration(visibleTasks), [visibleTasks]);
  const level = getLevel(progress.totalPoints);
  const levelProgress = getLevelProgressPercent(progress.totalPoints);
  const pointsToNextLevel = getPointsToNextLevel(progress.totalPoints);

  const handleSortTypeChange = (value: SortType) => {
    setSortType(value);
    if (value === 'smart') {
      setDirection('desc');
    }
  };

  const handleComplete = async (taskId: string) => {
    const points = await completeTask(taskId);
    if (points > 0) {
      Alert.alert('Задача выполнена!', `Начислено ${points} очков.`);
    }
  };

  if (isLoading) {
    return (
      <SafeAreaView style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.loadingText}>Загрузка SmartTask...</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <FlatList
        data={visibleTasks}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.content}
        ListHeaderComponent={
          <View style={styles.headerContent}>
            <View>
              <Text style={styles.appTitle}>SmartTask</Text>
              <Text style={styles.subtitle}>Умная сортировка задач и мотивация через очки</Text>
            </View>

            <View style={styles.progressCard}>
              <View style={styles.progressHeader}>
                <View>
                  <Text style={styles.progressLabel}>Уровень {level}</Text>
                  <Text style={styles.progressSubtitle}>{progress.totalPoints} очков всего</Text>
                </View>
                <Text style={styles.nextLevelText}>{pointsToNextLevel} до уровня</Text>
              </View>
              <ProgressBar progress={levelProgress} />
            </View>

            <Pressable style={styles.addButton} onPress={() => navigation.navigate('TaskForm')}>
              <Text style={styles.addButtonText}>+ Добавить задачу</Text>
            </Pressable>

            {tasks.length > 0 ? (
              <>
                <FilterBar
                  value={filter}
                  customStart={customStart}
                  customEnd={customEnd}
                  onChange={setFilter}
                  onCustomStartChange={setCustomStart}
                  onCustomEndChange={setCustomEnd}
                />
                {customRangeError ? <Text style={styles.validationText}>{customRangeError}</Text> : null}
                <SortBar
                  sortType={sortType}
                  direction={direction}
                  onSortTypeChange={handleSortTypeChange}
                  onDirectionChange={setDirection}
                />
              </>
            ) : null}
          </View>
        }
        renderItem={({ item }) => (
          <TaskCard
            task={item}
            maxDuration={maxDuration}
            onComplete={handleComplete}
            onEdit={(taskId) => navigation.navigate('TaskForm', { taskId })}
            onDelete={deleteTask}
          />
        )}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListEmptyComponent={
          <EmptyState
            title={
              tasks.length === 0
                ? 'Пока нет задач. Добавьте первую задачу или загрузите демо-данные.'
                : 'Для выбранного периода задач нет.'
            }
            description={
              tasks.length === 0
                ? 'Демо-данные помогут быстро показать сортировку, дедлайны и просроченные задачи.'
                : 'Измените фильтр или добавьте новую задачу.'
            }
            actionLabel={tasks.length === 0 ? 'Добавить демо-задачи' : undefined}
            onAction={tasks.length === 0 ? addDemoTasks : undefined}
          />
        }
      />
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
    gap: spacing.md,
  },
  loadingText: {
    color: colors.mutedText,
    fontSize: 14,
    fontWeight: '700',
  },
  content: {
    padding: spacing.lg,
    paddingBottom: spacing.xxl,
  },
  headerContent: {
    gap: spacing.lg,
    marginBottom: spacing.lg,
  },
  appTitle: {
    color: colors.text,
    fontSize: 32,
    fontWeight: '900',
  },
  subtitle: {
    marginTop: spacing.xs,
    color: colors.mutedText,
    fontSize: 15,
    lineHeight: 21,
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
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  progressLabel: {
    color: colors.text,
    fontSize: 20,
    fontWeight: '900',
  },
  progressSubtitle: {
    marginTop: spacing.xs,
    color: colors.mutedText,
    fontSize: 13,
    fontWeight: '700',
  },
  nextLevelText: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: '900',
  },
  addButton: {
    minHeight: 50,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.lg,
    backgroundColor: colors.primary,
  },
  addButtonText: {
    color: colors.card,
    fontSize: 16,
    fontWeight: '900',
  },
  validationText: {
    color: colors.danger,
    fontSize: 13,
    fontWeight: '800',
    lineHeight: 18,
  },
  separator: {
    height: spacing.md,
  },
});
