import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  TouchableOpacity,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { format } from 'date-fns';
import { vi } from 'date-fns/locale';
import { Colors, Typography, Strings } from '../constants';
import { HomeStackParamList } from '../types/navigation';
import { useMedications } from '../hooks/use-medications';
import { MedicationCard } from '../components/medication-card';
import { ProgressRing } from '../components/progress-ring';
import { EmptyState } from '../components/empty-state';

type NavProp = NativeStackNavigationProp<HomeStackParamList, 'HomeMain'>;

export function HomeScreen() {
  const navigation = useNavigation<NavProp>();
  const insets = useSafeAreaInsets();
  const {
    loading,
    refreshData,
    getTodaySchedule,
    logMedicationAction,
    medications,
  } = useMedications();

  const schedule = useMemo(() => getTodaySchedule(), [getTodaySchedule]);

  const stats = useMemo(() => {
    const total = schedule.length;
    const taken = schedule.filter((s) => s.log?.status === 'taken').length;
    const skipped = schedule.filter((s) => s.log?.status === 'skipped').length;
    const pending = total - taken - skipped;
    const progress = total > 0 ? (taken / total) * 100 : 0;
    return { total, taken, skipped, pending, progress };
  }, [schedule]);

  const todayStr = format(new Date(), "EEEE, dd 'tháng' MM", { locale: vi });

  if (medications.length === 0 && !loading) {
    return (
      <View style={[styles.container, { paddingTop: insets.top }]}>
        <View style={styles.headerEmpty}>
          <Text style={Typography.h1}>{Strings.homeGreeting}</Text>
          <Text style={styles.dateText}>{todayStr}</Text>
        </View>
        <EmptyState
          icon="medical"
          title={Strings.homeNoMeds}
          subtitle="Bắt đầu bằng cách thêm thuốc bạn cần uống hàng ngày"
          actionLabel={Strings.homeAddFirst}
          onAction={() => navigation.navigate('AddMedication')}
        />
      </View>
    );
  }

  return (
    <View style={styles.container}>
    <ScrollView
      contentContainerStyle={[styles.content, { paddingTop: insets.top + 16 }]}
      refreshControl={
        <RefreshControl refreshing={loading} onRefresh={refreshData} colors={[Colors.primary]} />
      }
    >
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={Typography.h1}>{Strings.homeGreeting}</Text>
          <Text style={styles.dateText}>{todayStr}</Text>
        </View>
      </View>

      {/* Progress Summary */}
      {stats.total > 0 && (
        <View style={styles.progressCard}>
          <ProgressRing progress={stats.progress} size={90} />
          <View style={styles.statsContainer}>
            <Text style={styles.progressTitle}>{Strings.homeProgress}</Text>
            <View style={styles.statsRow}>
              <StatItem
                icon="checkmark-circle"
                color={Colors.success}
                count={stats.taken}
                label={Strings.homeTaken}
              />
              <StatItem
                icon="close-circle"
                color={Colors.warning}
                count={stats.skipped}
                label={Strings.homeSkipped}
              />
              <StatItem
                icon="time"
                color={Colors.primary}
                count={stats.pending}
                label={Strings.homePending}
              />
            </View>
          </View>
        </View>
      )}

      {/* Today's Schedule */}
      <View style={styles.scheduleSection}>
        <Text style={styles.sectionTitle}>{Strings.homeToday}</Text>
        {schedule.map((item) => (
          <MedicationCard
            key={`${item.medication.id}_${item.time}`}
            item={item}
            onTake={() => logMedicationAction(item.medication.id, item.time, 'taken')}
            onSkip={() => logMedicationAction(item.medication.id, item.time, 'skipped')}
          />
        ))}
      </View>
    </ScrollView>
    <TouchableOpacity
      style={[styles.fab, { bottom: insets.bottom + 24 }]}
      onPress={() => navigation.navigate('AddMedication')}
      activeOpacity={0.7}
    >
      <Ionicons name="add" size={28} color={Colors.textOnPrimary} />
    </TouchableOpacity>
    </View>
  );
}

function StatItem({
  icon,
  color,
  count,
  label,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  color: string;
  count: number;
  label: string;
}) {
  return (
    <View style={styles.statItem}>
      <Ionicons name={icon} size={18} color={color} />
      <Text style={[styles.statCount, { color }]}>{count}</Text>
      <Text style={styles.statLabel}>{label}</Text>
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
    alignItems: 'flex-start',
    marginBottom: 20,
  },
  headerEmpty: {
    padding: 16,
    paddingTop: 20,
  },
  dateText: {
    ...Typography.bodySmall,
    marginTop: 4,
    textTransform: 'capitalize',
  },
  fab: {
    position: 'absolute',
    right: 20,
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
  },
  progressCard: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderRadius: 20,
    padding: 20,
    marginBottom: 24,
    elevation: 2,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 8,
    gap: 20,
  },
  statsContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  progressTitle: {
    ...Typography.h3,
    fontSize: 16,
    marginBottom: 12,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  statItem: {
    alignItems: 'center',
    gap: 2,
  },
  statCount: {
    fontSize: 18,
    fontWeight: '700',
  },
  statLabel: {
    ...Typography.caption,
    fontSize: 11,
  },
  scheduleSection: {
    marginBottom: 16,
  },
  sectionTitle: {
    ...Typography.h3,
    marginBottom: 12,
  },
});
