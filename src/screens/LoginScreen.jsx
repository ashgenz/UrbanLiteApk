import React, { useState, useContext } from "react";
import { View, Text, TextInput, TouchableOpacity, Alert, ActivityIndicator, Image } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import axios from "axios";
import { AuthContext } from "../context/AuthContext";
import { ChevronLeftIcon } from "react-native-heroicons/solid";
import AsyncStorage from '@react-native-async-storage/async-storage';
// REPLACE WITH YOUR ACTUAL 2FACTOR API KEY
const TWO_FACTOR_API_KEY = "YOUR_2FACTOR_API_KEY"; 
const API_BASE = "https://urbanlite-backends-vrv6.onrender.com";

export default function LoginScreen() {
  const navigation = useNavigation();
  const { login } = useContext(AuthContext);

  // UI States
  const [mode, setMode] = useState("login"); // 'login' or 'forgot'
  const [step, setStep] = useState(1); // 1: Send OTP, 2: Verify, 3: Reset
  const [loading, setLoading] = useState(false);

  // Data States
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [otp, setOtp] = useState("");
  const [confirmPass, setConfirmPass] = useState("");
  const [sessionId, setSessionId] = useState("");

  // --- LOGIN LOGIC ---
  const handleLogin = async () => {
    if (!phone || !password) return Alert.alert("Error", "Enter phone & password");
    
    setLoading(true);
    try {
      const res = await axios.post(`${API_BASE}/api/user/login/`, {
        Phone: phone.trim(),
        Password: password.trim(),
      });

      if (res.data.token) {
    // 1. Save Token
    login(res.data.token); 

    // 2. Save User Details (Add this!)
    await AsyncStorage.setItem("userName", res.data.user?.name || "User"); 
    await AsyncStorage.setItem("userPhone", phone);

    Alert.alert("Success", "Logged in successfully!");
}
    } catch (err) {
      Alert.alert("Login Failed", "Invalid credentials or user not found");
    } finally {
      setLoading(false);
    }
  };

  // --- FORGOT PASSWORD FLOW ---
  const sendOtp = async () => {
    if (!phone) return Alert.alert("Error", "Enter mobile number");
    setLoading(true);

    try {
      // 1. Check if user exists
      const exists = await axios.post(`${API_BASE}/api/user/check-phone`, {
        phone: phone.trim(),
      });

      if (!exists.data.exists) {
        Alert.alert("Error", "This mobile number is not registered!");
        setLoading(false);
        return;
      }

      // 2. Send OTP via 2Factor
      const res = await axios.get(`https://2factor.in/API/V1/${TWO_FACTOR_API_KEY}/SMS/${phone}/AUTOGEN`);
      
      setSessionId(res.data.Details);
      setStep(2); // Move to Verify Step
      Alert.alert("Success", "OTP sent to your mobile!");

    } catch (err) {
      console.log(err);
      Alert.alert("Error", "Failed to send OTP");
    } finally {
      setLoading(false);
    }
  };

  const verifyOtp = async () => {
    if (!otp) return Alert.alert("Error", "Enter OTP");
    setLoading(true);
    try {
      const res = await axios.get(`https://2factor.in/API/V1/${TWO_FACTOR_API_KEY}/SMS/VERIFY/${sessionId}/${otp}`);
      if (res.data.Details === "OTP Matched") {
        setStep(3); // Move to Reset Password Step
        Alert.alert("Success", "OTP Verified!");
      } else {
        Alert.alert("Error", "Invalid OTP");
      }
    } catch (e) {
      Alert.alert("Error", "OTP verification failed");
    } finally {
      setLoading(false);
    }
  };

  const resetPassword = async () => {
    if (password.length < 6) return Alert.alert("Error", "Password must be >= 6 chars");
    if (password !== confirmPass) return Alert.alert("Error", "Passwords do not match");
    
    setLoading(true);
    try {
      await axios.post(`${API_BASE}/api/user/forgot-password/reset-password`, {
        phone: phone.trim(),
        newPassword: password.trim(),
      });
      Alert.alert("Success", "Password reset! Please log in.");
      setMode("login");
      setStep(1);
      setPassword("");
      setOtp("");
    } catch (e) {
      Alert.alert("Error", "Failed to reset password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView className="flex-1 bg-white justify-center p-6">
      
      {/* Header */}
      <View className="items-center mb-10">
        <Text className="text-4xl font-bold text-purple-700">UrbanLite</Text>
        <Text className="text-gray-500 mt-2">
          {mode === 'login' ? "Welcome Back!" : "Reset Password"}
        </Text>
      </View>

      {/* --- LOGIN FORM --- */}
      {mode === 'login' ? (
        <View className="gap-4">
          <TextInput 
            placeholder="Mobile Number"
            keyboardType="phone-pad"
            value={phone}
            onChangeText={setPhone}
            className="bg-gray-100 p-4 rounded-xl border border-gray-200"
          />
          <TextInput 
            placeholder="Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            className="bg-gray-100 p-4 rounded-xl border border-gray-200"
          />

          <TouchableOpacity onPress={() => { setMode("forgot"); setStep(1); }}>
            <Text className="text-right text-purple-600 font-bold">Forgot Password?</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={handleLogin} disabled={loading} className="bg-purple-700 p-4 rounded-xl items-center mt-2">
            {loading ? <ActivityIndicator color="white" /> : <Text className="text-white font-bold text-lg">Login</Text>}
          </TouchableOpacity>

          <View className="flex-row justify-center mt-6">
            <Text className="text-gray-500">Don't have an account? </Text>
            <TouchableOpacity onPress={() => navigation.navigate("Register")}>
                <Text className="text-purple-700 font-bold">Register</Text>
            </TouchableOpacity>
          </View>
        </View>
      ) : (
        /* --- FORGOT PASSWORD FORM --- */
        <View className="gap-4">
          
          {step === 1 && (
             <TextInput placeholder="Enter Mobile Number" keyboardType="phone-pad" value={phone} onChangeText={setPhone} className="bg-gray-100 p-4 rounded-xl border border-gray-200" />
          )}

          {step === 2 && (
             <TextInput placeholder="Enter OTP" keyboardType="numeric" value={otp} onChangeText={setOtp} className="bg-gray-100 p-4 rounded-xl border border-gray-200" />
          )}

          {step === 3 && (
             <>
               <TextInput placeholder="New Password" value={password} onChangeText={setPassword} secureTextEntry className="bg-gray-100 p-4 rounded-xl border border-gray-200" />
               <TextInput placeholder="Confirm Password" value={confirmPass} onChangeText={setConfirmPass} secureTextEntry className="bg-gray-100 p-4 rounded-xl border border-gray-200" />
             </>
          )}

          <View className="flex-row gap-2 mt-4">
             {step > 1 && (
               <TouchableOpacity onPress={() => setStep(step - 1)} className="flex-1 bg-gray-200 p-4 rounded-xl items-center">
                 <Text className="font-bold text-gray-700">Back</Text>
               </TouchableOpacity>
             )}
             <TouchableOpacity 
               onPress={step === 1 ? sendOtp : step === 2 ? verifyOtp : resetPassword} 
               disabled={loading}
               className="flex-1 bg-purple-700 p-4 rounded-xl items-center"
             >
               {loading ? <ActivityIndicator color="white" /> : 
                 <Text className="text-white font-bold">
                   {step === 1 ? "Send OTP" : step === 2 ? "Verify OTP" : "Reset Password"}
                 </Text>
               }
             </TouchableOpacity>
          </View>

          <TouchableOpacity onPress={() => setMode("login")} className="items-center mt-4">
            <Text className="text-purple-600 font-bold">Back to Login</Text>
          </TouchableOpacity>
        </View>
      )}

    </SafeAreaView>
  );
}