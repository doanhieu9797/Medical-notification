import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TextInput,
  TouchableOpacity,
  Alert,
  Platform,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import { format } from 'date-fns';
import { Colors, Typography, Strings } from '../constants';
import { HomeStackParamList } from '../types/navigation';
import { FrequencyType, Medication } from '../types/medication';
import { useMedications } from '../hooks/use-medications';
import { NotificationService } from '../services/notification-service';

type NavProp = NativeStackNavigationProp<HomeStackParamList>;

export function AddMedicationScreen() {
  const navigation = useNavigation<NavProp>();
  const route = useRoute<RouteProp<HomeStackParamList, 'EditMedication'>>();
  const editId = route.params && 'medicationId' in route.params
    ? (route.params as { medicationId: string }).medicationId
    : undefined;

  const { medications, addMedication, updateMedication, removeMedication } = useMedications();
  const existingMed = editId ? medications.find((m) => m.id === editId) : undefined;
  const isEditing = !!existingMed;

  const [name, setName] = useState('');
  const [dosage, setDosage] = useState('');
  const [frequency, setFrequency] = useState<FrequencyType>('daily');
  const [times, setTimes] = useState<string[]>(['08:00']);
  const [daysOfWeek, setDaysOfWeek] = useState<number[]>([1, 2, 3, 4, 5, 6, 0]);
  const [notes, setNotes] = useState('');
  const [color, setColor] = useState<string>(Colors.medicationColors[0]);
  const [startDate, setStartDate] = useState(new Date());
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [hasEndDate, setHasEndDate] = useState(false);

  const [showTimePicker, setShowTimePicker] = useState(false);
  const [editingTimeIndex, setEditingTimeIndex] = useState(-1);
  const [showStartDatePicker, setShowStartDatePicker] = useState(false);
  const [showEndDatePicker, setShowEndDatePicker] = useState(false);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (existingMed) {
      setName(existingMed.name);
      setDosage(existingMed.dosage);
      setFrequency(existingMed.frequency);
      setTimes(existingMed.times);
      setDaysOfWeek(existingMed.daysOfWeek);
      setNotes(existingMed.notes);
      setColor(existingMed.color);
      setStartDate(new Date(existingMed.startDate));
      if (existingMed.endDate) {
        setEndDate(new Date(existingMed.endDate));
        setHasEndDate(true);
      }
    }
  }, [existingMed]);

  const validate = (): boolean => {
    if (!name.trim()) {
      Alert.alert('Lỗi', Strings.validationRequired);
      return false;
    }
    if (!dosage.trim()) {
      Alert.alert('Lỗi', Strings.validationRequired);
      return false;
    }
    if (times.length === 0) {
      Alert.alert('Lỗi', Strings.validationTimeRequired);
      return false;
    }
    return true;
  };

  const handleSave = async () => {
    if (!validate() || saving) return;
    setSaving(true);

    const data = {
      name: name.trim(),
      dosage: dosage.trim(),
      frequency,
      times,
      daysOfWeek: frequency === 'daily' ? [0, 1, 2, 3, 4, 5, 6] : daysOfWeek,
      notes: notes.trim(),
      color,
      startDate: startDate.toISOString(),
      endDate: hasEndDate && endDate ? endDate.toISOString() : undefined,
      isActive: true,
    };

    let med: Medication;
    if (isEditing && editId) {
      await updateMedication(editId, data);
      med = { ...existingMed!, ...data, updatedAt: new Date().toISOString() };
    } else {
      med = await addMedication(data);
    }

    setSaving(false);
    navigation.goBack();

    // Schedule notifications separately - don't block save on failure
    try {
      await NotificationService.requestPermission();
      await NotificationService.scheduleMedicationReminders(med);
    } catch (notifError) {
      console.warn('Failed to schedule notifications:', notifError);
    }
  };

  const handleDelete = () => {
    if (!editId) return;
    Alert.alert(Strings.medDelete, Strings.medDeleteConfirm, [
      { text: Strings.cancel, style: 'cancel' },
      {
        text: Strings.delete,
        style: 'destructive',
        onPress: async () => {
          await NotificationService.cancelMedicationReminders(editId);
          await removeMedication(editId);
          navigation.goBack();
        },
      },
    ]);
  };

  const addTime = () => {
    setEditingTimeIndex(-1);
    setShowTimePicker(true);
  };

  const removeTime = (index: number) => {
    setTimes((prev) => prev.filter((_, i) => i !== index));
  };

  const handleTimeChange = (_: unknown, selectedDate?: Date) => {
    setShowTimePicker(Platform.OS === 'ios');
    if (selectedDate) {
      const timeStr = format(selectedDate, 'HH:mm');
      if (editingTimeIndex >= 0) {
        setTimes((prev) => prev.map((t, i) => (i === editingTimeIndex ? timeStr : t)));
      } else if (!times.includes(timeStr)) {
        setTimes((prev) => [...prev, timeStr].sort());
      }
    }
  };

  const toggleDay = (day: number) => {
    setDaysOfWeek((prev) =>
      prev.includes(day) ? prev.filter((d) => d !== day) : [...prev, day],
    );
  };

  const freqOptions: { value: FrequencyType; label: string }[] = [
    { value: 'daily', label: Strings.freqDaily },
    { value: 'weekly', label: Strings.freqWeekly },
    { value: 'custom', label: Strings.freqCustom },
  ];

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      {/* Name */}
      <View style={styles.field}>
        <Text style={styles.label}>{Strings.medName}</Text>
        <TextInput
          style={styles.input}
          value={name}
          onChangeText={setName}
          placeholder={Strings.medNamePlaceholder}
          placeholderTextColor={Colors.textLight}
        />
      </View>

      {/* Dosage */}
      <View style={styles.field}>
        <Text style={styles.label}>{Strings.medDosage}</Text>
        <TextInput
          style={styles.input}
          value={dosage}
          onChangeText={setDosage}
          placeholder={Strings.medDosagePlaceholder}
          placeholderTextColor={Colors.textLight}
        />
      </View>

      {/* Frequency */}
      <View style={styles.field}>
        <Text style={styles.label}>{Strings.medFrequency}</Text>
        <View style={styles.freqRow}>
          {freqOptions.map((opt) => (
            <TouchableOpacity
              key={opt.value}
              style={[styles.freqChip, frequency === opt.value && styles.freqChipActive]}
              onPress={() => setFrequency(opt.value)}
            >
              <Text
                style={[styles.freqChipText, frequency === opt.value && styles.freqChipTextActive]}
              >
                {opt.label}
              </Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Days of week (for weekly/custom) */}
      {frequency !== 'daily' && (
        <View style={styles.field}>
          <Text style={styles.label}>Chọn ngày</Text>
          <View style={styles.daysRow}>
            {Strings.daysOfWeek.map((day, index) => (
              <TouchableOpacity
                key={index}
                style={[styles.dayChip, daysOfWeek.includes(index) && styles.dayChipActive]}
                onPress={() => toggleDay(index)}
              >
                <Text
                  style={[
                    styles.dayChipText,
                    daysOfWeek.includes(index) && styles.dayChipTextActive,
                  ]}
                >
                  {day}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>
      )}

      {/* Times */}
      <View style={styles.field}>
        <Text style={styles.label}>{Strings.medTime}</Text>
        <View style={styles.timesContainer}>
          {times.map((time, index) => (
            <View key={index} style={styles.timeChip}>
              <TouchableOpacity
                onPress={() => {
                  setEditingTimeIndex(index);
                  setShowTimePicker(true);
                }}
              >
                <Text style={styles.timeText}>{time}</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={() => removeTime(index)}>
                <Ionicons name="close-circle" size={18} color={Colors.textLight} />
              </TouchableOpacity>
            </View>
          ))}
          <TouchableOpacity style={styles.addTimeBtn} onPress={addTime}>
            <Ionicons name="add" size={20} color={Colors.primary} />
            <Text style={styles.addTimeText}>{Strings.medAddTime}</Text>
          </TouchableOpacity>
        </View>
      </View>

      {showTimePicker && (
        <DateTimePicker
          value={
            editingTimeIndex >= 0
              ? (() => {
                  const [h, m] = times[editingTimeIndex].split(':').map(Number);
                  const d = new Date();
                  d.setHours(h, m, 0, 0);
                  return d;
                })()
              : new Date()
          }
          mode="time"
          is24Hour={true}
          onChange={handleTimeChange}
        />
      )}

      {/* Color */}
      <View style={styles.field}>
        <Text style={styles.label}>{Strings.medColor}</Text>
        <View style={styles.colorRow}>
          {Colors.medicationColors.map((c) => (
            <TouchableOpacity
              key={c}
              style={[styles.colorDot, { backgroundColor: c }, color === c && styles.colorDotActive]}
              onPress={() => setColor(c)}
            >
              {color === c && <Ionicons name="checkmark" size={16} color="#fff" />}
            </TouchableOpacity>
          ))}
        </View>
      </View>

      {/* Start Date */}
      <View style={styles.field}>
        <Text style={styles.label}>{Strings.medStartDate}</Text>
        <TouchableOpacity
          style={styles.dateButton}
          onPress={() => setShowStartDatePicker(true)}
        >
          <Ionicons name="calendar-outline" size={20} color={Colors.primary} />
          <Text style={styles.dateText}>{format(startDate, 'dd/MM/yyyy')}</Text>
        </TouchableOpacity>
      </View>

      {showStartDatePicker && (
        <DateTimePicker
          value={startDate}
          mode="date"
          onChange={(_, date) => {
            setShowStartDatePicker(Platform.OS === 'ios');
            if (date) setStartDate(date);
          }}
        />
      )}

      {/* End Date */}
      <View style={styles.field}>
        <View style={styles.endDateHeader}>
          <Text style={styles.label}>{Strings.medEndDate}</Text>
          <TouchableOpacity
            onPress={() => {
              setHasEndDate(!hasEndDate);
              if (!hasEndDate && !endDate) {
                const d = new Date();
                d.setDate(d.getDate() + 30);
                setEndDate(d);
              }
            }}
          >
            <Text style={styles.toggleEndDate}>
              {hasEndDate ? 'Bỏ ngày kết thúc' : 'Thêm ngày kết thúc'}
            </Text>
          </TouchableOpacity>
        </View>
        {hasEndDate && endDate && (
          <TouchableOpacity
            style={styles.dateButton}
            onPress={() => setShowEndDatePicker(true)}
          >
            <Ionicons name="calendar-outline" size={20} color={Colors.accent} />
            <Text style={styles.dateText}>{format(endDate, 'dd/MM/yyyy')}</Text>
          </TouchableOpacity>
        )}
      </View>

      {showEndDatePicker && endDate && (
        <DateTimePicker
          value={endDate}
          mode="date"
          minimumDate={startDate}
          onChange={(_, date) => {
            setShowEndDatePicker(Platform.OS === 'ios');
            if (date) setEndDate(date);
          }}
        />
      )}

      {/* Notes */}
      <View style={styles.field}>
        <Text style={styles.label}>{Strings.medNotes}</Text>
        <TextInput
          style={[styles.input, styles.textArea]}
          value={notes}
          onChangeText={setNotes}
          placeholder={Strings.medNotesPlaceholder}
          placeholderTextColor={Colors.textLight}
          multiline
          numberOfLines={3}
        />
      </View>

      {/* Save Button */}
      <TouchableOpacity
        style={[styles.saveBtn, saving && styles.saveBtnDisabled]}
        onPress={handleSave}
        activeOpacity={0.7}
        disabled={saving}
      >
        <Ionicons
          name={isEditing ? 'save' : 'add-circle'}
          size={22}
          color={Colors.textOnPrimary}
        />
        <Text style={styles.saveBtnText}>
          {isEditing ? Strings.medUpdate : Strings.medSave}
        </Text>
      </TouchableOpacity>

      {/* Delete Button */}
      {isEditing && (
        <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete} activeOpacity={0.7}>
          <Ionicons name="trash" size={20} color={Colors.error} />
          <Text style={styles.deleteBtnText}>{Strings.medDelete}</Text>
        </TouchableOpacity>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    padding: 16,
    paddingBottom: 40,
  },
  field: {
    marginBottom: 20,
  },
  label: {
    ...Typography.label,
    marginBottom: 8,
  },
  input: {
    backgroundColor: Colors.surface,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 16,
    color: Colors.text,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  textArea: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  freqRow: {
    flexDirection: 'row',
    gap: 10,
  },
  freqChip: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  freqChipActive: {
    backgroundColor: Colors.primaryLight,
    borderColor: Colors.primary,
  },
  freqChipText: {
    ...Typography.bodySmall,
    fontWeight: '600',
  },
  freqChipTextActive: {
    color: Colors.primary,
  },
  daysRow: {
    flexDirection: 'row',
    gap: 8,
    justifyContent: 'space-between',
  },
  dayChip: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  dayChipActive: {
    backgroundColor: Colors.primary,
    borderColor: Colors.primary,
  },
  dayChipText: {
    fontSize: 13,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  dayChipTextActive: {
    color: Colors.textOnPrimary,
  },
  timesContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  timeChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: Colors.primaryLight,
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
  },
  timeText: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.primary,
  },
  addTimeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderWidth: 1.5,
    borderColor: Colors.primary,
    borderStyle: 'dashed',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
  },
  addTimeText: {
    color: Colors.primary,
    fontWeight: '600',
    fontSize: 14,
  },
  colorRow: {
    flexDirection: 'row',
    gap: 12,
    flexWrap: 'wrap',
  },
  colorDot: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  colorDotActive: {
    borderWidth: 3,
    borderColor: Colors.text,
  },
  dateButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    backgroundColor: Colors.surface,
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  dateText: {
    ...Typography.body,
  },
  endDateHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  toggleEndDate: {
    color: Colors.primary,
    fontSize: 13,
    fontWeight: '600',
  },
  saveBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Colors.primary,
    paddingVertical: 16,
    borderRadius: 14,
    marginTop: 10,
    elevation: 3,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  saveBtnDisabled: {
    opacity: 0.6,
  },
  saveBtnText: {
    color: Colors.textOnPrimary,
    ...Typography.button,
    fontSize: 17,
  },
  deleteBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    backgroundColor: Colors.errorLight,
    paddingVertical: 14,
    borderRadius: 14,
    marginTop: 12,
  },
  deleteBtnText: {
    color: Colors.error,
    ...Typography.button,
  },
});
