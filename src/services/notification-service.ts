import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';
import { Medication } from '../types/medication';
import { Strings } from '../constants/strings';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: true,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export const NotificationService = {
  async requestPermission(): Promise<boolean> {
    if (Platform.OS === 'android') {
      await Notifications.setNotificationChannelAsync('medication-reminders', {
        name: 'Nhắc nhở uống thuốc',
        importance: Notifications.AndroidImportance.HIGH,
        vibrationPattern: [0, 250, 250, 250],
        lightColor: '#4A90D9',
      });
    }

    const { status: existingStatus } = await Notifications.getPermissionsAsync();
    let finalStatus = existingStatus;

    if (existingStatus !== 'granted') {
      const { status } = await Notifications.requestPermissionsAsync();
      finalStatus = status;
    }

    return finalStatus === 'granted';
  },

  async checkPermission(): Promise<boolean> {
    const { status } = await Notifications.getPermissionsAsync();
    return status === 'granted';
  },

  async scheduleMedicationReminders(medication: Medication): Promise<void> {
    // Cancel existing notifications for this medication first
    await this.cancelMedicationReminders(medication.id);

    if (!medication.isActive) return;

    for (const time of medication.times) {
      const [hours, minutes] = time.split(':').map(Number);

      if (medication.frequency === 'daily') {
        await Notifications.scheduleNotificationAsync({
          content: {
            title: Strings.notifTitle,
            body: Strings.notifBody(medication.name, medication.dosage),
            data: { medicationId: medication.id, time },
            ...(Platform.OS === 'android' && {
              channelId: 'medication-reminders',
            }),
          },
          trigger: {
            type: Notifications.SchedulableTriggerInputTypes.DAILY,
            hour: hours,
            minute: minutes,
          },
          identifier: `${medication.id}_${time}`,
        });
      } else {
        // Weekly/custom - schedule for each selected day
        for (const weekday of medication.daysOfWeek) {
          await Notifications.scheduleNotificationAsync({
            content: {
              title: Strings.notifTitle,
              body: Strings.notifBody(medication.name, medication.dosage),
              data: { medicationId: medication.id, time },
              ...(Platform.OS === 'android' && {
                channelId: 'medication-reminders',
              }),
            },
            trigger: {
              type: Notifications.SchedulableTriggerInputTypes.WEEKLY,
              weekday: weekday + 1, // expo uses 1=Sun, 2=Mon...
              hour: hours,
              minute: minutes,
            },
            identifier: `${medication.id}_${time}_${weekday}`,
          });
        }
      }
    }
  },

  async cancelMedicationReminders(medicationId: string): Promise<void> {
    const scheduled = await Notifications.getAllScheduledNotificationsAsync();
    for (const notif of scheduled) {
      if (notif.identifier.startsWith(medicationId)) {
        await Notifications.cancelScheduledNotificationAsync(notif.identifier);
      }
    }
  },

  async cancelAll(): Promise<void> {
    await Notifications.cancelAllScheduledNotificationsAsync();
  },
};
