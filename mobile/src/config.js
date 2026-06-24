import { Platform } from 'react-native';

// ─── Where the app talks to the backend ───
//
// Edit API_HOST to point at your machine running the `server/`.
//
//  • iOS simulator / web:        localhost works
//  • Android emulator:           use 10.0.2.2 (the host loopback)
//  • Physical phone (Expo Go):   use your computer's LAN IP, e.g. 192.168.1.42
//
// You can also set EXPO_PUBLIC_API_HOST in the environment to override.
const ENV_HOST = process.env.EXPO_PUBLIC_API_HOST;
const DEFAULT_HOST = Platform.OS === 'android' ? '10.0.2.2' : 'localhost';
const API_HOST = ENV_HOST || DEFAULT_HOST;
const API_PORT = process.env.EXPO_PUBLIC_API_PORT || '4000';

export const API_BASE = `http://${API_HOST}:${API_PORT}/api`;
export const WS_BASE = `ws://${API_HOST}:${API_PORT}/ws`;
