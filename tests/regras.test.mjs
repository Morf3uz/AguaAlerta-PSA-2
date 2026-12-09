import { test, before, after, beforeEach } from 'node:test';
import { readFileSync } from 'node:fs';
import { initializeTestEnvironment, assertFails, assertSucceeds } from '@firebase/rules-unit-testing';
import { doc, getDoc, setDoc, updateDoc, deleteDoc, arrayUnion, arrayRemove } from 'firebase/firestore';

let env;
const RELATO = {
  autorUid: 'ana', autorNome: 'Ana', titulo: 'Vazamento', descricao: 'cano', categoria: 'Vazamento',
  urgencia: 'Média', status: 'Aberto', fotoUrl: null, latitude: null, longitude: null,
  cep: '', endereco: 'Rua A', confirmacoesUid: [], criadoEm: new Date(),
};

const verificado = (uid) => env.authenticatedContext(uid, { email_verified: true }).firestore();
const naoVerificado = (uid) => env.authenticatedContext(uid, { email_verified: false }).firestore();
const anonimo = () => env.unauthenticatedContext().firestore();

before(async () => {
  env = await initializeTestEnvironment({
    projectId: 'demo-aguaalerta',
    firestore: { rules: readFileSync(new URL('../firestore.rules', import.meta.url), 'utf8'), host: '127.0.0.1', port: 8080 },
  });
});
after(() => env.cleanup());
beforeEach(async () => {
  await env.clearFirestore();
  await env.withSecurityRulesDisabled(async (ctx) => {
    const db = ctx.firestore();
    await setDoc(doc(db, 'Relatos/r1'), RELATO);
    await setDoc(doc(db, 'Usuarios/ana'), { nome: 'Ana' });
  });
});

// ---- Usuarios
test('perfil: dono lê e altera o próprio (mesmo sem e-mail verificado)', async () => {
  await assertSucceeds(getDoc(doc(naoVerificado('ana'), 'Usuarios/ana')));
  await assertSucceeds(setDoc(doc(naoVerificado('bia'), 'Usuarios/bia'), { nome: 'Bia' }));
  await assertSucceeds(setDoc(doc(verificado('ana'), 'Usuarios/ana'), { telefone: '1' }, { merge: true }));
});
test('perfil: ninguém lê ou altera o de outro; ninguém apaga', async () => {
  await assertFails(getDoc(doc(verificado('bia'), 'Usuarios/ana')));
  await assertFails(setDoc(doc(verificado('bia'), 'Usuarios/ana'), { nome: 'X' }));
  await assertFails(getDoc(doc(anonimo(), 'Usuarios/ana')));
  await assertFails(deleteDoc(doc(verificado('ana'), 'Usuarios/ana')));
});

// ---- Relatos: leitura
test('relatos: só conta verificada lê', async () => {
  await assertSucceeds(getDoc(doc(verificado('bia'), 'Relatos/r1')));
  await assertFails(getDoc(doc(naoVerificado('bia'), 'Relatos/r1')));
  await assertFails(getDoc(doc(anonimo(), 'Relatos/r1')));
});

// ---- criação
test('criar: autor verificado cria relato válido', async () => {
  await assertSucceeds(setDoc(doc(verificado('bia'), 'Relatos/r2'), { ...RELATO, autorUid: 'bia' }));
});
test('criar: recusa autor falso, status diferente, confirmações prévias, não verificado', async () => {
  await assertFails(setDoc(doc(verificado('bia'), 'Relatos/r2'), { ...RELATO, autorUid: 'ana' }));
  await assertFails(setDoc(doc(verificado('bia'), 'Relatos/r2'), { ...RELATO, autorUid: 'bia', status: 'Resolvido' }));
  await assertFails(setDoc(doc(verificado('bia'), 'Relatos/r2'), { ...RELATO, autorUid: 'bia', confirmacoesUid: ['x'] }));
  await assertFails(setDoc(doc(naoVerificado('bia'), 'Relatos/r2'), { ...RELATO, autorUid: 'bia' }));
});

// ---- edição pelo autor
test('autor edita conteúdo e resolve', async () => {
  await assertSucceeds(updateDoc(doc(verificado('ana'), 'Relatos/r1'), { descricao: 'novo', status: 'Resolvido' }));
});
test('autor não pode trocar autorUid nem usar status inválido', async () => {
  await assertFails(updateDoc(doc(verificado('ana'), 'Relatos/r1'), { autorUid: 'bia' }));
  await assertFails(updateDoc(doc(verificado('ana'), 'Relatos/r1'), { status: 'Qualquer' }));
});

// ---- outro morador
test('outro morador não edita nem resolve nem apaga', async () => {
  await assertFails(updateDoc(doc(verificado('bia'), 'Relatos/r1'), { descricao: 'hack' }));
  await assertFails(updateDoc(doc(verificado('bia'), 'Relatos/r1'), { status: 'Resolvido' }));
  await assertFails(deleteDoc(doc(verificado('bia'), 'Relatos/r1')));
});
test('outro morador confirma e desconfirma a própria confirmação', async () => {
  const db = verificado('bia');
  await assertSucceeds(updateDoc(doc(db, 'Relatos/r1'), { confirmacoesUid: arrayUnion('bia') }));
  await assertSucceeds(updateDoc(doc(db, 'Relatos/r1'), { confirmacoesUid: arrayRemove('bia') }));
});
test('outro morador não mexe na confirmação de terceiros', async () => {
  await assertFails(updateDoc(doc(verificado('bia'), 'Relatos/r1'), { confirmacoesUid: arrayUnion('caio') }));
  await assertFails(updateDoc(doc(verificado('bia'), 'Relatos/r1'), { confirmacoesUid: ['bia', 'caio'] }));
  await env.withSecurityRulesDisabled((ctx) => updateDoc(doc(ctx.firestore(), 'Relatos/r1'), { confirmacoesUid: ['caio'] }));
  await assertFails(updateDoc(doc(verificado('bia'), 'Relatos/r1'), { confirmacoesUid: [] }));
});
test('não verificado não confirma', async () => {
  await assertFails(updateDoc(doc(naoVerificado('bia'), 'Relatos/r1'), { confirmacoesUid: arrayUnion('bia') }));
});

// ---- exclusão
test('autor exclui o próprio relato', async () => {
  await assertSucceeds(deleteDoc(doc(verificado('ana'), 'Relatos/r1')));
});
