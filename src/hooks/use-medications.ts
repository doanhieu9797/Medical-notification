import { useContext } from 'react';
import { MedicationContext } from '../context/medication-context';

export function useMedications() {
  const context = useContext(MedicationContext);
  if (!context.refreshData) {
    throw new Error('useMedications must be used within MedicationProvider');
  }
  return context;
}
