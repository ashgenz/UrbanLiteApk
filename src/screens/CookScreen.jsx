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
import { ChevronLeftIcon, CalendarDaysIcon, ClockIcon, SparklesIcon } from "react-native-heroicons/solid";
import axios from "axios";
import { AuthContext } from "../context/AuthContext";

// --- VW SCALING ---
const { width } = Dimensions.get("window");
const vw = (number) => width * (number / 100);

// ✅ Backend URL
const API_BASE = "https://urbanlite-backends.onrender.com";

export default function CookScreen() {
  const navigation = useNavigation();
  const { userToken } = useContext(AuthContext);

  const [loading, setLoading] = useState(false);
  const [dateModalVisible, setDateModalVisible] = useState(false);
  
  // --- FORM STATE ---
  const [serviceType, setServiceType] = useState("Monthly"); // "Monthly" | "Trial Feast"
  const [frequency, setFrequency] = useState("Once a day"); 
  const [peopleCategory, setPeopleCategory] = useState(1); 
  const [exactPeople, setExactPeople] = useState("4");
  const [duration, setDuration] = useState(1);
  
  // Add-ons (Monthly Only)
  const [includeNaashta, setIncludeNaashta] = useState(false);
  const [includeBartan, setIncludeBartan] = useState(false);
  
  // Slots & Date
  const [timeSlot1, setTimeSlot1] = useState("");
  const [timeSlot2, setTimeSlot2] = useState("");
  const [startDate, setStartDate] = useState(new Date());
  const [address, setAddress] = useState("");

  // --- LOGIC: DURATION ESTIMATE ---
  const durationEstimate = useMemo(() => {
    if (serviceType === "Trial Feast") return "60-90 Mins";
    const numPeople = peopleCategory >= 4 ? parseInt(exactPeople) || 4 : peopleCategory;
    if (frequency === "Twice a day") return `${60 + (numPeople * 10)}-${90 + (numPeople * 10)} Mins`;
    return `${45 + (numPeople * 10)}-${60 + (numPeople * 10)} Mins`;
  }, [peopleCategory, exactPeople, frequency, serviceType]);

  // --- LOGIC: PRICE CALCULATION ---
 const estimatedPrice = useMemo(() => {
  // 1. TRIAL FEAST FIXED PRICE
  if (serviceType === "Trial Feast") return 249;

  // 2. MONTHLY CALCULATION
  let monthlyCookPrice = 0;
  const people = peopleCategory >= 4 ? Number(exactPeople) || 4 : peopleCategory;

  // Food Tiers (Twice a day base)
  const foodTiers = { p1: 2400, p2: 3600, p3: 4600, bulk: 1400 };
  if (people === 1) monthlyCookPrice += foodTiers.p1;
  else if (people === 2) monthlyCookPrice += foodTiers.p2;
  else if (people === 3) monthlyCookPrice += foodTiers.p3;
  else monthlyCookPrice += people * foodTiers.bulk;

  // Naashta Tiers
  if (includeNaashta) {
    const bfTiers = { p1: 800, p2: 1050, p3: 1300, bulk: 425 };
    if (people === 1) monthlyCookPrice += bfTiers.p1;
    else if (people === 2) monthlyCookPrice += bfTiers.p2;
    else if (people === 3) monthlyCookPrice += bfTiers.p3;
    else monthlyCookPrice += people * bfTiers.bulk;
  }

  // Bartan Tiers (Inside Cook)
  if (includeBartan) {
    const bTiers = { p1: 270, p2: 400, p3: 540, bulk: 170 };
    if (people === 1) monthlyCookPrice += bTiers.p1;
    else if (people === 2) monthlyCookPrice += bTiers.p2;
    else if (people === 3) monthlyCookPrice += bTiers.p3;
    else monthlyCookPrice += people * bTiers.bulk;
  }

  // Frequency reduction: Backend rule says Once = 0.6 multiplier
  if (frequency === "Once a day") {
    monthlyCookPrice *= 0.6;
  }

  return Math.round(monthlyCookPrice * duration);
}, [peopleCategory, exactPeople, frequency, includeNaashta, includeBartan, duration, serviceType]);
  // --- SUBMIT ---
const handleSubmit = async () => {
  if (!userToken) return Alert.alert("Login Required", "Please log in.");
  if (!address) return Alert.alert("Missing Info", "Enter address.");
  if (!timeSlot1) return Alert.alert("Missing Info", "Select time slot.");

  const numPeople = peopleCategory >= 4 ? parseInt(exactPeople) : peopleCategory;
  const isTrial = serviceType === "Trial Feast";

  const payload = {
    WorkName: "Cook Service",
    MonthlyOrOneTime: isTrial ? "Trial Feast" : "Monthly",
    Months: duration,
    Date: startDate.toISOString(),
    address: address,
    services: [
      {
        WorkName: "Cook Service",
        // Backend expects "Once" or "Twice"
        FrequencyPerDay: isTrial ? "Once" : (frequency === "Twice a day" ? "Twice" : "Once"),
        NoOfPeople: numPeople,
        IncludeNaashta: isTrial ? false : includeNaashta,
        IncludeBartan: isTrial ? false : includeBartan,
        TimeSlot1: timeSlot1,
        TimeSlot2: timeSlot2,
      }
    ]
  };

  try {
    setLoading(true);
    await axios.post(`${API_BASE}/api/user/book`, payload, {
      headers: { Authorization: `Bearer ${userToken}` }
    });
    Alert.alert("Success", "Cook booked successfully!");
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
        <Text className="text-lg font-bold">Cook Service</Text>
      </View>

      <ScrollView contentContainerStyle={{ padding: vw(5), paddingBottom: 150 }}>
        
        {/* HERO IMAGE */}
        <Image 
            source={require("../../assets/cook.png")} 
            style={{ width: '100%', height: vw(45), borderRadius: 12, marginBottom: vw(4) }} 
            resizeMode="cover"
        />

        {/* HERO TITLE & RATING */}
        <View className="flex-row justify-between items-start mb-2">
            <View>
                <Text style={{ fontSize: vw(5.5), fontWeight: 'bold' }}>Domestic Cook</Text>
                <Text style={{ fontSize: vw(3.5), color: 'gray' }}>Hygienic • Multicuisine • Verified</Text>
            </View>
            <View className="bg-green-100 px-3 py-1 rounded-full">
                <Text className="text-green-700 font-bold text-xs">★ 4.7</Text>
            </View>
        </View>

        {/* TIME ESTIMATE BADGE */}
        <View className="flex-row items-center mb-6">
            <ClockIcon size={16} color="#2563eb" />
            <Text className="ml-2 text-blue-800 text-xs font-medium">Takes approx {durationEstimate}</Text>
        </View>
        
        {/* 1. SERVICE TABS */}
        <View className="flex-row bg-gray-100 p-1 rounded-lg mb-6">
          {["Monthly", "Trial Feast"].map((type) => (
            <TouchableOpacity 
              key={type} 
              onPress={() => setServiceType(type)}
              className={`flex-1 py-2 rounded-md items-center flex-row justify-center ${serviceType === type ? "bg-white shadow-sm" : ""}`}
            >
              <Text className={`font-bold text-sm ${serviceType === type ? "text-black" : "text-gray-500"}`}>
                {type}
              </Text>
              {type === "Trial Feast" && (
                <View className="bg-yellow-400 px-1.5 rounded-full ml-1">
                  <Text className="text-[9px] font-bold text-black">TRY</Text>
                </View>
              )}
            </TouchableOpacity>
          ))}
        </View>

        {/* ============================= */}
        {/* === TRIAL FEAST VIEW === */}
        {/* ============================= */}
        {serviceType === "Trial Feast" && (
          <View>
             {/* YELLOW INFO BOX */}
             <View className="bg-yellow-50 border border-yellow-400 p-4 rounded-xl mb-6">
                <View className="flex-row items-center mb-2">
                   <SparklesIcon size={16} color="#d97706" />
                   <Text className="font-bold text-gray-800 text-sm ml-2">2-Day Trial Pack (₹249)</Text>
                </View>
                <View className="ml-2 gap-1">
                   <Text className="text-gray-700 text-xs leading-5">
                      • <Text className="font-bold">2 Consecutive Dinners:</Text> Cook visits today & tomorrow
                   </Text>
                   <Text className="text-gray-700 text-xs leading-5">
                      • <Text className="font-bold">Ingredients:</Text> You provide Atta, Veggies & Oil.
                   </Text>
                </View>
             </View>

             {/* TRIAL: TIME SLOT */}
             <Text style={{ fontSize: vw(4), fontWeight: '600', marginBottom: vw(2) }}>Select Time Slot for first meal</Text>
             <View className="flex-row flex-wrap gap-2 mb-6">
                {["07:00 PM", "08:00 PM", "09:00 PM"].map(time => (
                    <TouchableOpacity key={time} onPress={() => setTimeSlot1(time)} 
                      className={`px-4 py-2 rounded-lg border ${timeSlot1 === time ? "bg-purple-100 border-purple-600" : "bg-white border-gray-200"}`}>
                      <Text className={`text-xs ${timeSlot1 === time ? "text-purple-700 font-bold" : "text-gray-600"}`}>{time}</Text>
                    </TouchableOpacity>
                ))}
             </View>

             {/* TRIAL: DATE */}
             <Text style={{ fontSize: vw(4), fontWeight: '600', marginBottom: vw(2) }}>Date</Text>
             <TouchableOpacity 
                  onPress={() => setDateModalVisible(true)}
                  className="flex-row items-center bg-gray-50 p-3 rounded-lg mb-6 border border-gray-200"
              >
                  <CalendarDaysIcon size={20} color="#4b5563" />
                  <Text className="ml-3 text-sm text-gray-800 font-medium">{startDate.toDateString()}</Text>
              </TouchableOpacity>

              {/* TRIAL: LOCATION */}
              <Text style={{ fontSize: vw(4), fontWeight: '600', marginBottom: vw(2) }}>Confirm Location</Text>
              <TextInput 
                  value={address} 
                  onChangeText={setAddress} 
                  placeholder="Enter address" 
                  className="bg-gray-50 p-3 rounded-lg border border-gray-200 text-sm mb-2"
              />
          </View>
        )}


        {/* ============================= */}
        {/* === MONTHLY VIEW === */}
        {/* ============================= */}
        <Text style={{ fontSize: vw(4), fontWeight: '600', marginBottom: vw(2) }}>Duration (Months)</Text>
  <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-6">
      {[1,3].map(m => (
          <TouchableOpacity key={m} onPress={() => setDuration(m)} 
              style={{ 
                  width: vw(14), 
                  height: vw(14), 
                  alignItems: 'center', 
                  justifyContent: 'center', 
                  marginRight: vw(2), 
                  borderRadius: 10, 
                  backgroundColor: duration === m ? 'black' : '#f3f4f6' 
              }}>
              <Text style={{ color: duration === m ? 'white' : 'black', fontWeight: 'bold' }}>{m}</Text>
              <Text style={{ color: duration === m ? '#d1d5db' : '#6b7280', fontSize: 10 }}>Mo</Text>
          </TouchableOpacity>
      ))}
  </ScrollView>

        {serviceType === "Monthly" && (
          <View>
            {/* FREQUENCY */}
            <Text style={{ fontSize: vw(4), fontWeight: '600', marginBottom: vw(2) }}>Frequency per Day</Text>
            <View className="flex-row gap-2 mb-4">
              {["Once a day", "Twice a day"].map((freq) => (
                <TouchableOpacity 
                  key={freq}
                  onPress={() => setFrequency(freq)}
                  className={`flex-1 py-2 rounded-lg border items-center ${frequency === freq ? "bg-purple-100 border-purple-600" : "bg-gray-50 border-gray-200"}`}
                >
                  <Text className={`font-bold text-xs ${frequency === freq ? "text-purple-700" : "text-gray-600"}`}>{freq}</Text>
                </TouchableOpacity>
              ))}
            </View>

            {/* PEOPLE */}
            <Text style={{ fontSize: vw(4), fontWeight: '600', marginBottom: vw(2) }}>How many people's meals?</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} className="mb-4">
              {[1, 2, 3, 4].map((num) => (
                <TouchableOpacity
                  key={num}
                  onPress={() => setPeopleCategory(num)}
                  className={`mr-2 px-4 py-3 rounded-lg border items-center ${peopleCategory === num ? "bg-black border-black" : "bg-white border-gray-200"}`}
                >
                  <Text className={`font-bold ${peopleCategory === num ? "text-white" : "text-black"}`}>
                    {num === 4 ? "4 or more" : `${num} Person`}
                  </Text>
                  <Text className={`text-[10px] mt-1 ${peopleCategory === num ? "text-gray-300" : "text-purple-700 font-bold"}`}>
                    {num === 1 ? "₹2400" : num === 2 ? "₹3600" : num === 3 ? "₹4600" : "₹5600"}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {peopleCategory === 4 && (
               <View className="mb-4">
                  <Text className="text-gray-500 text-[10px] italic mb-2">(1400 per person - for 4 or more people)</Text>
                  <Text className="text-gray-700 text-xs font-bold mb-1">Enter exact number</Text>
                  <TextInput 
                      value={exactPeople}
                      onChangeText={setExactPeople}
                      keyboardType="numeric"
                      className="bg-gray-50 border border-gray-200 p-2 rounded-lg w-20 font-bold text-black"
                  />
               </View>
            )}



            {/* ADD ONS */}
            <View className="gap-2 mb-6">
              <TouchableOpacity onPress={() => setIncludeNaashta(!includeNaashta)} className="flex-row items-center">
                 <View className={`w-4 h-4 rounded border mr-2 items-center justify-center ${includeNaashta ? "bg-purple-600 border-purple-600" : "border-gray-400"}`}>
                    {includeNaashta && <Text className="text-white text-[8px]">✓</Text>}
                 </View>
                 <Text className="text-gray-700 text-sm">Include Naashta (Breakfast)</Text>
              </TouchableOpacity>

              <TouchableOpacity onPress={() => setIncludeBartan(!includeBartan)} className="flex-row items-center">
                 <View className={`w-4 h-4 rounded border mr-2 items-center justify-center ${includeBartan ? "bg-purple-600 border-purple-600" : "border-gray-400"}`}>
                    {includeBartan && <Text className="text-white text-[8px]">✓</Text>}
                 </View>
                 <Text className="text-gray-700 text-sm">Include Bartan Cleaning</Text>
              </TouchableOpacity>
            </View>

            {/* SLOTS */}
            <Text style={{ fontSize: vw(4), fontWeight: '600', marginBottom: vw(2) }}>Select Time Slot for first meal</Text>
            <View className="flex-row flex-wrap gap-2 mb-4">
               {["07:00 AM", "08:00 AM", "12:00 PM", "01:00 PM"].map(time => (
                  <TouchableOpacity key={time} onPress={() => setTimeSlot1(time)} 
                     className={`px-3 py-2 rounded-lg border ${timeSlot1 === time ? "bg-purple-100 border-purple-600" : "bg-white border-gray-200"}`}>
                     <Text className={`text-xs ${timeSlot1 === time ? "text-purple-700 font-bold" : "text-gray-600"}`}>{time}</Text>
                  </TouchableOpacity>
               ))}
            </View>

            {frequency === "Twice a day" && (
              <>
                <Text style={{ fontSize: vw(4), fontWeight: '600', marginBottom: vw(2) }}>Select Time Slot for second meal</Text>
                <View className="flex-row flex-wrap gap-2 mb-4">
                  {["07:00 PM", "08:00 PM", "09:00 PM"].map(time => (
                      <TouchableOpacity key={time} onPress={() => setTimeSlot2(time)} 
                        className={`px-3 py-2 rounded-lg border ${timeSlot2 === time ? "bg-purple-100 border-purple-600" : "bg-white border-gray-200"}`}>
                        <Text className={`text-xs ${timeSlot2 === time ? "text-purple-700 font-bold" : "text-gray-600"}`}>{time}</Text>
                      </TouchableOpacity>
                  ))}
                </View>
              </>
            )}

            {/* MONTHLY: DATE & LOCATION */}
            <Text style={{ fontSize: vw(4), fontWeight: '600', marginBottom: vw(2) }}>Prebook Start Date</Text>
            <TouchableOpacity onPress={() => setDateModalVisible(true)} className="flex-row items-center bg-gray-50 p-3 rounded-lg mb-4 border border-gray-200">
                <CalendarDaysIcon size={20} color="#4b5563" />
                <Text className="ml-3 text-sm text-gray-800 font-medium">{startDate.toDateString()}</Text>
            </TouchableOpacity>

            <Text style={{ fontSize: vw(4), fontWeight: '600', marginBottom: vw(2) }}>Confirm Location</Text>
            <TextInput 
                value={address} 
                onChangeText={setAddress} 
                placeholder="Enter address" 
                className="bg-gray-50 p-3 rounded-lg border border-gray-200 text-sm mb-6"
            />
          </View>
        )}

        {/* ADJUSTABLE FEE NOTE (Trial Only) */}
        {serviceType === "Trial Feast" && (
           <View className="flex-row items-center bg-orange-50 p-3 rounded-lg border border-orange-100 mt-2">
              <Text className="text-xl mr-2">💰</Text>
              <Text className="text-orange-800 text-[10px] flex-1">
                 <Text className="font-bold">100% ADJUSTABLE:</Text> This fee is adjustable, the 2 meals will be free if you book monthly later.
              </Text>
           </View>
        )}

      </ScrollView>

      {/* FOOTER */}
      <View className="absolute bottom-0 w-full bg-white border-t border-gray-200 p-4 shadow-lg">
        <View className="flex-row justify-between items-center">
            <View>
                <Text className="text-purple-700 font-bold text-lg">Price: ₹{estimatedPrice}</Text>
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