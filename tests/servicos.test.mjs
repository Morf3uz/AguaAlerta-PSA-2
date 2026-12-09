// Roda o relatoService de verdade contra o emulador do Firestore com as regras do projeto.
import { test, beforeEach, after } from 'node:test';
import assert from 'node:assert/strict';
import { doc, getDoc, setDoc } from 'firebase/firestore';

import { db, encerrar, entrarComo, limparBanco } from './apoio/firebase-teste.mjs';
import { mensagemDeErro } from '../src/utils/erros.js';

// mesmos campos que a tela Novo relato envia
const campos = (extra = {}) => ({
  titulo: 'Vazamento na Rua',
  categoria: 'Vazamento na Rua',
  urgencia: 'Alta',
  descricao: 'Cano estourado na esquina',
  cep: '85555-000',
  endereco: 'Rua das Flores, 100 - Centro',
  latitude: -26.48,
  longitude: -51.99,
  ...extra,
});

// o relatoService guarda a referência da coleção ao ser carregado,
// então cada usuário do teste recebe a sua própria cópia do módulo
async function como(uid, emailVerificado = true) {
  entrarComo(uid, emailVerificado);
  return import(`../src/services/relatoService.js?usuario=${uid}-${emailVerificado}`);
}

async function criarComo(uid, extra) {
  const { criarRelato } = await como(uid);
  return criarRelato({ ...campos(extra), autorUid: uid, autorNome: uid }, extra?.foto ?? null);
}

beforeEach(limparBanco);
after(encerrar);

test('cria relato com foto e lê de volta com data convertida', async () => {
  const id = await criarComo('ana', { foto: 'AAAA' });
  const relato = await (await como('ana')).buscarRelatoPorId(id);

  assert.equal(relato.id, id);
  assert.equal(relato.status, 'Aberto');
  assert.equal(relato.statusAtual, 'Aberto');
  assert.equal(relato.fotoUrl, 'data:image/jpeg;base64,AAAA');
  assert.ok(relato.criadoEm instanceof Date);
  assert.deepEqual(relato.confirmacoesUid, []);
});

test('buscarRelatoPorId devolve null para id inexistente', async () => {
  const { buscarRelatoPorId } = await como('ana');
  assert.equal(await buscarRelatoPorId('nao-existe'), null);
});

test('Meus relatos traz só os do usuário, do mais novo para o mais antigo', async () => {
  const primeiro = await criarComo('ana');
  await new Promise((r) => setTimeout(r, 20));
  const segundo = await criarComo('ana');
  await criarComo('bia');

  const { listarRelatosDoUsuario } = await como('ana');
  const lista = await listarRelatosDoUsuario('ana');
  assert.deepEqual(lista.map((r) => r.id), [segundo, primeiro]);
});

test('Comunidade: outro morador vê todos os relatos', async () => {
  await criarComo('ana');
  await criarComo('bia');
  const { listarRelatos } = await como('caio');
  assert.equal((await listarRelatos()).length, 2);
});

test('3 confirmações deixam o relato "Em análise" e desfazer volta para "Aberto"', async () => {
  const id = await criarComo('ana');

  for (const uid of ['bia', 'caio', 'davi']) {
    const { alternarConfirmacaoRelato } = await como(uid);
    await alternarConfirmacaoRelato(id, uid, false);
  }
  let relato = await (await como('ana')).buscarRelatoPorId(id);
  assert.equal(relato.totalConfirmacoes, 3);
  assert.equal(relato.statusAtual, 'Em análise');
  assert.equal(relato.status, 'Aberto');

  const bia = await como('bia');
  await bia.alternarConfirmacaoRelato(id, 'bia', true);
  relato = await bia.buscarRelatoPorId(id);
  assert.equal(relato.totalConfirmacoes, 2);
  assert.equal(relato.statusAtual, 'Aberto');
});

test('autor edita (mesmos campos da tela de edição), resolve e exclui', async () => {
  const id = await criarComo('ana');
  const { atualizarRelato, buscarRelatoPorId, excluirRelato } = await como('ana');

  await atualizarRelato(id, { ...campos({ descricao: 'Agora alagou a calçada' }), fotoUrl: null });
  assert.equal((await buscarRelatoPorId(id)).descricao, 'Agora alagou a calçada');

  await atualizarRelato(id, { status: 'Resolvido' });
  assert.equal((await buscarRelatoPorId(id)).statusAtual, 'Resolvido');

  await excluirRelato(id);
  assert.equal(await buscarRelatoPorId(id), null);
});

test('outro morador não consegue editar nem excluir, e o erro sai em português', async () => {
  const id = await criarComo('ana');
  const { atualizarRelato, excluirRelato } = await como('bia');

  await assert.rejects(atualizarRelato(id, { descricao: 'mexi' }), (e) => {
    assert.equal(mensagemDeErro(e), 'Você não tem permissão para fazer isso.');
    return true;
  });
  await assert.rejects(excluirRelato(id), { code: 'permission-denied' });
});

test('autor não consegue confirmar o próprio relato', async () => {
  const id = await criarComo('ana');
  const { alternarConfirmacaoRelato } = await como('ana');
  await assert.rejects(alternarConfirmacaoRelato(id, 'ana', false), { code: 'permission-denied' });
});

test('conta sem e-mail confirmado não lista relatos', async () => {
  await criarComo('ana');
  const { listarRelatos } = await como('bia', false);
  await assert.rejects(listarRelatos(), { code: 'permission-denied' });
});

test('perfil: salvar com merge (como no Editar perfil) cria e atualiza o documento', async () => {
  entrarComo('ana');
  const ref = doc(db, 'Usuarios', 'ana');
  await setDoc(ref, { nome: 'Ana', telefone: '', cep: '', bairro: '', cidade: '', email: 'ana@teste.com' }, { merge: true });
  await setDoc(ref, { telefone: '46999999999' }, { merge: true });

  const dados = (await getDoc(ref)).data();
  assert.equal(dados.nome, 'Ana');
  assert.equal(dados.telefone, '46999999999');
});
