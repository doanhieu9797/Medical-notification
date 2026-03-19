export type FrequencyType = 'daily' | 'weekly' | 'custom';

export interface Medication {
  id: string;
  name: string;
  dosage: string;
  frequency: FrequencyType;
  times: string[];       // ['08:00', '20:00']
  daysOfWeek: number[];  // 0=Sun, 1=Mon, ... 6=Sat (for weekly/custom)
  notes: string;
  color: string;
  startDate: string;     // ISO date string
  endDate?: string;      // ISO date string, optional
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export type MedicationLogStatus = 'taken' | 'skipped' | 'missed';

export interface MedicationLog {
  id: string;
  medicationId: string;
  scheduledTime: string;  // ISO datetime string
  status: MedicationLogStatus;
  takenAt?: string;       // ISO datetime string
  date: string;           // YYYY-MM-DD
}

export interface DailyScheduleItem {
  medication: Medication;
  time: string;           // 'HH:mm'
  log?: MedicationLog;
}
