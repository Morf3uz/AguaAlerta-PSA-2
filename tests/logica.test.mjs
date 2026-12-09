import { test } from 'node:test';
import assert from 'node:assert/strict';

import { Relato, relatoConverter, LIMITE_CONFIRMACOES_ANALISE } from '../src/models/Relatos.js';
import { Usuario, usuarioConverter } from '../src/models/Usuario.js';
import * as v from '../src/utils/validacao.js';
import { prepararFotoBase64 } from '../src/services/storageService.js';
import { mensagemDeErro } from '../src/utils/erros.js';

const base = { autorUid: 'u1', autorNome: 'Ana', titulo: 'Vazamento', descricao: 'd', categoria: 'Vazamento' };

test('statusAtual: Aberto com menos de 3 confirmações continua Aberto', () => {
  assert.equal(LIMITE_CONFIRMACOES_ANALISE, 3);
  assert.equal(new Relato({ ...base, confirmacoesUid: ['a', 'b'] }).statusAtual, 'Aberto');
});
test('statusAtual: Aberto com 3+ confirmações vira Em análise', () => {
  assert.equal(new Relato({ ...base, confirmacoesUid: ['a', 'b', 'c'] }).statusAtual, 'Em análise');
  assert.equal(new Relato({ ...base, confirmacoesUid: ['a', 'b', 'c', 'd'] }).statusAtual, 'Em análise');
});
test('statusAtual: Resolvido não volta para Em análise', () => {
  assert.equal(new Relato({ ...base, status: 'Resolvido', confirmacoesUid: ['a', 'b', 'c'] }).statusAtual, 'Resolvido');
});
test('totalConfirmacoes tolera lista ausente', () => {
  assert.equal(new Relato({ ...base, confirmacoesUid: undefined }).totalConfirmacoes, 0);
});

test('fromFirestore converte Timestamp em Date', () => {
  const d = new Date('2026-05-10T12:00:00Z');
  const snap = { id: 'r1', data: () => ({ ...base, criadoEm: { toDate: () => d } }) };
  const r = relatoConverter.fromFirestore(snap, {});
  assert.ok(r instanceof Relato);
  assert.equal(r.id, 'r1');
  assert.ok(r.criadoEm instanceof Date);
  assert.equal(r.criadoEm.getTime(), d.getTime());
});
test('fromFirestore mantém Date já convertido', () => {
  const d = new Date();
  const r = relatoConverter.fromFirestore({ id: 'x', data: () => ({ ...base, criadoEm: d }) }, {});
  assert.equal(r.criadoEm, d);
});
test('ordenação por data mais recente funciona após conversão', () => {
  const mk = (id, iso) => relatoConverter.fromFirestore({ id, data: () => ({ ...base, criadoEm: { toDate: () => new Date(iso) } }) });
  const lista = [mk('a', '2026-01-01'), mk('b', '2026-03-01'), mk('c', '2026-02-01')].sort((a, b) => b.criadoEm - a.criadoEm);
  assert.deepEqual(lista.map((r) => r.id), ['b', 'c', 'a']);
});
test('toFirestore não grava id nem getters', () => {
  const dados = relatoConverter.toFirestore(new Relato({ ...base, id: 'zzz', confirmacoesUid: ['a', 'b', 'c'] }));
  assert.equal(dados.id, undefined);
  assert.equal(dados.statusAtual, undefined);
  assert.equal(dados.status, 'Aberto');
  assert.deepEqual(Object.keys(dados).sort(), ['autorNome', 'autorUid', 'categoria', 'cep', 'confirmacoesUid', 'criadoEm', 'descricao', 'endereco', 'fotoUrl', 'latitude', 'longitude', 'status', 'titulo', 'urgencia']);
});
test('Usuario converter ida e volta', () => {
  const u = new Usuario({ uid: 'u1', nome: 'Ana', email: 'a@b.com' });
  const dados = usuarioConverter.toFirestore(u);
  const volta = usuarioConverter.fromFirestore({ id: 'u1', data: () => dados }, {});
  assert.equal(volta.nome, 'Ana');
  assert.equal(volta.email, 'a@b.com');
});

test('CEP: formatação e dígitos', () => {
  assert.equal(v.formatarCep('85555000'), '85555-000');
  assert.equal(v.formatarCep('85.555-000xx99'), '85555-000');
  assert.equal(v.formatarCep('855'), '855');
  assert.equal(v.somenteDigitos('85555-000'), '85555000');
});
test('iniciais do avatar', () => {
  assert.equal(v.iniciais('ana maria souza'), 'AS');
  assert.equal(v.iniciais('Douglas'), 'D');
  assert.equal(v.iniciais('   '), '?');
  assert.equal(v.iniciais(), '?');
});
test('e-mail', () => {
  assert.ok(v.emailValido('aluno@ifpr.edu.br'));
  assert.ok(v.emailValido('  a@b.com '));
  assert.ok(!v.emailValido('a@b'));
  assert.ok(!v.emailValido('sem arroba.com'));
  assert.ok(!v.emailValido('a b@c.com'));
});
test('formatarData', () => {
  assert.match(v.formatarData(new Date(2026, 4, 10)), /10\/05\/2026/);
  assert.equal(v.formatarData('2026-05-10'), '');
  assert.equal(v.formatarData(new Date('x')), '');
});

test('foto base64: prefixo, nulo e limite', () => {
  assert.equal(prepararFotoBase64(null), null);
  assert.equal(prepararFotoBase64('abc'), 'data:image/jpeg;base64,abc');
  assert.equal(prepararFotoBase64('data:image/png;base64,abc'), 'data:image/png;base64,abc');
  assert.throws(() => prepararFotoBase64('a'.repeat(1000001)), /muito grande/);
  assert.doesNotThrow(() => prepararFotoBase64('a'.repeat(1000000)));
});

test('mensagens de erro em português', () => {
  assert.equal(mensagemDeErro({ code: 'auth/invalid-credential' }), 'E-mail ou senha incorretos.');
  assert.equal(mensagemDeErro({ code: 'xyz', message: 'm' }), 'm');
  assert.equal(mensagemDeErro(undefined), 'Algo deu errado. Tente novamente.');
});

test('erro de rede do fetch vira mensagem em português', () => {
  assert.equal(
    mensagemDeErro(new TypeError('Network request failed')),
    'Sem conexão com a internet. Verifique a rede e tente de novo.',
  );
});
