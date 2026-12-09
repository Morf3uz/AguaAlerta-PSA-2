import * as ImagePicker from 'expo-image-picker';
import { ImageManipulator, SaveFormat } from 'expo-image-manipulator';

// a foto vai em base64 no documento do Firestore (limite de 1 MB), então reduz antes
async function reduzirFoto(uri) {
  const contexto = ImageManipulator.manipulate(uri);
  contexto.resize({ width: 800 });
  const imagem = await contexto.renderAsync();
  const resultado = await imagem.saveAsync({ compress: 0.5, format: SaveFormat.JPEG, base64: true });
  contexto.release();
  imagem.release();
  return resultado.base64;
}

export async function tirarFoto() {
  const permissao = await ImagePicker.requestCameraPermissionsAsync();
  if (!permissao.granted) {
    throw new Error('Sem permissão para usar a câmera. Libere o acesso nas configurações do aparelho.');
  }
  const resultado = await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.8 });
  if (resultado.canceled) return null;
  return reduzirFoto(resultado.assets[0].uri);
}

export async function escolherDaGaleria() {
  const resultado = await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.8 });
  if (resultado.canceled) return null;
  return reduzirFoto(resultado.assets[0].uri);
}
