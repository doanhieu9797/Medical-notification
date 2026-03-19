---
phase: 4
title: "Navigation Setup"
status: pending
effort: 2h
---

# Phase 04: Navigation Setup

## Context Links
- [Plan Overview](./plan.md)
- [React Navigation v7 Docs](https://reactnavigation.org/docs/getting-started/)
- [Phase 01](./phase-01-project-initialization.md) (dependency)

## Overview
- **Priority**: High (screen routing foundation)
- **Status**: Pending
- Configure React Navigation with bottom tab navigator (4 tabs) and stack navigators for each tab where needed. Vietnamese tab labels, custom icons, elderly-friendly tab bar styling.

## Key Insights
- React Navigation v7 ships with Expo SDK 52 / Expo Router, but we use standalone React Navigation for simplicity
- Bottom tabs: Home, Add Medication, Medication List, History
- Stack navigator nested inside tabs for detail/edit screens
- Tab bar height increased for elderly accessibility (60-65px)
- Use MaterialCommunityIcons from @expo/vector-icons

## Requirements

### Functional
- 4-tab bottom navigation: Home, Add, Medications, History
- Stack navigator in Home tab (Home -> Edit Medication)
- Stack navigator in Medications tab (List -> Edit Medication)
- Tab icons with Vietnamese labels
- Active tab highlighted with primary color

### Non-functional
- Tab bar min height 60px for elderly touch targets
- Smooth tab transitions
- Header styling consistent with theme

## Architecture

```
src/navigation/
└── app-navigator.tsx    # Root navigator with tabs + stacks

Navigation Structure:
├── BottomTabs
│   ├── HomeStack
│   │   ├── HomeScreen
│   │   └── EditMedicationScreen
│   ├── AddMedicationScreen (no stack needed)
│   ├── MedicationListStack
│   │   ├── MedicationListScreen
│   │   └── EditMedicationScreen
│   └── HistoryScreen (no stack needed)
```

## Implementation Steps

### Step 1: Create `src/navigation/app-navigator.tsx`

```typescript
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { MaterialCommunityIcons } from '@expo/vector-icons';
import { COLORS } from '../constants/colors';
import { STRINGS } from '../constants/strings';
import { TYPOGRAPHY } from '../constants/typography';

// Type definitions for navigation params
export type RootTabParamList = {
  HomeTab: undefined;
  AddTab: undefined;
  MedicationsTab: undefined;
  HistoryTab: undefined;
};

export type HomeStackParamList = {
  Home: undefined;
  EditMedication: { medicationId: string };
};

export type MedicationsStackParamList = {
  MedicationList: undefined;
  EditMedication: { medicationId: string };
};

const Tab = createBottomTabNavigator<RootTabParamList>();
const HomeStack = createNativeStackNavigator<HomeStackParamList>();
const MedsStack = createNativeStackNavigator<MedicationsStackParamList>();
```

### Step 2: Define Stack Navigators

```typescript
function HomeStackNavigator() {
  return (
    <HomeStack.Navigator screenOptions={{
      headerStyle: { backgroundColor: COLORS.primary },
      headerTintColor: COLORS.textOnPrimary,
      headerTitleStyle: { fontSize: TYPOGRAPHY.heading3, fontWeight: TYPOGRAPHY.semiBold },
    }}>
      <HomeStack.Screen
        name="Home"
        component={HomeScreen}
        options={{ title: STRINGS.tabHome }}
      />
      <HomeStack.Screen
        name="EditMedication"
        component={EditMedicationScreen}
        options={{ title: STRINGS.formEditTitle }}
      />
    </HomeStack.Navigator>
  );
}
```

### Step 3: Configure Bottom Tab Navigator

```typescript
function AppNavigator() {
  return (
    <NavigationContainer>
      <Tab.Navigator screenOptions={{
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textSecondary,
        tabBarStyle: {
          height: 65,
          paddingBottom: 8,
          paddingTop: 8,
          backgroundColor: COLORS.white,
          borderTopWidth: 1,
          borderTopColor: COLORS.border,
          elevation: 8,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: 0.1,
          shadowRadius: 4,
        },
        tabBarLabelStyle: {
          fontSize: TYPOGRAPHY.caption,
          fontWeight: TYPOGRAPHY.medium,
        },
        headerShown: false,
      }}>
        <Tab.Screen name="HomeTab" component={HomeStackNavigator}
          options={{
            tabBarLabel: STRINGS.tabHome,
            tabBarIcon: ({ color, size }) => (
              <MaterialCommunityIcons name="home-heart" size={size + 2} color={color} />
            ),
          }}
        />
        <Tab.Screen name="AddTab" component={AddMedicationScreen}
          options={{
            tabBarLabel: STRINGS.tabAdd,
            tabBarIcon: ({ color, size }) => (
              <MaterialCommunityIcons name="plus-circle" size={size + 4} color={color} />
            ),
            headerShown: true,
            headerTitle: STRINGS.formTitle,
            headerStyle: { backgroundColor: COLORS.primary },
            headerTintColor: COLORS.textOnPrimary,
          }}
        />
        <Tab.Screen name="MedicationsTab" component={MedicationsStackNavigator}
          options={{
            tabBarLabel: STRINGS.tabMedications,
            tabBarIcon: ({ color, size }) => (
              <MaterialCommunityIcons name="pill" size={size + 2} color={color} />
            ),
          }}
        />
        <Tab.Screen name="HistoryTab" component={HistoryScreen}
          options={{
            tabBarLabel: STRINGS.tabHistory,
            tabBarIcon: ({ color, size }) => (
              <MaterialCommunityIcons name="history" size={size + 2} color={color} />
            ),
            headerShown: true,
            headerTitle: STRINGS.historyTitle,
            headerStyle: { backgroundColor: COLORS.primary },
            headerTintColor: COLORS.textOnPrimary,
          }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}
```

### Step 4: Update `App.tsx`

Wrap AppNavigator with MedicationProvider (from context):

```typescript
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { MedicationProvider } from './src/context/medication-context';
import AppNavigator from './src/navigation/app-navigator';

export default function App() {
  return (
    <SafeAreaProvider>
      <MedicationProvider>
        <AppNavigator />
      </MedicationProvider>
    </SafeAreaProvider>
  );
}
```

### Step 5: Create Placeholder Screens

Create minimal placeholder screens for each tab so navigation can be tested:
- `src/screens/home-screen.tsx` -- "Home Screen" text
- `src/screens/add-medication-screen.tsx` -- "Add Medication" text
- `src/screens/medication-list-screen.tsx` -- "Medication List" text
- `src/screens/edit-medication-screen.tsx` -- "Edit Medication" text
- `src/screens/history-screen.tsx` -- "History" text

Each placeholder:
```typescript
import { View, Text, StyleSheet } from 'react-native';
export default function HomeScreen() {
  return (
    <View style={styles.container}>
      <Text>Trang chủ</Text>
    </View>
  );
}
const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center' },
});
```

## Files Created/Modified
- `src/navigation/app-navigator.tsx` (new)
- `App.tsx` (modified)
- `src/screens/home-screen.tsx` (placeholder)
- `src/screens/add-medication-screen.tsx` (placeholder)
- `src/screens/medication-list-screen.tsx` (placeholder)
- `src/screens/edit-medication-screen.tsx` (placeholder)
- `src/screens/history-screen.tsx` (placeholder)

## Todo List
- [ ] Create app-navigator.tsx with typed navigation params
- [ ] Implement HomeStack and MedicationsStack navigators
- [ ] Configure bottom tab navigator with icons, labels, styling
- [ ] Create placeholder screens for all 5 screens
- [ ] Update App.tsx with providers and navigator
- [ ] Test navigation between all tabs and stack screens
- [ ] Verify tab bar height and touch targets on device

## Success Criteria
- All 4 tabs render with correct icons and Vietnamese labels
- Stack navigation works (Home -> Edit, List -> Edit)
- Tab bar is 65px height with clear active state
- App compiles and runs without navigation errors

## Next Steps
- Proceed to Phase 05: Home Screen & Dashboard
