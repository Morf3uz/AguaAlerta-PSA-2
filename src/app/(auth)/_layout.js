import { Redirect, Stack } from 'expo-router';
import { cores } from '../../constants/tema';
import { useAuth } from '../../context/AuthContext';

export default function LayoutAuth() {
  const { usuarioAtual } = useAuth();
  if (usuarioAtual) return <Redirect href="/" />;
  return <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: cores.fundo } }} />;
}
