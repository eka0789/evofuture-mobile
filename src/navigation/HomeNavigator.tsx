/**
 * Home Navigator
 * 
 * Stack navigator for Home tab (Dashboard, Analytics, AI Assistant)
 */

import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { HomeStackParamList } from './types';
import DashboardScreen from '../screens/home/DashboardScreen';
import AnalyticsScreen from '../screens/home/AnalyticsScreen';
import AIAssistantScreen from '../screens/home/AIAssistantScreen';

const Stack = createNativeStackNavigator<HomeStackParamList>();

const HomeNavigator: React.FC = () => {
  return (
    <Stack.Navigator
      initialRouteName="Dashboard"
      screenOptions={{
        headerShown: true,
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen
        name="Dashboard"
        component={DashboardScreen}
        options={{
          title: 'Dashboard',
        }}
      />
      <Stack.Screen
        name="Analytics"
        component={AnalyticsScreen}
        options={{
          title: 'Analytics',
        }}
      />
      <Stack.Screen
        name="AIAssistant"
        component={AIAssistantScreen}
        options={{
          title: 'AI Assistant',
        }}
      />
    </Stack.Navigator>
  );
};

export default HomeNavigator;
