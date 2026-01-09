import React, { useState, useContext, useEffect } from 'react';
import { 
  View, 
  Text, 
  ScrollView, 
  TextInput, 
  TouchableOpacity, 
  Linking, 
  Alert,
  ActivityIndicator
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { PhoneIcon, EnvelopeIcon, MapPinIcon } from "react-native-heroicons/solid";
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { AuthContext } from '../context/AuthContext';
import { useNavigation } from '@react-navigation/native';

// ✅ Real Backend URL
const API_BASE = "https://urbanlite-backends-vrv6.onrender.com";

export default function ContactUsScreen() {
  const navigation = useNavigation();
  const { userToken } = useContext(AuthContext);

  // States
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  
  // User Name (for disabled input)
  const [userName, setUserName] = useState("");

  // 1. Load User Name on Mount
  useEffect(() => {
    const loadData = async () => {
      const name = await AsyncStorage.getItem("userName");
      if (name) setUserName(name);
    };
    loadData();
  }, []);

  // 2. Real API Logic
  const handleSubmit = async () => {
    if (!message.trim()) return;

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      if (!userToken) {
        Alert.alert("Login Required", "Please log in to send a message.");
        navigation.navigate("Login");
        return;
      }

      await axios.post(
        `${API_BASE}/api/user/contact`,
        { message },
        { headers: { Authorization: `Bearer ${userToken}` } }
      );

      setSuccess("✅ Message sent successfully!");
      setMessage(""); // Clear input
      Alert.alert("Success", "Message sent successfully!");
      
    } catch (err) {
      console.error("Message send error:", err);
      const errMsg = err.response?.data?.message || err.message || "Failed to send message ❌";
      setError(errMsg);
      Alert.alert("Error", errMsg);
    } finally {
      setLoading(false);
    }
  };

  // 3. Helper to open Phone/Email
  const openLink = (url) => {
    Linking.canOpenURL(url).then(supported => {
      if (supported) Linking.openURL(url);
      else Alert.alert("Error", "Cannot open this link");
    });
  };

  return (
    <SafeAreaView className="flex-1 bg-white">
      <ScrollView className="p-5" showsVerticalScrollIndicator={false}>
        
        {/* --- HEADER --- */}
        <Text className="text-3xl font-bold text-purple-800 mb-2">Get in Touch</Text>
        <Text className="text-gray-500 mb-8">
          Have a query about our services? We are here to help you 24/7.
        </Text>

        {/* --- CONTACT CARDS (Old UI Preserved) --- */}
        <View className="gap-4 mb-10">
          
          

          {/* Email Card */}
          <TouchableOpacity 
            onPress={() => openLink('mailto:support@urbanlite.in')}
            className="flex-row items-center bg-purple-50 p-4 rounded-xl border border-purple-100"
          >
            <View className="bg-purple-200 p-3 rounded-full mr-4">
              <EnvelopeIcon size={24} color="#6b21a8" />
            </View>
            <View>
              <Text className="text-gray-500 text-xs uppercase font-bold">Email Us</Text>
              <Text className="text-lg font-bold text-gray-800">support@urbanlite.in</Text>
            </View>
          </TouchableOpacity>

          {/* Address Card */}
          <View className="flex-row items-center bg-purple-50 p-4 rounded-xl border border-purple-100">
            <View className="bg-purple-200 p-3 rounded-full mr-4">
              <MapPinIcon size={24} color="#6b21a8" />
            </View>
            <View className="flex-1">
              <Text className="text-gray-500 text-xs uppercase font-bold">Our Office</Text>
              <Text className="text-base font-bold text-gray-800">
                Sitapura Industrial Area, Jaipur, Rajasthan
              </Text>
            </View>
          </View>
        </View>

        {/* --- MESSAGE FORM --- */}
        <Text className="text-xl font-bold text-gray-800 mb-4">Send us a Message</Text>
        
        <View className="gap-4 mb-10">
          
          {/* Name Field (Disabled & Auto-filled) */}
          <View>
             <Text className="text-gray-500 text-xs font-bold mb-1 ml-1">YOUR NAME</Text>
             <TextInput 
                value={userName}
                editable={false} 
                className="bg-gray-100 p-4 rounded-lg border border-gray-200 text-gray-500"
             />
          </View>

          {/* Message Field */}
          <View>
             <Text className="text-gray-500 text-xs font-bold mb-1 ml-1">MESSAGE (Detailed Issue/Bugs)</Text>
             <TextInput 
                placeholder="Write your message here..." 
                multiline
                numberOfLines={4}
                value={message}
                onChangeText={setMessage}
                className="bg-white p-4 rounded-lg border border-gray-200 h-32 text-start text-black"
                textAlignVertical="top"
             />
          </View>

          {/* Success/Error Messages */}
          {error ? <Text className="text-red-500 text-center">{error}</Text> : null}
          {success ? <Text className="text-green-600 text-center">{success}</Text> : null}

          {/* Submit Button */}
          <TouchableOpacity 
            onPress={handleSubmit}
            disabled={loading}
            className={`p-4 rounded-xl items-center ${loading ? "bg-purple-300" : "bg-purple-700"}`}
          >
            {loading ? (
              <ActivityIndicator color="white" />
            ) : (
              <Text className="text-white font-bold text-lg">Send Message</Text>
            )}
          </TouchableOpacity>
        </View>

      </ScrollView>
    </SafeAreaView>
  );
}