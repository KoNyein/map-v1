import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import { Text } from 'react-native';
import { THEME } from './src/utils/colors';

import HomeScreen from './src/screens/HomeScreen';
import TrackingScreen from './src/screens/TrackingScreen';
import DetailScreen from './src/screens/DetailScreen';
import SOSScreen from './src/screens/SOSScreen';
import ContactsScreen from './src/screens/ContactsScreen';
import GuideHomeScreen from './src/screens/GuideHomeScreen';
import GuideDetailScreen from './src/screens/GuideDetailScreen';
import FirstAidScreen from './src/screens/FirstAidScreen';
import GoBagScreen from './src/screens/GoBagScreen';
import HelplinesScreen from './src/screens/HelplinesScreen';
import AppGuideScreen from './src/screens/AppGuideScreen';
import SettingsScreen from './src/screens/SettingsScreen';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();
const queryClient = new QueryClient();

function MapStack() {
  return (
    <Stack.Navigator screenOptions={{ headerStyle: { backgroundColor: THEME.background }, headerTintColor: THEME.text }}>
      <Stack.Screen name="MapHome" component={HomeScreen} options={{ headerShown: false }} />
      <Stack.Screen name="Tracking" component={TrackingScreen} options={{ title: 'Flight & Ship Tracking' }} />
      <Stack.Screen name="Detail" component={DetailScreen} options={{ title: 'Event Detail' }} />
    </Stack.Navigator>
  );
}

function SOSStack() {
  return (
    <Stack.Navigator screenOptions={{ headerStyle: { backgroundColor: THEME.background }, headerTintColor: THEME.text }}>
      <Stack.Screen name="SOSHome" component={SOSScreen} options={{ headerShown: false }} />
      <Stack.Screen name="Contacts" component={ContactsScreen} options={{ title: 'Emergency Contacts' }} />
    </Stack.Navigator>
  );
}

function GuideStack() {
  return (
    <Stack.Navigator screenOptions={{ headerStyle: { backgroundColor: THEME.background }, headerTintColor: THEME.text }}>
      <Stack.Screen name="GuideHome" component={GuideHomeScreen} options={{ headerShown: false }} />
      <Stack.Screen name="GuideDetail" component={GuideDetailScreen} options={{ title: 'Safety Guide' }} />
      <Stack.Screen name="FirstAid" component={FirstAidScreen} options={{ title: 'First Aid' }} />
      <Stack.Screen name="GoBag" component={GoBagScreen} options={{ title: 'Emergency Kit' }} />
      <Stack.Screen name="Helplines" component={HelplinesScreen} options={{ title: 'Emergency Numbers' }} />
      <Stack.Screen name="AppGuide" component={AppGuideScreen} options={{ title: 'App Guide' }} />
    </Stack.Navigator>
  );
}

function SettingsStack() {
  return (
    <Stack.Navigator screenOptions={{ headerStyle: { backgroundColor: THEME.background }, headerTintColor: THEME.text }}>
      <Stack.Screen name="SettingsHome" component={SettingsScreen} options={{ headerShown: false }} />
    </Stack.Navigator>
  );
}

function TabIcon({ label, focused }) {
  const icons = { Map: '🗺️', SOS: '🆘', Guide: '📚', Settings: '⚙️' };
  return <Text style={{ fontSize: 22, opacity: focused ? 1 : 0.5 }}>{icons[label] || '📋'}</Text>;
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <NavigationContainer>
        <Tab.Navigator
          screenOptions={({ route }) => ({
            headerShown: false,
            tabBarIcon: ({ focused }) => <TabIcon label={route.name} focused={focused} />,
            tabBarStyle: { backgroundColor: THEME.background, borderTopColor: THEME.border },
            tabBarActiveTintColor: THEME.sos,
            tabBarInactiveTintColor: THEME.textSecondary,
          })}
        >
          <Tab.Screen name="Map" component={MapStack} />
          <Tab.Screen name="SOS" component={SOSStack} />
          <Tab.Screen name="Guide" component={GuideStack} />
          <Tab.Screen name="Settings" component={SettingsStack} />
        </Tab.Navigator>
      </NavigationContainer>
      <StatusBar style="light" />
    </QueryClientProvider>
  );
}
