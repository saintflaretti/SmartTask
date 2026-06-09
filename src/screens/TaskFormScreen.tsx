import React, { useMemo, useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { colors, radius, spacing } from '../constants/theme';
import { useAppContext } from '../context/AppContext';
import { RootStackScreenProps } from '../navigation/AppNavigator';
import { Task } from '../types/task';
import { formatDateInput, isValidDateInput, isValidTimeInput, parseDeadline } from '../utils/dates';

type TaskFormScreenProps = RootStackScreenProps<'TaskForm'>;

function formatTimeInput(isoString: string): string {
  const date = new Date(isoString);
  const hours = date.getHours().toString().padStart(2, '0');
  const minutes = date.getMinutes().toString().padStart(2, '0');
  return `${hours}:${minutes}`;
}

export function TaskFormScreen({ navigation, route }: TaskFormScreenProps) {
  const { tasks, addTask, updateTask } = useAppContext();
  const taskId = route.params?.taskId;
  const existingTask = useMemo(() => tasks.find((task) => task.id === taskId), [taskId, tasks]);
  const defaultDeadline = new Date();
  defaultDeadline.setHours(defaultDeadline.getHours() + 2, 0, 0, 0);

  const [title, setTitle] = useState(existingTask?.title ?? '');
  const [description, setDescription] = useState(existingTask?.description ?? '');
  const [date, setDate] = useState(
    existingTask ? formatDateInput(new Date(existingTask.deadline)) : formatDateInput(defaultDeadline),
  );
  const [time, setTime] = useState(existingTask ? formatTimeInput(existingTask.deadline) : formatTimeInput(defaultDeadline.toISOString()));
  const [priority, setPriority] = useState(existingTask?.priority ?? 3);
  const [duration, setDuration] = useState(existingTask ? String(existingTask.duration) : '1');

  const validate = (): number | null => {
    if (title.trim().length === 0) {
      Alert.alert('Ошибка', 'Введите название задачи.');
      return null;
    }

    if (!isValidDateInput(date.trim())) {
      Alert.alert('Ошибка', 'Введите дату в формате YYYY-MM-DD.');
      return null;
    }

    if (!isValidTimeInput(time.trim())) {
      Alert.alert('Ошибка', 'Введите время в формате HH:mm.');
      return null;
    }

    if (priority < 1 || priority > 5) {
      Alert.alert('Ошибка', 'Выберите приоритет от 1 до 5.');
      return null;
    }

    const parsedDuration = Number(duration.replace(',', '.'));
    if (!Number.isFinite(parsedDuration) || parsedDuration <= 0) {
      Alert.alert('Ошибка', 'Длительность должна быть числом больше 0.');
      return null;
    }

    if (parsedDuration < 0.25) {
      Alert.alert('Ошибка', 'Минимальная длительность задачи — 0.25 часа.');
      return null;
    }

    return parsedDuration;
  };

  const handleSave = async () => {
    const parsedDuration = validate();
    if (parsedDuration === null) {
      return;
    }

    let deadline: string;
    try {
      deadline = parseDeadline(date.trim(), time.trim());
    } catch {
      Alert.alert('Ошибка', 'Проверьте дату и время дедлайна.');
      return;
    }

    if (new Date(deadline).getTime() < Date.now()) {
      Alert.alert('Ошибка', 'Дедлайн не может быть в прошлом.');
      return;
    }

    if (existingTask) {
      const updatedTask: Task = {
        ...existingTask,
        title: title.trim(),
        description: description.trim(),
        deadline,
        priority,
        duration: parsedDuration,
      };
      await updateTask(updatedTask);
    } else {
      const newTask: Task = {
        id: Date.now().toString(),
        title: title.trim(),
        description: description.trim(),
        deadline,
        priority,
        duration: parsedDuration,
        completed: false,
        createdAt: new Date().toISOString(),
        completedAt: null,
        pointsAwarded: 0,
      };
      await addTask(newTask);
    }

    navigation.goBack();
  };

  return (
    <SafeAreaView style={styles.container} edges={['bottom']}>
      <KeyboardAvoidingView
        style={styles.keyboard}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.field}>
            <Text style={styles.label}>Название задачи</Text>
            <TextInput
              value={title}
              onChangeText={setTitle}
              placeholder="Например: Подготовить презентацию"
              placeholderTextColor={colors.mutedText}
              style={styles.input}
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Описание</Text>
            <TextInput
              value={description}
              onChangeText={setDescription}
              placeholder="Краткое описание задачи"
              placeholderTextColor={colors.mutedText}
              style={[styles.input, styles.textArea]}
              multiline
              textAlignVertical="top"
            />
          </View>

          <View style={styles.row}>
            <View style={[styles.field, styles.half]}>
              <Text style={styles.label}>Дата дедлайна</Text>
              <TextInput
                value={date}
                onChangeText={setDate}
                placeholder="YYYY-MM-DD"
                placeholderTextColor={colors.mutedText}
                style={styles.input}
                autoCapitalize="none"
              />
            </View>
            <View style={[styles.field, styles.half]}>
              <Text style={styles.label}>Время</Text>
              <TextInput
                value={time}
                onChangeText={setTime}
                placeholder="HH:mm"
                placeholderTextColor={colors.mutedText}
                style={styles.input}
                autoCapitalize="none"
              />
            </View>
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Приоритет</Text>
            <View style={styles.priorityRow}>
              {[1, 2, 3, 4, 5].map((value) => {
                const active = priority === value;
                return (
                  <Pressable
                    key={value}
                    style={[styles.priorityButton, active && styles.priorityButtonActive]}
                    onPress={() => setPriority(value)}
                  >
                    <Text style={[styles.priorityText, active && styles.priorityTextActive]}>
                      {value}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Длительность, часы</Text>
            <TextInput
              value={duration}
              onChangeText={setDuration}
              placeholder="0.5, 1, 2, 3"
              placeholderTextColor={colors.mutedText}
              style={styles.input}
              keyboardType="decimal-pad"
            />
          </View>

          <View style={styles.actions}>
            <Pressable style={styles.saveButton} onPress={handleSave}>
              <Text style={styles.saveButtonText}>Сохранить</Text>
            </Pressable>
            <Pressable style={styles.cancelButton} onPress={() => navigation.goBack()}>
              <Text style={styles.cancelButtonText}>Отмена</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  keyboard: {
    flex: 1,
  },
  content: {
    padding: spacing.lg,
    gap: spacing.lg,
  },
  field: {
    gap: spacing.sm,
  },
  label: {
    color: colors.text,
    fontSize: 14,
    fontWeight: '900',
  },
  input: {
    minHeight: 48,
    paddingHorizontal: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.card,
    color: colors.text,
    fontSize: 15,
  },
  textArea: {
    minHeight: 96,
    paddingTop: spacing.md,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  half: {
    flex: 1,
  },
  priorityRow: {
    flexDirection: 'row',
    gap: spacing.sm,
  },
  priorityButton: {
    width: 48,
    height: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    backgroundColor: colors.card,
  },
  priorityButtonActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primary,
  },
  priorityText: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '900',
  },
  priorityTextActive: {
    color: colors.card,
  },
  actions: {
    gap: spacing.md,
    marginTop: spacing.sm,
  },
  saveButton: {
    minHeight: 52,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: radius.lg,
    backgroundColor: colors.primary,
  },
  saveButtonText: {
    color: colors.card,
    fontSize: 16,
    fontWeight: '900',
  },
  cancelButton: {
    minHeight: 50,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.lg,
    backgroundColor: colors.card,
  },
  cancelButtonText: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '900',
  },
});
