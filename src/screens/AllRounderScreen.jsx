import React, { useState, useMemo, useContext, useEffect } from "react";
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

// --- SCALING ---
const { width } = Dimensions.get("window");
const vw = (number) => width * (number / 100);

// ✅ Backend URL
const API_BASE = "https://urbanlite-backends.onrender.com";

// ✅ EXACT PRICING CONFIG
const UNIT_PRICES = {
  Monthly: { meal: 25, naashta: 15, bartan: 1.5, room: 10, kitchen: 15, hall: 20, toilet: 30 },
  Cleaning_Monthly: { bhk1: 1500, bhk2: 2500, bhk3: 3500, bhk4: 4500 },
  Cook_Monthly: { p1: 2400, p2: 3600, p3: 4600, per_head_bulk: 1400 },
  Cook_Breakfast: { p1: 800, p2: 1050, p3: 1300, per_head_bulk: 425 },
  Cook_Bartan: { p1: 270, p2: 400, p3: 540, per_head_bulk: 170 }
};

export default function AllRounderScreen() {
  const navigation = useNavigation();
  const { userToken } = useContext(AuthContext);

  const [loading, setLoading] = useState(false);
  const [dateModalVisible, setDateModalVisible] = useState(false);

  // --- 1. SERVICE SELECTION ---
  const [services, setServices] = useState({
    cook: false,
    bartan: false,
    jhaduPocha: false,
    toilet: false,
  });

  // --- 2. COMMON STATE ---
  const [common, setCommon] = useState({
    bookingIdBase: Date.now().toString(),
    MonthlyOrOneTime: "Monthly", // Forced Monthly
    Months: 1,
    Date: new Date(),
    address: "",
    WhichPlan: "Standard", 
  });

  // --- 3. SUB-SERVICE STATES ---
  const [cook, setCook] = useState({
    FrequencyPerDay: "Once",
    IncludeNaashta: false,
    PeopleCount: 1,
    TimeSlot1: "",
    TimeSlot2: "",
  });

  const [bartan, setBartan] = useState({
    FrequencyPerDay: "Once",
    enabled: true,
    mode: "MealsOnly",
    AmountOfBartan: 0,
    TimeSlot1: "",
    TimeSlot2: "",
  });

  const [jhadu, setJhadu] = useState({
    FlatType: "Custom",
    NoOfRooms: 0,
    NoOfKitchen: 0,
    HallSize: 0,
    JhaduTimeSlot: "",
    JhaduFrequency: "Alternate",
  });

  const [toilet, setToilet] = useState({
    NoOfToilets: 1,
    FrequencyPerWeek: "Twice",
  });

  // --- LOGIC: SYNC BARTAN WITH COOK (Standard Mode) ---
  useEffect(() => {
    if (services.cook && common.WhichPlan !== "Custom") {
      setBartan(prev => ({ 
        ...prev, 
        FrequencyPerDay: cook.FrequencyPerDay,
        TimeSlot2: cook.FrequencyPerDay === "Once" ? "" : prev.TimeSlot2 
      }));
    }
  }, [cook.FrequencyPerDay, services.cook, common.WhichPlan]);

  // --- LOGIC: APPLY PLANS ---
  const applyPlanDefaults = (plan) => {
    setCommon(prev => ({ ...prev, WhichPlan: plan }));

    if (plan === "Standard") {
      setCook(prev => ({ ...prev, FrequencyPerDay: "Once" }));
      setBartan(prev => ({ ...prev, enabled: true, mode: "MealsOnly", AmountOfBartan: 0, FrequencyPerDay: "Once" }));
      setJhadu(prev => ({ ...prev, JhaduFrequency: "Alternate" }));
      setToilet(prev => ({ ...prev, FrequencyPerWeek: "Twice" }));
    } else if (plan === "Premium") {
      setCook(prev => ({ ...prev, FrequencyPerDay: "Twice" }));
      setBartan(prev => ({ ...prev, enabled: true, mode: "MealsOnly", AmountOfBartan: 0, FrequencyPerDay: "Twice" }));
      setJhadu(prev => ({ ...prev, JhaduFrequency: "Daily" }));
      setToilet(prev => ({ ...prev, FrequencyPerWeek: "Thrice" }));
    }
  };

  // --- LOGIC: FLAT SELECTION ---
  const handleFlatSelection = (type) => {
    setJhadu(prev => ({ ...prev, FlatType: type }));
    if (type === "Custom") {
      setJhadu(prev => ({ ...prev, NoOfRooms: 0, NoOfKitchen: 0, HallSize: 0 }));
    } else {
      let rooms = type === "1BHK" ? 1 : type === "2BHK" ? 2 : type === "3BHK" ? 3 : 4;
      setJhadu(prev => ({ ...prev, NoOfRooms: rooms, NoOfKitchen: 1, HallSize: 1 }));
    }
  };

  // --- LOGIC: COOK PRICE HELPER ---
  const calculateCookPrice = (peopleInput, hasNaashta, hasBartan, frequency, extraBartanInput) => {
    const people = Math.max(1, Number(peopleInput) || 1);
    let total = 0;

    const foodTiers = UNIT_PRICES.Cook_Monthly || {};
    if (people === 1) total += foodTiers.p1 || 2400;
    else if (people === 2) total += foodTiers.p2 || 3600;
    else if (people === 3) total += foodTiers.p3 || 4600;
    else total += people * (foodTiers.per_head_bulk || 1400);

    if (hasNaashta) {
      const bfTiers = UNIT_PRICES.Cook_Breakfast || {};
      if (people === 1) total += bfTiers.p1 || 800;
      else if (people === 2) total += bfTiers.p2 || 1050;
      else if (people === 3) total += bfTiers.p3 || 1300;
      else total += people * (bfTiers.per_head_bulk || 425);
    }

    if (hasBartan) {
      const bTiers = UNIT_PRICES.Cook_Bartan || {};
      if (people === 1) total += bTiers.p1 || 270;
      else if (people === 2) total += bTiers.p2 || 400;
      else if (people === 3) total += bTiers.p3 || 540;
      else total += people * (bTiers.per_head_bulk || 170);
    }

    if (frequency === "Once") total = total * 0.6;
    if (hasBartan) {
        total += (Number(extraBartanInput) || 0) * (UNIT_PRICES.Monthly?.bartan || 1.5) * 30;
    }
    return Math.round(total);
  };

  // --- LOGIC: TOTAL PRICE ESTIMATE ---
const estimatedPrice = useMemo(() => {
  const months = Number(common.Months) || 1;
  const unit = { room: 13, kitchen: 15, hall: 15, toilet: 35, bartan: 1.5, meal: 25, naashta: 15 };
  const packageRates = { bhk1: 1300, bhk2: 1700, bhk3: 2100, bhk4: 2300 };
  
  let total = 0;
  const hasMainService = services.cook || services.jhaduPocha;

  // --- 1. COOK SERVICE ---
  if (services.cook) {
    const people = Math.max(1, Number(cook.PeopleCount) || 1);
    let monthlyCook = 0;
    // Food Tiers
    if (people === 1) monthlyCook += 2400;
    else if (people === 2) monthlyCook += 3600;
    else if (people === 3) monthlyCook += 4600;
    else monthlyCook += people * 1400;

    if (cook.IncludeNaashta) {
      if (people === 1) monthlyCook += 800;
      else if (people === 2) monthlyCook += 1050;
      else if (people === 3) monthlyCook += 1300;
      else monthlyCook += people * 425;
    }

    if (services.bartan) {
      if (people === 1) monthlyCook += 270;
      else if (people === 2) monthlyCook += 400;
      else if (people === 3) monthlyCook += 540;
      else monthlyCook += people * 170;
      // Extra Bartan inside Cook
      monthlyCook += (Number(bartan.AmountOfBartan || 0) * unit.bartan * 30);
    }

    if (cook.FrequencyPerDay === "Once") monthlyCook *= 0.6;
    total += Math.round(monthlyCook * months);
  }

  // --- 2. JHADU POCHA ---
  if (services.jhaduPocha) {
    let jf = common.WhichPlan === "Premium" ? "Daily" : 
             common.WhichPlan === "Custom" ? jhadu.JhaduFrequency : "Alternate day";
    
    // Exact match for backend "Alternate day" check
    const factor = (jf === "Alternate day" || jf === "Alternate") ? 0.75 : 1.0;
    let base = 0;

    if (jhadu.FlatType !== "Custom") {
      base = packageRates["bhk" + jhadu.FlatType.charAt(0)] || 0;
    } else {
      // Backend Infer Package Rule
      if (Number(jhadu.NoOfKitchen) === 1 && Number(jhadu.HallSize) === 1) {
        const r = Number(jhadu.NoOfRooms);
        if (r >= 1 && r <= 4) base = packageRates[`bhk${r}`];
      }
      if (base === 0) {
        base = ((Number(jhadu.NoOfRooms) * unit.room) + 
                (Number(jhadu.NoOfKitchen) * unit.kitchen) + 
                (Number(jhadu.HallSize) * unit.hall)) * 30;
      }
    }
    total += base * factor * months;
  }

  // --- 3. STANDALONE BARTAN (Only if NOT handled by Cook) ---
  if (services.bartan && !services.cook) {
    const freq = bartan.FrequencyPerDay || "Once";
    const visits = freq === "Twice" ? 60 : 30;
    let bTotal = (Number(bartan.AmountOfBartan) || 0) * unit.bartan * visits * months;

    if (!hasMainService) {
      const min = freq === "Twice" ? 1400 : 800;
      bTotal = Math.max(bTotal, min * months);
    }
    total += bTotal;
  }

  // --- 4. TOILET CLEANING ---
  if (services.toilet) {
    const freq = common.WhichPlan === "Premium" ? "Thrice" : 
                 common.WhichPlan === "Custom" ? toilet.FrequencyPerWeek : "Twice";
    const visits = freq === "Thrice" ? 12 : 8; // Exact backend visit counts
    total += (Number(toilet.NoOfToilets) * unit.toilet * visits * months);
  }

  return Math.round(total);
}, [services, cook, bartan, jhadu, toilet, common]);
  // --- SUBMIT ---
const handleSubmit = async () => {
  if (!userToken) return Alert.alert("Login Required", "Please log in.");
  if (!common.address) return Alert.alert("Missing Info", "Enter address.");
  
  // Frequency String Sync
  const finalJFreq = common.WhichPlan === "Custom" 
    ? (jhadu.JhaduFrequency === "Alternate" ? "Alternate day" : "Daily") 
    : (common.WhichPlan === "Standard" ? "Alternate day" : "Daily");

  const finalTFreq = common.WhichPlan === "Custom" 
    ? (toilet.FrequencyPerWeek === "Thrice" ? "Thrice a week" : "Twice a week") 
    : (common.WhichPlan === "Premium" ? "Thrice a week" : "Twice a week");

  const singlePayloads = [];

  if (services.cook) {
    singlePayloads.push({
      WorkName: "Cook Service",
      NoOfPeople: Number(cook.PeopleCount),
      FrequencyPerDay: cook.FrequencyPerDay,
      IncludeNaashta: cook.IncludeNaashta,
      IncludeBartan: services.bartan,
      TimeSlot1: cook.TimeSlot1,
      TimeSlot2: cook.TimeSlot2,
    });
  }

  if (services.jhaduPocha) {
    singlePayloads.push({
      WorkName: "Jhadu Pocha",
      NoOfRooms: Number(jhadu.NoOfRooms),
      NoOfKitchen: Number(jhadu.NoOfKitchen),
      HallSize: Number(jhadu.HallSize),
      JhaduTimeSlot: jhadu.JhaduTimeSlot,
      JhaduFrequency: finalJFreq,
      FlatType: jhadu.FlatType
    });
  }

  if (services.toilet) {
    singlePayloads.push({
      WorkName: "Toilet Cleaning",
      NoOfToilets: Number(toilet.NoOfToilets),
      FrequencyPerWeek: finalTFreq
    });
  }

  // Standalone Bartan Service object (Optional Add-on logic)
  if (services.bartan && !services.cook) {
    singlePayloads.push({
      WorkName: "Bartan Service",
      AmountOfBartan: Number(bartan.AmountOfBartan) || 10,
      FrequencyPerDay: bartan.FrequencyPerDay === "Twice" ? "Twice a day" : "Once a day"
    });
  }

  const bodyToSend = {
    WorkName: "All Rounder Service",
    MonthlyOrOneTime: "Monthly",
    Months: common.Months,
    Date: common.Date.toISOString(),
    address: common.address,
    WhichPlan: common.WhichPlan,
    services: singlePayloads // Always wrapped for backend loop
  };

  try {
    setLoading(true);
    await axios.post(`${API_BASE}/api/user/book`, bodyToSend, {
      headers: { Authorization: `Bearer ${userToken}` }
    });
    Alert.alert("Success", "All Rounder booked successfully!");
    navigation.navigate("Bookings");
  } catch (err) {
    console.error(err);
    Alert.alert("Error", "Booking failed.");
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
        <Text className="text-lg font-bold">All Rounder</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: vw(5), paddingBottom: 150 }}>
        
        {/* HERO IMAGE */}
        <Image 
            source={require("../../assets/allRounder.jpg")} 
            style={{ width: '100%', height: vw(45), borderRadius: 12, marginBottom: vw(4) }} 
            resizeMode="cover"
        />

        <View className="flex-row justify-between items-start mb-6">
            <View>
                <Text style={{ fontSize: vw(5.5), fontWeight: 'bold' }}>All Rounder</Text>
                <Text style={{ fontSize: vw(3.5), color: 'gray' }}>Custom Combo: Cook, Clean, Wash</Text>
            </View>
            <View className="bg-green-100 px-3 py-1 rounded-full">
                <Text className="text-green-700 font-bold text-xs">★ 4.8</Text>
            </View>
        </View>

        {/* 1. DURATION */}
        <View className="mb-6">
            <Text className="font-bold mb-2 text-gray-800">Duration (Months)</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                {[1,3].map(m => (
                    <TouchableOpacity key={m} onPress={() => setCommon(p => ({...p, Months: m}))} 
                        style={{ width: vw(14), height: vw(14), alignItems: 'center', justifyContent: 'center', marginRight: vw(2), borderRadius: 10, backgroundColor: common.Months === m ? 'black' : '#f3f4f6' }}>
                        <Text style={{ color: common.Months === m ? 'white' : 'black', fontWeight: 'bold' }}>{m}</Text>
                        <Text style={{ color: common.Months === m ? '#d1d5db' : '#6b7280', fontSize: 10 }}>Mo</Text>
                    </TouchableOpacity>
                ))}
            </ScrollView>
        </View>

        {/* 2. SELECT SERVICES */}
        <Text className="font-bold mb-3 text-gray-800">Select Services</Text>
        <View className="flex-row flex-wrap gap-2 mb-6">
            {Object.keys(services).map(key => (
                <TouchableOpacity key={key} onPress={() => setServices(p => ({...p, [key]: !p[key]}))}
                    className={`flex-row items-center p-3 rounded-lg border ${services[key] ? "bg-purple-50 border-purple-500" : "bg-white border-gray-200"} w-[48%]`}>
                    <View className={`w-5 h-5 rounded border mr-2 items-center justify-center ${services[key] ? "bg-purple-600 border-purple-600" : "border-gray-400"}`}>
                        {services[key] && <Text className="text-white text-[10px]">✓</Text>}
                    </View>
                    <Text className="text-sm capitalize text-gray-800">{key === "jhaduPocha" ? "Jhadu Pocha" : key}</Text>
                </TouchableOpacity>
            ))}
        </View>

        {/* --- SERVICE DETAILS (ABOVE PLANS) --- */}

        {/* COOK */}
        {services.cook && (
            <View className="border border-gray-200 rounded-xl p-4 mb-4 bg-gray-50">
                <Text className="font-bold text-purple-700 mb-3 text-base">🍳 Cook Options</Text>
                
                <Text className="text-xs font-bold mb-1 text-gray-600">Frequency</Text>
                <View className="flex-row gap-2 mb-3">
                    {["Once", "Twice"].map(f => (
                        <TouchableOpacity key={f} onPress={() => {
                            setCook(p => ({...p, FrequencyPerDay: f}));
                        }} className={`px-4 py-2 rounded-lg border ${cook.FrequencyPerDay === f ? "bg-purple-200 border-purple-600" : "bg-white border-gray-200"}`}>
                            <Text className="text-xs font-bold text-gray-700">{f} a day</Text>
                        </TouchableOpacity>
                    ))}
                </View>

                <View className="flex-row justify-between items-center mb-3 bg-white p-2 rounded border border-gray-100">
                    <Text className="text-xs font-medium text-gray-700">Meals for (People)</Text>
                    <TextInput value={String(cook.PeopleCount)} onChangeText={v => setCook(p => ({...p, PeopleCount: v}))} keyboardType="numeric" className="bg-gray-50 border border-gray-200 p-1 w-12 text-center rounded text-xs font-bold" />
                </View>

                <TouchableOpacity onPress={() => setCook(p => ({...p, IncludeNaashta: !p.IncludeNaashta}))} className="flex-row items-center mb-3">
                    <View className={`w-4 h-4 border mr-2 items-center justify-center rounded ${cook.IncludeNaashta ? "bg-purple-600 border-purple-600" : "bg-white border-gray-300"}`}>
                        {cook.IncludeNaashta && <Text className="text-white text-[10px]">✓</Text>}
                    </View>
                    <Text className="text-xs text-gray-700">Include Naashta (Breakfast)</Text>
                </TouchableOpacity>

                <Text className="text-xs font-bold mb-2 text-gray-600">Slot 1 (First Meal)</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-2">
                    {["09:00-11:00", "11:00-13:00", "13:00-15:00", "18:00-20:00"].map(t => (
                        <TouchableOpacity key={t} onPress={() => setCook(p => ({...p, TimeSlot1: t}))} className={`px-3 py-2 mr-2 rounded border ${cook.TimeSlot1 === t ? "bg-black border-black" : "bg-white border-gray-200"}`}>
                            <Text className={`text-[10px] ${cook.TimeSlot1 === t ? "text-white" : "text-gray-600"}`}>{t}</Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>

                {cook.FrequencyPerDay === "Twice" && (
                    <>
                        <Text className="text-xs font-bold mb-2 text-gray-600">Slot 2 (Second Meal)</Text>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                            {["13:00-15:00", "20:00-22:00"].map(t => (
                                <TouchableOpacity key={t} onPress={() => setCook(p => ({...p, TimeSlot2: t}))} className={`px-3 py-2 mr-2 rounded border ${cook.TimeSlot2 === t ? "bg-black border-black" : "bg-white border-gray-200"}`}>
                                    <Text className={`text-[10px] ${cook.TimeSlot2 === t ? "text-white" : "text-gray-600"}`}>{t}</Text>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>
                    </>
                )}
            </View>
        )}

        {/* BARTAN */}
        {services.bartan && (
            <View className="border border-gray-200 rounded-xl p-4 mb-4 bg-gray-50">
                <Text className="font-bold text-blue-700 mb-3 text-base">🍽️ Bartan Details</Text>
                
                <TouchableOpacity onPress={() => setBartan(p => ({...p, enabled: !p.enabled}))} className="flex-row items-center mb-3">
                    <View className={`w-4 h-4 border mr-2 items-center justify-center rounded ${bartan.enabled ? "bg-blue-600 border-blue-600" : "bg-white border-gray-300"}`}>
                        {bartan.enabled && <Text className="text-white text-[10px]">✓</Text>}
                    </View>
                    <Text className="text-xs text-gray-700">Enable Service</Text>
                </TouchableOpacity>

                <View className="flex-row gap-2 mb-4">
                    <TouchableOpacity onPress={() => setBartan(p => ({...p, mode: "MealsOnly"}))} className={`flex-1 p-2 border rounded items-center ${bartan.mode === "MealsOnly" ? "bg-blue-100 border-blue-500" : "bg-white border-gray-200"}`}>
                        <Text className="text-[10px] font-bold">Meals Only</Text>
                    </TouchableOpacity>
                    <TouchableOpacity onPress={() => setBartan(p => ({...p, mode: "IncludeExtra"}))} className={`flex-1 p-2 border rounded items-center ${bartan.mode === "IncludeExtra" ? "bg-blue-100 border-blue-500" : "bg-white border-gray-200"}`}>
                        <Text className="text-[10px] font-bold">Include Extra</Text>
                    </TouchableOpacity>
                </View>

                {bartan.mode === "IncludeExtra" && (
                    <View className="mt-2 flex-row items-center">
                        <Text className="text-xs mr-2">Extra Count:</Text>
                        <TextInput value={String(bartan.AmountOfBartan)} onChangeText={v => setBartan(p => ({...p, AmountOfBartan: v}))} keyboardType="numeric" className="bg-gray-50 border border-gray-200 p-1 w-16 text-center rounded text-xs font-bold" />
                    </View>
                )}

                {/* --- CUSTOM PLAN: BARTAN FREQUENCY TOGGLES (Synced with Web) --- */}
                {common.WhichPlan === "Custom" && !services.cook && (
                    <View>
                        <Text className="text-xs font-bold mb-2 text-gray-600">Frequency</Text>
                        <View className="flex-row gap-2 mb-3">
                            {["Once", "Twice"].map(f => (
                                <TouchableOpacity key={f} onPress={() => setBartan(p => ({...p, FrequencyPerDay: f}))} className={`px-3 py-1 rounded border ${bartan.FrequencyPerDay === f ? "bg-blue-200 border-blue-600" : "bg-white border-gray-200"}`}>
                                    <Text className="text-xs font-bold">{f}</Text>
                                </TouchableOpacity>
                            ))}
                        </View>
                        <Text className="text-xs font-bold mb-2 text-gray-600">Select Slot 1</Text>
                        <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-2">
                            {["09:00-11:00", "11:00-13:00", "18:00-20:00"].map(t => (
                                <TouchableOpacity key={t} onPress={() => setBartan(p => ({...p, TimeSlot1: t}))} className={`px-3 py-1 mr-2 rounded border ${bartan.TimeSlot1 === t ? "bg-black border-black" : "bg-white border-gray-200"}`}>
                                    <Text className={`text-[10px] ${bartan.TimeSlot1 === t ? "text-white" : "text-gray-600"}`}>{t}</Text>
                                </TouchableOpacity>
                            ))}
                        </ScrollView>
                    </View>
                )}
                {services.cook && (
                    <Text className="text-xs text-gray-500 italic mt-2">Frequency matches Cook ({cook.FrequencyPerDay})</Text>
                )}
            </View>
        )}

        {/* JHADU */}
        {services.jhaduPocha && (
            <View className="border border-gray-200 rounded-xl p-4 mb-4 bg-gray-50">
                <Text className="font-bold text-orange-700 mb-3 text-base">🧹 Jhadu Pocha</Text>
                
                <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-3">
                    {["1BHK", "2BHK", "3BHK", "Custom"].map(t => (
                        <TouchableOpacity key={t} onPress={() => handleFlatSelection(t)} className={`px-3 py-1 mr-2 rounded border ${jhadu.FlatType === t ? "bg-orange-100 border-orange-600" : "border-gray-200"}`}>
                            <Text className="text-xs">{t}</Text>
                        </TouchableOpacity>
                    ))}
                </ScrollView>

                <View className="mb-3">
                    <Text className="text-xs mb-1">Time Slot</Text>
                    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                        {["09-11 AM", "11-01 PM", "04-06 PM"].map(t => (
                            <TouchableOpacity key={t} onPress={() => setJhadu(p => ({...p, JhaduTimeSlot: t}))} className={`px-3 py-1 mr-2 rounded border ${jhadu.JhaduTimeSlot === t ? "bg-black border-black" : "border-gray-200"}`}>
                                <Text className={`text-[10px] ${jhadu.JhaduTimeSlot === t ? "text-white" : "text-gray-600"}`}>{t}</Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                </View>
            </View>
        )}

        {/* TOILET */}
        {services.toilet && (
            <View className="border border-gray-200 rounded-xl p-4 mb-4 bg-gray-50">
                <Text className="font-bold text-teal-700 mb-3 text-base">🚽 Toilet Cleaning</Text>
                <View className="flex-row justify-between items-center mb-3 bg-white p-2 rounded border border-gray-100">
                    <Text className="text-xs font-medium">Number of Toilets</Text>
                    <TextInput value={String(toilet.NoOfToilets)} onChangeText={v => setToilet(p => ({...p, NoOfToilets: v}))} keyboardType="numeric" className="bg-gray-50 border border-gray-200 p-1 w-12 text-center rounded text-xs font-bold" />
                </View>
            </View>
        )}

        {/* 3. PLANS (Moved to Bottom) */}
        <View className="mb-6 mt-4">
            <Text className="font-bold mb-2 text-gray-800">Select Plan</Text>
            <View className="flex-row gap-2">
                {["Standard", "Premium", "Custom"].map(plan => (
                    <TouchableOpacity key={plan} onPress={() => applyPlanDefaults(plan)}
                        className={`flex-1 p-3 rounded-lg border items-center ${common.WhichPlan === plan ? "bg-purple-100 border-purple-600" : "bg-white border-gray-200"}`}>
                        <Text className={`font-bold text-xs ${common.WhichPlan === plan ? "text-purple-700" : "text-gray-600"}`}>{plan}</Text>
                    </TouchableOpacity>
                ))}
            </View>
            <Text className="text-[10px] text-gray-500 mt-2 italic">
                {common.WhichPlan === "Standard" && "Standard: Cook Once, Clean Alt."}
                {common.WhichPlan === "Premium" && "Premium: Cook Twice, Clean Daily."}
                {common.WhichPlan === "Custom" && "Custom: Configure below."}
            </Text>
        </View>

        {/* --- CUSTOM FREQUENCY CONFIG (WEB LOGIC) --- */}
        {common.WhichPlan === "Custom" && (
            <View className="bg-purple-50 p-4 rounded-xl border border-purple-200 mb-6">
               <Text className="font-bold text-purple-800 mb-3 text-xs uppercase tracking-wide">Customize Frequencies</Text>
               
               {/* Jhadu Row */}
               {services.jhaduPocha && (
                   <View className="flex-row justify-between items-center mb-3">
                       <Text className="text-xs font-bold">Jhadu Pocha</Text>
                       <View className="flex-row gap-2">
                           {["Daily", "Alternate"].map(f => (
                               <TouchableOpacity key={f} onPress={() => setJhadu(p => ({...p, JhaduFrequency: f}))} className={`px-2 py-1 rounded border ${jhadu.JhaduFrequency === f ? "bg-purple-200 border-purple-600" : "bg-white border-gray-200"}`}>
                                   <Text className="text-[10px]">{f}</Text>
                               </TouchableOpacity>
                           ))}
                       </View>
                   </View>
               )}

               {/* Toilet Row */}
               {services.toilet && (
                   <View className="flex-row justify-between items-center mb-3">
                       <Text className="text-xs font-bold">Toilet</Text>
                       <View className="flex-row gap-2">
                           {["Twice", "Thrice"].map(f => (
                               <TouchableOpacity key={f} onPress={() => setToilet(p => ({...p, FrequencyPerWeek: f}))} className={`px-2 py-1 rounded border ${toilet.FrequencyPerWeek === f ? "bg-teal-200 border-teal-600" : "bg-white border-gray-200"}`}>
                                   <Text className="text-[10px]">{f}/Wk</Text>
                               </TouchableOpacity>
                           ))}
                       </View>
                   </View>
               )}

               {/* Bartan Row (Syncs with Cook) */}
               {services.bartan && (
                   <View className="flex-row justify-between items-center">
                       <Text className="text-xs font-bold">Bartan/Cook</Text>
                       <View className="flex-row gap-2">
                           {["Once", "Twice"].map(f => (
                               <TouchableOpacity key={f} onPress={() => {
                                   setBartan(p => ({...p, FrequencyPerDay: f}));
                                   if(services.cook) setCook(p => ({...p, FrequencyPerDay: f}));
                               }} className={`px-2 py-1 rounded border ${bartan.FrequencyPerDay === f ? "bg-blue-200 border-blue-600" : "bg-white border-gray-200"}`}>
                                   <Text className="text-[10px]">{f}</Text>
                               </TouchableOpacity>
                           ))}
                       </View>
                   </View>
               )}
            </View>
        )}

        {/* ADDRESS */}
        <Text className="font-bold mb-2 text-gray-800">Address</Text>
        <TextInput 
            value={common.address} 
            onChangeText={v => setCommon(p => ({...p, address: v}))} 
            placeholder="Enter full address" 
            className="bg-gray-50 p-3 rounded-lg border border-gray-200 text-sm mb-6"
        />

        {/* DATE MODAL */}
        <Text className="font-bold mb-2 text-gray-800">Start Date</Text>
        <TouchableOpacity onPress={() => setDateModalVisible(true)} className="flex-row items-center bg-gray-50 p-3 rounded-lg mb-6 border border-gray-200">
            <CalendarDaysIcon size={20} color="gray" />
            <Text className="ml-2 text-sm text-gray-800 font-bold">{common.Date.toDateString()}</Text>
        </TouchableOpacity>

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
                        const isSelected = d.toDateString() === common.Date.toDateString();
                        return (
                            <TouchableOpacity key={day} onPress={() => { setCommon(p => ({...p, Date: d})); setDateModalVisible(false); }} 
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