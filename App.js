import { StatusBar } from 'expo-status-bar';
import { View } from 'react-native';
import AppNavigator from './src/AppNavigator';

// Import NativeWind styles
import "./global.css"; 

export default function App() {
  return (
    <View style={{ flex: 1 }}>
      <StatusBar style="auto" />
      <AppNavigator />
    </View>
  );
}