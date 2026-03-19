import React, { useState, useEffect, useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import {
  format,
  isSameDay,
  isToday as isDateToday,
  startOfMonth,
  endOfMonth,
  startOfWeek,
  endOfWeek,
  addMonths,
  subMonths,
  addDays,
  isSameMonth,
} from 'date-fns';
import { vi } from 'date-fns/locale';
import { Colors, Typography, Strings } from '../constants';
import { useMedications } from '../hooks/use-medications';
import { LogService } from '../services/log-service';
import { MedicationLog } from '../types/medication';

export function HistoryScreen() {
  const insets = useSafeAreaInsets();
  const { medications } = useMedications();
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [logs, setLogs] = useState<MedicationLog[]>([]);
  const [loading, setLoading] = useState(false);

  const [currentMonth, setCurrentMonth] = useState(new Date());

  const calendarDays = useMemo(() => {
    const monthStart = startOfMonth(currentMonth);
    const monthEnd = endOfMonth(currentMonth);
    const calStart = startOfWeek(monthStart, { weekStartsOn: 1 });
    const calEnd = endOfWeek(monthEnd, { weekStartsOn: 1 });
    const days: Date[] = [];
    let day = calStart;
    while (day <= calEnd) {
      days.push(day);
      day = addDays(day, 1);
    }
    return days;
  }, [currentMonth]);

  useEffect(() => {
    loadLogs();
  }, [selectedDate]);

  async function loadLogs() {
    setLoading(true);
    try {
      const dateStr = format(selectedDate, 'yyyy-MM-dd');
      const dayLogs = await LogService.getByDate(dateStr);
      setLogs(dayLogs);
    } finally {
      setLoading(false);
    }
  }

  const stats = useMemo(() => {
    const taken = logs.filter((l) => l.status === 'taken').length;
    const skipped = logs.filter((l) => l.status === 'skipped').length;
    const missed = logs.filter((l) => l.status === 'missed').length;
    const total = logs.length;
    const adherence = total > 0 ? (taken / total) * 100 : 0;
    return { taken, skipped, missed, total, adherence };
  }, [logs]);

  const logsByMed = useMemo(() => {
    const map = new Map<string, MedicationLog[]>();
    for (const log of logs) {
      const existing = map.get(log.medicationId) ?? [];
      existing.push(log);
      map.set(log.medicationId, existing);
    }
    return map;
  }, [logs]);

  const goToToday = () => setSelectedDate(new Date());

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={[styles.content, { paddingTop: insets.top + 12 }]}
    >
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.headerTitle}>{Strings.historyTitle}</Text>
        {!isDateToday(selectedDate) && (
          <TouchableOpacity style={styles.todayBtn} onPress={goToToday}>
            <Text style={styles.todayBtnText}>Hôm nay</Text>
          </TouchableOpacity>
        )}
      </View>

      {/* Calendar */}
      <View style={styles.calendar}>
        {/* Month nav */}
        <View style={styles.monthNav}>
          <TouchableOpacity
            style={styles.chevronBtn}
            onPress={() => setCurrentMonth(subMonths(currentMonth, 1))}
          >
            <Ionicons name="chevron-back" size={20} color={Colors.textSecondary} />
          </TouchableOpacity>
          <Text style={styles.monthLabel}>
            {format(currentMonth, "MMMM yyyy", { locale: vi })}
          </Text>
          <TouchableOpacity
            style={styles.chevronBtn}
            onPress={() => setCurrentMonth(addMonths(currentMonth, 1))}
          >
            <Ionicons name="chevron-forward" size={20} color={Colors.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* Weekday headers */}
        <View style={styles.weekdayRow}>
          {['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((d) => (
            <Text key={d} style={styles.weekdayLabel}>{d}</Text>
          ))}
        </View>

        {/* Days grid */}
        <View style={styles.daysGrid}>
          {calendarDays.map((date) => {
            const isSelected = isSameDay(date, selectedDate);
            const isToday = isDateToday(date);
            const isCurrentMonth = isSameMonth(date, currentMonth);
            return (
              <TouchableOpacity
                key={date.toISOString()}
                style={[
                  styles.calDay,
                  isSelected && styles.calDaySelected,
                  isToday && !isSelected && styles.calDayToday,
                ]}
                onPress={() => setSelectedDate(date)}
              >
                <Text
                  style={[
                    styles.calDayText,
                    !isCurrentMonth && styles.calDayTextMuted,
                    isSelected && styles.calDayTextSelected,
                    isToday && !isSelected && styles.calDayTextToday,
                  ]}
                >
                  {format(date, 'd')}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* Selected date label */}
      <Text style={styles.dateTitle}>
        {format(selectedDate, "EEEE, dd 'tháng' MM", { locale: vi })}
      </Text>

      {loading ? (
        <ActivityIndicator size="large" color={Colors.primary} style={{ marginTop: 40 }} />
      ) : logs.length === 0 ? (
        <View style={styles.emptyContainer}>
          <View style={styles.emptyIconCircle}>
            <Ionicons name="calendar-outline" size={48} color={Colors.textLight} />
          </View>
          <Text style={styles.emptyTitle}>{Strings.historyNoData}</Text>
          <Text style={styles.emptySubtitle}>
            {isDateToday(selectedDate)
              ? 'Hãy uống thuốc đúng giờ nhé!'
              : 'Không có ghi nhận nào trong ngày này'}
          </Text>
        </View>
      ) : (
        <>
          {/* Summary Cards */}
          <View style={styles.summaryRow}>
            <SummaryCard
              icon="checkmark-circle"
              color={Colors.success}
              bgColor={Colors.successLight}
              count={stats.taken}
              label={Strings.historyTaken}
            />
            <SummaryCard
              icon="close-circle"
              color={Colors.warning}
              bgColor={Colors.warningLight}
              count={stats.skipped}
              label={Strings.homeSkipped}
            />
            <SummaryCard
              icon="alert-circle"
              color={Colors.error}
              bgColor={Colors.errorLight}
              count={stats.missed}
              label={Strings.historyMissed}
            />
          </View>

          {/* Adherence bar */}
          <View style={styles.adherenceBar}>
            <View style={styles.adherenceInfo}>
              <Text style={styles.adherenceLabel}>{Strings.historyAdherence}</Text>
              <Text style={styles.adherenceValue}>{Math.round(stats.adherence)}%</Text>
            </View>
            <View style={styles.progressBarBg}>
              <View
                style={[
                  styles.progressBarFill,
                  {
                    width: `${stats.adherence}%`,
                    backgroundColor:
                      stats.adherence >= 80
                        ? Colors.success
                        : stats.adherence >= 50
                        ? Colors.warning
                        : Colors.error,
                  },
                ]}
              />
            </View>
          </View>

          {/* Log entries */}
          <Text style={styles.sectionTitle}>Chi tiết</Text>
          {Array.from(logsByMed.entries()).map(([medId, medLogs]) => {
            const med = medications.find((m) => m.id === medId);
            if (!med) return null;
            return (
              <View key={medId} style={styles.logGroup}>
                <View style={styles.logGroupHeader}>
                  <View style={[styles.logColorBar, { backgroundColor: med.color }]} />
                  <View style={styles.logGroupInfo}>
                    <Text style={styles.logMedName}>{med.name}</Text>
                    <Text style={styles.logDosage}>{med.dosage}</Text>
                  </View>
                </View>
                {medLogs.map((log, index) => {
                  const cfg = getStatusConfig(log.status);
                  return (
                    <View
                      key={log.id}
                      style={[styles.logEntry, index < medLogs.length - 1 && styles.logEntryBorder]}
                    >
                      <View style={styles.logTimeRow}>
                        <Ionicons name="time-outline" size={14} color={Colors.textLight} />
                        <Text style={styles.logTime}>{log.scheduledTime}</Text>
                      </View>
                      <View style={[styles.logStatus, { backgroundColor: cfg.bg }]}>
                        <Ionicons name={cfg.icon} size={14} color={cfg.color} />
                        <Text style={[styles.logStatusText, { color: cfg.color }]}>
                          {cfg.label}
                        </Text>
                      </View>
                    </View>
                  );
                })}
              </View>
            );
          })}
        </>
      )}
    </ScrollView>
  );
}

function getStatusConfig(status: string) {
  switch (status) {
    case 'taken':
      return { icon: 'checkmark-circle' as const, color: Colors.success, bg: Colors.successLight, label: Strings.historyTaken };
    case 'skipped':
      return { icon: 'close-circle' as const, color: Colors.warning, bg: Colors.warningLight, label: Strings.homeSkipped };
    default:
      return { icon: 'alert-circle' as const, color: Colors.error, bg: Colors.errorLight, label: Strings.historyMissed };
  }
}

function SummaryCard({
  icon, color, bgColor, count, label,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  bgColor: string;
  count: number;
  label: string;
}) {
  return (
    <View style={[styles.summaryCard, { backgroundColor: bgColor }]}>
      <Ionicons name={icon} size={22} color={color} />
      <Text style={[styles.summaryCount, { color }]}>{count}</Text>
      <Text style={styles.summaryLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    padding: 16,
    paddingBottom: 32,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 20,
  },
  headerTitle: {
    ...Typography.h1,
  },
  todayBtn: {
    backgroundColor: Colors.primaryLight,
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
  },
  todayBtnText: {
    color: Colors.primary,
    fontSize: 13,
    fontWeight: '600',
  },
  calendar: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    padding: 12,
    marginBottom: 16,
    elevation: 1,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 1,
    shadowRadius: 4,
  },
  monthNav: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  monthLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: Colors.text,
    textTransform: 'capitalize',
  },
  chevronBtn: {
    padding: 6,
  },
  weekdayRow: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  weekdayLabel: {
    flex: 1,
    textAlign: 'center',
    fontSize: 12,
    fontWeight: '600',
    color: Colors.textLight,
    paddingVertical: 4,
  },
  daysGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  calDay: {
    width: '14.28%',
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 20,
  },
  calDaySelected: {
    backgroundColor: Colors.primary,
  },
  calDayToday: {
    backgroundColor: Colors.primaryLight,
  },
  calDayText: {
    fontSize: 14,
    fontWeight: '500',
    color: Colors.text,
  },
  calDayTextMuted: {
    color: Colors.textLight,
  },
  calDayTextSelected: {
    color: Colors.textOnPrimary,
    fontWeight: '700',
  },
  calDayTextToday: {
    color: Colors.primary,
    fontWeight: '700',
  },
  dateTitle: {
    ...Typography.bodySmall,
    textAlign: 'center',
    textTransform: 'capitalize',
    marginBottom: 20,
  },
  emptyContainer: {
    alignItems: 'center',
    paddingTop: 48,
    paddingBottom: 32,
  },
  emptyIconCircle: {
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
    elevation: 1,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 1,
    shadowRadius: 4,
  },
  emptyTitle: {
    ...Typography.h3,
    marginBottom: 8,
  },
  emptySubtitle: {
    ...Typography.bodySmall,
    textAlign: 'center',
  },
  summaryRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 16,
  },
  summaryCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 14,
    borderRadius: 14,
    gap: 4,
  },
  summaryCount: {
    fontSize: 22,
    fontWeight: '700',
  },
  summaryLabel: {
    fontSize: 11,
    fontWeight: '500',
    color: Colors.textSecondary,
  },
  adherenceBar: {
    backgroundColor: Colors.surface,
    borderRadius: 14,
    padding: 16,
    marginBottom: 24,
    elevation: 1,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 1,
    shadowRadius: 4,
  },
  adherenceInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  adherenceLabel: {
    ...Typography.bodySmall,
    fontWeight: '600',
  },
  adherenceValue: {
    fontSize: 18,
    fontWeight: '700',
    color: Colors.text,
  },
  progressBarBg: {
    height: 8,
    backgroundColor: Colors.divider,
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressBarFill: {
    height: '100%',
    borderRadius: 4,
  },
  sectionTitle: {
    ...Typography.h3,
    marginBottom: 12,
  },
  logGroup: {
    backgroundColor: Colors.surface,
    borderRadius: 16,
    marginBottom: 12,
    overflow: 'hidden',
    elevation: 1,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 1,
    shadowRadius: 4,
  },
  logGroupHeader: {
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  logColorBar: {
    width: 4,
  },
  logGroupInfo: {
    flex: 1,
    paddingVertical: 12,
    paddingHorizontal: 14,
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
  },
  logMedName: {
    fontSize: 15,
    fontWeight: '600',
    color: Colors.text,
  },
  logDosage: {
    ...Typography.caption,
    marginTop: 2,
  },
  logEntry: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 10,
    paddingHorizontal: 18,
  },
  logEntryBorder: {
    borderBottomWidth: 1,
    borderBottomColor: Colors.divider,
  },
  logTimeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  logTime: {
    fontSize: 15,
    fontWeight: '500',
    color: Colors.text,
  },
  logStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 20,
  },
  logStatusText: {
    fontSize: 12,
    fontWeight: '600',
  },
});
