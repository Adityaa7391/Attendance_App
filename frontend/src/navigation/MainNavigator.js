import React from 'react';
import { Platform } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useTheme } from '../context/ThemeContext';

import HomeScreen     from '../screens/main/HomeScreen';
import CalendarScreen from '../screens/main/CalendarScreen';
import ReportScreen   from '../screens/main/ReportScreen';
import SubjectsScreen from '../screens/main/SubjectsScreen';
import ProfileScreen  from '../screens/main/ProfileScreen';

const Tab   = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const TABS = [
  { name: 'Home',     icon: ['home',      'home-outline'],      component: HomeScreen     },
  { name: 'Calendar', icon: ['calendar',  'calendar-outline'],  component: CalendarScreen },
  { name: 'Report',   icon: ['bar-chart', 'bar-chart-outline'], component: ReportScreen   },
  { name: 'Subjects', icon: ['book',      'book-outline'],      component: SubjectsScreen },
  { name: 'Profile',  icon: ['person',    'person-outline'],    component: ProfileScreen  },
];

function HomeTabs() {
  const { isDark } = useTheme();
  const insets     = useSafeAreaInsets();
  const isLight    = !isDark;

  return (
    <Tab.Navigator
      screenOptions={({ route }) => {
        const tab = TABS.find(t => t.name === route.name);
        return {
          headerShown: false,
          tabBarActiveTintColor:   '#6366F1',
          tabBarInactiveTintColor: isLight ? '#9CA3AF' : '#555577',

          // ✅ FIX: tabBarItemStyle HATA DIYA — yahi ghost ka main reason tha
          // ✅ FIX: tabBarIcon ke andar View bhi HATA DIYA — sirf Ionicons
          tabBarIcon: ({ focused, color, size }) => (
            <Ionicons
              name={focused ? tab?.icon[0] : tab?.icon[1]}
              size={23}
              color={color}
            />
          ),

          tabBarStyle: {
            backgroundColor: isLight ? '#FFFFFF' : '#0F0F1A',
            borderTopColor:  isLight ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.07)',
            borderTopWidth: 1,
            // ✅ FIX: insets.bottom use karo, fixed height mat do
            height: 52 + insets.bottom,
            paddingBottom: insets.bottom,
            paddingTop: 8,
            elevation: 16,
            shadowColor: isLight ? '#4F46E5' : '#000',
            shadowOpacity: isLight ? 0.06 : 0.4,
            shadowRadius: 20,
            shadowOffset: { width: 0, height: -3 },
          },
          tabBarLabelStyle: {
            fontSize: 10,
            fontWeight: '700',
            letterSpacing: 0.2,
          },
        };
      }}
    >
      {TABS.map(({ name, component }) => (
        <Tab.Screen key={name} name={name} component={component} />
      ))}
    </Tab.Navigator>
  );
}

export default function MainNavigator() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="HomeTabs" component={HomeTabs} />
    </Stack.Navigator>
  );
}