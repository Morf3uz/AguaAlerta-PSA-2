import { Feather } from '@expo/vector-icons';
import { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { CATEGORIAS } from '../constants/categorias';
import { ALTURA_CONTROLE, cores, fontes } from '../constants/tema';

export default function SeletorCategoria({ valor, onChange }) {
  const [aberto, setAberto] = useState(false);

  return (
    <View style={styles.grupo}>
      <Text style={styles.rotulo}>Tipo do problema</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Tipo do problema: ${valor}`}
        onPress={() => setAberto(true)}
        style={styles.caixa}
      >
        <Text style={styles.valor}>{valor}</Text>
        <Feather name="chevron-down" size={18} color={cores.suave} />
      </Pressable>

      <Modal transparent animationType="fade" visible={aberto} onRequestClose={() => setAberto(false)}>
        <Pressable style={styles.fundo} onPress={() => setAberto(false)}>
          <View style={styles.painel}>
            {CATEGORIAS.map((categoria) => {
              const selecionada = categoria.nome === valor;
              return (
                <Pressable
                  key={categoria.nome}
                  accessibilityRole="button"
                  accessibilityState={{ selected: selecionada }}
                  onPress={() => {
                    onChange(categoria.nome);
                    setAberto(false);
                  }}
                  style={styles.opcao}
                >
                  <Feather name={categoria.icone} size={18} color={cores.primaria} />
                  <Text style={[styles.opcaoTexto, selecionada && { color: cores.primaria }]}>{categoria.nome}</Text>
                  {selecionada && <Feather name="check" size={18} color={cores.primaria} />}
                </Pressable>
              );
            })}
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  grupo: { gap: 6 },
  rotulo: { fontFamily: fontes.media, fontSize: 13, color: cores.suave },
  caixa: {
    minHeight: ALTURA_CONTROLE,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: cores.borda,
    backgroundColor: cores.card,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  valor: { flex: 1, fontFamily: fontes.regular, fontSize: 15, color: cores.texto },
  fundo: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', padding: 20 },
  painel: { backgroundColor: cores.card, borderRadius: 16, borderWidth: 1, borderColor: cores.borda, padding: 8 },
  opcao: { minHeight: 52, flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 12 },
  opcaoTexto: { flex: 1, fontFamily: fontes.media, fontSize: 15, color: cores.texto },
});
