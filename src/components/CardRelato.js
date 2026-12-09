import { Feather } from '@expo/vector-icons';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { cores, fontes } from '../constants/tema';
import { formatarData } from '../utils/validacao';
import StatusChip from './StatusChip';

export default function CardRelato({ relato, onPress, mostrarAutor, rodape }) {
  const total = relato.totalConfirmacoes;

  return (
    <Pressable
      disabled={!onPress}
      onPress={onPress}
      accessibilityRole={onPress ? 'button' : undefined}
      style={({ pressed }) => [styles.card, pressed && { opacity: 0.85 }]}
    >
      <View style={styles.topo}>
        <Text style={styles.titulo}>{relato.titulo}</Text>
        <StatusChip status={relato.statusAtual} />
      </View>

      <Text style={styles.info}>{relato.endereco}</Text>
      <Text style={styles.info}>
        {mostrarAutor ? `${relato.autorNome} · ` : ''}
        {formatarData(relato.criadoEm)} · Urgência {relato.urgencia.toLowerCase()}
      </Text>

      {!!relato.descricao && (
        <Text style={styles.descricao} numberOfLines={2}>
          {relato.descricao}
        </Text>
      )}
      {!!relato.fotoUrl && (
        <Image source={{ uri: relato.fotoUrl }} style={styles.foto} accessibilityLabel="Foto do relato" />
      )}

      <View style={styles.confirmacoes}>
        <Feather name="check" size={16} color={cores.suave} />
        <Text style={styles.info}>
          {total} {total === 1 ? 'confirmação' : 'confirmações'}
        </Text>
      </View>
      {rodape}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: cores.card,
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: 16,
    padding: 16,
    gap: 8,
  },
  topo: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start', gap: 8 },
  titulo: { flex: 1, fontFamily: fontes.semi, fontSize: 15, color: cores.texto },
  info: { fontFamily: fontes.regular, fontSize: 13, color: cores.suave },
  descricao: { fontFamily: fontes.regular, fontSize: 14, color: cores.texto },
  foto: { width: '100%', height: 150, borderRadius: 12, backgroundColor: cores.fundo },
  confirmacoes: { flexDirection: 'row', alignItems: 'center', gap: 6 },
});
