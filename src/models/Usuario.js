export class Usuario {
  constructor({ uid, nome, email, telefone = '', cep = '', bairro = '', cidade = '', criadoEm = new Date() }) {
    this.uid = uid;
    this.nome = nome;
    this.email = email;
    this.telefone = telefone;
    this.cep = cep;
    this.bairro = bairro;
    this.cidade = cidade;
    this.criadoEm = criadoEm;
  }
}

export const usuarioConverter = {
  toFirestore: (usuario) => ({
    nome: usuario.nome,
    email: usuario.email,
    telefone: usuario.telefone,
    cep: usuario.cep,
    bairro: usuario.bairro,
    cidade: usuario.cidade,
    criadoEm: usuario.criadoEm,
  }),
  fromFirestore: (snapshot, options) => {
    const data = snapshot.data(options);
    return new Usuario({ uid: snapshot.id, ...data });
  },
};