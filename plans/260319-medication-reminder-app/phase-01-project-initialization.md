---
phase: 1
title: "Project Initialization & Expo Setup"
status: pending
effort: 2h
---

# Phase 01: Project Initialization & Expo Setup

## Context Links
- [Expo SDK 52 Docs](https://docs.expo.dev/versions/latest/)
- [Expo CLI Setup](https://docs.expo.dev/get-started/installation/)

## Overview
- **Priority**: Critical (blocking all other phases)
- **Status**: Pending
- Initialize Expo project with TypeScript template, install all dependencies, configure project structure and app.json.

## Key Insights
- Expo SDK 52 uses React Native 0.76+ with New Architecture enabled by default
- Use `npx create-expo-app` with TypeScript template
- Android minSdkVersion 24, iOS minimum 15.1
- Notification permissions must be configured in app.json plugins

## Requirements

### Functional
- Expo project scaffolded with TypeScript
- All dependencies installed and verified
- Folder structure created per architecture plan
- app.json configured with Vietnamese app name and notification settings

### Non-functional
- TypeScript strict mode enabled
- ESLint configured for React Native
- Project compiles without errors on both iOS and Android

## Implementation Steps

### Step 1: Create Expo Project
```bash
cd "D:/Android studio/ProjectMedicalReactnative"
npx create-expo-app@latest . --template blank-typescript
```

If directory not empty, use a temp approach:
```bash
npx create-expo-app@latest MedReminder --template blank-typescript
# Then move contents to project root
```

### Step 2: Install Core Dependencies
```bash
npx expo install expo-notifications expo-device expo-constants
npx expo install @react-native-async-storage/async-storage
npx expo install react-native-reanimated react-native-gesture-handler
npx expo install react-native-safe-area-context react-native-screens
npm install @react-navigation/native @react-navigation/bottom-tabs @react-navigation/native-stack
npm install date-fns uuid
npm install -D @types/uuid
```

### Step 3: Configure app.json
```json
{
  "expo": {
    "name": "Nhắc Thuốc",
    "slug": "medication-reminder",
    "version": "1.0.0",
    "orientation": "portrait",
    "icon": "./assets/icon.png",
    "userInterfaceStyle": "light",
    "splash": {
      "image": "./assets/splash.png",
      "resizeMode": "contain",
      "backgroundColor": "#E3F2FD"
    },
    "assetBundlePatterns": ["**/*"],
    "ios": {
      "supportsTablet": true,
      "bundleIdentifier": "com.medreminder.app"
    },
    "android": {
      "adaptiveIcon": {
        "foregroundImage": "./assets/adaptive-icon.png",
        "backgroundColor": "#E3F2FD"
      },
      "package": "com.medreminder.app",
      "permissions": [
        "SCHEDULE_EXACT_ALARM",
        "POST_NOTIFICATIONS",
        "RECEIVE_BOOT_COMPLETED",
        "VIBRATE"
      ]
    },
    "plugins": [
      [
        "expo-notifications",
        {
          "icon": "./assets/notification-icon.png",
          "color": "#1976D2",
          "defaultChannel": "medication-reminders"
        }
      ]
    ]
  }
}
```

### Step 4: Create Folder Structure
```bash
mkdir -p src/{constants,types,services,hooks,context,components,screens,navigation,utils}
```

### Step 5: Configure TypeScript (tsconfig.json)
```json
{
  "extends": "expo/tsconfig.base",
  "compilerOptions": {
    "strict": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"]
    }
  }
}
```

### Step 6: Verify Build
```bash
npx expo start
# Verify no build errors
# Test on Expo Go or development build
```

## Files Created
- `app.json` (modified)
- `tsconfig.json` (modified)
- `src/` directory tree (empty folders)

## Todo List
- [ ] Run create-expo-app with TypeScript template
- [ ] Install all dependencies (navigation, notifications, storage, date-fns, uuid)
- [ ] Configure app.json with Vietnamese name, notification plugin, Android permissions
- [ ] Create src/ folder structure
- [ ] Update tsconfig.json with path aliases
- [ ] Verify project compiles without errors

## Success Criteria
- `npx expo start` launches without errors
- All dependencies resolve correctly
- TypeScript compiles with strict mode
- Folder structure matches architecture plan

## Risk Assessment
- **Node.js version mismatch**: Ensure Node 18+ installed
- **Expo CLI version**: Use latest `create-expo-app`
- **Windows path issues**: Use forward slashes in configs, test file creation

## Next Steps
- Proceed to Phase 02: Constants, Theme & TypeScript Types
