import { Feather } from '@expo/vector-icons';
import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';
import { ALTURA_CONTROLE, cores, fontes } from '../constants/tema';

const COR_TEXTO = {
  primario: cores.fundo,
  secundario: cores.primaria,
  perigo: cores.perigoTexto,
};

export default function Botao({ titulo, onPress, tipo = 'primario', carregando, desabilitado, icone, estilo }) {
  const inativo = desabilitado || carregando;
  const corTexto = COR_TEXTO[tipo];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled: !!inativo, busy: !!carregando }}
      disabled={inativo}
      onPress={onPress}
      style={({ pressed }) => [
        styles.base,
        styles[tipo],
        (pressed || inativo) && { opacity: inativo ? 0.5 : 0.8 },
        estilo,
      ]}
    >
      {carregando ? (
        <ActivityIndicator color={corTexto} />
      ) : (
        <>
          {icone && <Feather name={icone} size={18} color={corTexto} />}
          <Text style={[styles.texto, { color: corTexto }]}>{titulo}</Text>
        </>
      )}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: ALTURA_CONTROLE,
    borderRadius: 12,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  primario: { backgroundColor: cores.primaria },
  secundario: { borderWidth: 1, borderColor: cores.primaria },
  perigo: { borderWidth: 1, borderColor: cores.perigo },
  texto: { fontFamily: fontes.semi, fontSize: 16 },
});
