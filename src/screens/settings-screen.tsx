import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  Switch,
  TouchableOpacity,
  Alert,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Strings, Typography } from '../constants';
import { NotificationService } from '../services/notification-service';

export function SettingsScreen() {
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

  useEffect(() => {
    checkPermission();
  }, []);

  async function checkPermission() {
    const hasPermission = await NotificationService.checkPermission();
    setNotificationsEnabled(hasPermission);
  }

  async function toggleNotifications(value: boolean) {
    if (value) {
      const granted = await NotificationService.requestPermission();
      setNotificationsEnabled(granted);
      if (!granted) {
        Alert.alert(
          'Cần quyền thông báo',
          'Vui lòng bật thông báo trong cài đặt thiết bị để nhận nhắc nhở uống thuốc.',
        );
      }
    } else {
      await NotificationService.cancelAll();
      setNotificationsEnabled(false);
    }
  }

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.content}>
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{Strings.settingsNotifications}</Text>
        <View style={styles.row}>
          <View style={styles.rowLeft}>
            <View style={[styles.iconContainer, { backgroundColor: Colors.primaryLight }]}>
              <Ionicons name="notifications" size={20} color={Colors.primary} />
            </View>
            <Text style={styles.rowText}>Nhắc nhở uống thuốc</Text>
          </View>
          <Switch
            value={notificationsEnabled}
            onValueChange={toggleNotifications}
            trackColor={{ false: Colors.border, true: Colors.primaryLight }}
            thumbColor={notificationsEnabled ? Colors.primary : '#f4f3f4'}
          />
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>{Strings.settingsAbout}</Text>
        <View style={styles.row}>
          <View style={styles.rowLeft}>
            <View style={[styles.iconContainer, { backgroundColor: Colors.secondaryLight }]}>
              <Ionicons name="heart" size={20} color={Colors.secondary} />
            </View>
            <View>
              <Text style={styles.rowText}>{Strings.appName}</Text>
              <Text style={styles.rowSubtext}>Phiên bản 1.0.0</Text>
            </View>
          </View>
        </View>
        <View style={styles.row}>
          <View style={styles.rowLeft}>
            <View style={[styles.iconContainer, { backgroundColor: Colors.accentLight }]}>
              <Ionicons name="information-circle" size={20} color={Colors.accent} />
            </View>
            <View>
              <Text style={styles.rowText}>Về ứng dụng</Text>
              <Text style={styles.rowSubtext}>
                Ứng dụng nhắc nhở uống thuốc giúp bạn quản lý lịch dùng thuốc dễ dàng.
              </Text>
            </View>
          </View>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    padding: 16,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    ...Typography.label,
    fontSize: 13,
    textTransform: 'uppercase',
    marginBottom: 12,
    marginLeft: 4,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.surface,
    padding: 16,
    borderRadius: 12,
    marginBottom: 8,
  },
  rowLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    gap: 12,
  },
  iconContainer: {
    width: 36,
    height: 36,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rowText: {
    ...Typography.body,
    fontSize: 15,
  },
  rowSubtext: {
    ...Typography.caption,
    marginTop: 2,
    maxWidth: 250,
  },
});
