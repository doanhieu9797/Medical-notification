import React, { useMemo } from 'react';
import {
  View,
  Text,
  StyleSheet,
  SectionList,
  TouchableOpacity,
  RefreshControl,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Typography, Strings } from '../constants';
import { MedicationStackParamList } from '../types/navigation';
import { Medication } from '../types/medication';
import { useMedications } from '../hooks/use-medications';
import { EmptyState } from '../components/empty-state';

type NavProp = NativeStackNavigationProp<MedicationStackParamList>;

export function MedicationListScreen() {
  const navigation = useNavigation<NavProp>();
  const { medications, loading, refreshData, toggleMedication } = useMedications();

  const sections = useMemo(() => {
    const active = medications.filter((m) => m.isActive);
    const inactive = medications.filter((m) => !m.isActive);
    const result = [];
    if (active.length > 0) result.push({ title: Strings.listActive, data: active });
    if (inactive.length > 0) result.push({ title: Strings.listInactive, data: inactive });
    return result;
  }, [medications]);

  if (medications.length === 0 && !loading) {
    return (
      <View style={styles.container}>
        <EmptyState
          icon="medkit"
          title={Strings.listEmpty}
          subtitle="Thêm thuốc để bắt đầu quản lý lịch uống thuốc"
        />
      </View>
    );
  }

  const renderItem = ({ item }: { item: Medication }) => (
    <TouchableOpacity
      style={[styles.card, !item.isActive && styles.cardInactive]}
      onPress={() => navigation.navigate('EditMedication', { medicationId: item.id })}
      activeOpacity={0.7}
    >
      <View style={[styles.colorDot, { backgroundColor: item.color }]} />
      <View style={styles.cardContent}>
        <Text style={[styles.medName, !item.isActive && styles.medNameInactive]}>
          {item.name}
        </Text>
        <Text style={styles.medDosage}>{item.dosage}</Text>
        <View style={styles.timeRow}>
          <Ionicons name="time-outline" size={14} color={Colors.textLight} />
          <Text style={styles.timeText}>{item.times.join(', ')}</Text>
        </View>
      </View>
      <View style={styles.cardActions}>
        <TouchableOpacity
          style={styles.toggleBtn}
          onPress={() => toggleMedication(item.id)}
        >
          <Ionicons
            name={item.isActive ? 'pause-circle' : 'play-circle'}
            size={28}
            color={item.isActive ? Colors.warning : Colors.success}
          />
        </TouchableOpacity>
        <Ionicons name="chevron-forward" size={20} color={Colors.textLight} />
      </View>
    </TouchableOpacity>
  );

  return (
    <SectionList
      style={styles.container}
      contentContainerStyle={styles.content}
      sections={sections}
      keyExtractor={(item) => item.id}
      renderItem={renderItem}
      renderSectionHeader={({ section: { title } }) => (
        <Text style={styles.sectionHeader}>{title}</Text>
      )}
      refreshControl={
        <RefreshControl refreshing={loading} onRefresh={refreshData} colors={[Colors.primary]} />
      }
      stickySectionHeadersEnabled={false}
    />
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
  sectionHeader: {
    ...Typography.label,
    fontSize: 13,
    textTransform: 'uppercase',
    marginBottom: 10,
    marginTop: 8,
    marginLeft: 4,
  },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: 14,
    padding: 16,
    marginBottom: 10,
    elevation: 1,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 1,
    shadowRadius: 4,
  },
  cardInactive: {
    opacity: 0.6,
  },
  colorDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 14,
  },
  cardContent: {
    flex: 1,
  },
  medName: {
    ...Typography.body,
    fontWeight: '600',
    marginBottom: 2,
  },
  medNameInactive: {
    textDecorationLine: 'line-through',
    color: Colors.textLight,
  },
  medDosage: {
    ...Typography.bodySmall,
    marginBottom: 4,
  },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  timeText: {
    ...Typography.caption,
  },
  cardActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  toggleBtn: {
    padding: 4,
  },
});
