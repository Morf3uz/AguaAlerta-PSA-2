import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, Text } from 'react-native';
import Botao from '../components/Botao';
import Cabecalho from '../components/Cabecalho';
import Campo from '../components/Campo';
import Tela from '../components/Tela';
import { cores, fontes } from '../constants/tema';
import { useAuth } from '../context/AuthContext';
import { buscarEnderecoPorCep } from '../services/viaCepService';
import { mensagemDeErro } from '../utils/erros';
import { emailValido, formatarCep, somenteDigitos } from '../utils/validacao';

export default function CadastroScreen() {
  const { cadastrar } = useAuth();
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [confirmarSenha, setConfirmarSenha] = useState('');
  const [cep, setCep] = useState('');
  const [local, setLocal] = useState(null); // { bairro, cidade } vindos do ViaCEP
  const [erroCep, setErroCep] = useState('');
  const [buscandoCep, setBuscandoCep] = useState(false);
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);

  const alterarCep = async (texto) => {
    const formatado = formatarCep(texto);
    setCep(formatado);
    setLocal(null);
    setErroCep('');
    if (somenteDigitos(formatado).length !== 8) return;

    setBuscandoCep(true);
    try {
      const dados = await buscarEnderecoPorCep(formatado);
      setLocal({ bairro: dados.bairro, cidade: dados.cidade });
    } catch (e) {
      setErroCep(mensagemDeErro(e));
    } finally {
      setBuscandoCep(false);
    }
  };

  const criarConta = async () => {
    setErro('');
    if (nome.trim().length < 2) return setErro('Informe seu nome.');
    if (!emailValido(email)) return setErro('Informe um e-mail válido.');
    if (senha.length < 6) return setErro('A senha precisa ter pelo menos 6 caracteres.');
    if (senha !== confirmarSenha) return setErro('As senhas não conferem.');
    if (cep && !local) return setErro('Confira o CEP ou deixe o campo em branco.');

    setCarregando(true);
    try {
      await cadastrar({
        nome: nome.trim(),
        email: email.trim(),
        senha,
        telefone: '',
        cep,
        bairro: local?.bairro ?? '',
        cidade: local?.cidade ?? '',
      });
      Alert.alert(
        'Conta criada',
        `Enviamos um link de confirmação para ${email.trim()}. Confirme o e-mail para poder entrar.`,
        [{ text: 'OK', onPress: () => router.replace('/login') }],
      );
    } catch (e) {
      setErro(mensagemDeErro(e));
    } finally {
      setCarregando(false);
    }
  };

  return (
    <Tela>
      <Cabecalho titulo="Criar conta" />
      <Text style={styles.texto}>Preencha os dados para começar a registrar ocorrências.</Text>

      <Campo rotulo="Nome" placeholder="Seu nome" value={nome} onChangeText={setNome} autoCapitalize="words" />
      <Campo
        rotulo="E-mail"
        placeholder="voce@email.com"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
      />
      <Campo rotulo="Senha" placeholder="Mínimo 6 caracteres" value={senha} onChangeText={setSenha} secureTextEntry />
      <Campo
        rotulo="Confirmar senha"
        placeholder="Repita a senha"
        value={confirmarSenha}
        onChangeText={setConfirmarSenha}
        secureTextEntry
      />
      <Campo
        rotulo="CEP (opcional)"
        placeholder="00000-000"
        value={cep}
        onChangeText={alterarCep}
        keyboardType="number-pad"
        erro={erroCep}
      />
      {buscandoCep && <Text style={styles.texto}>Buscando CEP...</Text>}
      {!!local && (
        <Text style={styles.texto}>
          {local.bairro ? `${local.bairro} - ` : ''}
          {local.cidade}
        </Text>
      )}

      {!!erro && <Text style={styles.erro}>{erro}</Text>}
      <Botao titulo="Criar Conta" onPress={criarConta} carregando={carregando} estilo={{ marginTop: 8 }} />
    </Tela>
  );
}

const styles = StyleSheet.create({
  texto: { fontFamily: fontes.regular, fontSize: 14, color: cores.suave },
  erro: { fontFamily: fontes.regular, fontSize: 14, color: cores.perigoTexto },
});
