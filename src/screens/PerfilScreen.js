import { Feather } from '@expo/vector-icons';
import { useState } from 'react';
import { Alert, KeyboardAvoidingView, Modal, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import Botao from '../components/Botao';
import Campo from '../components/Campo';
import Tela from '../components/Tela';
import { cores, fontes } from '../constants/tema';
import { useAuth } from '../context/AuthContext';
import { buscarEnderecoPorCep } from '../services/viaCepService';
import { mensagemDeErro } from '../utils/erros';
import { formatarCep, iniciais, somenteDigitos } from '../utils/validacao';

export default function PerfilScreen() {
  const { usuarioAtual, logout, recuperarSenha, atualizarPerfil } = useAuth();

  const [editando, setEditando] = useState(false);
  const [nome, setNome] = useState('');
  const [telefone, setTelefone] = useState('');
  const [cep, setCep] = useState('');
  const [local, setLocal] = useState({ bairro: '', cidade: '' });
  const [erro, setErro] = useState('');
  const [salvando, setSalvando] = useState(false);

  const abrirEdicao = () => {
    setNome(usuarioAtual.nome);
    setTelefone(usuarioAtual.telefone);
    setCep(usuarioAtual.cep);
    setLocal({ bairro: usuarioAtual.bairro, cidade: usuarioAtual.cidade });
    setErro('');
    setEditando(true);
  };

  const alterarCep = async (texto) => {
    const formatado = formatarCep(texto);
    setCep(formatado);
    setLocal({ bairro: '', cidade: '' });
    if (somenteDigitos(formatado).length !== 8) return;
    try {
      const dados = await buscarEnderecoPorCep(formatado);
      setLocal({ bairro: dados.bairro, cidade: dados.cidade });
      setErro('');
    } catch (e) {
      setErro(mensagemDeErro(e));
    }
  };

  const salvar = async () => {
    if (nome.trim().length < 2) return setErro('Informe seu nome.');
    if (cep && !local.cidade) return setErro('Confira o CEP ou deixe o campo em branco.');

    setSalvando(true);
    try {
      await atualizarPerfil({ nome: nome.trim(), telefone: telefone.trim(), cep, ...local });
      setEditando(false);
    } catch (e) {
      setErro(mensagemDeErro(e));
    } finally {
      setSalvando(false);
    }
  };

  const alterarSenha = () => {
    Alert.alert('Alterar senha', `Vamos enviar um link para ${usuarioAtual.email} para você criar uma nova senha.`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Enviar link',
        onPress: async () => {
          try {
            await recuperarSenha(usuarioAtual.email);
            Alert.alert('E-mail enviado', 'Confira sua caixa de entrada.');
          } catch (e) {
            Alert.alert('Ops', mensagemDeErro(e));
          }
        },
      },
    ]);
  };

  const sobre = () => {
    Alert.alert(
      'ÁguaAlerta',
      'Aplicativo para moradores relatarem falta de água e vazamentos. Quanto mais pessoas confirmam um relato, mais rápido ele entra em análise.\n\nEndereços: ViaCEP e OpenStreetMap (© contribuidores do OpenStreetMap).',
    );
  };

  const sair = () => {
    Alert.alert('Sair da conta', 'Deseja realmente sair?', [
      { text: 'Cancelar', style: 'cancel' },
      { text: 'Sair', style: 'destructive', onPress: () => logout().catch((e) => Alert.alert('Ops', mensagemDeErro(e))) },
    ]);
  };

  const itens = [
    { rotulo: 'Editar perfil', onPress: abrirEdicao },
    { rotulo: 'Alterar senha', onPress: alterarSenha },
    { rotulo: 'Sobre o app', onPress: sobre },
  ];

  const localizacao = [usuarioAtual.bairro, usuarioAtual.cidade].filter(Boolean).join(' - ');

  return (
    <Tela comAbas>
      <View style={styles.topo}>
        <View style={styles.avatar}>
          <Text style={styles.iniciais}>{iniciais(usuarioAtual.nome)}</Text>
        </View>
        <Text style={styles.nome}>{usuarioAtual.nome}</Text>
        <Text style={styles.info}>{usuarioAtual.email}</Text>
        {!!localizacao && <Text style={styles.info}>{localizacao}</Text>}
      </View>

      {itens.map((item) => (
        <Pressable
          key={item.rotulo}
          accessibilityRole="button"
          onPress={item.onPress}
          style={({ pressed }) => [styles.item, pressed && { opacity: 0.8 }]}
        >
          <Text style={styles.itemTexto}>{item.rotulo}</Text>
          <Feather name="chevron-right" size={18} color={cores.suave} />
        </Pressable>
      ))}

      <View style={{ flex: 1 }} />
      <Botao titulo="Sair da conta" tipo="perigo" onPress={sair} />

      <Modal transparent animationType="fade" visible={editando} onRequestClose={() => setEditando(false)}>
        <KeyboardAvoidingView style={styles.fundoModal} behavior={Platform.OS === 'ios' ? 'padding' : 'height'}>
          <View style={styles.painel}>
            <Text style={styles.itemTexto}>Editar perfil</Text>
            <Campo rotulo="Nome" value={nome} onChangeText={setNome} autoCapitalize="words" />
            <Campo
              rotulo="Telefone (opcional)"
              placeholder="(46) 99999-9999"
              value={telefone}
              onChangeText={setTelefone}
              keyboardType="phone-pad"
            />
            <Campo rotulo="CEP (opcional)" placeholder="00000-000" value={cep} onChangeText={alterarCep} keyboardType="number-pad" />
            {!!local.cidade && (
              <Text style={styles.info}>{[local.bairro, local.cidade].filter(Boolean).join(' - ')}</Text>
            )}
            {!!erro && <Text style={styles.erro}>{erro}</Text>}
            <View style={styles.linhaBotoes}>
              <Botao titulo="Cancelar" tipo="secundario" onPress={() => setEditando(false)} estilo={{ flex: 1 }} />
              <Botao titulo="Salvar" onPress={salvar} carregando={salvando} estilo={{ flex: 1 }} />
            </View>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </Tela>
  );
}

const styles = StyleSheet.create({
  topo: { alignItems: 'center', gap: 8, marginVertical: 8 },
  avatar: {
    width: 88,
    height: 88,
    borderRadius: 44,
    backgroundColor: cores.primaria,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iniciais: { fontFamily: fontes.negrito, fontSize: 32, color: cores.fundo },
  nome: { fontFamily: fontes.negrito, fontSize: 22, color: cores.texto },
  info: { fontFamily: fontes.regular, fontSize: 14, color: cores.suave },
  item: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: cores.borda,
    backgroundColor: cores.card,
  },
  itemTexto: { fontFamily: fontes.media, fontSize: 15, color: cores.texto },
  fundoModal: { flex: 1, backgroundColor: 'rgba(0,0,0,0.6)', justifyContent: 'center', padding: 20 },
  painel: { backgroundColor: cores.card, borderRadius: 16, borderWidth: 1, borderColor: cores.borda, padding: 20, gap: 16 },
  erro: { fontFamily: fontes.regular, fontSize: 14, color: cores.perigoTexto },
  linhaBotoes: { flexDirection: 'row', gap: 12 },
});
