import { StyleSheet, Text, TextInput, View } from 'react-native';
import { ALTURA_CONTROLE, cores, fontes } from '../constants/tema';

export default function Campo({ rotulo, erro, multiline, style, ...props }) {
  return (
    <View style={styles.grupo}>
      {!!rotulo && <Text style={styles.rotulo}>{rotulo}</Text>}
      <TextInput
        accessibilityLabel={rotulo}
        placeholderTextColor={cores.placeholder}
        multiline={multiline}
        textAlignVertical={multiline ? 'top' : 'center'}
        style={[styles.entrada, multiline && styles.multilinha, !!erro && { borderColor: cores.perigo }, style]}
        {...props}
      />
      {!!erro && <Text style={styles.erro}>{erro}</Text>}
    </View>
  );
}

const styles = StyleSheet.create({
  grupo: { gap: 6 },
  rotulo: { fontFamily: fontes.media, fontSize: 13, color: cores.suave },
  entrada: {
    minHeight: ALTURA_CONTROLE,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: cores.borda,
    backgroundColor: cores.card,
    color: cores.texto,
    fontFamily: fontes.regular,
    fontSize: 15,
    paddingHorizontal: 14,
  },
  multilinha: { minHeight: 100, paddingTop: 12, paddingBottom: 12 },
  erro: { fontFamily: fontes.regular, fontSize: 13, color: cores.perigoTexto },
});
