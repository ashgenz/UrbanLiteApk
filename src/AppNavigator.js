import React, { useContext } from 'react';
import { View, ActivityIndicator } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { HomeIcon, CalendarDaysIcon, UserIcon, SparklesIcon } from "react-native-heroicons/solid";

// Context
import { AuthContext, AuthProvider } from './context/AuthContext'; // Import Provider

// Screens
import LoginScreen from './screens/LoginScreen';
import RegisterScreen from './screens/RegisterScreen';
import HomeScreen from './screens/HomeScreen';
import BookingsScreen from './screens/BookingsScreen';
import ReferEarnScreen from './screens/ReferEarnScreen';
import ProfileScreen from './screens/ProfileScreen';
import CookScreen from './screens/CookScreen';
import JhaduPochaScreen from './screens/JhaduPochaScreen';
import BartanScreen from './screens/BartanScreen';
import AllRounderScreen from './screens/AllRounderScreen';
import ContactUsScreen from './screens/ContactUsScreen';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();
const AuthStack = createStackNavigator();

// 1. Authentication Flow (Login/Register)
function AuthNavigator() {
  return (
    <AuthStack.Navigator screenOptions={{ headerShown: false }}>
      <AuthStack.Screen name="Login" component={LoginScreen} />
      <AuthStack.Screen name="Register" component={RegisterScreen} />
    </AuthStack.Navigator>
  );
}

// 2. Main App Flow (Tabs)
function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: '#7c3aed',
        tabBarInactiveTintColor: 'gray',
        tabBarStyle: { paddingBottom: 5, height: 60 },
        tabBarIcon: ({ color, size }) => {
          if (route.name === 'Home') return <HomeIcon color={color} size={size} />;
          if (route.name === 'Bookings') return <CalendarDaysIcon color={color} size={size} />;
          if (route.name === 'Refer & Earn') return <SparklesIcon color={color} size={size} />;
          if (route.name === 'Profile') return <UserIcon color={color} size={size} />;
        },
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Bookings" component={BookingsScreen} />
      <Tab.Screen name="Refer & Earn" component={ReferEarnScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
    </Tab.Navigator>
  );
}

// 3. Root Navigator (Switches based on Login Status)
function RootNavigator() {
  const { isLoading, userToken } = useContext(AuthContext);

  if (isLoading) {
    return (
      <View className="flex-1 justify-center items-center">
        <ActivityIndicator size="large" color="#7c3aed" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      {userToken === null ? (
        // Not Logged In -> Show Auth Stack
        <AuthNavigator />
      ) : (
        // Logged In -> Show Main App
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="MainTabs" component={MainTabs} />
          <Stack.Screen name="Cook" component={CookScreen} />
          <Stack.Screen name="JhaduPocha" component={JhaduPochaScreen} />
          <Stack.Screen name="Bartan" component={BartanScreen} />
          <Stack.Screen name="AllRounder" component={AllRounderScreen} />
          <Stack.Screen name="ContactUs" component={ContactUsScreen} />
        </Stack.Navigator>
      )}
    </NavigationContainer>
  );
}

// 4. Wrap everything in Provider
export default function AppNavigator() {
  return (
    <AuthProvider>
      <RootNavigator />
    </AuthProvider>
  );
}