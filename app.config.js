const BACKEND_URL =
  process.env.EXPO_PUBLIC_API_BASE_URL ||
  'https://ai-habit-tracker-backend.vercel.app';

module.exports = {
  expo: {
    name: 'AI Habit Tracker',
    slug: 'ai-habit-tracker',
    version: '1.0.0',
    orientation: 'default',
    icon: './assets/icon.png',
    userInterfaceStyle: 'light',
    splash: {
      image: './assets/splash-icon.png',
      resizeMode: 'contain',
      backgroundColor: '#ffffff',
    },
    ios: {
      supportsTablet: true,
      splash: {
        image: './assets/splash-icon.png',
        resizeMode: 'contain',
        backgroundColor: '#ffffff',
      },
      infoPlist: {
        NSCalendarsUsageDescription:
          'AI Habit Tracker uses your calendar to schedule habit reminders.',
      },
    },
    android: {
      adaptiveIcon: {
        backgroundColor: '#E6F4FE',
        foregroundImage: './assets/android-icon-foreground.png',
        backgroundImage: './assets/android-icon-background.png',
        monochromeImage: './assets/android-icon-monochrome.png',
      },
      splash: {
        image: './assets/splash-icon.png',
        resizeMode: 'contain',
        backgroundColor: '#ffffff',
      },
      package: 'com.hussnainahmadsahi.aihabittracker',
    },
    web: {
      favicon: './assets/favicon.png',
    },
    extra: {
      router: {},
      eas: {
        projectId: '05dea711-21da-4eb0-ac8b-288f74c31cdf',
      },
      EXPO_PUBLIC_API_BASE_URL: BACKEND_URL,
    },
    owner: 'hussnainahmadsahi',
    plugins: [
      [
        'react-native-android-widget',
        {
          widgets: [
            {
              name: 'HabitSummary',
              label: 'Habit Summary',
              description: "Today's habits done and skipped",
              minWidth: '320dp',
              minHeight: '120dp',
              targetCellWidth: 4,
              targetCellHeight: 2,
              resizeMode: 'horizontal|vertical',
              previewImage: './assets/widget-preview/habit-summary.png',
              updatePeriodMillis: 0,
            },
          ],
        },
      ],
      'expo-router',
      'expo-secure-store',
      'expo-notifications',
      '@react-native-community/datetimepicker',
    ],
  },
};
