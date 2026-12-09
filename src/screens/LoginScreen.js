import { Feather } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Botao from '../components/Botao';
import Campo from '../components/Campo';
import Tela from '../components/Tela';
import { cores, fontes } from '../constants/tema';
import { useAuth } from '../context/AuthContext';
import { mensagemDeErro } from '../utils/erros';
import { emailValido } from '../utils/validacao';

export default function LoginScreen() {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);

  const entrar = async () => {
    setErro('');
    if (!emailValido(email)) return setErro('Informe um e-mail válido.');
    if (!senha) return setErro('Informe a senha.');

    setCarregando(true);
    try {
      await login(email.trim(), senha);
    } catch (e) {
      setErro(mensagemDeErro(e));
    } finally {
      setCarregando(false);
    }
  };

  return (
    <Tela conteudo={{ justifyContent: 'center' }}>
      <View style={styles.marca}>
        <View style={styles.logo}>
          <Feather name="droplet" size={40} color={cores.fundo} />
        </View>
        <Text style={styles.nome}>ÁguaAlerta</Text>
        <Text style={styles.slogan}>Relate falta de água e problemas de saneamento</Text>
      </View>

      <Campo
        rotulo="E-mail"
        placeholder="voce@email.com"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
      />
      <Campo rotulo="Senha" placeholder="Sua senha" value={senha} onChangeText={setSenha} secureTextEntry />

      <Pressable accessibilityRole="link" onPress={() => router.push('/recuperar-senha')} style={styles.link}>
        <Text style={styles.linkTexto}>Esqueceu senha?</Text>
      </Pressable>

      {!!erro && <Text style={styles.erro}>{erro}</Text>}

      <Botao titulo="Entrar" onPress={entrar} carregando={carregando} />
      <Botao titulo="Criar conta" tipo="secundario" onPress={() => router.push('/cadastro')} />
    </Tela>
  );
}

const styles = StyleSheet.create({
  marca: { alignItems: 'center', gap: 12, marginBottom: 16 },
  logo: {
    width: 72,
    height: 72,
    borderRadius: 20,
    backgroundColor: cores.primaria,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nome: { fontFamily: fontes.negrito, fontSize: 32, color: cores.texto },
  slogan: { fontFamily: fontes.regular, fontSize: 14, color: cores.suave, textAlign: 'center' },
  link: { alignSelf: 'flex-end', minHeight: 44, justifyContent: 'center' },
  linkTexto: { fontFamily: fontes.media, fontSize: 14, color: cores.primaria },
  erro: { fontFamily: fontes.regular, fontSize: 14, color: cores.perigoTexto, lineHeight: 20 },
});
