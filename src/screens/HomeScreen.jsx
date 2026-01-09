import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  Image,
  TouchableOpacity,
  Dimensions,
  Modal,
  StatusBar as RNStatusBar,
  Platform
} from "react-native";
import { SafeAreaView, useSafeAreaInsets } from "react-native-safe-area-context";
import { useNavigation } from "@react-navigation/native";
import { 
  ChevronDownIcon, 
  StarIcon, 
  Bars3Icon, 
  XMarkIcon, 
} from "react-native-heroicons/solid";
import Navbar from '../components/Navbar';


// --- 1. VW SCALING UTILITY ---
const { width } = Dimensions.get("window");
const vw = (number) => width * (number / 100);

export default function HomeScreen() {
  const navigation = useNavigation();
  const [menuOpen, setMenuOpen] = useState(false);
  
  // Safe Area for iPhone Notch
  const insets = useSafeAreaInsets(); 
  const navbarHeight = vw(16) + insets.top; // Dynamic height based on device

  const goTo = (screen) => {
    setMenuOpen(false);
    navigation.navigate(screen);
  };

  return (
    <View className="flex-1 bg-white">
      {/* Status Bar Control */}
      <RNStatusBar barStyle="light-content" backgroundColor="black" />

      <Navbar />

      {/* --- SIDEBAR MENU --- */}
      <Modal visible={menuOpen} transparent animationType="fade">
        <View style={{ flex: 1, flexDirection: 'row' }}>
          <TouchableOpacity 
            style={{ width: '30%', backgroundColor: 'rgba(0,0,0,0.5)' }} 
            onPress={() => setMenuOpen(false)} 
          />
          <View style={{ width: '70%', backgroundColor: 'black', padding: vw(8), paddingTop: insets.top + vw(4) }}>
            <TouchableOpacity onPress={() => setMenuOpen(false)} style={{ alignSelf: 'flex-end', marginBottom: vw(10) }}>
              <XMarkIcon size={vw(9)} color="white" />
            </TouchableOpacity>
            <View style={{ gap: vw(6) }}>
              <MenuLink text="Services" onPress={() => setMenuOpen(false)} />
              <MenuLink text="Bookings" onPress={() => goTo('Bookings')} />
              <MenuLink text="About Us" onPress={() => setMenuOpen(false)} />
                <MenuLink text="Contact Us" onPress={() => goTo("ContactUs")} />
              <View style={{ marginTop: vw(10), gap: vw(4) }}>
                <TouchableOpacity style={{ backgroundColor: '#1f2937', paddingVertical: vw(3), borderRadius: 8 }}>
                  <Text style={{ color: 'white', textAlign: 'center', fontSize: vw(4) }}>Sign In</Text>
                </TouchableOpacity>
                <TouchableOpacity style={{ backgroundColor: '#8956FF', paddingVertical: vw(3), borderRadius: 8 }}>
                  <Text style={{ color: 'white', textAlign: 'center', fontSize: vw(4) }}>Login</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </View>
      </Modal>

      {/* --- MAIN CONTENT --- */}
      <ScrollView 
        contentContainerStyle={{ paddingTop: navbarHeight }} // Push content down
        showsVerticalScrollIndicator={false}
      >
        
        {/* --- HERO SECTION --- */}
        <View style={{ marginTop: vw(7), paddingHorizontal: vw(10) }}>
          <Text style={{ fontSize: vw(8.4), fontWeight: "bold", color: "black", lineHeight: vw(10) }}>
            Skilled Worker at{"\n"}Your Doorstep
          </Text>
          <Text style={{ marginTop: vw(1), fontSize: vw(4.3), color: "black", lineHeight: vw(6) }}>
            India's Best{"\n"}Blue collar Jobs{"\n"}Marketplace
          </Text>

          <View style={{ marginTop: vw(5), flexDirection: 'row', flexWrap: 'wrap', gap: vw(2) }}>
            {suggestionsData.map((item, idx) => (
              <SuggestionCard key={idx} item={item} onPress={() => item.to && goTo(item.to)} />
            ))}
          </View>

          <Text style={{ marginTop: vw(10), alignSelf: 'center', fontSize: vw(4) }}>Book Now</Text>
          <View style={{ alignSelf: 'center', marginTop: vw(2) }} className="animate-bounce">
            <ChevronDownIcon size={vw(9)} color="#4b5563" />
          </View>
        </View>

        {/* --- OUR SERVICES (Improved Size) --- */}
        <Text style={{ marginTop: vw(8), marginLeft: vw(4), fontSize: vw(6), fontWeight: "600", color: "black" }}>
          Our Services
        </Text>
        <Text style={{ marginTop: vw(2), marginLeft: vw(4), fontSize: vw(5), fontWeight: "500", color: "gray" }}>
          HouseHold Workers
        </Text>

        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginTop: vw(4), paddingLeft: vw(4) }}>
          <ServiceCardBig name="Jhadu Pocha" image={require("../../assets/JhaduPocha.jpg")} onPress={() => goTo("JhaduPocha")} />
          <ServiceCardBig name="Cook" image={require("../../assets/cook.png")} onPress={() => goTo("Cook")} />
          <ServiceCardBig name="Bartan" image={require("../../assets/bartan.jpg")} onPress={() => goTo("Bartan")} />
          <ServiceCardBig name="All Rounder" image={require("../../assets/allRounder.jpg")} onPress={() => goTo("AllRounder")} />
          <View style={{ width: vw(8) }} />
        </ScrollView>

        {/* --- WHY CHOOSE US (Complete Points) --- */}
        <Text style={{ marginTop: vw(20), marginLeft: vw(4), fontSize: vw(6), color: "rgba(0,0,0,0.7)", fontWeight: "500" }}>
          Why Choose Us
        </Text>
        <View style={{ marginTop: vw(4), alignItems: 'center' }}>
          <WhyUsCard title="Professional Workers" desc="We provide skilled, punctual, and trained workers for every job." />
          <WhyUsCard title="Affordable Price" desc="Our pricing is designed to suit middle and lower-middle class families." />
          <WhyUsCard title="Convenience First" desc="Book workers easily through our platform in just a few steps." />
          <WhyUsCard title="No Fear of Theft" desc="All our workers are verified with background checks and ID proof." />
           <WhyUsCard title="All your Workers Need Under One Roof" desc="From cleaning to cooking to repairs—we cover it all."/>
          <WhyUsCard title="Strong Customer Relationships" desc="We believe in building more than just transactions."/>
        </View>

        {/* --- ABOUT US (Full Text) --- */}
        <Text style={{ marginTop: vw(18), marginLeft: vw(4), fontSize: vw(6), color: "rgba(0,0,0,0.7)", fontWeight: "500" }}>
          About Us
        </Text>
        <View style={{ 
          marginTop: vw(2), width: vw(90), alignSelf: 'center', 
          backgroundColor: 'white', borderRadius: 12, padding: vw(6), paddingVertical: vw(10),
          shadowColor: "#000", shadowOffset: {width: 0, height: 2}, shadowOpacity: 0.1, elevation: 4
        }}>
          <Text style={{ position: 'absolute', top: vw(4), left: vw(4), fontSize: vw(10), color: '#e5e7eb', fontFamily: 'serif' }}>"</Text>
          <Text style={{ fontSize: vw(4), color: '#374151', lineHeight: vw(6), textAlign: 'justify' }}>
At our core, we believe that quality help at home shouldn't be a luxury. Our platform was built to solve a problem faced by millions of urban households—finding trustworthy, professional workers without the stress, overpricing, or endless searching. We're starting where the need is greatest: in middle and lower-middle-class homes, where people often struggle to find reliable help for essential daily tasks. From cleaning and cooking to household repairs and caregiving, we bring all types of workers under one roof, ensuring convenience, safety, and affordability. But we’re more than just a service. We’re a people-first platform that values long-term relationships, not just one-time tasks. Our team is dedicated to making sure every worker is verified, every customer is heard, and every issue is resolved fast—because your home deserves care, and your time deserves respect.            {"\n\n"}
We’re on a mission to make everyday life easier, safer, and more organized—one household at a time.          </Text>
          <Text style={{ position: 'absolute', bottom: vw(-4), right: vw(4), fontSize: vw(10), color: '#e5e7eb', fontFamily: 'serif' }}>"</Text>
        </View>

        {/* --- TRUST BADGES --- */}
        <View style={{ marginTop: vw(12), borderTopWidth: 1, borderColor: '#f3f4f6', paddingVertical: vw(8), alignItems: 'center' }}>
          <Text style={{ fontSize: vw(3), color: '#9ca3af', fontWeight: 'bold', textTransform: 'uppercase', marginBottom: vw(4) }}>
            Registered & Recognized By
          </Text>
          <View style={{ flexDirection: 'row', gap: vw(8), alignItems: 'center' }}>
            <Image 
              source={{ uri: "https://cpimg.tistatic.com/8209356/b/1/msme-certificate-service.jpg" }} 
              style={{ height: vw(20), width: vw(20) }} resizeMode="contain" 
            />
            <Image 
              source={{ uri: "https://www.uxdt.nic.in/wp-content/uploads/2020/06/Startup-India_Preview.png" }} 
              style={{ height: vw(35), width: vw(35) }} resizeMode="contain" 
            />
          </View>
        </View>

        {/* --- COMING SOON --- */}
        <Text style={{ marginTop: vw(16), marginLeft: vw(4), fontSize: vw(6), color: "rgba(0,0,0,0.7)", fontWeight: "500" }}>
          Coming soon
        </Text>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: vw(3), marginTop: vw(4) }}>
          <ArrivalCard name="Chef" desc="Expert dishes." image={require("../../assets/chef2.jpg")} />
          <ArrivalCard name="Waiter" desc="Pro service." image={require("../../assets/waiter.jpg")} />
          <ArrivalCard name="Repair" desc="Quick fixes." image={require("../../assets/repair.jpg")} />
          <ArrivalCard name="Barber" desc="Sharp cuts." image={require("../../assets/barber.avif")} />
        <ArrivalCard name="car clean" desc="Sparkling clean cars, inside and out." image={require("../../assets/carClean.webp")}/>
        <ArrivalCard name="manicure & padicure" desc="Pampering hands and feet for a polished look." image={require("../../assets/manipadi.jpg")}/>

        </View>

        {/* --- LOCATIONS --- */}
        <Text style={{ marginTop: vw(16), marginLeft: vw(4), fontSize: vw(6), color: "rgba(0,0,0,0.7)", fontWeight: "500" }}>
          Locations
        </Text>
        <View style={{ marginTop: vw(4), marginBottom: vw(12), alignItems: 'center' }}>
          <View style={{ width: vw(45), height: vw(50), backgroundColor: 'white', borderRadius: 8, borderWidth: 1, borderColor: '#e5e7eb', alignItems: 'center', padding: vw(2) }}>
            <Image source={require("../../assets/Jaipur.jpg")} style={{ width: '100%', height: '75%', borderRadius: 6 }} resizeMode="cover" />
            <Text style={{ marginTop: vw(3), fontSize: vw(4.5), color: '#1f2937', fontWeight: '500' }}>Jaipur</Text>
          </View>
        </View>

        {/* --- FOOTER (All FAQs Included) --- */}
        <View style={{ backgroundColor: 'black', paddingVertical: vw(10), paddingHorizontal: vw(5) }}>
          <Text style={{ color: 'white', fontSize: vw(5.5), fontWeight: 'bold', textAlign: 'center', marginBottom: vw(6) }}>
            Frequently Asked Questions
          </Text>
          <View style={{ gap: vw(4) }}>
             <FAQItem q="How do I book a worker?" a="Just select the service, choose your plan (Monthly/Trial), and book in less than a minute." />
             <FAQItem q="Are workers verified?" a="Yes, all workers go through rigorous ID and background checks before joining UrbanLite." />
             <FAQItem q="What if the worker is absent?" a="We provide immediate replacements or adjust the salary for the days missed." />
             <FAQItem q="Can I change my worker?" a="Yes, if you are not satisfied, you can request a replacement via the support section." />
          </View>

          <View style={{ borderTopWidth: 1, borderColor: '#374151', marginTop: vw(8), paddingTop: vw(6), gap: vw(3) }}>
            <Text style={{ color: '#d1d5db', fontSize: vw(3.8) }}>Terms and Conditions</Text>
            <Text style={{ color: '#d1d5db', fontSize: vw(3.8) }}>Refunds and Cancellation Policy</Text>
            <Text style={{ color: '#d1d5db', fontSize: vw(3.8) }}>Privacy Policy</Text>
          </View>

          <Text style={{ color: '#6b7280', textAlign: 'center', fontSize: vw(3), marginTop: vw(8) }}>
            © {new Date().getFullYear()} UrbanLite. All rights reserved.
          </Text>
        </View>

      </ScrollView>
    </View>
  );
}

// --- SUB COMPONENTS ---

const MenuLink = ({ text, onPress }) => (
  <TouchableOpacity onPress={onPress}>
    <Text style={{ color: 'white', fontSize: vw(5), fontWeight: '500' }}>{text}</Text>
  </TouchableOpacity>
);

const SuggestionCard = ({ item, onPress }) => (
  <TouchableOpacity 
    onPress={onPress} disabled={!item.available}
    style={{ 
      width: vw(20), height: vw(28), backgroundColor: 'white', borderRadius: 8, 
      alignItems: 'center', justifyContent: 'center', padding: vw(1),
      shadowColor: "#000", shadowOpacity: 0.05, elevation: 2, borderWidth: 1, borderColor: '#f3f4f6',
      opacity: item.available ? 1 : 0.6
    }}
  >
    <Image source={item.image} style={{ width: vw(12), height: vw(12), borderRadius: 999, marginBottom: vw(2) }} />
    <Text style={{ fontSize: vw(3.2), textAlign: 'center', color: '#374151', lineHeight: vw(4) }}>{item.name}</Text>
  </TouchableOpacity>
);

// Increased Size for Better Visuals
const ServiceCardBig = ({ name, image, onPress }) => (
  <TouchableOpacity 
    onPress={onPress}
    style={{ 
      width: vw(85), height: vw(100), marginRight: vw(5), backgroundColor: 'white', // Taller height
      borderRadius: 16, overflow: 'hidden', borderWidth: 1, borderColor: '#f3f4f6',
      shadowColor: "#000", shadowOpacity: 0.1, elevation: 4
    }}
  >
    <View style={{ height: '55%' }}>
      <Image source={image} style={{ width: '100%', height: '100%' }} resizeMode="cover" />
    </View>
    <View style={{ padding: vw(5), height: '45%', justifyContent: 'space-between' }}>
      <View>
        <Text style={{ fontSize: vw(6.5), fontWeight: 'bold', color: '#1f2937' }}>{name}</Text>
        <Text style={{ fontSize: vw(3.5), color: '#4b5563', marginTop: vw(1), fontStyle: 'italic' }}>
          "Very professional and punctual service. Highly recommended!"
        </Text>
      </View>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', backgroundColor: '#f0fdf4', padding: vw(1), borderRadius: 4 }}>
          <StarIcon size={vw(4)} color="#16a34a" />
          <Text style={{ fontSize: vw(3.5), color: '#15803d', fontWeight: 'bold', marginLeft: 4 }}>4.8</Text>
        </View>
        <Text style={{ fontSize: vw(3.5), color: 'black', fontWeight: 'bold', textDecorationLine: 'underline' }}>Book Now</Text>
      </View>
    </View>
  </TouchableOpacity>
);

const WhyUsCard = ({ title, desc }) => (
  <View style={{ 
    width: vw(90), backgroundColor: 'white', borderRadius: 8, padding: vw(4), marginBottom: vw(3),
    shadowColor: "#000", shadowOpacity: 0.05, elevation: 1, borderWidth: 1, borderColor: '#f3f4f6'
  }}>
    <View style={{ flexDirection: 'row', gap: vw(4) }}>
      <View style={{ backgroundColor: '#eff6ff', padding: vw(2), borderRadius: 999, height: vw(10), width: vw(10), alignItems: 'center', justifyContent: 'center' }}>
        <StarIcon size={vw(5)} color="#2563eb" />
      </View>
      <View style={{ flex: 1 }}>
        <Text style={{ fontSize: vw(4.2), fontWeight: '600', color: '#111827' }}>{title}</Text>
        <Text style={{ fontSize: vw(3.5), color: '#6b7280', marginTop: 2, lineHeight: vw(5) }}>{desc}</Text>
      </View>
    </View>
  </View>
);

const ArrivalCard = ({ name, desc, image }) => (
  <View style={{ width: vw(44), height: vw(60), backgroundColor: 'white', borderRadius: 10, overflow: 'hidden', elevation: 2, borderWidth: 1, borderColor: '#f3f4f6', marginBottom: vw(2) }}>
    <Image source={image} style={{ width: '100%', height: '70%' }} resizeMode="cover" />
    <View style={{ padding: vw(3), justifyContent: 'center', height: '30%' }}>
      <Text style={{ fontSize: vw(4), fontWeight: 'bold', textTransform: 'capitalize' }}>{name}</Text>
      <Text style={{ fontSize: vw(3), color: '#6b7280' }}>{desc}</Text>
    </View>
  </View>
);

const FAQItem = ({ q, a }) => (
  <View style={{ backgroundColor: '#1f2937', padding: vw(4), borderRadius: 8 }}>
    <Text style={{ color: 'white', fontWeight: 'bold', fontSize: vw(4) }}>{q}</Text>
    <Text style={{ color: '#9ca3af', fontSize: vw(3.5), marginTop: vw(2), lineHeight: vw(5) }}>{a}</Text>
  </View>
);

// --- DATA ---
const suggestionsData = [
  { name: "Jhadu Pocha", image: require("../../assets/JhaduPocha.jpg"), available: true, to: "JhaduPocha" },
  { name: "Cook", image: require("../../assets/cook.png"), available: true, to: "Cook" },
  { name: "Bartan", image: require("../../assets/bartan.jpg"), available: true, to: "Bartan" },
  { name: "All Rounder", image: require("../../assets/allRounder.jpg"), available: true, to: "AllRounder" },
  { name: "Chef", image: require("../../assets/chef2.jpg"), available: false },
  { name: "Waiter", image: require("../../assets/waiter.jpg"), available: false },
  { name: "Repair", image: require("../../assets/repair.jpg"), available: false },
  { name: "Barber", image: require("../../assets/barber.avif"), available: false },
];