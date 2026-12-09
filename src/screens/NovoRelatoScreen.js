import { Feather } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useState } from 'react';
import { ActivityIndicator, Alert, Image, Pressable, StyleSheet, Text, View } from 'react-native';
import Botao from '../components/Botao';
import Cabecalho from '../components/Cabecalho';
import Campo from '../components/Campo';
import { Carregando, EstadoErro } from '../components/Estados';
import SeletorCategoria from '../components/SeletorCategoria';
import Tela from '../components/Tela';
import { CATEGORIAS, URGENCIAS, categoriaValida } from '../constants/categorias';
import { cores, fontes } from '../constants/tema';
import { useAuth } from '../context/AuthContext';
import { escolherDaGaleria, tirarFoto } from '../services/cameraService';
import { obterLocalizacaoAtual } from '../services/localizacaoService';
import { atualizarRelato, buscarRelatoPorId, criarRelato } from '../services/relatoService';
import { prepararFotoBase64 } from '../services/storageService';
import { buscarEnderecoPorCep } from '../services/viaCepService';
import { mensagemDeErro } from '../utils/erros';
import { formatarCep, somenteDigitos } from '../utils/validacao';

export default function NovoRelatoScreen() {
  const { usuarioAtual } = useAuth();
  const params = useLocalSearchParams();
  const id = typeof params.id === 'string' ? params.id : null;
  const categoriaInicial = categoriaValida(params.categoria) ? params.categoria : CATEGORIAS[0].nome;

  const [categoria, setCategoria] = useState(categoriaInicial);
  const [urgencia, setUrgencia] = useState('Média');
  const [cep, setCep] = useState('');
  const [endereco, setEndereco] = useState('');
  const [descricao, setDescricao] = useState('');
  const [coordenadas, setCoordenadas] = useState({ latitude: null, longitude: null });
  const [fotoBase64, setFotoBase64] = useState(null);
  const [fotoAtual, setFotoAtual] = useState(null); // edição: foto já salva

  const [carregandoRelato, setCarregandoRelato] = useState(!!id);
  const [erroCarregamento, setErroCarregamento] = useState('');
  const [tentativa, setTentativa] = useState(0);
  const [buscandoLocal, setBuscandoLocal] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState('');

  // edição
  useEffect(() => {
    if (!id) return;
    let ativo = true;

    buscarRelatoPorId(id)
      .then((relato) => {
        if (!ativo) return;
        if (!relato || relato.autorUid !== usuarioAtual.uid) throw new Error('Relato não encontrado.');
        setCategoria(relato.categoria);
        setUrgencia(relato.urgencia);
        setCep(relato.cep);
        setEndereco(relato.endereco);
        setDescricao(relato.descricao);
        setCoordenadas({ latitude: relato.latitude, longitude: relato.longitude });
        setFotoAtual(relato.fotoUrl);
      })
      .catch((e) => ativo && setErroCarregamento(mensagemDeErro(e)))
      .finally(() => ativo && setCarregandoRelato(false));

    return () => {
      ativo = false;
    };
  }, [id, usuarioAtual.uid, tentativa]);

  const tentarNovamente = () => {
    setErroCarregamento('');
    setCarregandoRelato(true);
    setTentativa((t) => t + 1);
  };

  const alterarCep = async (texto) => {
    const formatado = formatarCep(texto);
    setCep(formatado);
    if (somenteDigitos(formatado).length !== 8) return;

    setErro('');
    setBuscandoLocal(true);
    try {
      const dados = await buscarEnderecoPorCep(formatado);
      const rua = dados.endereco.replace(/^,\s*/, ''); // CEP geral não tem rua
      setEndereco([rua, dados.cidade].filter(Boolean).join(' - '));
      setCoordenadas({ latitude: null, longitude: null });
    } catch (e) {
      setErro(mensagemDeErro(e));
    } finally {
      setBuscandoLocal(false);
    }
  };

  const usarLocalizacao = async () => {
    setErro('');
    setBuscandoLocal(true);
    try {
      const local = await obterLocalizacaoAtual();
      setEndereco(local.endereco);
      setCoordenadas({ latitude: local.latitude, longitude: local.longitude });
      if (somenteDigitos(local.cep).length === 8) setCep(formatarCep(local.cep));
    } catch (e) {
      setErro(mensagemDeErro(e));
    } finally {
      setBuscandoLocal(false);
    }
  };

  const pegarFoto = async (origem) => {
    setErro('');
    try {
      const base64 = origem === 'camera' ? await tirarFoto() : await escolherDaGaleria();
      if (base64) setFotoBase64(base64);
    } catch (e) {
      setErro(mensagemDeErro(e));
    }
  };

  const escolherOrigemFoto = () => {
    Alert.alert('Foto do problema', 'De onde você quer pegar a foto?', [
      { text: 'Tirar foto', onPress: () => pegarFoto('camera') },
      { text: 'Escolher da galeria', onPress: () => pegarFoto('galeria') },
      { text: 'Cancelar', style: 'cancel' },
    ]);
  };

  const removerFoto = () => {
    setFotoBase64(null);
    setFotoAtual(null);
  };

  const salvar = async () => {
    setErro('');
    if (endereco.trim().length < 5) return setErro('Informe o endereço (pelo CEP, pelo GPS ou digitando).');
    if (descricao.trim().length < 10) return setErro('Descreva o problema com pelo menos 10 caracteres.');

    const campos = {
      titulo: categoria,
      categoria,
      urgencia,
      descricao: descricao.trim(),
      cep,
      endereco: endereco.trim(),
      latitude: coordenadas.latitude,
      longitude: coordenadas.longitude,
    };

    setSalvando(true);
    try {
      if (id) {
        const fotoUrl = fotoBase64 ? prepararFotoBase64(fotoBase64) : fotoAtual;
        await atualizarRelato(id, { ...campos, fotoUrl });
      } else {
        await criarRelato({ ...campos, autorUid: usuarioAtual.uid, autorNome: usuarioAtual.nome }, fotoBase64);
      }
      router.replace('/relatos');
    } catch (e) {
      setErro(mensagemDeErro(e));
    } finally {
      setSalvando(false);
    }
  };

  const titulo = id ? 'Editar relato' : 'Novo relato';

  if (carregandoRelato) {
    return (
      <Tela>
        <Cabecalho titulo={titulo} />
        <Carregando texto="Carregando relato..." />
      </Tela>
    );
  }

  if (erroCarregamento) {
    return (
      <Tela>
        <Cabecalho titulo={titulo} />
        <EstadoErro mensagem={erroCarregamento} aoTentarNovamente={tentarNovamente} />
      </Tela>
    );
  }

  const previaFoto = fotoBase64 ? `data:image/jpeg;base64,${fotoBase64}` : fotoAtual;

  return (
    <Tela>
      <Cabecalho titulo={titulo} />

      <SeletorCategoria valor={categoria} onChange={setCategoria} />

      <View style={styles.grupo}>
        <Text style={styles.rotulo}>Urgência</Text>
        <View style={styles.urgencias}>
          {URGENCIAS.map((nivel) => (
            <Pressable
              key={nivel}
              accessibilityRole="button"
              accessibilityState={{ selected: urgencia === nivel }}
              onPress={() => setUrgencia(nivel)}
              style={[styles.urgencia, urgencia === nivel && styles.urgenciaAtiva]}
            >
              <Text style={[styles.urgenciaTexto, urgencia === nivel && { color: cores.fundo }]}>{nivel}</Text>
            </Pressable>
          ))}
        </View>
      </View>

      <Campo rotulo="CEP" placeholder="00000-000" value={cep} onChangeText={alterarCep} keyboardType="number-pad" />

      <View style={styles.grupo}>
        <Text style={styles.rotulo}>Endereço</Text>
        <View style={styles.linhaEndereco}>
          <View style={{ flex: 1 }}>
            <Campo
              placeholder="Rua, número, bairro"
              value={endereco}
              onChangeText={setEndereco}
              accessibilityLabel="Endereço"
            />
          </View>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Usar minha localização"
            onPress={usarLocalizacao}
            disabled={buscandoLocal}
            style={styles.botaoGps}
          >
            {buscandoLocal ? (
              <ActivityIndicator color={cores.fundo} />
            ) : (
              <Feather name="map-pin" size={20} color={cores.fundo} />
            )}
          </Pressable>
        </View>
      </View>

      <Campo
        rotulo="Descrição"
        placeholder="Descreva o que está acontecendo"
        value={descricao}
        onChangeText={setDescricao}
        multiline
      />

      {previaFoto ? (
        <View style={styles.grupo}>
          <Image source={{ uri: previaFoto }} style={styles.previa} accessibilityLabel="Foto selecionada" />
          <View style={styles.linhaBotoes}>
            <Botao titulo="Trocar foto" tipo="secundario" onPress={escolherOrigemFoto} estilo={{ flex: 1 }} />
            <Botao titulo="Remover" tipo="perigo" onPress={removerFoto} estilo={{ flex: 1 }} />
          </View>
        </View>
      ) : (
        <Pressable accessibilityRole="button" onPress={escolherOrigemFoto} style={styles.upload}>
          <Feather name="camera" size={26} color={cores.primaria} />
          <Text style={styles.uploadTexto}>Adicionar foto (câmera ou galeria)</Text>
        </Pressable>
      )}

      {!!erro && <Text style={styles.erro}>{erro}</Text>}
      <Botao titulo={id ? 'Salvar alterações' : 'Enviar Relato'} onPress={salvar} carregando={salvando} />
    </Tela>
  );
}

const styles = StyleSheet.create({
  grupo: { gap: 6 },
  rotulo: { fontFamily: fontes.media, fontSize: 13, color: cores.suave },
  urgencias: { flexDirection: 'row', gap: 8 },
  urgencia: {
    flex: 1,
    minHeight: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: cores.borda,
    backgroundColor: cores.card,
    alignItems: 'center',
    justifyContent: 'center',
  },
  urgenciaAtiva: { backgroundColor: cores.primaria, borderColor: cores.primaria },
  urgenciaTexto: { fontFamily: fontes.semi, fontSize: 14, color: cores.suave },
  linhaEndereco: { flexDirection: 'row', gap: 8, alignItems: 'flex-start' },
  botaoGps: {
    width: 48,
    height: 48,
    borderRadius: 12,
    backgroundColor: cores.primaria,
    alignItems: 'center',
    justifyContent: 'center',
  },
  upload: {
    height: 96,
    borderRadius: 12,
    borderWidth: 1,
    borderStyle: 'dashed',
    borderColor: cores.primaria,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  uploadTexto: { fontFamily: fontes.semi, fontSize: 14, color: cores.primaria },
  previa: { width: '100%', height: 180, borderRadius: 12, backgroundColor: cores.card },
  linhaBotoes: { flexDirection: 'row', gap: 12 },
  erro: { fontFamily: fontes.regular, fontSize: 14, color: cores.perigoTexto, lineHeight: 20 },
});
