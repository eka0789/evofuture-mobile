/**
 * Organization Settings Screen
 * Placeholder implementation - will be enhanced in later tasks
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { OrganizationsStackScreenProps } from '../../navigation/types';

type Props = OrganizationsStackScreenProps<'OrganizationSettings'>;

const OrganizationSettingsScreen: React.FC<Props> = ({ route }) => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Organization Settings</Text>
      <Text style={styles.subtitle}>Org ID: {route.params.orgId}</Text>
      <Text style={styles.subtitle}>Placeholder - To be implemented</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 8 },
  subtitle: { fontSize: 16, color: '#666' },
});

export default OrganizationSettingsScreen;
