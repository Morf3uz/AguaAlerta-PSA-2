export function prepararFotoBase64(base64String) {
  if (!base64String) return null;

  if (base64String.length > 1000000) {
    throw new Error('A imagem selecionada é muito grande. Tire uma foto com menor resolução.');
  }

  return base64String.startsWith('data:image')
    ? base64String
    : `data:image/jpeg;base64,${base64String}`;
}