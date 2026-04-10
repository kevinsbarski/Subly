// src/hooks/useLoadFonts.ts — Load custom fonts with expo-font
import { useFonts } from 'expo-font';

export function useLoadFonts() {
  const [loaded, error] = useFonts({
    'Exo2': require('../../assets/fonts/Exo2-Variable.ttf'),
    'NotoSansHebrew': require('../../assets/fonts/NotoSansHebrew-Variable.ttf'),
  });
  return { loaded, error };
}
