// RN05: confirmações para o relato aparecer como "Em análise"
export const LIMITE_CONFIRMACOES_ANALISE = 3;

export class Relato {
  constructor({
    id = null,
    autorUid,
    autorNome,
    titulo,
    descricao,
    categoria,
    urgencia = 'Média',
    status = 'Aberto',
    fotoUrl = null,
    latitude = null,
    longitude = null,
    cep = '',
    endereco = '',
    confirmacoesUid = [],
    criadoEm = new Date(),
  }) {
    this.id = id;
    this.autorUid = autorUid;
    this.autorNome = autorNome;
    this.titulo = titulo;
    this.descricao = descricao;
    this.categoria = categoria;
    this.urgencia = urgencia;
    this.status = status;
    this.fotoUrl = fotoUrl;
    this.latitude = latitude;
    this.longitude = longitude;
    this.cep = cep;
    this.endereco = endereco;
    this.confirmacoesUid = confirmacoesUid;
    this.criadoEm = criadoEm;
  }

  get totalConfirmacoes() {
    return this.confirmacoesUid?.length || 0;
  }

  get statusAtual() {
    if (this.status === 'Aberto' && this.totalConfirmacoes >= LIMITE_CONFIRMACOES_ANALISE) {
      return 'Em análise';
    }
    return this.status;
  }
}

export const relatoConverter = {
  toFirestore: (relato) => ({
    autorUid: relato.autorUid,
    autorNome: relato.autorNome,
    titulo: relato.titulo,
    descricao: relato.descricao,
    categoria: relato.categoria,
    urgencia: relato.urgencia,
    status: relato.status,
    fotoUrl: relato.fotoUrl,
    latitude: relato.latitude,
    longitude: relato.longitude,
    cep: relato.cep,
    endereco: relato.endereco,
    confirmacoesUid: relato.confirmacoesUid,
    criadoEm: relato.criadoEm,
  }),
  fromFirestore: (snapshot, options) => {
    const data = snapshot.data(options);
    // Firestore devolve Timestamp
    const criadoEm = data.criadoEm?.toDate ? data.criadoEm.toDate() : data.criadoEm;
    return new Relato({ id: snapshot.id, ...data, criadoEm });
  },
};