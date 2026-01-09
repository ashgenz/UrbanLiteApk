import React, { useState, useMemo, useContext } from "react";
import { 
  View, 
  Text, 
  ScrollView, 
  TextInput, 
  TouchableOpacity, 
  Image, 
  Alert, 
  ActivityIndicator,
  Dimensions,
  Modal
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { ChevronLeftIcon, CalendarDaysIcon, ClockIcon } from "react-native-heroicons/solid";
import axios from "axios";
import { AuthContext } from "../context/AuthContext";

// --- VW SCALING ---
const { width } = Dimensions.get("window");
const vw = (number) => width * (number / 100);

// ✅ Backend URL
const API_BASE = "https://urbanlite-backends.onrender.com";

export default function BartanScreen() {
  const navigation = useNavigation();
  const { userToken } = useContext(AuthContext);

  const [loading, setLoading] = useState(false);
  const [dateModalVisible, setDateModalVisible] = useState(false);
  
  // --- FORM STATE ---
  const [frequency, setFrequency] = useState("Once"); // Matches Web "Once" | "Twice"
  const [duration, setDuration] = useState(1); // Months
  const [utensils, setUtensils] = useState("10"); // Default 10
  const [timeSlot1, setTimeSlot1] = useState("");
  const [timeSlot2, setTimeSlot2] = useState("");
  const [startDate, setStartDate] = useState(new Date());
  const [address, setAddress] = useState("");

  // --- LOGIC: DURATION ESTIMATE ---
  const durationEstimate = useMemo(() => {
    const count = parseInt(utensils) || 10;
    const baseMins = 15 + (count * 1.5); 
    if (frequency === "Twice") return `${Math.round(baseMins)} Mins (x2)`;
    return `${Math.round(baseMins)} - ${Math.round(baseMins + 15)} Mins`;
  }, [utensils, frequency]);

  // --- LOGIC: PRICE CALCULATION (Exact Match to Web) ---
const estimatedPrice = useMemo(() => {
  const unitPrice = 1.5; // Matches backend 'unit.bartan'
  const count = Math.max(10, parseInt(utensils) || 10);
  
  // Backend visits logic: Once = 30, Twice = 60
  const visits = frequency === "Twice" ? 60 : 30;
  
  // Raw calculation matching backend
  let total = count * unitPrice * visits * duration;

  // Apply conditional floor price matching backend
  // Since this is the Bartan screen, it counts as Standalone (!hasMainService)
  const minMonthly = frequency === "Twice" ? 1400 : 800;
  const floorPrice = minMonthly * duration;

  return Math.round(Math.max(total, floorPrice));
}, [utensils, frequency, duration]);
  // --- SUBMIT ---
const handleSubmit = async () => {
  if (!userToken) return Alert.alert("Login Required", "Please log in to book.");
  if (!address) return Alert.alert("Missing Info", "Please enter your address.");
  if (!timeSlot1) return Alert.alert("Missing Info", "Please select a time slot.");
  if (frequency === "Twice" && !timeSlot2) return Alert.alert("Missing Info", "Please select 2nd time slot.");
  
  const count = Math.max(10, parseInt(utensils) || 10);
  
  // Sync strings with backend expectations
  const backendFreq = frequency === "Twice" ? "Twice a day" : "Once a day";

  const payload = {
    WorkName: "Bartan Service",
    MonthlyOrOneTime: "Monthly",
    Months: duration,
    Date: startDate.toISOString(),
    address: address,
    services: [ // 👈 ALWAYS wrap in array so backend loop works
      {
        WorkName: "Bartan Service",
        FrequencyPerDay: backendFreq, // 👈 Must be "Once a day" or "Twice a day"
        AmountOfBartan: count,
        TimeSlot1: timeSlot1,
        TimeSlot2: frequency === "Twice" ? timeSlot2 : "",
      }
    ]
  };

  try {
    setLoading(true);
    await axios.post(`${API_BASE}/api/user/book`, payload, {
      headers: { Authorization: `Bearer ${userToken}` }
    });
    Alert.alert("Success", "Bartan service booked successfully!");
    navigation.navigate("Bookings");
  } catch (err) {
    console.error("Booking Error:", err.response?.data || err.message);
    Alert.alert("Error", "Booking failed. Please try again.");
  } finally {
    setLoading(false);
  }
};

  return (
    <SafeAreaView className="flex-1 bg-white">
      
      {/* HEADER */}
      <View className="flex-row items-center p-4 border-b border-gray-100">
        <TouchableOpacity onPress={() => navigation.goBack()} className="mr-4">
            <ChevronLeftIcon size={24} color="black" />
        </TouchableOpacity>
        <Text className="text-lg font-bold">Bartan Service</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: vw(5), paddingBottom: 150 }}>
        
        {/* HERO IMAGE */}
        <Image 
            source={require("../../assets/bartan.jpg")} 
            style={{ width: '100%', height: vw(45), borderRadius: 12, marginBottom: vw(4) }} 
            resizeMode="cover"
        />

        {/* HERO TITLE & RATING */}
        <View className="flex-row justify-between items-start mb-2">
            <View>
                <Text style={{ fontSize: vw(5.5), fontWeight: 'bold' }}>Bartan Cleaning</Text>
                <Text style={{ fontSize: vw(3.5), color: 'gray' }}>Hygienic • Scrub & Wash • Verified</Text>
            </View>
            <View className="bg-green-100 px-3 py-1 rounded-full">
                <Text className="text-green-700 font-bold text-xs">★ 4.6</Text>
            </View>
        </View>

        {/* TIME ESTIMATE BADGE */}
        <View className="flex-row items-center mb-6">
            <ClockIcon size={16} color="#2563eb" />
            <Text className="ml-2 text-blue-800 text-xs font-medium">Takes approx {durationEstimate}</Text>
        </View>
        
        

        {/* 2. FREQUENCY */}
        <Text style={{ fontSize: vw(4), fontWeight: '600', marginBottom: vw(2) }}>Frequency per Day</Text>
        <View className="flex-row gap-2 mb-4">
          {["Once", "Twice"].map((freq) => (
            <TouchableOpacity 
              key={freq}
              onPress={() => setFrequency(freq)}
              className={`flex-1 py-2 rounded-lg border items-center ${frequency === freq ? "bg-purple-100 border-purple-600" : "bg-gray-50 border-gray-200"}`}
            >
              <Text className={`font-bold text-xs ${frequency === freq ? "text-purple-700" : "text-gray-600"}`}>
                {freq} a day
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        {/* 3. DURATION */}
        <Text style={{ fontSize: vw(4), fontWeight: '600', marginBottom: vw(2) }}>Duration (Months)</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-4">
            {[1,3].map(m => (
                <TouchableOpacity key={m} onPress={() => setDuration(m)} 
                    style={{ 
                        width: vw(14), height: vw(14), alignItems: 'center', justifyContent: 'center',
                        marginRight: vw(2), borderRadius: 10,
                        backgroundColor: duration === m ? 'black' : '#f3f4f6',
                        borderWidth: 1, borderColor: duration === m ? 'black' : '#e5e7eb'
                    }}>
                    <Text style={{ color: duration === m ? 'white' : 'black', fontWeight: 'bold', fontSize: vw(4) }}>{m}</Text>
                    <Text style={{ color: duration === m ? '#d1d5db' : '#6b7280', fontSize: vw(2.5) }}>Mo</Text>
                </TouchableOpacity>
            ))}
        </ScrollView>

        {/* 4. UTENSILS INPUT */}
        <Text style={{ fontSize: vw(4), fontWeight: '600', marginBottom: vw(2) }}>How many utensils per session?</Text>
        <View className="mb-4">
             <Text className="text-gray-500 text-[10px] italic mb-2">(Min 10 utensils. Base charge ₹800/mo)</Text>
             <TextInput 
                value={utensils}
                onChangeText={(v) => setUtensils(v)}
                onEndEditing={() => {
                    // Force minimum 10 on blur, just like web logic
                    if(parseInt(utensils) < 10 || !utensils) setUtensils("10");
                }}
                keyboardType="numeric"
                placeholder="10"
                className="bg-gray-50 border border-gray-200 p-3 rounded-lg font-bold text-black"
             />
        </View>

        {/* 5. TIME SLOT 1 */}
        <Text style={{ fontSize: vw(4), fontWeight: '600', marginBottom: vw(2) }}>
            {frequency === "Twice" ? "Morning Slot" : "Select Time Slot"}
        </Text>
        <View className="flex-row flex-wrap gap-2 mb-4">
           {["07:00-08:00", "08:00-09:00", "09:00-10:00", "10:00-11:00"].map(time => (
              <TouchableOpacity key={time} onPress={() => setTimeSlot1(time)} 
                 className={`px-3 py-2 rounded-lg border ${timeSlot1 === time ? "bg-purple-100 border-purple-600" : "bg-white border-gray-200"}`}>
                 <Text className={`text-xs ${timeSlot1 === time ? "text-purple-700 font-bold" : "text-gray-600"}`}>{time}</Text>
              </TouchableOpacity>
           ))}
        </View>

        {/* 6. TIME SLOT 2 (If Twice) */}
        {frequency === "Twice" && (
          <>
            <Text style={{ fontSize: vw(4), fontWeight: '600', marginBottom: vw(2) }}>Evening Slot</Text>
            <View className="flex-row flex-wrap gap-2 mb-4">
              {["20:00-21:00", "21:00-22:00", "22:00-23:00"].map(time => (
                  <TouchableOpacity key={time} onPress={() => setTimeSlot2(time)} 
                    className={`px-3 py-2 rounded-lg border ${timeSlot2 === time ? "bg-purple-100 border-purple-600" : "bg-white border-gray-200"}`}>
                    <Text className={`text-xs ${timeSlot2 === time ? "text-purple-700 font-bold" : "text-gray-600"}`}>{time}</Text>
                  </TouchableOpacity>
              ))}
            </View>
          </>
        )}

        {/* 7. START DATE */}
        <Text style={{ fontSize: vw(4), fontWeight: '600', marginBottom: vw(2) }}>Prebook Start Date</Text>
        <TouchableOpacity 
            onPress={() => setDateModalVisible(true)}
            className="flex-row items-center bg-gray-50 p-3 rounded-lg mb-4 border border-gray-200"
        >
            <CalendarDaysIcon size={20} color="#4b5563" />
            <Text className="ml-3 text-sm text-gray-800 font-medium">{startDate.toDateString()}</Text>
        </TouchableOpacity>

        {/* 8. LOCATION */}
        <Text style={{ fontSize: vw(4), fontWeight: '600', marginBottom: vw(2) }}>Confirm Location</Text>
        <TextInput 
            value={address} 
            onChangeText={setAddress} 
            placeholder="Enter address" 
            className="bg-gray-50 p-3 rounded-lg border border-gray-200 text-sm mb-6"
        />

      </ScrollView>

      {/* FOOTER */}
      <View className="absolute bottom-0 w-full bg-white border-t border-gray-200 p-4 shadow-lg">
        <View className="flex-row justify-between items-center">
            <View>
                <Text className="text-gray-500 text-xs">Estimated Price</Text>
                <Text className="text-2xl font-bold text-purple-700">₹{estimatedPrice}</Text>
            </View>
            <TouchableOpacity 
                onPress={handleSubmit} 
                disabled={loading}
                className={`px-8 py-3 rounded-lg ${loading ? "bg-purple-300" : "bg-purple-700"}`}
            >
                {loading ? <ActivityIndicator color="white" /> : <Text className="text-white font-bold text-lg">Book</Text>}
            </TouchableOpacity>
        </View>
      </View>

      {/* DATE MODAL */}
      <Modal visible={dateModalVisible} transparent animationType="slide">
         <View className="flex-1 justify-end bg-black/50">
            <View className="bg-white p-5 rounded-t-3xl">
                <Text className="text-lg font-bold mb-4 text-center">Select Start Date</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} className="flex-row gap-4 mb-6">
                    {[0,1,2,3,4,5,6].map(day => {
                        const d = new Date();
                        d.setDate(d.getDate() + day);
                        const isSelected = d.toDateString() === startDate.toDateString();
                        return (
                            <TouchableOpacity key={day} onPress={() => { setStartDate(d); setDateModalVisible(false); }} 
                            className={`p-3 rounded-xl border items-center w-16 ${isSelected ? "bg-purple-600 border-purple-600" : "bg-gray-50 border-gray-200"}`}>
                                <Text className={`text-lg font-bold ${isSelected ? "text-white" : "text-gray-800"}`}>{d.getDate()}</Text>
                                <Text className={`text-[10px] uppercase mt-1 ${isSelected ? "text-purple-200" : "text-gray-400"}`}>{d.toLocaleDateString('en-US', {weekday:'short'})}</Text>
                            </TouchableOpacity>
                        )
                    })}
                </ScrollView>
                <TouchableOpacity onPress={() => setDateModalVisible(false)} className="bg-gray-100 p-3 rounded-xl">
                    <Text className="text-center font-bold text-gray-600">Cancel</Text>
                </TouchableOpacity>
            </View>
         </View>
      </Modal>

    </SafeAreaView>
  );
}