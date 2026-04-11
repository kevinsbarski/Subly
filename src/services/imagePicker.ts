// src/services/imagePicker.ts — Gallery/camera image picker wrapper
import * as ImagePicker from 'expo-image-picker';

export interface PickResult {
  uri: string;
  base64: string;
}

export async function pickImage(): Promise<PickResult | null> {
  const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (status !== 'granted') return null;

  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    quality: 0.7,
    allowsEditing: true,
    base64: true,
  });

  if (result.canceled || !result.assets?.[0]?.uri || !result.assets[0].base64) return null;
  return { uri: result.assets[0].uri, base64: result.assets[0].base64 };
}

export async function takePhoto(): Promise<PickResult | null> {
  const { status } = await ImagePicker.requestCameraPermissionsAsync();
  if (status !== 'granted') return null;

  const result = await ImagePicker.launchCameraAsync({
    mediaTypes: ['images'],
    quality: 0.7,
    allowsEditing: true,
    base64: true,
  });

  if (result.canceled || !result.assets?.[0]?.uri || !result.assets[0].base64) return null;
  return { uri: result.assets[0].uri, base64: result.assets[0].base64 };
}
