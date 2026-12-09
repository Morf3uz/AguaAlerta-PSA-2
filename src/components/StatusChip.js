import { StyleSheet, Text, View } from 'react-native';
import { cores, fontes } from '../constants/tema';

const VISUAL = {
  Aberto: { borda: cores.perigo, texto: cores.perigoTexto },
  'Em análise': { borda: cores.alerta, texto: cores.alertaTexto },
  Resolvido: { borda: cores.sucesso, texto: cores.sucessoTexto },
};

export default function StatusChip({ status }) {
  const visual = VISUAL[status] ?? VISUAL.Aberto;
  return (
    <View style={[styles.chip, { borderColor: visual.borda }]}>
      <Text style={[styles.texto, { color: visual.texto }]}>{status}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    borderWidth: 1,
    backgroundColor: cores.fundo,
  },
  texto: { fontFamily: fontes.semi, fontSize: 12 },
});
