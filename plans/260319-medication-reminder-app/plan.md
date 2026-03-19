---
title: "Medication Reminder App (React Native / Expo)"
description: "Full implementation plan for a Vietnamese-language medication reminder app with local notifications, AsyncStorage persistence, and elderly-accessible UI."
status: pending
priority: P1
effort: 32h
branch: main
tags: [react-native, expo, medication, reminder, vietnamese, mobile-app]
created: 2026-03-19
---

# Medication Reminder App - Implementation Plan

## Overview

A React Native (Expo SDK 52) medication reminder app with Vietnamese language UI, local push notifications, AsyncStorage persistence, and an elderly-accessible design. No backend required -- fully offline-capable.

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Expo SDK 52 (React Native 0.76+) |
| Navigation | React Navigation v7 (bottom tabs + stack) |
| Notifications | expo-notifications (local) |
| Storage | @react-native-async-storage/async-storage |
| Date Handling | date-fns |
| Icons | @expo/vector-icons (MaterialCommunityIcons) |
| State | React Context + useReducer |
| Animations | react-native-reanimated (Expo built-in) |

## Architecture

```
src/
├── constants/         # Theme, colors, Vietnamese strings, enums
│   ├── colors.ts
│   ├── strings.ts
│   ├── typography.ts
│   └── medication-options.ts
├── types/             # TypeScript interfaces and types
│   └── medication.ts
├── services/          # Business logic
│   ├── storage-service.ts
│   ├── notification-service.ts
│   └── medication-service.ts
├── hooks/             # Custom React hooks
│   ├── use-medications.ts
│   ├── use-medication-history.ts
│   └── use-notifications.ts
├── context/           # React Context providers
│   └── medication-context.tsx
├── components/        # Reusable UI components
│   ├── medication-card.tsx
│   ├── time-picker-button.tsx
│   ├── empty-state.tsx
│   ├── status-badge.tsx
│   ├── section-header.tsx
│   └── confirm-dialog.tsx
├── screens/           # Screen components
│   ├── home-screen.tsx
│   ├── add-medication-screen.tsx
│   ├── edit-medication-screen.tsx
│   ├── medication-list-screen.tsx
│   └── history-screen.tsx
├── navigation/        # Navigation configuration
│   └── app-navigator.tsx
└── utils/             # Helper functions
    ├── date-helpers.ts
    └── medication-helpers.ts
```

## Phases

| # | Phase | Est. | Status |
|---|-------|------|--------|
| 01 | [Project Initialization & Expo Setup](./phase-01-project-initialization.md) | 2h | Pending |
| 02 | [Constants, Theme & TypeScript Types](./phase-02-constants-and-types.md) | 2h | Pending |
| 03 | [Data Layer (Storage & Medication Service)](./phase-03-data-layer.md) | 4h | Pending |
| 04 | [Navigation Setup](./phase-04-navigation-setup.md) | 2h | Pending |
| 05 | [Home Screen & Dashboard](./phase-05-home-screen.md) | 5h | Pending |
| 06 | [Add/Edit Medication Screen](./phase-06-add-edit-medication.md) | 5h | Pending |
| 07 | [Medication List Screen](./phase-07-medication-list.md) | 3h | Pending |
| 08 | [Notification Service & Integration](./phase-08-notification-service.md) | 4h | Pending |
| 09 | [History & Tracking Screen](./phase-09-history-tracking.md) | 3h | Pending |
| 10 | [Polish, Testing & Final Integration](./phase-10-polish-and-testing.md) | 2h | Pending |

## Key Dependencies

- Phase 01 must complete first (project scaffold)
- Phase 02 provides constants used by all subsequent phases
- Phase 03 provides data layer used by screens (05-09)
- Phase 04 provides navigation shell for screens
- Phase 08 (notifications) depends on Phase 03 (storage) and Phase 06 (medication creation)
- Phase 10 runs after all other phases complete

## Data Model (Core)

```typescript
interface Medication {
  id: string;
  name: string;
  dosage: string;
  unit: string;               // "viên", "ml", "mg", etc.
  frequency: FrequencyType;   // "daily", "weekly", "custom"
  times: string[];            // ["08:00", "20:00"]
  daysOfWeek?: number[];      // [1,3,5] for Mon/Wed/Fri
  startDate: string;          // ISO date
  endDate?: string;           // ISO date, optional
  notes?: string;
  color: string;              // UI accent color
  icon: string;               // Icon name
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

interface MedicationLog {
  id: string;
  medicationId: string;
  scheduledTime: string;      // ISO datetime
  status: "taken" | "missed" | "skipped";
  takenAt?: string;           // ISO datetime when actually taken
  notes?: string;
}
```

## UI Design Principles

1. **Soft medical color palette**: Light blues (#E3F2FD), greens (#E8F5E9), white backgrounds
2. **Large touch targets**: Min 48dp, prefer 56dp for elderly users
3. **Clear typography**: 16px base, 20px for medication names, 14px for secondary
4. **Card-based layout**: Rounded corners (12-16px), subtle shadows
5. **Bottom tab navigation**: 4 tabs (Home, Add, Medications, History)
6. **Vietnamese language**: All UI text in Vietnamese, stored in constants/strings.ts
7. **Status colors**: Green (taken), Orange (upcoming), Red (missed), Gray (skipped)

## Risk Assessment

| Risk | Likelihood | Impact | Mitigation |
|------|-----------|--------|------------|
| Notification unreliability on Android Doze | Medium | High | Use SCHEDULE_EXACT_ALARM permission, test on physical devices |
| AsyncStorage data loss on app uninstall | Low | Medium | Document behavior, data is local-only by design |
| Expo SDK breaking changes | Low | Low | Pin SDK version, use managed workflow |
| Time zone edge cases | Medium | Medium | Use date-fns with UTC normalization |
