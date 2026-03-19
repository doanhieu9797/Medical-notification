import React, { useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { MedicationProvider } from './src/context/medication-context';
import { AppNavigator } from './src/navigation/app-navigator';
import { NotificationService } from './src/services/notification-service';

export default function App() {
  useEffect(() => {
    NotificationService.requestPermission();
  }, []);

  return (
    <SafeAreaProvider>
      <MedicationProvider>
        <NavigationContainer>
          <StatusBar style="dark" />
          <AppNavigator />
        </NavigationContainer>
      </MedicationProvider>
    </SafeAreaProvider>
  );
}
