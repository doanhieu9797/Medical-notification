import { NavigatorScreenParams } from '@react-navigation/native';

export type HomeStackParamList = {
  HomeMain: undefined;
  AddMedication: undefined;
  EditMedication: { medicationId: string };
};

export type MedicationStackParamList = {
  MedicationList: undefined;
  EditMedication: { medicationId: string };
};

export type HistoryStackParamList = {
  HistoryMain: undefined;
};

export type SettingsStackParamList = {
  SettingsMain: undefined;
};

export type RootTabParamList = {
  HomeTab: NavigatorScreenParams<HomeStackParamList>;
  MedicationsTab: NavigatorScreenParams<MedicationStackParamList>;
  HistoryTab: NavigatorScreenParams<HistoryStackParamList>;
  SettingsTab: NavigatorScreenParams<SettingsStackParamList>;
};
