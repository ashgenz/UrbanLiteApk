import React, { useEffect, useState, useContext, useCallback } from 'react';
import { 
  View, 
  Text, 
  FlatList, 
  TouchableOpacity, 
  ActivityIndicator, 
  RefreshControl,
  Image,
  Alert
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import axios from 'axios';
import { AuthContext } from '../context/AuthContext';
import { useNavigation, useFocusEffect } from '@react-navigation/native';
import { 
  CalendarDaysIcon, 
  ClockIcon, 
  TrashIcon, 
  LockClosedIcon // ✅ Added missing icon import
} from "react-native-heroicons/solid";

// ✅ Correct Backend URL
const API_BASE = "https://urbanlite-backends.onrender.com";

export default function BookingsScreen() {
  const navigation = useNavigation();
  const { userToken } = useContext(AuthContext);

  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // --- FETCH BOOKINGS ---
  const fetchBookings = async () => {
    if (!userToken) {
      setLoading(false);
      return;
    }

    try {
      console.log("Fetching bookings with token:", userToken.slice(0, 10) + "...");
      
      // ✅ TRYING CORRECT ENDPOINT: '/api/user/bookings'
      // If this fails, check your backend routes file (e.g., userRoutes.js)
      const response = await axios.get(`${API_BASE}/api/user/bookings/`, {
        headers: { Authorization: `Bearer ${userToken}` }
      });
      
      console.log("Bookings fetched:", response.data?.length || 0);
      
      const data = response.data.bookings || response.data || [];
      const sorted = Array.isArray(data) ? data.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)) : [];
      setBookings(sorted);

    } catch (error) {
      console.error("Fetch Error Details:", error.response?.status, error.response?.data);
      
      // Handle Specific 404 (Wrong URL)
      if (error.response?.status === 404) {
         Alert.alert("Backend Error", "The 'Bookings' endpoint was not found (404). Please verify your backend route is '/api/user/bookings'.");
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useFocusEffect(
    useCallback(() => {
      setLoading(true);
      fetchBookings();
    }, [userToken])
  );

  const onRefresh = () => {
    setRefreshing(true);
    fetchBookings();
  };

  const handleCancel = (id) => {
    Alert.alert("Cancel Booking", "Contact support to cancel confirmed bookings.", [{ text: "OK" }]);
  };

  // --- RENDER CARD ---
  const renderItem = ({ item }) => {
    const dateObj = new Date(item.Date || item.createdAt);
    const dateStr = dateObj.toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' });
    const isPending = item.status === "pending" || !item.status;

    return (
      <View className="bg-white mx-4 mb-4 rounded-2xl p-5 shadow-sm border border-gray-100">
        
        {/* Header */}
        <View className="flex-row justify-between items-start mb-3">
          <View>
            <Text className="text-lg font-bold text-gray-800">{item.WorkName || "Home Service"}</Text>
            <Text className="text-xs text-gray-400">ID: #{item.bookingId ? item.bookingId.slice(-6) : "---"}</Text>
          </View>
          <View className={`px-3 py-1 rounded-full ${isPending ? "bg-yellow-100" : "bg-green-100"}`}>
             <Text className={`text-xs font-bold ${isPending ? "text-yellow-700" : "text-green-700"}`}>
               {item.status || "Pending"}
             </Text>
          </View>
        </View>

        {/* Details */}
        <View className="bg-gray-50 p-3 rounded-xl gap-2">
           <View className="flex-row items-center">
              <CalendarDaysIcon size={16} color="#6b7280" />
              <Text className="ml-2 text-gray-600 font-medium">{dateStr}</Text>
           </View>
           <View className="flex-row items-center">
              <ClockIcon size={16} color="#6b7280" />
              <Text className="ml-2 text-gray-600 font-medium">
                {item.services?.[0]?.JhaduTimeSlot || item.TimeSlot || "Morning Slot"}
              </Text>
           </View>
           <View className="flex-row items-center">
              <Text className="text-xs font-bold text-gray-400 uppercase tracking-wider mr-2">PLAN:</Text>
              <Text className="text-gray-700 font-semibold">
                 {item.WhichPlan || "Standard"} • {item.services?.[0]?.FlatType || "Service"}
              </Text>
           </View>
        </View>

        {/* Footer */}
        <View className="flex-row justify-between items-center mt-4 pt-3 border-t border-gray-100">
           <View>
              <Text className="text-xs text-gray-400">Duration</Text>
              <Text className="text-sm font-bold text-gray-800">{item.Months || 1} Month(s)</Text>
           </View>
           <TouchableOpacity 
             onPress={() => handleCancel(item._id)}
             className="flex-row items-center bg-red-50 px-3 py-2 rounded-lg"
           >
              <TrashIcon size={14} color="#ef4444" />
              <Text className="text-red-600 text-xs font-bold ml-1">Cancel</Text>
           </TouchableOpacity>
        </View>

      </View>
    );
  };

  // --- NOT LOGGED IN ---
  if (!userToken) {
    return (
      <SafeAreaView className="flex-1 bg-white justify-center items-center p-6">
        <View className="bg-purple-100 p-6 rounded-full mb-6">
            <LockClosedIcon size={60} color="#7c3aed" />
        </View>
        <Text className="text-xl font-bold text-gray-800 mb-2">Login Required</Text>
        <Text className="text-gray-500 text-center mb-6">Please log in to view your booking history.</Text>
        <TouchableOpacity 
          onPress={() => navigation.navigate("Login")}
          className="bg-purple-700 px-8 py-3 rounded-full shadow-lg shadow-purple-200"
        >
          <Text className="text-white font-bold">Login Now</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView className="flex-1 bg-gray-50">
      <View className="px-5 py-4 bg-white mb-2 shadow-sm">
        <Text className="text-2xl font-bold text-gray-900">My Bookings</Text>
      </View>

      <FlatList
        data={bookings}
        keyExtractor={(item) => item._id || item.bookingId || Math.random().toString()}
        renderItem={renderItem}
        contentContainerStyle={{ paddingBottom: 100, paddingTop: 10 }}
        refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} colors={["#7c3aed"]} />}
        ListEmptyComponent={
          !loading && (
            <View className="items-center justify-center mt-20 px-10">
                <CalendarDaysIcon size={60} color="#e5e7eb" />
                <Text className="text-lg font-bold text-gray-400 mt-4">No Bookings Yet</Text>
                <TouchableOpacity 
                onPress={() => navigation.navigate("Home")}
                className="mt-6 bg-gray-800 px-6 py-3 rounded-xl"
                >
                <Text className="text-white font-bold">Explore Services</Text>
                </TouchableOpacity>
            </View>
          )
        }
      />
      {loading && !refreshing && (
         <View className="absolute inset-0 justify-center items-center bg-white/50">
            <ActivityIndicator size="large" color="#7c3aed" />
         </View>
      )}
    </SafeAreaView>
  );
}