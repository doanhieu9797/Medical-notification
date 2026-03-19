import * as Crypto from 'expo-crypto';
import { format } from 'date-fns';
import { MedicationLog, MedicationLogStatus } from '../types/medication';
import { StorageService, KEYS } from './storage-service';

export const LogService = {
  async getAll(): Promise<MedicationLog[]> {
    const logs = await StorageService.getItem<MedicationLog[]>(KEYS.LOGS);
    return logs ?? [];
  },

  async getByDate(date: string): Promise<MedicationLog[]> {
    const logs = await this.getAll();
    return logs.filter((l) => l.date === date);
  },

  async getByMedicationId(medicationId: string): Promise<MedicationLog[]> {
    const logs = await this.getAll();
    return logs.filter((l) => l.medicationId === medicationId);
  },

  async logAction(
    medicationId: string,
    scheduledTime: string,
    status: MedicationLogStatus,
  ): Promise<MedicationLog> {
    const logs = await this.getAll();
    const today = format(new Date(), 'yyyy-MM-dd');

    // Check if log already exists for this med + time + date
    const existingIndex = logs.findIndex(
      (l) =>
        l.medicationId === medicationId &&
        l.scheduledTime === scheduledTime &&
        l.date === today,
    );

    const log: MedicationLog = {
      id: existingIndex >= 0 ? logs[existingIndex].id : Crypto.randomUUID(),
      medicationId,
      scheduledTime,
      status,
      takenAt: status === 'taken' ? new Date().toISOString() : undefined,
      date: today,
    };

    if (existingIndex >= 0) {
      logs[existingIndex] = log;
    } else {
      logs.push(log);
    }

    await StorageService.setItem(KEYS.LOGS, logs);
    return log;
  },

  async getDateRange(startDate: string, endDate: string): Promise<MedicationLog[]> {
    const logs = await this.getAll();
    return logs.filter((l) => l.date >= startDate && l.date <= endDate);
  },

  async deleteByMedicationId(medicationId: string): Promise<void> {
    const logs = await this.getAll();
    const filtered = logs.filter((l) => l.medicationId !== medicationId);
    await StorageService.setItem(KEYS.LOGS, filtered);
  },
};
