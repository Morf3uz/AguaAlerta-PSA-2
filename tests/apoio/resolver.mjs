// O Metro aceita import sem extensão e o Node não. Também troca o config/firebase
// do app (que usa AsyncStorage) por um conectado ao emulador.
export async function resolve(especificador, contexto, proximo) {
  if (especificador.endsWith('/config/firebase')) {
    return proximo(new URL('./firebase-teste.mjs', import.meta.url).href, contexto);
  }
  if (especificador.startsWith('.') && !/\.[cm]?js$/.test(especificador)) {
    return proximo(`${especificador}.js`, contexto);
  }
  return proximo(especificador, contexto);
}
