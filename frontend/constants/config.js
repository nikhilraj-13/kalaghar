import { Platform } from 'react-native';
import Constants from 'expo-constants';

// Backend API base URL (the ONLY place the backend address is configured).
// - Android emulator: 'http://10.0.2.2:3000'
// - iOS simulator:    'http://localhost:3000'
// - Expo Web:         'http://localhost:3000'
// - Real phone:       auto-detected from Expo Go hostUri (e.g. 'http://<LAN_IP>:3000'),
//                     or set EXPO_PUBLIC_API_URL in .env / replace BASE directly.
function resolveBase() {
  const override = process.env.EXPO_PUBLIC_API_URL?.trim();
  if (override) {
    return override.replace(/\/+$/, '');
  }
  if (Platform.OS === 'web') {
    return 'http://localhost:3000';
  }
  const hostUri =
    Constants.expoConfig?.hostUri ||
    Constants.manifest2?.extra?.expoGo?.debuggerHost;
  if (hostUri) {
    const host = hostUri.split(':')[0];
    if (host && host !== 'localhost' && host !== '127.0.0.1') {
      return `http://${host}:3000`;
    }
  }
  return Platform.OS === 'ios'
    ? 'http://localhost:3000'
    : 'http://10.0.2.2:3000';
}

export const BASE = resolveBase();
