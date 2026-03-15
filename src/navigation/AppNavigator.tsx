import React, { useCallback, useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ActivityIndicator, View } from 'react-native';

import apiService from '../services/api';
import LoginScreen from '../screens/LoginScreen';
import WardRoundsScreen from '../screens/WardRoundsScreen';
import AssetVerificationScreen from '../screens/AssetVerificationScreen';
import AdmissionDetailScreen from '../screens/AdmissionDetailScreen';
import { STORAGE_KEYS } from '../config/api';

export const AuthContext = React.createContext<{ logout: () => Promise<void> } | null>(null);

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

const MainTabs = () => {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: '#0f4c75',
        tabBarInactiveTintColor: '#999',
        headerShown: false,
      }}
    >
      <Tab.Screen
        name="WardRounds"
        component={WardRoundsScreen}
        options={{
          title: 'Ward Rounds',
          tabBarIcon: () => null, // You can add icons here if needed
        }}
      />
      <Tab.Screen
        name="AssetVerification"
        component={AssetVerificationScreen}
        options={{
          title: 'Assets',
          tabBarIcon: () => null,
        }}
      />
    </Tab.Navigator>
  );
};

const AppNavigator: React.FC = () => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean | null>(null);

  useEffect(() => {
    checkAuth();
  }, []);

  const checkAuth = async () => {
    try {
      const token = await AsyncStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
      setIsAuthenticated(!!token);
    } catch (error) {
      setIsAuthenticated(false);
    }
  };

  const logout = useCallback(async () => {
    await apiService.logout();
    setIsAuthenticated(false);
  }, []);

  if (isAuthenticated === null) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
        <ActivityIndicator size="large" color="#0f4c75" />
      </View>
    );
  }

  return (
    <AuthContext.Provider value={{ logout }}>
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!isAuthenticated ? (
          <Stack.Screen
            name="Login"
            options={{ headerShown: false }}
          >
            {() => <LoginScreen onLoginSuccess={checkAuth} />}
          </Stack.Screen>
        ) : (
          <>
            <Stack.Screen
              name="MainTabs"
              component={MainTabs}
              listeners={{
                focus: () => checkAuth(),
              }}
            />
            <Stack.Screen
              name="AdmissionDetail"
              component={AdmissionDetailScreen}
              options={{
                headerShown: true,
                title: 'Admission Details',
                headerStyle: { backgroundColor: '#0f4c75' },
                headerTintColor: '#fff',
              }}
            />
          </>
        )}
        </Stack.Navigator>
      </NavigationContainer>
    </AuthContext.Provider>
  );
};

export default AppNavigator;
