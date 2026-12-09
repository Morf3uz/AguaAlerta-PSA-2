import { Feather } from '@expo/vector-icons';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { cores, fontes } from '../constants/tema';
import Botao from './Botao';

// RNF01: estados de carregamento, erro e lista vazia

export function Carregando({ texto = 'Carregando...' }) {
  return (
    <View style={styles.centro} accessibilityRole="progressbar">
      <ActivityIndicator size="large" color={cores.primaria} />
      <Text style={styles.texto}>{texto}</Text>
    </View>
  );
}

export function EstadoVazio({ icone = 'inbox', titulo, texto }) {
  return (
    <View style={styles.centro}>
      <Feather name={icone} size={40} color={cores.suave} />
      <Text style={styles.titulo}>{titulo}</Text>
      <Text style={styles.texto}>{texto}</Text>
    </View>
  );
}

export function EstadoErro({ mensagem, aoTentarNovamente }) {
  return (
    <View style={styles.centro}>
      <Feather name="wifi-off" size={40} color={cores.perigoTexto} />
      <Text style={styles.titulo}>Não foi possível carregar</Text>
      <Text style={styles.texto}>{mensagem}</Text>
      <Botao titulo="Tentar novamente" tipo="secundario" onPress={aoTentarNovamente} estilo={{ alignSelf: 'stretch' }} />
    </View>
  );
}

const styles = StyleSheet.create({
  centro: { alignItems: 'center', justifyContent: 'center', gap: 12, paddingVertical: 48, paddingHorizontal: 12 },
  titulo: { fontFamily: fontes.semi, fontSize: 16, color: cores.texto, textAlign: 'center' },
  texto: { fontFamily: fontes.regular, fontSize: 14, color: cores.suave, textAlign: 'center', lineHeight: 20 },
});
