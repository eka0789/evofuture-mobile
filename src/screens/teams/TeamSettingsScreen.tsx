/**
 * Team Settings Screen
 * Placeholder implementation - will be enhanced in later tasks
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { TeamsStackScreenProps } from '../../navigation/types';

type Props = TeamsStackScreenProps<'TeamSettings'>;

const TeamSettingsScreen: React.FC<Props> = ({ route }) => {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Team Settings</Text>
      <Text style={styles.subtitle}>Team ID: {route.params.teamId}</Text>
      <Text style={styles.subtitle}>Placeholder - To be implemented</Text>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#fff' },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 8 },
  subtitle: { fontSize: 16, color: '#666' },
});

export default TeamSettingsScreen;
