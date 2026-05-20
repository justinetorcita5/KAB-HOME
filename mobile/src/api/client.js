import axios from 'axios';
import Constants from 'expo-constants';
import { Platform } from 'react-native';

// For Expo Go: use the host URI to automatically find the local machine's IP
// For physical devices: this is usually the best way
// For emulators: localhost or 10.0.2.2 also works
const getBaseUrl = () => {
  // On Web, we can usually just use localhost if the PHP server is on the same machine
  if (Platform.OS === 'web') {
    return 'http://localhost/kab-home-109-project-final/';
  }

  // Check if we are on an emulator
  if (Platform.OS === 'android') {
    // 10.0.2.2 is the special IP for the host machine in Android emulators
    // This is often more reliable than hostUri in some environments
    // return 'http://10.0.2.2/kab-home-109-project-final/'; 
  }

  const hostUri = Constants.expoConfig?.hostUri;
  if (hostUri) {
    const ip = hostUri.split(':')[0];
    return `http://${ip}/kab-home-109-project-final/`;
  }

  // Fallback for Android emulator
  if (Platform.OS === 'android') {
    return 'http://10.0.2.2/kab-home-109-project-final/';
  }
  
  // Fallback for iOS simulator or other
  return 'http://localhost/kab-home-109-project-final/';
};

const BASE_URL = getBaseUrl();

const client = axios.create({
  baseURL: BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json',
  },
});

export default client;
export { BASE_URL };
