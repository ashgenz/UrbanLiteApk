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

// ✅ EXACT PRICING CONFIG (From your snippet)
const UNIT_PRICES = {
  // Cleaning Prices (Standard)
  Monthly: { 
    room: 13, kitchen: 15, hall: 15, toilet: 35, bartan: 1.5,
  },

  // --- FLAT PACKAGES (Jhadu Pocha) ---
  Cleaning_Monthly: {
    bhk1: 1300,  // 1 BHK / 1 RK
    bhk2: 1700,  // 2 BHK
    bhk3: 2100,  // 3 BHK
    bhk4: 2300,  // 4 BHK
  },
};

export default function JhaduPochaScreen() {
  const navigation = useNavigation();
  const { userToken } = useContext(AuthContext);

  const [loading, setLoading] = useState(false);
  const [dateModalVisible, setDateModalVisible] = useState(false);
  
  // --- FORM STATE ---
  const [plan, setPlan] = useState("Standard"); // Standard | Premium | Custom
  const [flatType, setFlatType] = useState("2BHK"); // 1BHK, 2BHK... Custom
  const [duration, setDuration] = useState(1);
  const [timeSlot, setTimeSlot] = useState("");
  const [startDate, setStartDate] = useState(new Date());
  const [address, setAddress] = useState("");

  // Detailed Counts (Auto-filled by FlatType unless Custom)
  const [rooms, setRooms] = useState(2);
  const [kitchens, setKitchens] = useState(1);
  const [halls, setHalls] = useState(1);
  
  // Add-ons
  const [toilets, setToilets] = useState(0);
  const [bartan, setBartan] = useState(0);

  // Custom Frequencies (Only used if plan === 'Custom')
  const [customJhaduFreq, setCustomJhaduFreq] = useState("Alternate day");
  const [customToiletFreq, setCustomToiletFreq] = useState("Twice a week");
  const [customBartanFreq, setCustomBartanFreq] = useState("Once a day");

  // --- LOGIC: HANDLE FLAT CHANGE ---
  const handleFlatSelection = (type) => {
    setFlatType(type);
    if (type === "Custom") {
      setRooms(0); setKitchens(0); setHalls(0);
    } else {
      let r = type === "1BHK" ? 1 : type === "2BHK" ? 2 : type === "3BHK" ? 3 : 4;
      setRooms(r); setKitchens(1); setHalls(1);
    }
  };

  // --- LOGIC: DURATION ESTIMATE ---
  const durationEstimate = useMemo(() => {
    let base = 45;
    if (flatType === "1BHK") base = 35;
    else if (flatType === "3BHK") base = 55;
    else if (flatType === "4BHK") base = 70;
    else if (flatType === "Custom") base = (rooms * 15) + (kitchens * 20) + (halls * 15);
    
    base += (toilets * 15) + (bartan * 2);
    return `${Math.max(30, base)} - ${Math.max(45, base + 15)} Mins`;
  }, [flatType, rooms, kitchens, halls, toilets, bartan]);

  // --- LOGIC: PRICE CALCULATION (Updated with new UNIT_PRICES) ---
  const estimatedPrice = useMemo(() => {
    const months = Number(duration) || 1;
    const days = 30 * months;
    let total = 0;

    // 1. Determine Frequencies
    const jFreq = plan === "Premium" ? "Daily" : 
                  plan === "Custom" ? customJhaduFreq : "Alternate day";
    
    const tFreq = plan === "Premium" ? "Thrice a week" :
                  plan === "Custom" ? customToiletFreq : "Twice a week";

    const bFreq = plan === "Premium" ? "Twice a day" :
                  plan === "Custom" ? customBartanFreq : "Once a day";

    // --- 2. JHADU POCHA ---
    const jFactor = jFreq === "Alternate day" ? 0.75 : 1.0;
    
    if (flatType !== "Custom") {
        // PACKAGE LOGIC (Calculate 1 Month Base)
        let pkgPrice = 0;
        if (flatType === "1BHK") pkgPrice = UNIT_PRICES.Cleaning_Monthly.bhk1; // 1300
        else if (flatType === "2BHK") pkgPrice = UNIT_PRICES.Cleaning_Monthly.bhk2; // 1700
        else if (flatType === "3BHK") pkgPrice = UNIT_PRICES.Cleaning_Monthly.bhk3; // 2100
        else if (flatType === "4BHK") pkgPrice = UNIT_PRICES.Cleaning_Monthly.bhk4; // 2300
        
        total += pkgPrice * jFactor; 
    } else {
        // CUSTOM LOGIC (Calculate Total Duration Cost)
        const dailyCost = (rooms * UNIT_PRICES.Monthly.room) + 
                          (kitchens * UNIT_PRICES.Monthly.kitchen) + 
                          (halls * UNIT_PRICES.Monthly.hall);
        
        total += dailyCost * jFactor * days; 
    }

    // --- 3. TOILET ---
    if (toilets > 0) {
        const visitsPerMonth = tFreq === "Thrice a week" ? 12 : 8;
        let tCost = toilets * UNIT_PRICES.Monthly.toilet * visitsPerMonth; // 35 * visits
        
        if (flatType === "Custom") tCost *= months;
        total += tCost;
    }

    // --- 4. BARTAN ---
    if (bartan > 0) {
        const freqFactor = bFreq === "Twice a day" ? 2 : 1;
        let bCost = bartan * UNIT_PRICES.Monthly.bartan * freqFactor; // bartan=1.5
        
        if (flatType !== "Custom") {
             bCost = bCost * 30; // 1 Month
        } else {
             bCost = bCost * days; // Total Duration
        }
        
        total += bCost;
    }

    // --- FINAL MULTIPLIER ---
    if (flatType !== "Custom") {
        return Math.round(total * months);
    } else {
        return Math.round(total);
    }

  }, [plan, flatType, duration, rooms, kitchens, halls, toilets, bartan, customJhaduFreq, customToiletFreq, customBartanFreq]);

  // --- SUBMIT ---
const handleSubmit = async () => {
    if (!userToken) return Alert.alert("Login Required", "Please log in.");
    if (!address) return Alert.alert("Missing Info", "Enter address.");
    if (!timeSlot) return Alert.alert("Missing Info", "Select time slot.");

    const finalJFreq = plan === "Custom" ? customJhaduFreq : (plan === "Premium" ? "Daily" : "Alternate day");
    const finalTFreq = plan === "Custom" ? customToiletFreq : (plan === "Premium" ? "Thrice a week" : "Twice a week");
    const finalBFreq = plan === "Custom" ? customBartanFreq : (plan === "Premium" ? "Twice a day" : "Once a day");

    // Standardize body so backend 'calculatePrice' finds the 'services' array
    const payload = {
        WorkName: "Jhadu Pocha",
        MonthlyOrOneTime: "Monthly",
        Months: duration,
        Date: startDate.toISOString(),
        address: address,
        WhichPlan: plan,
        services: [
            {
                WorkName: "Jhadu Pocha",
                FlatType: flatType,
                NoOfRooms: Number(rooms),
                NoOfKitchen: Number(kitchens),
                HallSize: Number(halls),
                JhaduTimeSlot: timeSlot,
                JhaduFrequency: finalJFreq,
            },
            toilets > 0 && {
                WorkName: "Toilet Cleaning",
                NoOfToilets: Number(toilets),
                FrequencyPerWeek: finalTFreq
            },
            bartan > 0 && {
                WorkName: "Bartan Service",
                AmountOfBartan: Number(bartan),
                FrequencyPerDay: finalBFreq
            }
        ].filter(Boolean)
    };

    try {
        setLoading(true);
        // Ensure API_BASE matches your Render URL
        await axios.post(`${API_BASE}/api/user/book`, payload, {
            headers: { Authorization: `Bearer ${userToken}` }
        });
        Alert.alert("Success", "Booking created successfully!");
        navigation.navigate("Bookings");
    } catch (err) {
        console.error("Booking Error:", err.response?.data || err.message);
        Alert.alert("Error", err.response?.data?.message || "Booking failed.");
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
        <Text className="text-lg font-bold">Jhadu Pocha</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: vw(5), paddingBottom: 150 }}>
        
        {/* HERO IMAGE */}
        <Image 
            source={require("../../assets/JhaduPocha.jpg")} 
            style={{ width: '100%', height: vw(45), borderRadius: 12, marginBottom: vw(4) }} 
            resizeMode="cover"
        />
        <View className="flex-row justify-between items-start mb-2">
            <View>
                <Text style={{ fontSize: vw(5.5), fontWeight: 'bold' }}>Deep Home Cleaning</Text>
                <Text style={{ fontSize: vw(3.5), color: 'gray' }}>Includes Mopping & Brooming</Text>
            </View>
            <View className="bg-green-100 px-3 py-1 rounded-full">
                <Text className="text-green-700 font-bold text-xs">★ 4.8</Text>
            </View>
        </View>

        {/* TIME ESTIMATE BADGE */}
        <View className="flex-row items-center mb-6">
            <ClockIcon size={16} color="#2563eb" />
            <Text className="ml-2 text-blue-800 text-xs font-medium">Takes approx {durationEstimate}</Text>
        </View>

        {/* 1. DURATION */}
        <Text style={{ fontSize: vw(4), fontWeight: '600', marginBottom: vw(2) }}>Duration (Months)</Text>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-4">
            {[1, 3].map(m => (
                <TouchableOpacity key={m} onPress={() => setDuration(m)} 
                    style={{ width: vw(14), height: vw(14), alignItems: 'center', justifyContent: 'center', marginRight: vw(2), borderRadius: 10, backgroundColor: duration === m ? 'black' : '#f3f4f6' }}>
                    <Text style={{ color: duration === m ? 'white' : 'black', fontWeight: 'bold' }}>{m}</Text>
                    <Text style={{ color: duration === m ? '#d1d5db' : '#6b7280', fontSize: 10 }}>Mo</Text>
                </TouchableOpacity>
            ))}
        </ScrollView>

        {/* 2. FLAT TYPE */}
        <Text style={{ fontSize: vw(4), fontWeight: '600', marginBottom: vw(2) }}>Select Flat Type</Text>
        <View className="flex-row flex-wrap gap-2 mb-4">
            {["1BHK", "2BHK", "3BHK", "4BHK", "Custom"].map(t => (
                <TouchableOpacity key={t} onPress={() => handleFlatSelection(t)} 
                    className={`px-4 py-2 rounded-lg border items-center ${flatType === t ? "bg-black border-black" : "bg-white border-gray-200"}`}>
                    <Text className={`font-bold text-xs ${flatType === t ? "text-white" : "text-black"}`}>{t}</Text>
                </TouchableOpacity>
            ))}
        </View>

        {/* 3. CUSTOM INPUTS */}
        {(flatType === "Custom" || plan === "Custom") && (
            <View className="bg-gray-50 p-4 rounded-xl border border-gray-200 mb-6">
                <Text className="font-bold mb-3 text-xs uppercase text-gray-500">Configure Flat</Text>
                <View className="flex-row justify-between mb-2">
                    <Text>Rooms</Text>
                    <Counter val={rooms} setVal={setRooms} />
                </View>
                <View className="flex-row justify-between mb-2">
                    <Text>Kitchens</Text>
                    <Counter val={kitchens} setVal={setKitchens} />
                </View>
                <View className="flex-row justify-between">
                    <Text>Halls</Text>
                    <Counter val={halls} setVal={setHalls} />
                </View>
            </View>
        )}

        {/* 4. ADD-ONS */}
        <Text style={{ fontSize: vw(4), fontWeight: '600', marginBottom: vw(2) }}>Add-ons</Text>
        <View className="gap-3 mb-6">
            <View className="flex-row justify-between items-center bg-white border border-gray-100 p-3 rounded-lg shadow-sm">
               <View>
                  <Text className="text-gray-800 font-medium">Toilet Cleaning</Text>
                  <Text className="text-xs text-gray-400">Deep clean & disinfect</Text>
               </View>
               <Counter val={toilets} setVal={setToilets} />
            </View>

            <View className="flex-row justify-between items-center bg-white border border-gray-100 p-3 rounded-lg shadow-sm">
               <View>
                  <Text className="text-gray-800 font-medium">Bartan Cleaning</Text>
                  <Text className="text-xs text-gray-400">Total utensils count</Text>
               </View>
               <View className="flex-row items-center border border-gray-300 rounded-lg bg-gray-50 h-9 w-20">
                  <TextInput 
                      keyboardType="numeric" 
                      value={bartan > 0 ? String(bartan) : ""}
                      placeholder="0"
                      onChangeText={v => setBartan(Number(v) || 0)} 
                      style={{ flex: 1, textAlign: 'center', fontWeight: 'bold' }}
                  />
               </View>
            </View>
        </View>

        {/* 5. TIME SLOT */}
        <Text style={{ fontSize: vw(4), fontWeight: '600', marginBottom: vw(2) }}>Select Time Slot</Text>
        <View className="flex-row flex-wrap gap-2 mb-4">
           {["09:00-11:00", "11:00-01:00", "04:00-06:00"].map(t => (
              <TouchableOpacity key={t} onPress={() => setTimeSlot(t)} 
                 className={`px-3 py-2 rounded-lg border ${timeSlot === t ? "bg-purple-100 border-purple-600" : "bg-white border-gray-200"}`}>
                 <Text className={`text-xs ${timeSlot === t ? "text-purple-700 font-bold" : "text-gray-600"}`}>{t}</Text>
              </TouchableOpacity>
           ))}
        </View>

        {/* 6. PLAN TYPE (Bottom) */}
        <Text style={{ fontSize: vw(4), fontWeight: '600', marginBottom: vw(2) }}>Plan Type</Text>
        <View className="flex-row gap-2 mb-6">
            {["Standard", "Premium", "Custom"].map(p => (
                <TouchableOpacity key={p} onPress={() => setPlan(p)} 
                    className={`flex-1 p-3 rounded-lg border items-center ${plan === p ? "bg-purple-100 border-purple-600" : "bg-white border-gray-200"}`}>
                    <Text className={`font-bold text-xs ${plan === p ? "text-purple-700" : "text-gray-600"}`}>{p}</Text>
                </TouchableOpacity>
            ))}
        </View>
        <Text className="text-[10px] text-gray-500 -mt-4 mb-4 italic">
            {plan === "Standard" && "Standard: Alternate Day Jhadu • 2x/Wk Toilet • 1x/Day Bartan"}
            {plan === "Premium" && "Premium: Daily Jhadu • 3x/Wk Toilet • 2x/Day Bartan"}
            {plan === "Custom" && "Custom: Configure frequencies below."}
        </Text>

        {/* --- CUSTOM FREQUENCY CONFIG --- */}
        {plan === "Custom" && (
            <View className="bg-purple-50 p-4 rounded-xl border border-purple-200 mb-6">
               <Text className="font-bold text-purple-800 mb-3 text-xs uppercase tracking-wide">Customize Frequencies</Text>
               
               {/* Jhadu */}
               <View className="flex-row justify-between items-center mb-3">
                   <Text className="text-xs font-bold">Jhadu Pocha</Text>
                   <View className="flex-row gap-2">
                       {["Daily", "Alternate day"].map(f => (
                           <TouchableOpacity key={f} onPress={() => setCustomJhaduFreq(f)} className={`px-2 py-1 rounded border ${customJhaduFreq === f ? "bg-purple-200 border-purple-600" : "bg-white border-gray-200"}`}>
                               <Text className="text-[10px]">{f}</Text>
                           </TouchableOpacity>
                       ))}
                   </View>
               </View>

               {/* Toilet */}
               {toilets > 0 && (
                   <View className="flex-row justify-between items-center mb-3">
                       <Text className="text-xs font-bold">Toilet</Text>
                       <View className="flex-row gap-2">
                           {["Twice a week", "Thrice a week"].map(f => (
                               <TouchableOpacity key={f} onPress={() => setCustomToiletFreq(f)} className={`px-2 py-1 rounded border ${customToiletFreq === f ? "bg-teal-200 border-teal-600" : "bg-white border-gray-200"}`}>
                                   <Text className="text-[10px]">{f}</Text>
                               </TouchableOpacity>
                           ))}
                       </View>
                   </View>
               )}

               {/* Bartan */}
               {bartan > 0 && (
                   <View className="flex-row justify-between items-center">
                       <Text className="text-xs font-bold">Bartan</Text>
                       <View className="flex-row gap-2">
                           {["Once a day", "Twice a day"].map(f => (
                               <TouchableOpacity key={f} onPress={() => setCustomBartanFreq(f)} className={`px-2 py-1 rounded border ${customBartanFreq === f ? "bg-blue-200 border-blue-600" : "bg-white border-gray-200"}`}>
                                   <Text className="text-[10px]">{f}</Text>
                               </TouchableOpacity>
                           ))}
                       </View>
                   </View>
               )}
            </View>
        )}

        {/* 7. PREBOOK & ADDRESS */}
        <Text style={{ fontSize: vw(4), fontWeight: '600', marginBottom: vw(2) }}>Start Date</Text>
        <TouchableOpacity onPress={() => setDateModalVisible(true)} className="flex-row items-center bg-gray-50 p-3 rounded-lg mb-4 border border-gray-200">
            <CalendarDaysIcon size={20} color="gray" />
            <Text className="ml-2 text-sm font-bold">{startDate.toDateString()}</Text>
        </TouchableOpacity>

        <Text style={{ fontSize: vw(4), fontWeight: '600', marginBottom: vw(2) }}>Address</Text>
        <TextInput 
            value={address} 
            onChangeText={setAddress} 
            placeholder="Enter full address" 
            className="bg-gray-50 p-3 rounded-lg border border-gray-200 text-sm mb-6"
        />

      </ScrollView>

      {/* FOOTER */}
      <View className="absolute bottom-0 w-full bg-white border-t border-gray-200 p-4 shadow-lg">
        <View className="flex-row justify-between items-center">
            <View>
                <Text className="text-gray-500 text-xs">Total Estimate</Text>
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

// --- Helper Counter ---
const Counter = ({ val, setVal }) => (
    <View className="flex-row items-center border border-gray-300 rounded-lg h-8">
        <TouchableOpacity onPress={() => setVal(Math.max(0, val - 1))} className="px-3 h-full bg-gray-100 rounded-l-lg border-r border-gray-300 justify-center">
            <Text className="text-lg font-bold leading-none">-</Text>
        </TouchableOpacity>
        <Text className="px-3 font-bold">{val}</Text>
        <TouchableOpacity onPress={() => setVal(val + 1)} className="px-3 h-full bg-gray-100 rounded-r-lg border-l border-gray-300 justify-center">
            <Text className="text-lg font-bold leading-none">+</Text>
        </TouchableOpacity>
    </View>
);