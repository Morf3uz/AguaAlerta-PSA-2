import { Redirect, Stack } from 'expo-router';
import { cores } from '../../constants/tema';
import { useAuth } from '../../context/AuthContext';

// RNF03: só entra com e-mail confirmado
export default function LayoutApp() {
  const { usuarioAtual } = useAuth();
  if (!usuarioAtual) return <Redirect href="/login" />;
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: cores.fundo } }} />;
}
