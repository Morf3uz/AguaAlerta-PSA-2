import { Alert } from 'react-native';
import { act, fireEvent, renderRouter, screen, waitFor } from 'expo-router/testing-library';
import { banco, criarConta, criarRelatoNoBanco, reiniciarBanco } from './simulados';

jest.mock('../../src/config/firebase', () => ({ auth: {}, db: {} }));
jest.mock('../../src/services/authAuthService', () => ({
  useAuthService: () => require('./simulados').useAuthServiceSimulado(),
}));
jest.mock('../../src/services/relatoService', () => require('./simulados').relatoServiceSimulado);
jest.mock('../../src/services/localizacaoService', () => ({
  obterLocalizacaoAtual: jest.fn(async () => ({
    latitude: -26.48,
    longitude: -51.99,
    endereco: 'Rua Bento Munhoz, 50 - Centro - Palmas',
    cep: '85555-000',
  })),
}));
jest.mock('../../src/services/viaCepService', () => ({
  buscarEnderecoPorCep: jest.fn(async () => ({
    cep: '85555-000',
    endereco: 'Rua Coronel Bernardo, Centro',
    bairro: 'Centro',
    cidade: 'Palmas/PR',
  })),
}));
jest.mock('../../src/services/cameraService', () => ({
  tirarFoto: jest.fn(async () => 'FOTO'),
  escolherDaGaleria: jest.fn(async () => 'FOTO'),
}));
jest.mock('@expo-google-fonts/inter', () => ({ useFonts: () => [true] }));

// Alert não aparece no teste: guardamos os botões para "tocar" neles
let alertas = [];
beforeEach(() => {
  reiniciarBanco();
  alertas = [];
  jest.spyOn(Alert, 'alert').mockImplementation((titulo, mensagem, botoes) => alertas.push({ titulo, mensagem, botoes }));
});
afterEach(() => jest.restoreAllMocks());

async function tocarNoAlerta(titulo, textoDoBotao) {
  const alerta = alertas.findLast((a) => a.titulo === titulo);
  if (!alerta) throw new Error(`Alerta "${titulo}" não apareceu`);
  const botao = alerta.botoes.find((b) => b.text === textoDoBotao);
  await act(async () => botao.onPress?.());
}

async function abrirApp(initialUrl = '/') {
  return renderRouter('./src/app', { initialUrl });
}

async function entrar(email = 'ana@teste.com', senha = '123456') {
  await fireEvent.changeText(screen.getByLabelText('E-mail'), email);
  await fireEvent.changeText(screen.getByLabelText('Senha'), senha);
  await fireEvent.press(screen.getByText('Entrar'));
}

async function abrirLogado(url = '/') {
  criarConta({ uid: 'ana', nome: 'Ana Souza', email: 'ana@teste.com' });
  const app = await abrirApp();
  await entrar();
  if (url !== '/') await act(async () => require('expo-router').router.navigate(url));
  return app;
}

describe('acesso', () => {
  test('sem login o app abre no Login, mesmo pedindo uma tela da área logada', async () => {
    const app = await abrirApp('/relatos');
    expect(app.getPathname()).toBe('/login');
    expect(screen.getByText('ÁguaAlerta')).toBeVisible();
  });

  test('Login leva para Criar conta e Recuperar senha, e o botão voltar retorna', async () => {
    const app = await abrirApp();

    await fireEvent.press(screen.getByText('Criar conta'));
    await waitFor(() => expect(app.getPathname()).toBe('/cadastro'));
    await fireEvent.press(screen.getByLabelText('Voltar'));
    await waitFor(() => expect(app.getPathname()).toBe('/login'));

    await fireEvent.press(screen.getByText('Esqueceu senha?'));
    await waitFor(() => expect(app.getPathname()).toBe('/recuperar-senha'));
  });

  test('cadastro valida os campos, cria a conta e volta para o Login', async () => {
    const app = await abrirApp('/cadastro');

    await fireEvent.press(screen.getByText('Criar Conta'));
    expect(screen.getByText('Informe seu nome.')).toBeVisible();

    await fireEvent.changeText(screen.getByLabelText('Nome'), 'Bia Lima');
    await fireEvent.changeText(screen.getByLabelText('E-mail'), 'bia@teste.com');
    await fireEvent.changeText(screen.getByLabelText('Senha'), '123456');
    await fireEvent.changeText(screen.getByLabelText('Confirmar senha'), '654321');
    await fireEvent.press(screen.getByText('Criar Conta'));
    expect(screen.getByText('As senhas não conferem.')).toBeVisible();

    await fireEvent.changeText(screen.getByLabelText('Confirmar senha'), '123456');
    await fireEvent.changeText(screen.getByLabelText('CEP (opcional)'), '85555000');
    expect(screen.getByText('Centro - Palmas/PR')).toBeVisible();
    await fireEvent.press(screen.getByText('Criar Conta'));

    expect(banco.contas).toHaveLength(1);
    await tocarNoAlerta('Conta criada', 'OK');
    await waitFor(() => expect(app.getPathname()).toBe('/login'));
  });

  test('conta sem e-mail confirmado não entra; senha errada mostra erro em português', async () => {
    criarConta({ uid: 'bia', nome: 'Bia', email: 'bia@teste.com', verificado: false });
    const app = await abrirApp();

    await entrar('bia@teste.com');
    expect(screen.getByText('Verificação de e-mail pendente.')).toBeVisible();

    await entrar('bia@teste.com', 'errada');
    expect(screen.getByText('E-mail ou senha incorretos.')).toBeVisible();
    expect(app.getPathname()).toBe('/login');
  });

  test('login válido abre Serviços com as 6 ocorrências e as 3 abas', async () => {
    const app = await abrirLogado();
    await waitFor(() => expect(app.getPathname()).toBe('/'));
    expect(screen.getByText('Escolha o tipo de ocorrência que deseja relatar.')).toBeVisible();
    for (const nome of ['Falta de Água na Residência', 'Vazamento na Rua', 'Vazamento no Cavalete']) {
      expect(screen.getByText(nome)).toBeVisible();
    }
    expect(screen.getByText('Relatos')).toBeVisible();
    expect(screen.getByText('Perfil')).toBeVisible();
  });
});

describe('relatos', () => {
  test('Serviços → Novo relato (com o tipo escolhido) → enviar → aparece em Meus Relatos', async () => {
    const app = await abrirLogado();

    await fireEvent.press(screen.getByLabelText('Vazamento na Rua'));
    await waitFor(() => expect(app.getPathname()).toBe('/novo-relato'));
    expect(screen.getByLabelText('Tipo do problema: Vazamento na Rua')).toBeVisible();

    await fireEvent.press(screen.getByText('Enviar Relato'));
    expect(screen.getByText('Informe o endereço (pelo CEP, pelo GPS ou digitando).')).toBeVisible();

    await fireEvent.press(screen.getByLabelText('Usar minha localização'));
    expect(screen.getByDisplayValue('Rua Bento Munhoz, 50 - Centro - Palmas')).toBeVisible();
    expect(screen.getByDisplayValue('85555-000')).toBeVisible();

    await fireEvent.press(screen.getByText('Alta'));
    await fireEvent.changeText(screen.getByLabelText('Descrição'), 'Água jorrando no meio da rua');
    await fireEvent.press(screen.getByText('Adicionar foto (câmera ou galeria)'));
    await tocarNoAlerta('Foto do problema', 'Tirar foto');
    expect(screen.getByLabelText('Foto selecionada')).toBeVisible();

    await fireEvent.press(screen.getByText('Enviar Relato'));
    await waitFor(() => expect(app.getPathname()).toBe('/relatos'));

    const salvo = banco.relatos[0];
    expect(salvo).toMatchObject({ autorUid: 'ana', autorNome: 'Ana Souza', categoria: 'Vazamento na Rua', urgencia: 'Alta' });
    expect(salvo.fotoUrl).toBe('data:image/jpeg;base64,FOTO');
    await waitFor(() => expect(screen.getByText('Vazamento na Rua')).toBeVisible());
    expect(screen.getByText('Aberto')).toBeVisible();
    expect(screen.getByText('0 confirmações')).toBeVisible();
  });

  test('botão + de Meus Relatos abre o Novo relato e o seletor troca o tipo', async () => {
    const app = await abrirLogado('/relatos');
    await waitFor(() => expect(screen.getByText('Nenhum relato ainda')).toBeVisible());

    await fireEvent.press(screen.getByLabelText('Novo relato'));
    await waitFor(() => expect(app.getPathname()).toBe('/novo-relato'));

    await fireEvent.press(screen.getByLabelText('Tipo do problema: Falta de Água na Residência'));
    await fireEvent.press(screen.getByText('Vazamento no Cavalete'));
    expect(screen.getByLabelText('Tipo do problema: Vazamento no Cavalete')).toBeVisible();
  });

  test('tocar no próprio relato permite editar (campos carregados) e salvar', async () => {
    criarRelatoNoBanco({ autorUid: 'ana', autorNome: 'Ana Souza', categoria: 'Vazamento na Calçada', descricao: 'Vaza perto do poste' });
    const app = await abrirLogado('/relatos');

    await waitFor(() => expect(screen.getByText('Vazamento na Calçada')).toBeVisible());
    await fireEvent.press(screen.getByText('Vazamento na Calçada'));
    await tocarNoAlerta('Vazamento na Calçada', 'Editar');
    await waitFor(() => expect(app.getPathname()).toBe('/novo-relato'));
    await waitFor(() => expect(screen.getByDisplayValue('Vaza perto do poste')).toBeVisible());
    expect(screen.getByText('Editar relato')).toBeVisible();

    await fireEvent.changeText(screen.getByLabelText('Descrição'), 'Agora alagou a calçada inteira');
    await fireEvent.press(screen.getByText('Salvar alterações'));
    await waitFor(() => expect(app.getPathname()).toBe('/relatos'));
    expect(banco.relatos[0].descricao).toBe('Agora alagou a calçada inteira');
  });

  test('marcar como resolvido e excluir o próprio relato', async () => {
    criarRelatoNoBanco({ autorUid: 'ana', autorNome: 'Ana Souza', categoria: 'Vazamento na Rua' });
    await abrirLogado('/relatos');

    await waitFor(() => expect(screen.getByText('Vazamento na Rua')).toBeVisible());
    await fireEvent.press(screen.getByText('Vazamento na Rua'));
    await tocarNoAlerta('Vazamento na Rua', 'Marcar como resolvido');
    await waitFor(() => expect(screen.getByText('Resolvido')).toBeVisible());

    await fireEvent.press(screen.getByText('Vazamento na Rua'));
    expect(alertas.at(-1).botoes.map((b) => b.text)).not.toContain('Editar');
    await tocarNoAlerta('Vazamento na Rua', 'Excluir');
    await tocarNoAlerta('Excluir relato', 'Excluir');
    await waitFor(() => expect(screen.getByText('Nenhum relato ainda')).toBeVisible());
    expect(banco.relatos).toHaveLength(0);
  });

  test('Comunidade: confirmar, chegar a "Em análise" e desfazer', async () => {
    criarRelatoNoBanco({ autorUid: 'bia', autorNome: 'Bia Lima', categoria: 'Falta de Água na Rua', confirmacoesUid: ['caio', 'davi'] });
    criarRelatoNoBanco({ autorUid: 'ana', autorNome: 'Ana Souza', categoria: 'Vazamento na Rua' });
    await abrirLogado('/relatos');

    await waitFor(() => expect(screen.getByText('Vazamento na Rua')).toBeVisible());
    await fireEvent.press(screen.getByText('Comunidade'));
    await waitFor(() => expect(screen.getByText('Falta de Água na Rua')).toBeVisible());
    expect(screen.queryByText('Vazamento na Rua')).toBeNull();
    expect(screen.getByText('2 confirmações')).toBeVisible();
    expect(screen.getByText('Aberto')).toBeVisible();

    await fireEvent.press(screen.getByText('Também acontece comigo'));
    await waitFor(() => expect(screen.getByText('3 confirmações')).toBeVisible());
    expect(screen.getByText('Em análise')).toBeVisible();

    await fireEvent.press(screen.getByText('Confirmado · toque para desfazer'));
    await waitFor(() => expect(screen.getByText('2 confirmações')).toBeVisible());
    expect(screen.getByText('Aberto')).toBeVisible();
  });

  test('erro de conexão mostra "Tentar novamente" e recupera a lista', async () => {
    criarRelatoNoBanco({ autorUid: 'ana', autorNome: 'Ana Souza', categoria: 'Vazamento na Rua' });
    banco.falharListagem = true;
    await abrirLogado('/relatos');

    await waitFor(() => expect(screen.getByText('Não foi possível carregar')).toBeVisible());
    expect(screen.getByText('Servidor indisponível. Verifique a conexão e tente de novo.')).toBeVisible();

    banco.falharListagem = false;
    await fireEvent.press(screen.getByText('Tentar novamente'));
    await waitFor(() => expect(screen.getByText('Vazamento na Rua')).toBeVisible());
  });
});

describe('perfil', () => {
  test('mostra iniciais, edita o perfil com CEP e sai da conta', async () => {
    const app = await abrirLogado('/perfil');

    await waitFor(() => expect(screen.getByText('AS')).toBeVisible());
    expect(screen.getByText('Ana Souza')).toBeVisible();
    expect(screen.getByText('ana@teste.com')).toBeVisible();

    await fireEvent.press(screen.getByText('Editar perfil'));
    await fireEvent.changeText(screen.getByLabelText('Nome'), 'Ana Maria Souza');
    await fireEvent.changeText(screen.getByLabelText('CEP (opcional)'), '85555000');
    await fireEvent.press(screen.getByText('Salvar'));
    await waitFor(() => expect(screen.getByText('Ana Maria Souza')).toBeVisible());
    expect(screen.getByText('Centro - Palmas/PR')).toBeVisible();

    await fireEvent.press(screen.getByText('Alterar senha'));
    await tocarNoAlerta('Alterar senha', 'Enviar link');
    expect(alertas.at(-1).titulo).toBe('E-mail enviado');

    await fireEvent.press(screen.getByText('Sair da conta'));
    await tocarNoAlerta('Sair da conta', 'Sair');
    await waitFor(() => expect(app.getPathname()).toBe('/login'));
  });

  test('as abas levam a Serviços, Relatos e Perfil', async () => {
    const app = await abrirLogado();

    await fireEvent.press(screen.getByText('Relatos'));
    await waitFor(() => expect(app.getPathname()).toBe('/relatos'));
    await fireEvent.press(screen.getByText('Perfil'));
    await waitFor(() => expect(app.getPathname()).toBe('/perfil'));
    await fireEvent.press(screen.getByText('Serviços'));
    await waitFor(() => expect(app.getPathname()).toBe('/'));
  });
});
