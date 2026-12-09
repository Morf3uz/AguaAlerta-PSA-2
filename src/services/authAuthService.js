import { useState, useEffect } from 'react';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
  signOut,
  onAuthStateChanged,
} from 'firebase/auth';
import { doc, setDoc, getDoc } from 'firebase/firestore';
import { auth, db } from '../config/firebase';
import { Usuario, usuarioConverter } from '../models/Usuario';

// se não conseguir ler o perfil (sem internet, por ex.), usa os dados da conta
async function carregarPerfil(firebaseUser) {
  try {
    const ref = doc(db, 'Usuarios', firebaseUser.uid).withConverter(usuarioConverter);
    const snap = await getDoc(ref);
    if (snap.exists()) {
      const perfil = snap.data();
      perfil.email = perfil.email || firebaseUser.email;
      return perfil;
    }
  } catch {
    // segue com o perfil básico
  }
  return new Usuario({
    uid: firebaseUser.uid,
    nome: firebaseUser.displayName || firebaseUser.email,
    email: firebaseUser.email,
  });
}

export function useAuthService() {
  const [usuarioAtual, setUsuarioAtual] = useState(null);
  const [carregandoAuth, setCarregandoAuth] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser && firebaseUser.emailVerified) {
        setUsuarioAtual(await carregarPerfil(firebaseUser));
      } else {
        setUsuarioAtual(null);
      }
      setCarregandoAuth(false);
    });
    return unsubscribe;
  }, []);

  const cadastrar = async ({ nome, email, senha, telefone, cep, bairro, cidade }) => {
    const userCredential = await createUserWithEmailAndPassword(auth, email, senha);
    const uid = userCredential.user.uid;

    try {
      const novoUsuario = new Usuario({ uid, nome, email, telefone, cep, bairro, cidade });
      const ref = doc(db, 'Usuarios', uid).withConverter(usuarioConverter);
      await setDoc(ref, novoUsuario);

      await sendEmailVerification(userCredential.user);
    } finally {
      await signOut(auth);
    }
  };

  const login = async (email, senha) => {
    const userCredential = await signInWithEmailAndPassword(auth, email, senha);

    if (!userCredential.user.emailVerified) {
      await sendEmailVerification(userCredential.user).catch(() => {});
      await signOut(auth);
      throw new Error('Verificação de e-mail pendente. Reenviamos o link: acesse sua caixa de entrada (e o spam) antes de entrar.');
    }

    const perfil = await carregarPerfil(userCredential.user);
    setUsuarioAtual(perfil);
    return perfil;
  };

  const recuperarSenha = async (email) => {
    await sendPasswordResetEmail(auth, email);
  };

  const logout = async () => {
    await signOut(auth);
    setUsuarioAtual(null);
  };

  const atualizarPerfil = async (campos) => {
    // merge cria o documento caso a conta ainda não tenha perfil
    await setDoc(doc(db, 'Usuarios', usuarioAtual.uid), { ...campos, email: usuarioAtual.email }, { merge: true });
    setUsuarioAtual(new Usuario({ ...usuarioAtual, ...campos }));
  };

  return { usuarioAtual, carregandoAuth, cadastrar, login, recuperarSenha, logout, atualizarPerfil };
}