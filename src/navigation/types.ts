/**
 * Navigation Types
 * 
 * Type-safe navigation definitions for React Navigation
 */

import { NavigatorScreenParams } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';

// Root Navigator - switches between Auth and App
export type RootStackParamList = {
  Auth: NavigatorScreenParams<AuthStackParamList>;
  App: NavigatorScreenParams<AppTabParamList>;
};

// Auth Stack - authentication flow
export type AuthStackParamList = {
  Welcome: undefined;
  SignIn: undefined;
  SignUp: undefined;
  OAuthCallback: { provider: string; code?: string };
};

// App Bottom Tabs - main navigation
export type AppTabParamList = {
  HomeTab: NavigatorScreenParams<HomeStackParamList>;
  TeamsTab: NavigatorScreenParams<TeamsStackParamList>;
  OrganizationsTab: NavigatorScreenParams<OrganizationsStackParamList>;
  NotificationsTab: NavigatorScreenParams<NotificationsStackParamList>;
  ProfileTab: NavigatorScreenParams<ProfileStackParamList>;
};

// Home Stack
export type HomeStackParamList = {
  Dashboard: undefined;
  Analytics: undefined;
  AIAssistant: undefined;
};

// Teams Stack
export type TeamsStackParamList = {
  TeamsList: undefined;
  TeamDetail: { teamId: string };
  TeamSettings: { teamId: string };
};

// Organizations Stack
export type OrganizationsStackParamList = {
  OrganizationsList: undefined;
  OrganizationDetail: { orgId: string };
  OrganizationSettings: { orgId: string };
};

// Notifications Stack
export type NotificationsStackParamList = {
  NotificationsList: undefined;
  NotificationDetail: { notificationId: string };
};

// Profile Stack
export type ProfileStackParamList = {
  Profile: undefined;
  Settings: undefined;
  Billing: undefined;
};

// Screen Props Types
export type RootStackScreenProps<T extends keyof RootStackParamList> = 
  NativeStackScreenProps<RootStackParamList, T>;

export type AuthStackScreenProps<T extends keyof AuthStackParamList> = 
  NativeStackScreenProps<AuthStackParamList, T>;

export type AppTabScreenProps<T extends keyof AppTabParamList> = 
  BottomTabScreenProps<AppTabParamList, T>;

export type HomeStackScreenProps<T extends keyof HomeStackParamList> = 
  NativeStackScreenProps<HomeStackParamList, T>;

export type TeamsStackScreenProps<T extends keyof TeamsStackParamList> = 
  NativeStackScreenProps<TeamsStackParamList, T>;

export type OrganizationsStackScreenProps<T extends keyof OrganizationsStackParamList> = 
  NativeStackScreenProps<OrganizationsStackParamList, T>;

export type NotificationsStackScreenProps<T extends keyof NotificationsStackParamList> = 
  NativeStackScreenProps<NotificationsStackParamList, T>;

export type ProfileStackScreenProps<T extends keyof ProfileStackParamList> = 
  NativeStackScreenProps<ProfileStackParamList, T>;

// Declare global navigation types for type-safe navigation
declare global {
  namespace ReactNavigation {
    interface RootParamList extends RootStackParamList {}
  }
}
