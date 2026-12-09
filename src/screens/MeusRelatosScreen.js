import { Feather } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import { Alert, FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Botao from '../components/Botao';
import CardRelato from '../components/CardRelato';
import { Carregando, EstadoErro, EstadoVazio } from '../components/Estados';
import { cores, fontes } from '../constants/tema';
import { useAuth } from '../context/AuthContext';
import {
  alternarConfirmacaoRelato,
  atualizarRelato,
  excluirRelato,
  listarRelatos,
  listarRelatosDoUsuario,
} from '../services/relatoService';
import { mensagemDeErro } from '../utils/erros';

export default function MeusRelatosScreen() {
  const { usuarioAtual } = useAuth();
  const uid = usuarioAtual.uid;

  const [aba, setAba] = useState('meus'); // 'meus' | 'comunidade'
  const [relatos, setRelatos] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [atualizando, setAtualizando] = useState(false);
  const [erro, setErro] = useState('');
  const [processandoId, setProcessandoId] = useState(null);

  const carregar = useCallback(async () => {
    setErro('');
    try {
      const lista =
        aba === 'meus'
          ? await listarRelatosDoUsuario(uid)
          : (await listarRelatos()).filter((relato) => relato.autorUid !== uid);
      setRelatos(lista);
    } catch (e) {
      setErro(mensagemDeErro(e));
    } finally {
      setCarregando(false);
      setAtualizando(false);
    }
  }, [aba, uid]);

  // recarrega ao voltar para a tela
  useFocusEffect(
    useCallback(() => {
      carregar();
    }, [carregar]),
  );

  const trocarAba = (novaAba) => {
    if (novaAba === aba) return;
    setCarregando(true);
    setRelatos([]);
    setAba(novaAba);
  };

  const executar = async (relatoId, acao) => {
    setProcessandoId(relatoId);
    try {
      await acao();
      await carregar();
    } catch (e) {
      Alert.alert('Ops', mensagemDeErro(e));
    } finally {
      setProcessandoId(null);
    }
  };

  const abrirOpcoes = (relato) => {
    const opcoes = [];
    if (relato.status !== 'Resolvido') {
      opcoes.push({ text: 'Editar', onPress: () => router.push({ pathname: '/novo-relato', params: { id: relato.id } }) });
      opcoes.push({
        text: 'Marcar como resolvido',
        onPress: () => executar(relato.id, () => atualizarRelato(relato.id, { status: 'Resolvido' })),
      });
    }
    opcoes.push({
      text: 'Excluir',
      style: 'destructive',
      onPress: () =>
        Alert.alert('Excluir relato', 'Essa ação não pode ser desfeita.', [
          { text: 'Cancelar', style: 'cancel' },
          { text: 'Excluir', style: 'destructive', onPress: () => executar(relato.id, () => excluirRelato(relato.id)) },
        ]),
    });
    opcoes.push({ text: 'Fechar', style: 'cancel' });
    Alert.alert(relato.titulo, 'O que você quer fazer?', opcoes);
  };

  const rodapeComunidade = (relato) => {
    const jaConfirmou = relato.confirmacoesUid.includes(uid);
    return (
      <Botao
        titulo={jaConfirmou ? 'Confirmado · toque para desfazer' : 'Também acontece comigo'}
        icone={jaConfirmou ? 'check-circle' : 'check'}
        tipo="secundario"
        desabilitado={relato.status === 'Resolvido'}
        carregando={processandoId === relato.id}
        onPress={() => executar(relato.id, () => alternarConfirmacaoRelato(relato.id, uid, jaConfirmou))}
        estilo={{ marginTop: 4 }}
      />
    );
  };

  const conteudo = () => {
    if (carregando) return <Carregando />;
    if (erro) return <EstadoErro mensagem={erro} aoTentarNovamente={() => { setCarregando(true); carregar(); }} />;
    return (
      <FlatList
        data={relatos}
        keyExtractor={(relato) => relato.id}
        contentContainerStyle={styles.lista}
        refreshControl={
          <RefreshControl
            refreshing={atualizando}
            onRefresh={() => {
              setAtualizando(true);
              carregar();
            }}
            tintColor={cores.primaria}
            colors={[cores.primaria]}
          />
        }
        ListEmptyComponent={
          aba === 'meus' ? (
            <EstadoVazio icone="file-text" titulo="Nenhum relato ainda" texto="Toque no + para registrar a primeira ocorrência." />
          ) : (
            <EstadoVazio
              icone="users"
              titulo="Nada por aqui"
              texto="Quando outros moradores relatarem problemas, eles aparecem aqui para você confirmar."
            />
          )
        }
        renderItem={({ item }) =>
          aba === 'meus' ? (
            <CardRelato relato={item} onPress={() => abrirOpcoes(item)} />
          ) : (
            <CardRelato relato={item} mostrarAutor rodape={rodapeComunidade(item)} />
          )
        }
      />
    );
  };

  return (
    <SafeAreaView style={styles.raiz} edges={['top', 'left', 'right']}>
      <View style={styles.topo}>
        <Text style={styles.titulo} accessibilityRole="header">
          Meus Relatos
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Novo relato"
          onPress={() => router.push('/novo-relato')}
          style={styles.botaoNovo}
        >
          <Feather name="plus" size={22} color={cores.fundo} />
        </Pressable>
      </View>

      <View style={styles.abas}>
        {[
          { chave: 'meus', rotulo: 'Meus' },
          { chave: 'comunidade', rotulo: 'Comunidade' },
        ].map((item) => (
          <Pressable
            key={item.chave}
            accessibilityRole="tab"
            accessibilityState={{ selected: aba === item.chave }}
            onPress={() => trocarAba(item.chave)}
            style={[styles.aba, aba === item.chave && styles.abaAtiva]}
          >
            <Text style={[styles.abaTexto, aba === item.chave && { color: cores.fundo }]}>{item.rotulo}</Text>
          </Pressable>
        ))}
      </View>

      {conteudo()}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  raiz: { flex: 1, backgroundColor: cores.fundo },
  topo: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingTop: 20,
  },
  titulo: { fontFamily: fontes.negrito, fontSize: 24, color: cores.texto },
  botaoNovo: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: cores.primaria,
    alignItems: 'center',
    justifyContent: 'center',
  },
  abas: {
    flexDirection: 'row',
    marginHorizontal: 20,
    marginTop: 16,
    padding: 4,
    gap: 4,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: cores.borda,
    backgroundColor: cores.card,
  },
  aba: { flex: 1, minHeight: 44, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  abaAtiva: { backgroundColor: cores.primaria },
  abaTexto: { fontFamily: fontes.semi, fontSize: 14, color: cores.suave },
  lista: { flexGrow: 1, padding: 20, gap: 12 },
});
