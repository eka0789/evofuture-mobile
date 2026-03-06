/**
 * Teams Navigator
 * 
 * Stack navigator for Teams tab (List, Detail, Settings)
 */

import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { TeamsStackParamList } from './types';
import TeamsListScreen from '../screens/teams/TeamsListScreen';
import TeamDetailScreen from '../screens/teams/TeamDetailScreen';
import TeamSettingsScreen from '../screens/teams/TeamSettingsScreen';

const Stack = createNativeStackNavigator<TeamsStackParamList>();

const TeamsNavigator: React.FC = () => {
  return (
    <Stack.Navigator
      initialRouteName="TeamsList"
      screenOptions={{
        headerShown: true,
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen
        name="TeamsList"
        component={TeamsListScreen}
        options={{
          title: 'Teams',
        }}
      />
      <Stack.Screen
        name="TeamDetail"
        component={TeamDetailScreen}
        options={{
          title: 'Team Details',
        }}
      />
      <Stack.Screen
        name="TeamSettings"
        component={TeamSettingsScreen}
        options={{
          title: 'Team Settings',
        }}
      />
    </Stack.Navigator>
  );
};

export default TeamsNavigator;
