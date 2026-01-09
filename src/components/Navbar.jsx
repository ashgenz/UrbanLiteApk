import React, { useState } from "react";
import { View, Text, TouchableOpacity, Modal, Dimensions, Image } from "react-native";
import { useNavigation } from "@react-navigation/native";
import { Bars3Icon, XMarkIcon } from "react-native-heroicons/solid";
import { useSafeAreaInsets } from "react-native-safe-area-context";

const { width } = Dimensions.get("window");
const vw = (number) => width * (number / 100);

export default function Navbar({ title = "UrbanLite" }) {
  const navigation = useNavigation();
  const [menuOpen, setMenuOpen] = useState(false);
  const insets = useSafeAreaInsets();
  const navbarHeight = vw(16) + insets.top;

  const goTo = (screen) => {
    setMenuOpen(false);
    navigation.navigate(screen);
  };

  return (
    <>
      {/* --- TOP BAR --- */}
      <View 
        style={{ 
          height: navbarHeight, 
          backgroundColor: "black", 
          flexDirection: 'row', 
          alignItems: 'flex-end', 
          justifyContent: 'space-between', 
          paddingHorizontal: vw(5),
          paddingBottom: vw(4),
        }}
        className="absolute top-0 left-0 right-0 z-50 shadow-md"
      >
        <Text style={{ color: "white", fontWeight: "bold", fontSize: vw(6.3) }}>
          {title}
        </Text>
        
        
      </View>

      {/* --- SIDEBAR MENU --- */}
      <Modal visible={menuOpen} transparent animationType="fade">
        <View style={{ flex: 1, flexDirection: 'row' }}>
         
          <View style={{ width: '70%', backgroundColor: 'black', padding: vw(8), paddingTop: insets.top + vw(4) }}>
            <TouchableOpacity onPress={() => setMenuOpen(false)} style={{ alignSelf: 'flex-end', marginBottom: vw(10) }}>
              <XMarkIcon size={vw(9)} color="white" />
            </TouchableOpacity>

            
          </View>
        </View>
      </Modal>
    </>
  );
}

