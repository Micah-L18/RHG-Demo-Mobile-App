import React from 'react';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { useFonts } from 'expo-font';

import { AppProvider, useApp } from './src/context/AppContext.js';
import { FONT_MODULES, FONTS } from './src/theme.js';

import Header from './src/components/Header.js';
import TabBar from './src/components/TabBar.js';
import Toast from './src/components/Toast.js';
import LocationSheet from './src/components/LocationSheet.js';
import OrderConfirmSheet from './src/components/OrderConfirmSheet.js';
import BookingConfirmSheet from './src/components/BookingConfirmSheet.js';

import WelcomeScreen from './src/screens/WelcomeScreen.js';
import HomeScreen from './src/screens/HomeScreen.js';
import MenuScreen from './src/screens/MenuScreen.js';
import OrderScreen from './src/screens/OrderScreen.js';
import ChatScreen from './src/screens/ChatScreen.js';
import EventsScreen from './src/screens/EventsScreen.js';
import RewardsScreen from './src/screens/RewardsScreen.js';
import WalletScreen from './src/screens/WalletScreen.js';
import ReservationScreen from './src/screens/ReservationScreen.js';
import VipScreen from './src/screens/VipScreen.js';
import PrivateEventsScreen from './src/screens/PrivateEventsScreen.js';
import ProfileScreen from './src/screens/ProfileScreen.js';

const SCREENS = {
  home: HomeScreen,
  menu: MenuScreen,
  order: OrderScreen,
  chat: ChatScreen,
  events: EventsScreen,
  rewards: RewardsScreen,
  wallet: WalletScreen,
  reservation: ReservationScreen,
  vip: VipScreen,
  private: PrivateEventsScreen,
  profile: ProfileScreen,
};

function Splash() {
  return (
    <View style={[styles.splash, { backgroundColor: '#241710' }]}>
      <Text style={styles.splashKicker}>DIERKS BENTLEY'S</Text>
      <Text style={styles.splashTitle}>WHISKEY{'\n'}ROW</Text>
      <ActivityIndicator color="#E6A23C" style={{ marginTop: 24 }} />
    </View>
  );
}

function Shell() {
  const { booting, authed, screen, colors } = useApp();
  if (booting) return <Splash />;

  if (!authed) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg }}>
        <StatusBar style={colors === undefined ? 'auto' : 'light'} />
        <WelcomeScreen />
        <Toast />
      </View>
    );
  }

  const ScreenComp = SCREENS[screen] || HomeScreen;

  return (
    <SafeAreaView edges={[]} style={{ flex: 1, backgroundColor: colors.bg }}>
      <StatusBar style={colors.bg === '#0E0A07' ? 'light' : 'dark'} />
      <Header />
      <View style={{ flex: 1 }}>
        <ScreenComp />
      </View>
      <TabBar />
      <Toast />
      <LocationSheet />
      <OrderConfirmSheet />
      <BookingConfirmSheet />
    </SafeAreaView>
  );
}

export default function App() {
  const [fontsLoaded] = useFonts(FONT_MODULES());
  return (
    <SafeAreaProvider>
      {!fontsLoaded ? (
        <Splash />
      ) : (
        <AppProvider>
          <Shell />
        </AppProvider>
      )}
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  splash: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 32 },
  splashKicker: { color: '#F4EBDB', opacity: 0.85, letterSpacing: 5, fontSize: 13, fontFamily: FONTS.headingMed },
  splashTitle: { color: '#F4EBDB', fontFamily: FONTS.display, fontSize: 58, textAlign: 'center', lineHeight: 56, marginTop: 6 },
});
