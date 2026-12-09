import { initializeApp } from 'firebase/app';
import { connectFirestoreEmulator, getFirestore, terminate } from 'firebase/firestore';

export const PROJETO = 'demo-aguaalerta';
export const auth = null;
export let db;

const conexoes = {};

// troca o usuário logado; os services leem o "db" exportado aqui
export function entrarComo(uid, emailVerificado = true) {
  const chave = `${uid}-${emailVerificado}`;
  if (!conexoes[chave]) {
    const app = initializeApp({ projectId: PROJETO }, chave);
    const firestore = getFirestore(app);
    connectFirestoreEmulator(firestore, '127.0.0.1', 8080, {
      mockUserToken: { sub: uid, user_id: uid, email_verified: emailVerificado },
    });
    conexoes[chave] = firestore;
  }
  db = conexoes[chave];
}

export async function limparBanco() {
  await fetch(`http://127.0.0.1:8080/emulator/v1/projects/${PROJETO}/databases/(default)/documents`, {
    method: 'DELETE',
  });
}

// fecha as conexões para o processo do teste poder terminar
export async function encerrar() {
  await Promise.all(Object.values(conexoes).map((firestore) => terminate(firestore)));
}
