---
phase: 8
title: "Notification Service & Integration"
status: pending
effort: 4h
---

# Phase 08: Notification Service & Integration

## Context Links
- [Plan Overview](./plan.md)
- [expo-notifications Docs](https://docs.expo.dev/versions/latest/sdk/notifications/)
- [Phase 03](./phase-03-data-layer.md) (dependency -- medication service)
- [Phase 06](./phase-06-add-edit-medication.md) (dependency -- medication creation)

## Overview
- **Priority**: High (core feature -- reminders)
- **Status**: Pending
- Implement local push notifications using expo-notifications. Schedule recurring notifications based on medication times/frequency. Handle permission requests, notification channels (Android), and notification response handling (tap notification -> open app to relevant medication).

## Key Insights
- expo-notifications supports local scheduled notifications without a backend
- Android 12+ requires SCHEDULE_EXACT_ALARM permission (configured in Phase 01 app.json)
- Must create notification channel on Android ("medication-reminders")
- Notifications must be rescheduled when medication is updated or app restarts
- Use `trigger` with `repeats: true` for daily medications
- Weekly medications need individual scheduled notifications per day
- Must test on physical devices (emulators unreliable for notifications)

## Requirements

### Functional
- Request notification permissions on first medication creation
- Schedule local notifications for each medication time
- Notification content: Vietnamese text with medication name and dosage
- Daily medications: repeating daily trigger
- Weekly/custom medications: individual triggers per selected day
- Cancel notifications when medication is deactivated or deleted
- Reschedule all notifications on medication update
- Handle notification tap: open app (navigate to home)
- Reschedule notifications on app launch (handle device restart)

### Non-functional
- Notifications fire within 1 minute of scheduled time
- Battery-efficient scheduling
- Graceful degradation if permissions denied (app still functional, just no reminders)

## Architecture

```
src/services/
└── notification-service.ts    # All notification logic

src/hooks/
└── use-notifications.ts       # Hook for notification setup + response handling
```

## Implementation Steps

### Step 1: Create `src/services/notification-service.ts`

```typescript
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import { Platform } from 'react-native';
import { Medication } from '../types/medication';
import { STRINGS } from '../constants/strings';

// Configure notification behavior (show when app is foregrounded)
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
  }),
});

export const NotificationService = {
  // Request permissions
  async requestPermissions(): Promise<boolean> {
    if (!Device.isDevice) {
      console.warn('Notifications only work on physical devices');
      return false;
    }

    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    if (finalStatus !== 'granted') {
      return false;
    }

    // Create Android notification channel
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('medication-reminders', {
        name: 'Nhắc uống thuốc',
        importance: Notifications.AndroidImportance.MAX,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#1976D2',
        sound: 'default',
      });
    }

    return true;
  },

  // Schedule notifications for a medication
  async scheduleMedication(medication: Medication): Promise<string[]> {
    const notificationIds: string[] = [];

    if (!medication.isActive) return notificationIds;

    for (const timeStr of medication.times) {
      const [hours, minutes] = timeStr.split(':').map(Number);

      if (medication.frequency === 'daily') {
        // Daily repeating notification
        const id = await Notifications.scheduleNotificationAsync({
          content: {
            title: STRINGS.notifTitle,
            body: STRINGS.notifBody(medication.name, medication.dosage, medication.unit),
            data: { medicationId: medication.id },
            channelId: 'medication-reminders',
          },
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.DAILY,
            hour: hours,
            minute: minutes,
          },
        });
        notificationIds.push(id);
      } else {
        // Weekly/custom: schedule for each selected day
        const days = medication.daysOfWeek ?? [1, 2, 3, 4, 5, 6, 7];
        for (const weekday of days) {
          const id = await Notifications.scheduleNotificationAsync({
            content: {
              title: STRINGS.notifTitle,
              body: STRINGS.notifBody(medication.name, medication.dosage, medication.unit),
              data: { medicationId: medication.id },
              channelId: 'medication-reminders',
            },
            trigger: {
              type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
              weekday: weekday === 7 ? 1 : weekday + 1, // Convert Mon=1..Sun=7 to Sun=1..Sat=7
              hour: hours,
              minute: minutes,
            },
          });
          notificationIds.push(id);
        }
      }
    }

    return notificationIds;
  },

  // Cancel all notifications for a medication
  async cancelMedication(medicationId: string): Promise<void> {
    const allScheduled = await Notifications.getAllScheduledNotificationsAsync();
    const matching = allScheduled.filter(
      n => n.content.data?.medicationId === medicationId
    );
    for (const notif of matching) {
      await Notifications.cancelScheduledNotificationAsync(notif.identifier);
    }
  },

  // Reschedule all medications (call on app launch)
  async rescheduleAll(medications: Medication[]): Promise<void> {
    await Notifications.cancelAllScheduledNotificationsAsync();
    for (const med of medications) {
      if (med.isActive) {
        await this.scheduleMedication(med);
      }
    }
  },

  // Cancel all notifications
  async cancelAll(): Promise<void> {
    await Notifications.cancelAllScheduledNotificationsAsync();
  },
};
```

### Step 2: Create `src/hooks/use-notifications.ts`

```typescript
import { useEffect, useRef } from 'react';
import * as Notifications from 'expo-notifications';
import { useNavigation } from '@react-navigation/native';

export function useNotificationResponseHandler() {
  const notificationListener = useRef<Notifications.Subscription>();
  const responseListener = useRef<Notifications.Subscription>();

  useEffect(() => {
    // Listen for notifications received while app is foregrounded
    notificationListener.current =
      Notifications.addNotificationReceivedListener(notification => {
        // Could show in-app alert or update state
      });

    // Handle notification tap (app opened from notification)
    responseListener.current =
      Notifications.addNotificationResponseReceivedListener(response => {
        const data = response.notification.request.content.data;
        const medicationId = data?.medicationId;
        // Navigate to home or medication detail
        // Navigation handled at app level
      });

    return () => {
      if (notificationListener.current) {
        Notifications.removeNotificationSubscription(notificationListener.current);
      }
      if (responseListener.current) {
        Notifications.removeNotificationSubscription(responseListener.current);
      }
    };
  }, []);
}
```

### Step 3: Integrate with Medication CRUD

Update medication context and hooks to:

**On medication create:**
1. Request permissions (if first time)
2. Schedule notifications for new medication
3. Save notification IDs with medication (optional, can query by data)

**On medication update:**
1. Cancel existing notifications for this medication
2. Reschedule with new times/frequency

**On medication delete:**
1. Cancel all notifications for this medication

**On medication toggle active/inactive:**
1. If deactivated: cancel notifications
2. If activated: schedule notifications

### Step 4: App Launch Reschedule

In `App.tsx` or medication context mount:

```typescript
useEffect(() => {
  async function reschedule() {
    const medications = await MedicationService.getAll();
    await NotificationService.rescheduleAll(medications);
  }
  reschedule();
}, []);
```

This handles device restarts where scheduled notifications may be lost.

### Step 5: Permission Denied Handling

If permissions denied:
- Show informational banner on Home screen: "Bật thông báo để nhận nhắc uống thuốc"
- Provide button to open app settings
- App remains fully functional without notifications

```typescript
import { Linking } from 'react-native';
// Open settings:
Linking.openSettings();
```

## Files Created/Modified
- `src/services/notification-service.ts` (new)
- `src/hooks/use-notifications.ts` (new)
- `src/context/medication-context.tsx` (modified -- integrate notifications)
- `src/hooks/use-medications.ts` (modified -- call notification service)
- `App.tsx` (modified -- reschedule on launch)

## Todo List
- [ ] Create notification-service.ts with schedule/cancel/reschedule
- [ ] Create use-notifications.ts hook for response handling
- [ ] Integrate notification scheduling into medication create flow
- [ ] Integrate notification cancellation into medication delete flow
- [ ] Integrate notification rescheduling into medication update flow
- [ ] Add reschedule-all on app launch
- [ ] Handle notification tap (navigate to relevant screen)
- [ ] Handle permissions denied gracefully
- [ ] Test on physical Android device
- [ ] Test on physical iOS device (if available)
- [ ] Verify notifications fire at correct times
- [ ] Verify Vietnamese notification content

## Success Criteria
- Notifications fire at scheduled times on physical device
- Daily medications trigger every day
- Weekly medications trigger only on selected days
- Deleting medication cancels its notifications
- Updating medication reschedules notifications
- App restart does not lose notification schedules
- Permission denial handled gracefully

## Risk Assessment
- **Android Doze mode**: SCHEDULE_EXACT_ALARM mitigates but doesn't guarantee. Document this limitation.
- **iOS notification limits**: iOS limits to 64 scheduled local notifications. For users with many medications, may need to schedule only next 7 days and refresh weekly.
- **Weekday mapping**: expo-notifications uses Sunday=1 while our model uses Monday=1. Careful mapping required.

## Security Considerations
- No sensitive health data in notification content (just medication name)
- Notification data stays on device

## Next Steps
- Proceed to Phase 09: History & Tracking Screen
