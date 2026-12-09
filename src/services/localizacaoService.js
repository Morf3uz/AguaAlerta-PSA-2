import * as Location from 'expo-location';

const NOMINATIM = 'https://nominatim.openstreetmap.org/reverse';

// Nominatim exige User-Agent e no máx. 1 consulta/s (só consulta ao tocar no botão)
async function buscarEnderecoOpenStreetMap(latitude, longitude) {
  const controle = new AbortController();
  const limite = setTimeout(() => controle.abort(), 8000);
  try {
    const url = `${NOMINATIM}?format=jsonv2&addressdetails=1&zoom=18&accept-language=pt-BR&lat=${latitude}&lon=${longitude}`;
    const resposta = await fetch(url, {
      headers: { 'User-Agent': 'AguaAlerta/1.0 (trabalho academico IFPR)', Accept: 'application/json' },
      signal: controle.signal,
    });
    if (!resposta.ok) return null;

    const dados = await resposta.json();
    const a = dados.address;
    if (!a) return null;

    const rua = [a.road, a.house_number].filter(Boolean).join(', ');
    const bairro = a.suburb ?? a.neighbourhood ?? a.city_district;
    const cidade = a.city ?? a.town ?? a.village ?? a.municipality;
    return {
      endereco: [rua, bairro, cidade].filter(Boolean).join(' - ') || dados.display_name,
      cep: a.postcode ?? '',
    };
  } catch {
    return null;
  } finally {
    clearTimeout(limite);
  }
}

export async function obterLocalizacaoAtual() {
  const { status } = await Location.requestForegroundPermissionsAsync();
  if (status !== 'granted') {
    throw new Error('Sem permissão de localização. Libere o acesso nas configurações ou digite o endereço.');
  }

  let posicao;
  try {
    posicao = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
  } catch {
    posicao = await Location.getLastKnownPositionAsync();
  }
  if (!posicao) {
    throw new Error('Não foi possível obter sua localização. Verifique se o GPS está ligado ou digite o endereço.');
  }
  const { latitude, longitude } = posicao.coords;
  const encontrado = await buscarEnderecoOpenStreetMap(latitude, longitude);

  return {
    latitude,
    longitude,
    endereco: encontrado?.endereco ?? `${latitude.toFixed(5)}, ${longitude.toFixed(5)}`,
    cep: encontrado?.cep ?? '',
  };
}
