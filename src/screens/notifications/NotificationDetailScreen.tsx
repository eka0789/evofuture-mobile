/**
 * Notification Detail Screen
 * Placeholder implementation - will be enhanced in later tasks
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { NotificationsStackScreenProps } from '../../navigation/types';

type Props = NotificationsStackScreenProps<'NotificationDetail'>;

const NotificationDetailScreen: React.FC<Props> = ({ route }) => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Notification Detail</Text>
      <Text style={styles.subtitle}>ID: {route.params.notificationId}</Text>
      <Text style={styles.subtitle}>Placeholder - To be implemented</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 8 },
  subtitle: { fontSize: 16, color: '#666' },
});

export default NotificationDetailScreen;
