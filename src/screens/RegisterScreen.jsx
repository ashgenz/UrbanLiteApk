import React, { useState } from "react";
import { View, Text, TextInput, TouchableOpacity, Alert, ActivityIndicator, ScrollView } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import axios from "axios";
import * as Location from 'expo-location';
import { MapPinIcon, CheckBadgeIcon } from "react-native-heroicons/solid";

// REPLACE WITH YOUR ACTUAL 2FACTOR API KEY
const TWO_FACTOR_API_KEY = "8af42870-5899-11f0-a562-0200cd936042"; 
const API_BASE = "https://urbanlite-backends-vrv6.onrender.com";

export default function RegisterScreen() {
  const navigation = useNavigation();
  const [loading, setLoading] = useState(false);
  
  // Form State
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [password, setPassword] = useState("");
  
  // Logic State
  const [sessionId, setSessionId] = useState("");
  const [otpVerified, setOtpVerified] = useState(false);
  const [location, setLocation] = useState(null); // { lat, lng }

  // --- 1. GET LOCATION ---
  const handleGetLocation = async () => {
    setLoading(true);
    let { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert("Permission Denied", "Allow location to register.");
      setLoading(false);
      return;
    }

    let loc = await Location.getCurrentPositionAsync({});
    setLocation({
      lat: loc.coords.latitude,
      lng: loc.coords.longitude
    });
    Alert.alert("Location Found", "Coordinates saved!");
    setLoading(false);
  };

  // --- 2. SEND OTP ---
  const sendOtp = async () => {
    if (!phone) return Alert.alert("Error", "Enter Phone Number");
    setLoading(true);
    try {
      const res = await axios.get(`https://2factor.in/API/V1/${TWO_FACTOR_API_KEY}/SMS/${phone}/AUTOGEN`);
      setSessionId(res.data.Details);
      Alert.alert("OTP Sent", "Check your messages.");
    } catch (e) {
      Alert.alert("Error", "Failed to send OTP");
    } finally {
      setLoading(false);
    }
  };

  // --- 3. VERIFY OTP ---
  const verifyOtp = async () => {
    if (!otp) return Alert.alert("Error", "Enter OTP");
    setLoading(true);
    try {
      const res = await axios.get(`https://2factor.in/API/V1/${TWO_FACTOR_API_KEY}/SMS/VERIFY/${sessionId}/${otp}`);
      if (res.data.Details === "OTP Matched") {
        setOtpVerified(true);
        Alert.alert("Success", "Phone Verified!");
      } else {
        Alert.alert("Error", "Wrong OTP");
      }
    } catch (e) {
      Alert.alert("Error", "Verification Failed");
    } finally {
      setLoading(false);
    }
  };

  // --- 4. SUBMIT REGISTRATION ---
  const handleSubmit = async () => {
    if (!name || !phone || !password) return Alert.alert("Error", "Fill all fields");
    if (!otpVerified) return Alert.alert("Error", "Please verify OTP first");
    if (!location) return Alert.alert("Error", "Please select location");

    setLoading(true);
    try {
      await axios.post(`${API_BASE}/api/user/signin/`, {
        Name: name,
        Phone: phone,
        location: location,
        Password: password,
      });
      
      Alert.alert("Success", "Account Created! Please Login.");
      navigation.navigate("Login");
    } catch (err) {
      console.log(err);
      Alert.alert("Error", "Phone number already registered or server error.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white p-6">
      <ScrollView showsVerticalScrollIndicator={false}>
        
        <View className="mb-6">
          <Text className="text-3xl font-bold text-black">Create Account</Text>
          <Text className="text-gray-500 mt-2">Join UrbanLite to get started.</Text>
        </View>

        <View className="gap-4">
          {/* Name */}
          <View>
            <Text className="font-bold text-xs text-gray-500 mb-1">NAME</Text>
            <TextInput value={name} onChangeText={setName} placeholder="Full Name" className="bg-gray-100 p-4 rounded-xl" />
          </View>

          {/* Phone & Send OTP */}
          <View>
            <Text className="font-bold text-xs text-gray-500 mb-1">MOBILE NUMBER</Text>
            <View className="flex-row gap-2">
                <TextInput 
                    value={phone} 
                    onChangeText={setPhone} 
                    placeholder="Enter Mobile" 
                    keyboardType="phone-pad"
                    className="flex-1 bg-gray-100 p-4 rounded-xl" 
                />
                <TouchableOpacity onPress={sendOtp} className="bg-blue-100 justify-center px-4 rounded-xl border border-blue-200">
                    <Text className="text-blue-700 font-bold text-xs">Send OTP</Text>
                </TouchableOpacity>
            </View>
          </View>

          {/* OTP & Verify */}
          <View>
            <Text className="font-bold text-xs text-gray-500 mb-1">OTP</Text>
            <View className="flex-row gap-2">
                <TextInput 
                    value={otp} 
                    onChangeText={setOtp} 
                    placeholder="Enter OTP" 
                    keyboardType="numeric"
                    className="flex-1 bg-gray-100 p-4 rounded-xl" 
                />
                <TouchableOpacity onPress={verifyOtp} className={`justify-center px-4 rounded-xl border ${otpVerified ? "bg-green-100 border-green-200" : "bg-gray-200 border-gray-300"}`}>
                    {otpVerified ? <CheckBadgeIcon size={20} color="green" /> : <Text className="text-gray-700 font-bold text-xs">Verify</Text>}
                </TouchableOpacity>
            </View>
          </View>

          {/* Password */}
          <View>
            <Text className="font-bold text-xs text-gray-500 mb-1">PASSWORD</Text>
            <TextInput value={password} onChangeText={setPassword} placeholder="Create Password" secureTextEntry className="bg-gray-100 p-4 rounded-xl" />
          </View>

          {/* Location */}
          <View>
            <Text className="font-bold text-xs text-gray-500 mb-1">LOCATION</Text>
            <TouchableOpacity onPress={handleGetLocation} className="flex-row items-center bg-purple-50 p-4 rounded-xl border border-purple-100">
                <MapPinIcon size={20} color="#7c3aed" />
                <Text className="ml-2 text-purple-700 font-medium">
                    {location ? "Location Saved ✅" : "Find my location automatically"}
                </Text>
            </TouchableOpacity>
          </View>

          {/* Submit */}
          <TouchableOpacity onPress={handleSubmit} disabled={loading} className="bg-purple-700 p-4 rounded-xl items-center mt-4">
            {loading ? <ActivityIndicator color="white" /> : <Text className="text-white font-bold text-lg">Register</Text>}
          </TouchableOpacity>

        </View>

        <View className="flex-row justify-center mt-8 mb-10">
            <Text className="text-gray-500">Already have an account? </Text>
            <TouchableOpacity onPress={() => navigation.navigate("Login")}>
                <Text className="text-purple-700 font-bold">Login</Text>
            </TouchableOpacity>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}