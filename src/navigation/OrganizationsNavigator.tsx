/**
 * Organizations Navigator
 * 
 * Stack navigator for Organizations tab (List, Detail, Settings)
 */

import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { OrganizationsStackParamList } from './types';
import OrganizationsListScreen from '../screens/organizations/OrganizationsListScreen';
import OrganizationDetailScreen from '../screens/organizations/OrganizationDetailScreen';
import OrganizationSettingsScreen from '../screens/organizations/OrganizationSettingsScreen';

const Stack = createNativeStackNavigator<OrganizationsStackParamList>();

const OrganizationsNavigator: React.FC = () => {
  return (
    <Stack.Navigator
      initialRouteName="OrganizationsList"
      screenOptions={{
        headerShown: true,
        animation: 'slide_from_right',
      }}
    >
      <Stack.Screen
        name="OrganizationsList"
        component={OrganizationsListScreen}
        options={{
          title: 'Organizations',
        }}
      />
      <Stack.Screen
        name="OrganizationDetail"
        component={OrganizationDetailScreen}
        options={{
          title: 'Organization Details',
        }}
      />
      <Stack.Screen
        name="OrganizationSettings"
        component={OrganizationSettingsScreen}
        options={{
          title: 'Organization Settings',
        }}
      />
    </Stack.Navigator>
  );
};

export default OrganizationsNavigator;
