import React, { useContext, useEffect, useState } from 'react';
import { View, Text, ScrollView, Dimensions, TouchableOpacity, Alert } from 'react-native';
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { UserCircleIcon, ChevronRightIcon } from "react-native-heroicons/solid";
import { useNavigation } from "@react-navigation/native"; 
import AsyncStorage from '@react-native-async-storage/async-storage'; // To get Name/Phone
import { AuthContext } from '../context/AuthContext'; // Import Auth Context

// If you have a Navbar component, keep this. If not, remove it.
import Navbar from '../components/Navbar'; 

const { width } = Dimensions.get("window");
const vw = (number) => width * (number / 100);

export default function ProfileScreen() {
  const navigation = useNavigation(); 
  const insets = useSafeAreaInsets();
  const paddingTop = vw(16) + insets.top; 
  
  // 1. Get Logout function from Context
  const { logout } = useContext(AuthContext); 

  // 2. State for User Data
  const [user, setUser] = useState({ 
    name: "UrbanLite User", 
    phone: "+91 XXXXX XXXXX" 
  });

  // 3. Load User Data on Mount
  useEffect(() => {
    const loadUser = async () => {
      try {
        // Retrieve data saved during Login/Register
        const name = await AsyncStorage.getItem("userName");
        const phone = await AsyncStorage.getItem("userPhone");
        
        if (name || phone) {
          setUser({
            name: name || "UrbanLite User",
            phone: phone || "+91 XXXXX XXXXX"
          });
        }
      } catch (e) {
        console.log("Failed to load profile", e);
      }
    };
    loadUser();
  }, []);

  // 4. Handle Logout Action
  const handleLogout = () => {
    Alert.alert(
      "Logout", 
      "Are you sure you want to logout?", 
      [
        { text: "Cancel", style: "cancel" },
        { 
          text: "Logout", 
          style: 'destructive', 
          onPress: () => {
            logout(); // Call context logout
            // Navigation handles the switch to LoginScreen automatically
          }
        }
      ]
    );
  };

  return (
    <View className="flex-1 bg-white">
      {/* If Navbar exists in your project */}
      {/* <Navbar title="Profile" /> */}

      {/* If no Navbar component, use a simple header */}
      <View style={{ paddingTop: insets.top, paddingHorizontal: vw(5), paddingBottom: vw(4), backgroundColor: 'white' }}>
          <Text style={{ fontSize: vw(6), fontWeight: 'bold' }}>Profile</Text>
      </View>

      <ScrollView contentContainerStyle={{ paddingTop: vw(5) }}>
        
        {/* --- PROFILE HEADER --- */}
        <View style={{ alignItems: 'center', marginBottom: vw(8) }}>
          {/* Default Avatar (Matches Web-Mobile) */}
          <View style={{ 
            width: vw(25), height: vw(25), borderRadius: 999, backgroundColor: '#f3f4f6', 
            alignItems: 'center', justifyContent: 'center', marginBottom: vw(3),
            borderWidth: 1, borderColor: '#e5e7eb'
          }}>
             <UserCircleIcon size={vw(20)} color="#9ca3af" />
          </View>
          
          {/* Dynamic Name & Phone */}
          <Text style={{ fontSize: vw(6), fontWeight: 'bold', color: '#1f2937' }}>
            {user.name}
          </Text>
          <Text style={{ fontSize: vw(3.5), color: '#6b7280', marginTop: 2 }}>
            {user.phone}
          </Text>
        </View>

        {/* --- MENU OPTIONS --- */}
        <View style={{ paddingHorizontal: vw(5) }}>
          
          <View style={{ height: 1, backgroundColor: '#f3f4f6', marginVertical: vw(2) }} />

          {/* Contact Us */}
          <MenuOption 
            icon="📞" 
            title="Contact Us / Feedback" 
            onPress={() => navigation.navigate("ContactUs")} 
          />

          {/* Logout Button */}
          <TouchableOpacity 
            onPress={handleLogout} // Calls the function above
            style={{ 
              flexDirection: 'row', alignItems: 'center', paddingVertical: vw(4), 
              marginTop: vw(4), backgroundColor: '#fef2f2', paddingHorizontal: vw(4), borderRadius: 10 
            }}
          >
            <Text style={{ fontSize: vw(5) }}>🚪</Text>
            <Text style={{ fontSize: vw(4), fontWeight: '600', color: '#dc2626', marginLeft: vw(4) }}>
              Logout
            </Text>
          </TouchableOpacity>

        </View>

      </ScrollView>
    </View>
  );
}

const MenuOption = ({ icon, title, subtitle, onPress }) => (
  <TouchableOpacity 
    onPress={onPress}
    style={{ flexDirection: 'row', alignItems: 'center', paddingVertical: vw(4), justifyContent: 'space-between' }}
  >
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      <Text style={{ fontSize: vw(6) }}>{icon}</Text>
      <View style={{ marginLeft: vw(4) }}>
        <Text style={{ fontSize: vw(4), fontWeight: '500', color: '#1f2937' }}>{title}</Text>
        {subtitle && <Text style={{ fontSize: vw(3), color: '#9ca3af' }}>{subtitle}</Text>}
      </View>
    </View>
    <ChevronRightIcon size={vw(5)} color="#d1d5db" />
  </TouchableOpacity>
);