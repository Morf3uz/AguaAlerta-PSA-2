import { Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold, useFonts } from '@expo-google-fonts/inter';
import { Slot } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect } from 'react';
import { AuthProvider, useAuth } from '../context/AuthContext';

SplashScreen.preventAutoHideAsync();

function Navegacao() {
  const { carregandoAuth } = useAuth();
  const [fontesCarregadas] = useFonts({ Inter_400Regular, Inter_500Medium, Inter_600SemiBold, Inter_700Bold });
  const pronto = fontesCarregadas && !carregandoAuth;

  useEffect(() => {
    if (pronto) SplashScreen.hideAsync();
  }, [pronto]);

  if (!pronto) return null;
  return <Slot />;
}

export default function LayoutRaiz() {
  return (
    <AuthProvider>
      <StatusBar style="light" />
      <Navegacao />
    </AuthProvider>
  );
}
