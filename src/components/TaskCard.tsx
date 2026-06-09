import React from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, radius, spacing } from '../constants/theme';
import { Task } from '../types/task';
import { formatDateTime, isOverdue } from '../utils/dates';
import { calculateTaskScore, formatScore } from '../utils/scoring';

type TaskCardProps = {
  task: Task;
  maxDuration: number;
  onComplete: (taskId: string) => void;
  onEdit: (taskId: string) => void;
  onDelete: (taskId: string) => void;
};

export function TaskCard({ task, maxDuration, onComplete, onEdit, onDelete }: TaskCardProps) {
  const overdue = isOverdue(task);
  const statusLabel = task.completed ? 'Выполнено' : overdue ? 'Просрочено' : 'Активна';
  const statusStyle = task.completed ? styles.statusSuccess : overdue ? styles.statusDanger : styles.statusInfo;
  const score = calculateTaskScore(task, maxDuration);

  const confirmDelete = () => {
    Alert.alert('Удалить задачу?', 'Это действие нельзя отменить.', [
      { text: 'Отмена', style: 'cancel' },
      { text: 'Удалить', style: 'destructive', onPress: () => onDelete(task.id) },
    ]);
  };

  return (
    <View style={[styles.card, task.completed && styles.cardCompleted]}>
      <View style={styles.header}>
        <View style={styles.titleBlock}>
          <Text style={[styles.title, task.completed && styles.completedText]}>{task.title}</Text>
          {task.description ? (
            <Text style={[styles.description, task.completed && styles.completedText]}>
              {task.description}
            </Text>
          ) : null}
        </View>
        <View style={[styles.statusBadge, statusStyle]}>
          <Text style={styles.statusText}>{statusLabel}</Text>
        </View>
      </View>

      <View style={styles.metaGrid}>
        <View style={styles.metaItem}>
          <Text style={styles.metaLabel}>Дедлайн</Text>
          <Text style={styles.metaValue}>{formatDateTime(task.deadline)}</Text>
        </View>
        <View style={styles.metaItem}>
          <Text style={styles.metaLabel}>Приоритет</Text>
          <Text style={styles.metaValue}>{task.priority}/5</Text>
        </View>
        <View style={styles.metaItem}>
          <Text style={styles.metaLabel}>Длительность</Text>
          <Text style={styles.metaValue}>{task.duration} ч</Text>
        </View>
        <View style={styles.metaItem}>
          <Text style={styles.metaLabel}>Score</Text>
          <Text style={styles.scoreValue}>{formatScore(score)}</Text>
        </View>
      </View>

      {task.completed ? (
        <View style={styles.pointsRow}>
          <Text style={styles.pointsText}>Начислено: {task.pointsAwarded} очков</Text>
        </View>
      ) : null}

      <View style={styles.actions}>
        {!task.completed ? (
          <Pressable style={[styles.actionButton, styles.completeButton]} onPress={() => onComplete(task.id)}>
            <Text style={styles.completeButtonText}>Выполнить</Text>
          </Pressable>
        ) : null}
        <Pressable style={styles.actionButton} onPress={() => onEdit(task.id)}>
          <Text style={styles.actionButtonText}>Редактировать</Text>
        </Pressable>
        <Pressable style={[styles.actionButton, styles.deleteButton]} onPress={confirmDelete}>
          <Text style={styles.deleteButtonText}>Удалить</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    backgroundColor: colors.card,
    gap: spacing.md,
  },
  cardCompleted: {
    opacity: 0.72,
  },
  header: {
    flexDirection: 'row',
    gap: spacing.md,
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  titleBlock: {
    flex: 1,
    gap: spacing.xs,
  },
  title: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '900',
    lineHeight: 24,
  },
  description: {
    color: colors.mutedText,
    fontSize: 14,
    lineHeight: 20,
  },
  completedText: {
    color: colors.mutedText,
  },
  statusBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.xs,
    borderRadius: radius.sm,
  },
  statusSuccess: {
    backgroundColor: colors.successLight,
  },
  statusDanger: {
    backgroundColor: colors.dangerLight,
  },
  statusInfo: {
    backgroundColor: colors.infoLight,
  },
  statusText: {
    color: colors.text,
    fontSize: 11,
    fontWeight: '900',
  },
  metaGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  metaItem: {
    width: '48%',
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
  },
  metaLabel: {
    color: colors.mutedText,
    fontSize: 12,
    fontWeight: '700',
  },
  metaValue: {
    marginTop: spacing.xs,
    color: colors.text,
    fontSize: 14,
    fontWeight: '800',
  },
  scoreValue: {
    marginTop: spacing.xs,
    color: colors.primary,
    fontSize: 16,
    fontWeight: '900',
  },
  pointsRow: {
    padding: spacing.md,
    borderRadius: radius.md,
    backgroundColor: colors.successLight,
  },
  pointsText: {
    color: colors.success,
    fontSize: 13,
    fontWeight: '900',
  },
  actions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  actionButton: {
    minHeight: 42,
    paddingHorizontal: spacing.md,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
  },
  actionButtonText: {
    color: colors.primary,
    fontSize: 13,
    fontWeight: '900',
  },
  completeButton: {
    borderColor: colors.success,
    backgroundColor: colors.success,
  },
  completeButtonText: {
    color: colors.card,
    fontSize: 13,
    fontWeight: '900',
  },
  deleteButton: {
    borderColor: colors.dangerLight,
    backgroundColor: colors.dangerLight,
  },
  deleteButtonText: {
    color: colors.danger,
    fontSize: 13,
    fontWeight: '900',
  },
});
