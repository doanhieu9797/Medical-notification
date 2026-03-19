import React, { createContext, useReducer, useEffect, useCallback } from 'react';
import { format, isToday, getDay } from 'date-fns';
import { Medication, MedicationLog, DailyScheduleItem } from '../types/medication';
import { MedicationService } from '../services/medication-service';
import { LogService } from '../services/log-service';

interface State {
  medications: Medication[];
  todayLogs: MedicationLog[];
  loading: boolean;
}

type Action =
  | { type: 'SET_MEDICATIONS'; payload: Medication[] }
  | { type: 'SET_TODAY_LOGS'; payload: MedicationLog[] }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'ADD_MEDICATION'; payload: Medication }
  | { type: 'UPDATE_MEDICATION'; payload: Medication }
  | { type: 'REMOVE_MEDICATION'; payload: string }
  | { type: 'UPDATE_LOG'; payload: MedicationLog };

interface MedicationContextValue extends State {
  refreshData: () => Promise<void>;
  addMedication: (data: Omit<Medication, 'id' | 'createdAt' | 'updatedAt'>) => Promise<Medication>;
  updateMedication: (id: string, data: Partial<Medication>) => Promise<void>;
  removeMedication: (id: string) => Promise<void>;
  toggleMedication: (id: string) => Promise<void>;
  logMedicationAction: (
    medicationId: string,
    scheduledTime: string,
    status: 'taken' | 'skipped',
  ) => Promise<void>;
  getTodaySchedule: () => DailyScheduleItem[];
}

const initialState: State = {
  medications: [],
  todayLogs: [],
  loading: true,
};

function reducer(state: State, action: Action): State {
  switch (action.type) {
    case 'SET_MEDICATIONS':
      return { ...state, medications: action.payload };
    case 'SET_TODAY_LOGS':
      return { ...state, todayLogs: action.payload };
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    case 'ADD_MEDICATION':
      return { ...state, medications: [...state.medications, action.payload] };
    case 'UPDATE_MEDICATION':
      return {
        ...state,
        medications: state.medications.map((m) =>
          m.id === action.payload.id ? action.payload : m,
        ),
      };
    case 'REMOVE_MEDICATION':
      return {
        ...state,
        medications: state.medications.filter((m) => m.id !== action.payload),
      };
    case 'UPDATE_LOG': {
      const existingIdx = state.todayLogs.findIndex((l) => l.id === action.payload.id);
      if (existingIdx >= 0) {
        const updated = [...state.todayLogs];
        updated[existingIdx] = action.payload;
        return { ...state, todayLogs: updated };
      }
      return { ...state, todayLogs: [...state.todayLogs, action.payload] };
    }
    default:
      return state;
  }
}

export const MedicationContext = createContext<MedicationContextValue>(
  {} as MedicationContextValue,
);

export function MedicationProvider({ children }: { children: React.ReactNode }) {
  const [state, dispatch] = useReducer(reducer, initialState);

  const refreshData = useCallback(async () => {
    dispatch({ type: 'SET_LOADING', payload: true });
    try {
      const [meds, logs] = await Promise.all([
        MedicationService.getAll(),
        LogService.getByDate(format(new Date(), 'yyyy-MM-dd')),
      ]);
      dispatch({ type: 'SET_MEDICATIONS', payload: meds });
      dispatch({ type: 'SET_TODAY_LOGS', payload: logs });
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  }, []);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  const addMedication = useCallback(
    async (data: Omit<Medication, 'id' | 'createdAt' | 'updatedAt'>) => {
      const med = await MedicationService.create(data);
      dispatch({ type: 'ADD_MEDICATION', payload: med });
      return med;
    },
    [],
  );

  const updateMedication = useCallback(async (id: string, data: Partial<Medication>) => {
    const updated = await MedicationService.update(id, data);
    if (updated) dispatch({ type: 'UPDATE_MEDICATION', payload: updated });
  }, []);

  const removeMedication = useCallback(async (id: string) => {
    await MedicationService.remove(id);
    await LogService.deleteByMedicationId(id);
    dispatch({ type: 'REMOVE_MEDICATION', payload: id });
  }, []);

  const toggleMedication = useCallback(async (id: string) => {
    const updated = await MedicationService.toggleActive(id);
    if (updated) dispatch({ type: 'UPDATE_MEDICATION', payload: updated });
  }, []);

  const logMedicationAction = useCallback(
    async (medicationId: string, scheduledTime: string, status: 'taken' | 'skipped') => {
      const log = await LogService.logAction(medicationId, scheduledTime, status);
      dispatch({ type: 'UPDATE_LOG', payload: log });
    },
    [],
  );

  const getTodaySchedule = useCallback((): DailyScheduleItem[] => {
    const today = new Date();
    const todayDay = getDay(today);
    const todayStr = format(today, 'yyyy-MM-dd');

    const activeMeds = state.medications.filter((med) => {
      if (!med.isActive) return false;
      if (format(new Date(med.startDate), 'yyyy-MM-dd') > todayStr) return false;
      if (med.endDate && format(new Date(med.endDate), 'yyyy-MM-dd') < todayStr) return false;
      if (med.frequency === 'daily') return true;
      return med.daysOfWeek.includes(todayDay);
    });

    const scheduleItems: DailyScheduleItem[] = [];
    for (const med of activeMeds) {
      for (const time of med.times) {
        const log = state.todayLogs.find(
          (l) => l.medicationId === med.id && l.scheduledTime === time,
        );
        scheduleItems.push({ medication: med, time, log });
      }
    }

    scheduleItems.sort((a, b) => a.time.localeCompare(b.time));
    return scheduleItems;
  }, [state.medications, state.todayLogs]);

  return (
    <MedicationContext.Provider
      value={{
        ...state,
        refreshData,
        addMedication,
        updateMedication,
        removeMedication,
        toggleMedication,
        logMedicationAction,
        getTodaySchedule,
      }}
    >
      {children}
    </MedicationContext.Provider>
  );
}
