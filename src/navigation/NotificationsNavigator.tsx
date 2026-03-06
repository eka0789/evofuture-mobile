/**
 * Notifications Navigator
 * 
 * Stack navigator for Notifications tab (List, Detail)
 */

import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { NotificationsStackParamList } from './types';
import NotificationsListScreen from '../screens/notifications/NotificationsListScreen';
import NotificationDetailScreen from '../screens/notifications/NotificationDetailScreen';

const Stack = createNativeStackNavigator<NotificationsStackParamList>();

const NotificationsNavigator: React.FC = () => {
  return (
    <Stack.Navigator
      initialRouteName="NotificationsList"
      screenOptions={{
        headerShown: true,
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen
        name="NotificationsList"
        component={NotificationsListScreen}
        options={{
          title: 'Notifications',
        }}
      />
      <Stack.Screen
        name="NotificationDetail"
        component={NotificationDetailScreen}
        options={{
          title: 'Notification',
        }}
      />
    </Stack.Navigator>
  );
};

export default NotificationsNavigator;
