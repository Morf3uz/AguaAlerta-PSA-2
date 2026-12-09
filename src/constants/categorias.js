export const CATEGORIAS = [
  { nome: 'Falta de Água na Residência', icone: 'droplet' },
  { nome: 'Falta de Água na Rua', icone: 'droplet' },
  { nome: 'Vazamento na Calçada', icone: 'alert-triangle' },
  { nome: 'Vazamento na Rua', icone: 'alert-triangle' },
  { nome: 'Vazamento em Caixa Padrão', icone: 'alert-triangle' },
  { nome: 'Vazamento no Cavalete', icone: 'alert-triangle' },
];

export const URGENCIAS = ['Baixa', 'Média', 'Alta'];

export function categoriaValida(nome) {
  return CATEGORIAS.some((c) => c.nome === nome);
}
