import React from 'react';
import { View, Text, TouchableOpacity, Image, Share, Clipboard, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { GiftIcon, ClipboardDocumentIcon, ShareIcon } from "react-native-heroicons/solid";

export default function ReferEarnScreen() {
  const referralCode = "URBANLITE20";

  const shareCode = async () => {
    try {
      await Share.share({
        message: `Use my code ${referralCode} to get ₹100 off on your first home service booking on UrbanLite! Download now.`,
      });
    } catch (error) {
      console.log(error.message);
    }
  };

  const copyToClipboard = () => {
    Clipboard.setString(referralCode);
    Alert.alert("Copied!", "Referral code copied to clipboard.");
  };

  return (
    <SafeAreaView className="flex-1 bg-white items-center p-6">
      
      {/* Header */}
      <Text className="text-2xl font-bold text-black mt-4 mb-8">Refer & Earn</Text>

      {/* Hero Image Area */}
      <View className="bg-purple-50 p-8 rounded-full mb-6">
        <GiftIcon size={80} color="#7c3aed" />
      </View>

      {/* Main Text */}
      <Text className="text-xl font-bold text-center text-gray-800 mb-2">
        Invite your friends to UrbanLite!
      </Text>
      <Text className="text-center text-gray-500 mb-8 px-4">
        They get ₹100 off their first booking, and you get ₹100 in your wallet when they book.
      </Text>

      {/* Code Box */}
      <View className="w-full bg-gray-100 rounded-xl p-4 flex-row items-center justify-between border border-dashed border-gray-300 mb-8">
        <View>
            <Text className="text-xs text-gray-500 uppercase font-bold tracking-wider">Your Referral Code</Text>
            <Text className="text-xl font-bold text-black mt-1">{referralCode}</Text>
        </View>
        <TouchableOpacity onPress={copyToClipboard}>
            <ClipboardDocumentIcon size={24} color="#7c3aed" />
        </TouchableOpacity>
      </View>

      {/* Share Button */}
      <TouchableOpacity 
        onPress={shareCode}
        className="w-full bg-purple-600 py-4 rounded-xl flex-row justify-center items-center gap-2 shadow-lg shadow-purple-200"
      >
        <ShareIcon size={20} color="white" />
        <Text className="text-white font-bold text-lg">Share Code</Text>
      </TouchableOpacity>

      {/* T&C Link */}
      <TouchableOpacity className="mt-6">
        <Text className="text-purple-600 underline text-xs">Terms & Conditions Apply</Text>
      </TouchableOpacity>

    </SafeAreaView>
  );
}