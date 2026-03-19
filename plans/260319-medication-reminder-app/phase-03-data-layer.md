---
phase: 3
title: "Data Layer (Storage & Medication Service)"
status: pending
effort: 4h
---

# Phase 03: Data Layer (Storage & Medication Service)

## Context Links
- [Plan Overview](./plan.md)
- [Phase 02](./phase-02-constants-and-types.md) (dependency -- types)
- [AsyncStorage Docs](https://react-native-async-storage.github.io/async-storage/)

## Overview
- **Priority**: High (all screens depend on data layer)
- **Status**: Pending
- Implement AsyncStorage wrapper, medication CRUD service, medication log service, and React Context provider for global state management.

## Key Insights
- AsyncStorage stores string key-value pairs; serialize with JSON
- Use a generic storage wrapper to avoid repeated JSON.parse/stringify
- Separate medication data from log data (different access patterns)
- React Context + useReducer is sufficient for this app's state complexity (no Redux needed)
- Generate UUIDs client-side with `uuid` package

## Requirements

### Functional
- CRUD operations for medications (create, read, update, delete)
- Log medication status (taken, missed, skipped)
- Query today's schedule (merge medications + logs)
- Query history by date range
- Calculate adherence statistics
- Persist all data to AsyncStorage

### Non-functional
- All operations async with proper error handling
- Data integrity: deleting medication cleans up related logs
- Storage keys prefixed to avoid collisions

## Architecture

```
src/services/
├── storage-service.ts       # Generic AsyncStorage wrapper
├── medication-service.ts    # Medication CRUD operations
└── medication-log-service.ts # Log CRUD + queries

src/context/
└── medication-context.tsx   # React Context + Reducer

src/hooks/
├── use-medications.ts       # Hook for medication operations
└── use-medication-history.ts # Hook for history queries
```

## Implementation Steps

### Step 1: Create `src/services/storage-service.ts`

Generic wrapper around AsyncStorage with typed get/set/delete.

```typescript
import AsyncStorage from '@react-native-async-storage/async-storage';

const STORAGE_PREFIX = '@medreminder:';

export const StorageService = {
  async get<T>(key: string): Promise<T | null> {
    const raw = await AsyncStorage.getItem(STORAGE_PREFIX + key);
    return raw ? JSON.parse(raw) : null;
  },

  async set<T>(key: string, value: T): Promise<void> {
    await AsyncStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(value));
  },

  async remove(key: string): Promise<void> {
    await AsyncStorage.removeItem(STORAGE_PREFIX + key);
  },

  async getAllKeys(): Promise<string[]> {
    const keys = await AsyncStorage.getAllKeys();
    return keys
      .filter(k => k.startsWith(STORAGE_PREFIX))
      .map(k => k.replace(STORAGE_PREFIX, ''));
  },
};
```

### Step 2: Create `src/services/medication-service.ts`

CRUD for medications, stored as array under single key.

```typescript
import { v4 as uuidv4 } from 'uuid';
import { Medication, MedicationFormData } from '../types/medication';
import { StorageService } from './storage-service';

const MEDICATIONS_KEY = 'medications';

export const MedicationService = {
  async getAll(): Promise<Medication[]> {
    return (await StorageService.get<Medication[]>(MEDICATIONS_KEY)) ?? [];
  },

  async getById(id: string): Promise<Medication | undefined> {
    const all = await this.getAll();
    return all.find(m => m.id === id);
  },

  async create(data: MedicationFormData): Promise<Medication> {
    const now = new Date().toISOString();
    const medication: Medication = {
      id: uuidv4(),
      ...data,
      isActive: true,
      createdAt: now,
      updatedAt: now,
    };
    const all = await this.getAll();
    all.push(medication);
    await StorageService.set(MEDICATIONS_KEY, all);
    return medication;
  },

  async update(id: string, data: Partial<MedicationFormData>): Promise<Medication> {
    const all = await this.getAll();
    const index = all.findIndex(m => m.id === id);
    if (index === -1) throw new Error('Medication not found');
    all[index] = { ...all[index], ...data, updatedAt: new Date().toISOString() };
    await StorageService.set(MEDICATIONS_KEY, all);
    return all[index];
  },

  async remove(id: string): Promise<void> {
    const all = await this.getAll();
    const filtered = all.filter(m => m.id !== id);
    await StorageService.set(MEDICATIONS_KEY, filtered);
  },

  async toggleActive(id: string): Promise<Medication> {
    const all = await this.getAll();
    const index = all.findIndex(m => m.id === id);
    if (index === -1) throw new Error('Medication not found');
    all[index].isActive = !all[index].isActive;
    all[index].updatedAt = new Date().toISOString();
    await StorageService.set(MEDICATIONS_KEY, all);
    return all[index];
  },
};
```

### Step 3: Create `src/services/medication-log-service.ts`

Log operations with date-based queries.

```typescript
import { v4 as uuidv4 } from 'uuid';
import { MedicationLog, LogStatus } from '../types/medication';
import { StorageService } from './storage-service';
import { startOfDay, endOfDay, parseISO, isWithinInterval } from 'date-fns';

const LOGS_KEY = 'medication-logs';

export const MedicationLogService = {
  async getAll(): Promise<MedicationLog[]> {
    return (await StorageService.get<MedicationLog[]>(LOGS_KEY)) ?? [];
  },

  async logDose(
    medicationId: string,
    scheduledTime: string,
    status: LogStatus,
  ): Promise<MedicationLog> {
    const log: MedicationLog = {
      id: uuidv4(),
      medicationId,
      scheduledTime,
      status,
      takenAt: status === 'taken' ? new Date().toISOString() : undefined,
    };
    const all = await this.getAll();
    // Upsert: replace existing log for same medication + scheduled time
    const existingIdx = all.findIndex(
      l => l.medicationId === medicationId && l.scheduledTime === scheduledTime,
    );
    if (existingIdx >= 0) {
      all[existingIdx] = log;
    } else {
      all.push(log);
    }
    await StorageService.set(LOGS_KEY, all);
    return log;
  },

  async getLogsForDate(date: Date): Promise<MedicationLog[]> {
    const all = await this.getAll();
    const dayStart = startOfDay(date);
    const dayEnd = endOfDay(date);
    return all.filter(log =>
      isWithinInterval(parseISO(log.scheduledTime), { start: dayStart, end: dayEnd }),
    );
  },

  async getLogsForMedication(medicationId: string): Promise<MedicationLog[]> {
    const all = await this.getAll();
    return all.filter(log => log.medicationId === medicationId);
  },

  async deleteLogsForMedication(medicationId: string): Promise<void> {
    const all = await this.getAll();
    const filtered = all.filter(log => log.medicationId !== medicationId);
    await StorageService.set(LOGS_KEY, filtered);
  },

  async getAdherenceRate(
    medicationId: string,
    fromDate: Date,
    toDate: Date,
  ): Promise<number> {
    const logs = await this.getLogsForMedication(medicationId);
    const rangedLogs = logs.filter(log =>
      isWithinInterval(parseISO(log.scheduledTime), { start: fromDate, end: toDate }),
    );
    if (rangedLogs.length === 0) return 0;
    const taken = rangedLogs.filter(l => l.status === 'taken').length;
    return Math.round((taken / rangedLogs.length) * 100);
  },
};
```

### Step 4: Create `src/context/medication-context.tsx`

React Context with useReducer for global state.

```typescript
// State shape:
// { medications: Medication[], todayLogs: MedicationLog[], isLoading: boolean }
//
// Actions:
// SET_MEDICATIONS, ADD_MEDICATION, UPDATE_MEDICATION, REMOVE_MEDICATION,
// SET_TODAY_LOGS, LOG_DOSE, SET_LOADING
//
// Provider wraps app, loads data on mount, exposes dispatch + state.
// Helper functions on context: refreshMedications(), refreshTodayLogs()
```

Key behaviors:
- On mount: load medications and today's logs from storage
- After any mutation: refresh relevant state slice
- Expose both raw state and derived values (todaySchedule, upcomingDoses)

### Step 5: Create `src/hooks/use-medications.ts`

Custom hook wrapping context with convenient methods:
- `medications` -- all medications
- `addMedication(data)` -- create + refresh
- `updateMedication(id, data)` -- update + refresh
- `deleteMedication(id)` -- delete + clean logs + cancel notifications + refresh
- `toggleMedication(id)` -- toggle active + refresh

### Step 6: Create `src/utils/medication-helpers.ts`

Pure utility functions:
- `buildDailySchedule(medications, logs, date)` -- merge meds + logs for a given day
- `getNextDose(medications)` -- find next upcoming dose
- `isMedicationScheduledForDate(medication, date)` -- check frequency/days
- `formatTime(timeString)` -- "08:00" to "8:00 SA" (Vietnamese AM/PM)

### Step 7: Create `src/utils/date-helpers.ts`

Date utility functions using date-fns:
- `formatDateVi(date)` -- Vietnamese date format "19 tháng 3, 2026"
- `formatTimeVi(date)` -- "08:00 SA"
- `getRelativeDayLabel(date)` -- "Hôm nay", "Hôm qua", "Ngày mai"
- `combineDateAndTime(date, timeString)` -- create full datetime from date + "HH:mm"

## Files Created
- `src/services/storage-service.ts`
- `src/services/medication-service.ts`
- `src/services/medication-log-service.ts`
- `src/context/medication-context.tsx`
- `src/hooks/use-medications.ts`
- `src/hooks/use-medication-history.ts`
- `src/utils/medication-helpers.ts`
- `src/utils/date-helpers.ts`

## Todo List
- [ ] Implement storage-service.ts (generic AsyncStorage wrapper)
- [ ] Implement medication-service.ts (CRUD for medications)
- [ ] Implement medication-log-service.ts (log CRUD + queries)
- [ ] Implement medication-context.tsx (Context + Reducer)
- [ ] Implement use-medications.ts hook
- [ ] Implement use-medication-history.ts hook
- [ ] Implement medication-helpers.ts utilities
- [ ] Implement date-helpers.ts utilities
- [ ] Verify all files compile without errors

## Success Criteria
- Can create, read, update, delete medications via service
- Can log doses and query by date
- Context loads data on mount and updates reactively
- Adherence rate calculation returns correct percentages
- All date/time helpers handle Vietnamese formatting

## Risk Assessment
- **AsyncStorage size limits**: ~6MB on Android. Medication data is small; logs could grow. Mitigation: implement log pruning for entries > 90 days old (future enhancement).
- **UUID generation on React Native**: `uuid` v4 uses `crypto.getRandomValues()` which works in Expo.

## Security Considerations
- Data stored locally only, no transmission
- No PHI/HIPAA concerns for local-only personal use app

## Next Steps
- Proceed to Phase 04: Navigation Setup
