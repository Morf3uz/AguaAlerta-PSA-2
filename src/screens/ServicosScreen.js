import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Tela from '../components/Tela';
import { CATEGORIAS } from '../constants/categorias';
import { cores, fontes } from '../constants/tema';

export default function ServicosScreen() {
  return (
    <Tela comAbas>
      <Text style={styles.titulo} accessibilityRole="header">
        Serviços
      </Text>
      <Text style={styles.subtitulo}>Escolha o tipo de ocorrência que deseja relatar.</Text>

      <View style={styles.grade}>
        {CATEGORIAS.map((categoria) => (
          <Pressable
            key={categoria.nome}
            accessibilityRole="button"
            accessibilityLabel={categoria.nome}
            onPress={() => router.push({ pathname: '/novo-relato', params: { categoria: categoria.nome } })}
            style={({ pressed }) => [styles.card, pressed && { opacity: 0.8 }]}
          >
            <View style={styles.icone}>
              <Feather name={categoria.icone} size={22} color={cores.primaria} />
            </View>
            <Text style={styles.nome}>{categoria.nome}</Text>
          </Pressable>
        ))}
      </View>
    </Tela>
  );
}

const styles = StyleSheet.create({
  titulo: { fontFamily: fontes.negrito, fontSize: 24, color: cores.texto },
  subtitulo: { fontFamily: fontes.regular, fontSize: 14, color: cores.suave },
  grade: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'space-between', rowGap: 12 },
  card: {
    width: '48%',
    height: 120,
    padding: 14,
    justifyContent: 'space-between',
    backgroundColor: cores.card,
    borderWidth: 1,
    borderColor: cores.borda,
    borderRadius: 16,
  },
  icone: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: 'rgba(14, 165, 233, 0.15)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  nome: { fontFamily: fontes.semi, fontSize: 14, color: cores.texto },
});
