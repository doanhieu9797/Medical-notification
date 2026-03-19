import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Typography, Strings } from '../constants';
import { DailyScheduleItem } from '../types/medication';

interface Props {
  item: DailyScheduleItem;
  onTake: () => void;
  onSkip: () => void;
}

export function MedicationCard({ item, onTake, onSkip }: Props) {
  const { medication, time, log } = item;
  const isTaken = log?.status === 'taken';
  const isSkipped = log?.status === 'skipped';
  const isDone = isTaken || isSkipped;

  return (
    <View style={[styles.card, isDone && styles.cardDone]}>
      <View style={[styles.colorStrip, { backgroundColor: medication.color }]} />
      <View style={styles.content}>
        <View style={styles.header}>
          <View style={styles.timeContainer}>
            <Ionicons name="time-outline" size={16} color={Colors.textSecondary} />
            <Text style={styles.time}>{time}</Text>
          </View>
          {isTaken && (
            <View style={[styles.badge, { backgroundColor: Colors.successLight }]}>
              <Ionicons name="checkmark-circle" size={14} color={Colors.success} />
              <Text style={[styles.badgeText, { color: Colors.success }]}>
                {Strings.homeTaken}
              </Text>
            </View>
          )}
          {isSkipped && (
            <View style={[styles.badge, { backgroundColor: Colors.warningLight }]}>
              <Ionicons name="close-circle" size={14} color={Colors.warning} />
              <Text style={[styles.badgeText, { color: Colors.warning }]}>
                {Strings.homeSkipped}
              </Text>
            </View>
          )}
        </View>

        <Text style={[styles.name, isDone && styles.nameDone]}>{medication.name}</Text>
        <Text style={styles.dosage}>{medication.dosage}</Text>
        {medication.notes ? <Text style={styles.notes}>{medication.notes}</Text> : null}

        {!isDone && (
          <View style={styles.actions}>
            <TouchableOpacity
              style={[styles.actionBtn, styles.takeBtn]}
              onPress={onTake}
              activeOpacity={0.7}
            >
              <Ionicons name="checkmark" size={18} color={Colors.textOnPrimary} />
              <Text style={styles.takeBtnText}>{Strings.homeTaken}</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.actionBtn, styles.skipBtn]}
              onPress={onSkip}
              activeOpacity={0.7}
            >
              <Ionicons name="close" size={18} color={Colors.textSecondary} />
              <Text style={styles.skipBtnText}>{Strings.homeSkipped}</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    backgroundColor: Colors.surface,
    borderRadius: 16,
    marginBottom: 12,
    overflow: 'hidden',
    elevation: 2,
    shadowColor: Colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 8,
  },
  cardDone: {
    opacity: 0.7,
  },
  colorStrip: {
    width: 5,
  },
  content: {
    flex: 1,
    padding: 16,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  timeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  time: {
    ...Typography.bodySmall,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  name: {
    ...Typography.h3,
    marginBottom: 2,
  },
  nameDone: {
    textDecorationLine: 'line-through',
    color: Colors.textLight,
  },
  dosage: {
    ...Typography.bodySmall,
    marginBottom: 4,
  },
  notes: {
    ...Typography.caption,
    fontStyle: 'italic',
    marginBottom: 8,
  },
  actions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 10,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 12,
  },
  takeBtn: {
    backgroundColor: Colors.primary,
  },
  takeBtnText: {
    color: Colors.textOnPrimary,
    fontWeight: '600',
    fontSize: 14,
  },
  skipBtn: {
    backgroundColor: Colors.divider,
  },
  skipBtnText: {
    color: Colors.textSecondary,
    fontWeight: '600',
    fontSize: 14,
  },
});
