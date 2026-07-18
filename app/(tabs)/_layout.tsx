import { Tabs } from 'expo-router';
import React from 'react';
import { Platform } from 'react-native';

import { AppIcon } from '@/components/icon';
import { HapticTab } from '@/components/haptic-tab';
import { Sans } from '@/constants/fonts';
import { useColors } from '@/hooks/use-colors';

export default function TabLayout() {
  const c = useColors();

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: c.accent,
        tabBarInactiveTintColor: c.tabIconDefault,
        headerShown: false,
        tabBarButton: HapticTab,
        tabBarLabelStyle: { fontFamily: Sans.bold, fontSize: 10 },
        tabBarStyle: {
          backgroundColor: c.card,
          borderTopColor: c.border,
          height: Platform.OS === 'ios' ? 88 : 64,
          paddingTop: 6,
        },
      }}>
      <Tabs.Screen
        name="index"
        options={{
          title: 'Surebets',
          tabBarIcon: ({ color }) => <AppIcon size={24} name="trending-up" color={color} />,
        }}
      />
      <Tabs.Screen
        name="matches"
        options={{
          title: 'Matches',
          tabBarIcon: ({ color }) => <AppIcon size={24} name="calendar-today" color={color} />,
        }}
      />
      <Tabs.Screen
        name="calculator"
        options={{
          title: 'Calculator',
          tabBarIcon: ({ color }) => <AppIcon size={24} name="calculate" color={color} />,
        }}
      />
      <Tabs.Screen
        name="settings"
        options={{
          title: 'Settings',
          tabBarIcon: ({ color }) => <AppIcon size={24} name="tune" color={color} />,
        }}
      />
    </Tabs>
  );
}
