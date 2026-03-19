import * as Crypto from 'expo-crypto';
import { Medication } from '../types/medication';
import { StorageService, KEYS } from './storage-service';

export const MedicationService = {
  async getAll(): Promise<Medication[]> {
    const meds = await StorageService.getItem<Medication[]>(KEYS.MEDICATIONS);
    return meds ?? [];
  },

  async getById(id: string): Promise<Medication | undefined> {
    const meds = await this.getAll();
    return meds.find((m) => m.id === id);
  },

  async create(data: Omit<Medication, 'id' | 'createdAt' | 'updatedAt'>): Promise<Medication> {
    const meds = await this.getAll();
    const now = new Date().toISOString();
    const medication: Medication = {
      ...data,
      id: Crypto.randomUUID(),
      createdAt: now,
      updatedAt: now,
    };
    meds.push(medication);
    await StorageService.setItem(KEYS.MEDICATIONS, meds);
    return medication;
  },

  async update(id: string, data: Partial<Medication>): Promise<Medication | null> {
    const meds = await this.getAll();
    const index = meds.findIndex((m) => m.id === id);
    if (index === -1) return null;

    meds[index] = {
      ...meds[index],
      ...data,
      updatedAt: new Date().toISOString(),
    };
    await StorageService.setItem(KEYS.MEDICATIONS, meds);
    return meds[index];
  },

  async remove(id: string): Promise<boolean> {
    const meds = await this.getAll();
    const filtered = meds.filter((m) => m.id !== id);
    if (filtered.length === meds.length) return false;
    await StorageService.setItem(KEYS.MEDICATIONS, filtered);
    return true;
  },

  async toggleActive(id: string): Promise<Medication | null> {
    const med = await this.getById(id);
    if (!med) return null;
    return this.update(id, { isActive: !med.isActive });
  },
};
