// Firebase e serviços externos simulados em memória para os testes de tela.
import { useState } from 'react';
import { Relato } from '../../src/models/Relatos';
import { Usuario } from '../../src/models/Usuario';

export const banco = { contas: [], relatos: [], falharListagem: false, proximoId: 1 };

export function reiniciarBanco() {
  banco.contas = [];
  banco.relatos = [];
  banco.falharListagem = false;
  banco.proximoId = 1;
}

export function criarConta({ uid, nome, email, senha = '123456', verificado = true }) {
  banco.contas.push({ uid, nome, email, senha, verificado });
}

export function criarRelatoNoBanco(dados) {
  const relato = new Relato({
    id: `r${banco.proximoId++}`,
    titulo: dados.categoria,
    descricao: 'Problema relatado por um morador',
    endereco: 'Rua das Flores, 100',
    urgencia: 'Média',
    criadoEm: new Date(2026, 4, 10),
    ...dados,
  });
  banco.relatos.push(relato);
  return relato;
}

// substitui o hook de src/services/authAuthService
export function useAuthServiceSimulado() {
  const [usuarioAtual, setUsuarioAtual] = useState(null);

  const login = async (email, senha) => {
    const conta = banco.contas.find((c) => c.email === email && c.senha === senha);
    if (!conta) throw Object.assign(new Error('x'), { code: 'auth/invalid-credential' });
    if (!conta.verificado) throw new Error('Verificação de e-mail pendente.');
    const perfil = new Usuario({ uid: conta.uid, nome: conta.nome, email: conta.email });
    setUsuarioAtual(perfil);
    return perfil;
  };

  const cadastrar = async ({ nome, email, senha }) => {
    if (banco.contas.some((c) => c.email === email)) {
      throw Object.assign(new Error('x'), { code: 'auth/email-already-in-use' });
    }
    criarConta({ uid: `u${banco.contas.length + 1}`, nome, email, senha, verificado: false });
  };

  return {
    usuarioAtual,
    carregandoAuth: false,
    login,
    cadastrar,
    recuperarSenha: jest.fn(async () => {}),
    logout: async () => setUsuarioAtual(null),
    atualizarPerfil: async (campos) => setUsuarioAtual((atual) => new Usuario({ ...atual, ...campos })),
  };
}

// substitui src/services/relatoService
export const relatoServiceSimulado = {
  criarRelato: jest.fn(async (dados, fotoBase64) => {
    const relato = criarRelatoNoBanco({ ...dados, fotoUrl: fotoBase64 ? `data:image/jpeg;base64,${fotoBase64}` : null });
    return relato.id;
  }),
  listarRelatos: jest.fn(async () => {
    if (banco.falharListagem) throw Object.assign(new Error('x'), { code: 'unavailable' });
    return [...banco.relatos];
  }),
  listarRelatosDoUsuario: jest.fn(async (uid) => {
    if (banco.falharListagem) throw Object.assign(new Error('x'), { code: 'unavailable' });
    return banco.relatos.filter((r) => r.autorUid === uid);
  }),
  buscarRelatoPorId: jest.fn(async (id) => banco.relatos.find((r) => r.id === id) ?? null),
  atualizarRelato: jest.fn(async (id, campos) => {
    Object.assign(banco.relatos.find((r) => r.id === id), campos);
  }),
  excluirRelato: jest.fn(async (id) => {
    banco.relatos = banco.relatos.filter((r) => r.id !== id);
  }),
  alternarConfirmacaoRelato: jest.fn(async (id, uid, jaConfirmou) => {
    const relato = banco.relatos.find((r) => r.id === id);
    relato.confirmacoesUid = jaConfirmou
      ? relato.confirmacoesUid.filter((c) => c !== uid)
      : [...relato.confirmacoesUid, uid];
  }),
};
