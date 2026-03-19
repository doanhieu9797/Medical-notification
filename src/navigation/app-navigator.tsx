import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Strings } from '../constants';
import {
  RootTabParamList,
  HomeStackParamList,
  MedicationStackParamList,
  HistoryStackParamList,
  SettingsStackParamList,
} from '../types/navigation';
import { HomeScreen } from '../screens/home-screen';
import { AddMedicationScreen } from '../screens/add-medication-screen';
import { MedicationListScreen } from '../screens/medication-list-screen';
import { HistoryScreen } from '../screens/history-screen';
import { SettingsScreen } from '../screens/settings-screen';

const Tab = createBottomTabNavigator<RootTabParamList>();
const HomeStack = createNativeStackNavigator<HomeStackParamList>();
const MedStack = createNativeStackNavigator<MedicationStackParamList>();
const HistStack = createNativeStackNavigator<HistoryStackParamList>();
const SetStack = createNativeStackNavigator<SettingsStackParamList>();

function HomeStackNavigator() {
  return (
    <HomeStack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: Colors.background },
        headerShadowVisible: false,
        headerTintColor: Colors.text,
        headerTitleStyle: { fontWeight: '600' },
      }}
    >
      <HomeStack.Screen
        name="HomeMain"
        component={HomeScreen}
        options={{ headerShown: false }}
      />
      <HomeStack.Screen
        name="AddMedication"
        component={AddMedicationScreen}
        options={{ title: Strings.addTitle }}
      />
      <HomeStack.Screen
        name="EditMedication"
        component={AddMedicationScreen}
        options={{ title: Strings.editTitle }}
      />
    </HomeStack.Navigator>
  );
}

function MedStackNavigator() {
  return (
    <MedStack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: Colors.background },
        headerShadowVisible: false,
        headerTintColor: Colors.text,
        headerTitleStyle: { fontWeight: '600' },
      }}
    >
      <MedStack.Screen
        name="MedicationList"
        component={MedicationListScreen}
        options={{ title: Strings.listTitle }}
      />
      <MedStack.Screen
        name="EditMedication"
        component={AddMedicationScreen}
        options={{ title: Strings.editTitle }}
      />
    </MedStack.Navigator>
  );
}

function HistStackNavigator() {
  return (
    <HistStack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: Colors.background },
        headerShadowVisible: false,
        headerTintColor: Colors.text,
        headerTitleStyle: { fontWeight: '600' },
      }}
    >
      <HistStack.Screen
        name="HistoryMain"
        component={HistoryScreen}
        options={{ title: Strings.historyTitle }}
      />
    </HistStack.Navigator>
  );
}

function SetStackNavigator() {
  return (
    <SetStack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: Colors.background },
        headerShadowVisible: false,
        headerTintColor: Colors.text,
        headerTitleStyle: { fontWeight: '600' },
      }}
    >
      <SetStack.Screen
        name="SettingsMain"
        component={SettingsScreen}
        options={{ title: Strings.settingsTitle }}
      />
    </SetStack.Navigator>
  );
}

export function AppNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon: ({ focused, color, size }) => {
          let iconName: keyof typeof Ionicons.glyphMap = 'home';
          switch (route.name) {
            case 'HomeTab':
              iconName = focused ? 'home' : 'home-outline';
              break;
            case 'MedicationsTab':
              iconName = focused ? 'medkit' : 'medkit-outline';
              break;
            case 'HistoryTab':
              iconName = focused ? 'calendar' : 'calendar-outline';
              break;
            case 'SettingsTab':
              iconName = focused ? 'settings' : 'settings-outline';
              break;
          }
          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: Colors.primary,
        tabBarInactiveTintColor: Colors.textLight,
        tabBarStyle: {
          backgroundColor: Colors.surface,
          borderTopColor: Colors.divider,
          height: 60,
          paddingBottom: 8,
          paddingTop: 6,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
        },
      })}
    >
      <Tab.Screen
        name="HomeTab"
        component={HomeStackNavigator}
        options={{ tabBarLabel: Strings.tabHome }}
      />
      <Tab.Screen
        name="MedicationsTab"
        component={MedStackNavigator}
        options={{ tabBarLabel: Strings.tabMedications }}
      />
      <Tab.Screen
        name="HistoryTab"
        component={HistStackNavigator}
        options={{ tabBarLabel: Strings.tabHistory }}
      />
      <Tab.Screen
        name="SettingsTab"
        component={SetStackNavigator}
        options={{ tabBarLabel: Strings.tabSettings }}
      />
    </Tab.Navigator>
  );
}
