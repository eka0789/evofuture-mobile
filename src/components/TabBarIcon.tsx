/**
 * Tab Bar Icon Component
 * 
 * Simple icon component for bottom tab navigation
 * Uses text-based icons as placeholders until proper icon library is added
 */

import React from 'react';
import { Text, StyleSheet } from 'react-native';

interface TabBarIconProps {
  name: string;
  color: string;
  size?: number;
}

const iconMap: Record<string, string> = {
  home: '🏠',
  teams: '👥',
  organizations: '🏢',
  notifications: '🔔',
  profile: '👤',
};

const TabBarIcon: React.FC<TabBarIconProps> = ({ name, color, size = 24 }) => {
  const icon = iconMap[name] || '•';
  
  return (
    <Text style={[styles.icon, { fontSize: size, color }]}>
      {icon}
    </Text>
  );
};

const styles = StyleSheet.create({
  icon: {
    textAlign: 'center',
  },
});

export default TabBarIcon;
