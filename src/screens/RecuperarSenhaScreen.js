import { router } from 'expo-router';
import { useState } from 'react';
import { Alert, StyleSheet, Text } from 'react-native';
import Botao from '../components/Botao';
import Cabecalho from '../components/Cabecalho';
import Campo from '../components/Campo';
import Tela from '../components/Tela';
import { cores, fontes } from '../constants/tema';
import { useAuth } from '../context/AuthContext';
import { mensagemDeErro } from '../utils/erros';
import { emailValido } from '../utils/validacao';

export default function RecuperarSenhaScreen() {
  const { recuperarSenha } = useAuth();
  const [email, setEmail] = useState('');
  const [erro, setErro] = useState('');
  const [carregando, setCarregando] = useState(false);

  const enviar = async () => {
    setErro('');
    if (!emailValido(email)) return setErro('Informe um e-mail válido.');

    setCarregando(true);
    try {
      await recuperarSenha(email.trim());
      Alert.alert('E-mail enviado', 'Se esse e-mail tiver cadastro, você receberá um link para criar uma nova senha.', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (e) {
      setErro(mensagemDeErro(e));
    } finally {
      setCarregando(false);
    }
  };

  return (
    <Tela>
      <Cabecalho titulo="Recuperar senha" />
      <Text style={styles.texto}>
        Informe o e-mail da sua conta. Enviaremos um link para você criar uma nova senha.
      </Text>
      <Campo
        rotulo="E-mail"
        placeholder="voce@email.com"
        value={email}
        onChangeText={setEmail}
        keyboardType="email-address"
        autoCapitalize="none"
        autoComplete="email"
      />
      {!!erro && <Text style={styles.erro}>{erro}</Text>}
      <Botao titulo="Enviar E-mail" onPress={enviar} carregando={carregando} />
    </Tela>
  );
}

const styles = StyleSheet.create({
  texto: { fontFamily: fontes.regular, fontSize: 14, color: cores.suave, lineHeight: 20 },
  erro: { fontFamily: fontes.regular, fontSize: 14, color: cores.perigoTexto },
});
