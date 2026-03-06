/**
 * App Navigator
 * 
 * Bottom tab navigator for the main app
 */

import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { AppTabParamList } from './types';
import { useNotificationStore } from '../stores/notificationStore';
import TabBarIcon from '../components/TabBarIcon';
import HomeNavigator from './HomeNavigator';
import TeamsNavigator from './TeamsNavigator';
import OrganizationsNavigator from './OrganizationsNavigator';
import NotificationsNavigator from './NotificationsNavigator';
import ProfileNavigator from './ProfileNavigator';

const Tab = createBottomTabNavigator<AppTabParamList>();

const AppNavigator: React.FC = () => {
  const unreadCount = useNotificationStore((state) => 
    state.notifications.filter(n => !n.read).length
  );

  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: '#007AFF',
        tabBarInactiveTintColor: '#8E8E93',
        tabBarStyle: {
          borderTopWidth: 1,
          borderTopColor: '#E5E5EA',
        },
      }}
    >
      <Tab.Screen
        name="HomeTab"
        component={HomeNavigator}
        options={{
          title: 'Home',
          tabBarIcon: ({ color, size }) => (
            <TabBarIcon name="home" color={color} size={size} />
          ),
        }}
      />
      <Tab.Screen
        name="TeamsTab"
        component={TeamsNavigator}
        options={{
          title: 'Teams',
          tabBarIcon: ({ color, size }) => (
            <TabBarIcon name="teams" color={color} size={size} />
          ),
        }}
      />
      <Tab.Screen
        name="OrganizationsTab"
        component={OrganizationsNavigator}
        options={{
          title: 'Organizations',
          tabBarIcon: ({ color, size }) => (
            <TabBarIcon name="organizations" color={color} size={size} />
          ),
        }}
      />
      <Tab.Screen
        name="NotificationsTab"
        component={NotificationsNavigator}
        options={{
          title: 'Notifications',
          tabBarBadge: unreadCount > 0 ? unreadCount : undefined,
          tabBarIcon: ({ color, size }) => (
            <TabBarIcon name="notifications" color={color} size={size} />
          ),
        }}
      />
      <Tab.Screen
        name="ProfileTab"
        component={ProfileNavigator}
        options={{
          title: 'Profile',
          tabBarIcon: ({ color, size }) => (
            <TabBarIcon name="profile" color={color} size={size} />
          ),
        }}
      />
    </Tab.Navigator>
  );
};

export default AppNavigator;
