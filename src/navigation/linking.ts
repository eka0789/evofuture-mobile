/**
 * Deep Linking Configuration
 * 
 * Configures deep links and universal links for the app
 */

import { LinkingOptions } from '@react-navigation/native';
import { RootStackParamList } from './types';

const linking: LinkingOptions<RootStackParamList> = {
  prefixes: [
    'evolutionfuture://',
    'https://app.evolutionfuture.com',
    'https://*.evolutionfuture.com',
  ],
  config: {
    screens: {
      Auth: {
        screens: {
          Welcome: 'welcome',
          SignIn: 'signin',
          SignUp: 'signup',
          OAuthCallback: 'auth/callback/:provider',
        },
      },
      App: {
        screens: {
          HomeTab: {
            screens: {
              Dashboard: 'dashboard',
              Analytics: 'analytics',
              AIAssistant: 'ai-assistant',
            },
          },
          TeamsTab: {
            screens: {
              TeamsList: 'teams',
              TeamDetail: 'teams/:teamId',
              TeamSettings: 'teams/:teamId/settings',
            },
          },
          OrganizationsTab: {
            screens: {
              OrganizationsList: 'organizations',
              OrganizationDetail: 'organizations/:orgId',
              OrganizationSettings: 'organizations/:orgId/settings',
            },
          },
          NotificationsTab: {
            screens: {
              NotificationsList: 'notifications',
              NotificationDetail: 'notifications/:notificationId',
            },
          },
          ProfileTab: {
            screens: {
              Profile: 'profile',
              Settings: 'settings',
              Billing: 'billing',
            },
          },
        },
      },
    },
  },
};

export default linking;
