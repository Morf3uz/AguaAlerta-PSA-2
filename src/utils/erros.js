const MENSAGENS = {
  'auth/invalid-email': 'O e-mail informado não é válido.',
  'auth/missing-password': 'Informe a senha.',
  'auth/invalid-credential': 'E-mail ou senha incorretos.',
  'auth/wrong-password': 'E-mail ou senha incorretos.',
  'auth/user-not-found': 'E-mail ou senha incorretos.',
  'auth/email-already-in-use': 'Já existe uma conta com esse e-mail.',
  'auth/weak-password': 'A senha precisa ter pelo menos 6 caracteres.',
  'auth/too-many-requests': 'Muitas tentativas. Aguarde um pouco e tente de novo.',
  'auth/network-request-failed': 'Sem conexão com a internet. Verifique a rede e tente de novo.',
  'permission-denied': 'Você não tem permissão para fazer isso.',
  'auth/invalid-api-key': 'Configuração do Firebase inválida. Confira o arquivo .env.',
  'auth/api-key-not-valid.-please-pass-a-valid-api-key.': 'Configuração do Firebase inválida. Confira o arquivo .env.',
  unavailable: 'Servidor indisponível. Verifique a conexão e tente de novo.',
};

export function mensagemDeErro(erro) {
  if (erro?.code && MENSAGENS[erro.code]) return MENSAGENS[erro.code];
  // fetch sem internet (ViaCEP)
  if (erro?.message === 'Network request failed') return MENSAGENS['auth/network-request-failed'];
  if (erro?.message) return erro.message;
  return 'Algo deu errado. Tente novamente.';
}
