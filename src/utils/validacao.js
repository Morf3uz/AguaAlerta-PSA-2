export function emailValido(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim());
}

export function somenteDigitos(texto) {
  return texto.replace(/\D/g, '');
}

// 85555000 -> 85555-000
export function formatarCep(texto) {
  const digitos = somenteDigitos(texto).slice(0, 8);
  return digitos.length > 5 ? `${digitos.slice(0, 5)}-${digitos.slice(5)}` : digitos;
}

export function iniciais(nome = '') {
  const partes = nome.trim().split(/\s+/).filter(Boolean);
  if (partes.length === 0) return '?';
  const ultima = partes.length > 1 ? partes[partes.length - 1][0] : '';
  return (partes[0][0] + ultima).toUpperCase();
}

export function formatarData(data) {
  if (!(data instanceof Date) || Number.isNaN(data.getTime())) return '';
  return data.toLocaleDateString('pt-BR');
}
