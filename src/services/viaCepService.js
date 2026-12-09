export async function buscarEnderecoPorCep(cep) {
  const cepLimpo = cep.replace(/\D/g, '');
  if (cepLimpo.length !== 8) {
    throw new Error('CEP inválido. Informe 8 dígitos.');
  }

  const resposta = await fetch(`https://viacep.com.br/ws/${cepLimpo}/json/`);
  if (!resposta.ok) {
    throw new Error('Falha ao consultar o serviço ViaCEP.');
  }

  const dados = await resposta.json();
  if (dados.erro) {
    throw new Error('CEP não encontrado.');
  }

  return {
    cep: dados.cep,
    endereco: `${dados.logradouro}${dados.bairro ? `, ${dados.bairro}` : ''}`,
    bairro: dados.bairro,
    cidade: `${dados.localidade}/${dados.uf}`,
  };
}