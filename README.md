# ÁguaAlerta

Aplicativo mobile em React Native + Expo + Firebase para moradores relatarem **falta de água e vazamentos**, com foto e localização, e acompanharem o andamento. Projeto final de PSAII — IFPR Campus Palmas, Sistemas de Informação.

**ODS relacionado:** ODS 6 — Água potável e saneamento.

## 1. Visão geral do sistema

O morador cria uma conta (com confirmação por e-mail), escolhe no menu **Serviços** o tipo de ocorrência e preenche o relato: urgência, endereço (pelo CEP, pelo GPS ou digitando), descrição e uma foto da câmera ou da galeria. Os relatos ficam no Firestore e aparecem em **Meus Relatos** com o status *Aberto*, *Em análise* ou *Resolvido*. Na aba **Comunidade**, outros moradores confirmam que o problema também acontece com eles; com 3 confirmações o relato aparece como *Em análise*.

## 2. Análise de requisitos

### 2.1 Requisitos funcionais

| Ref. | Descrição |
|------|-----------|
| RF01 | O sistema deve permitir que novos usuários se cadastrem utilizando e-mail e senha. |
| RF02 | O sistema deve permitir a autenticação (login) de usuários e manter a sessão persistida no dispositivo. |
| RF03 | O sistema deve disponibilizar a funcionalidade de recuperação de senha via envio de e-mail. |
| RF04 | O sistema deve controlar as informações dos usuários no banco de dados em nuvem (coleção `Usuarios`). |
| RF05 | O aplicativo deve permitir o encerramento seguro da sessão do usuário (logout). |
| RF06 | O usuário deve poder registrar um relato informando tipo, urgência, endereço e descrição. |
| RF07 | O usuário deve poder anexar uma foto ao relato, tirada pela câmera ou escolhida da galeria. |
| RF08 | O usuário deve poder preencher o endereço pela localização atual (GPS + OpenStreetMap). |
| RF09 | O usuário deve poder preencher o endereço a partir do CEP (API ViaCEP). |
| RF10 | O usuário deve poder consultar os próprios relatos, com status e número de confirmações. |
| RF11 | O usuário deve poder editar, marcar como resolvido e excluir os próprios relatos. |
| RF12 | O usuário deve poder consultar relatos de outros moradores e confirmar (ou desfazer a confirmação) que o problema também ocorre com ele. |
| RF13 | O usuário deve poder editar nome, telefone e CEP do perfil e solicitar a troca de senha. |

### 2.2 Requisitos não funcionais

| Ref. | Descrição |
|------|-----------|
| RNF01 | A interface deve apresentar estados visuais explícitos para carregamento, mensagens de erros de conexão e sinalização de telas/listas vazias. |
| RNF02 | As interfaces devem ser capazes de serem acessadas com, no máximo, 3 cliques a partir da tela inicial. |
| RNF03 | A aplicação deve ser restrita a usuários que tenham cadastro ativo (e-mail confirmado). |
| RNF04 | Tema escuro com contraste adequado, áreas de toque de no mínimo 44 px e status sempre escrito, não só indicado por cor. |
| RNF05 | As credenciais do Firebase ficam no arquivo `.env`, fora do GitHub. |
| RNF06 | O código segue estrutura modular (`src/app`, `components`, `config`, `constants`, `context`, `models`, `screens`, `services`, `utils`). |
| RNF07 | O app usa apenas serviços gratuitos (Firebase plano Spark, ViaCEP e OpenStreetMap). |

### 2.3 Regras de negócio

| Ref. | Descrição |
|------|-----------|
| RN01 | Para realizar o cadastro, é obrigatório informar o nome, e-mail e uma senha (mínimo de 6 caracteres). |
| RN02 | Para ativar o cadastro, é obrigatório que o usuário realize a validação do seu e-mail por um link. |
| RN03 | O sistema deve solicitar a permissão antes de acessar a câmera e a localização. |
| RN04 | Somente o autor pode editar, resolver ou excluir um relato. |
| RN05 | Um relato *Aberto* com 3 ou mais confirmações passa a ser exibido como *Em análise*. |
| RN06 | O usuário não confirma o próprio relato, e cada usuário conta uma única vez por relato. |
| RN07 | O endereço deve ter ao menos 5 caracteres e a descrição ao menos 10. |

## 3. Protótipos

Telas prototipadas no Figma (7 telas, tema escuro): Login, Cadastro, Recuperar senha, Serviços, Novo relato, Meus relatos e Perfil.

_Inserir aqui as imagens exportadas do Figma._

## 4. Diagramas

### 4.1 Diagrama de casos de uso

```mermaid
flowchart LR
  M([Morador])
  subgraph ÁguaAlerta
    A(Cadastrar conta)
    B(Confirmar e-mail)
    C(Entrar / Sair)
    D(Recuperar senha)
    E(Registrar relato)
    F(Anexar foto)
    G(Localizar por GPS)
    H(Buscar endereço por CEP)
    I(Consultar meus relatos)
    J(Editar / resolver / excluir relato)
    K(Confirmar relato de outro morador)
    L(Editar perfil)
  end
  M --- A & C & D & E & I & J & K & L
  A -.inclui.-> B
  E -.estende.-> F
  E -.estende.-> G
  E -.estende.-> H
```

### 4.2 Diagrama de classes

```mermaid
classDiagram
  class Usuario {
    +String uid
    +String nome
    +String email
    +String telefone
    +String cep
    +String bairro
    +String cidade
    +Date criadoEm
  }
  class Relato {
    +String id
    +String autorUid
    +String autorNome
    +String titulo
    +String descricao
    +String categoria
    +String urgencia
    +String status
    +String fotoUrl
    +Number latitude
    +Number longitude
    +String cep
    +String endereco
    +String[] confirmacoesUid
    +Date criadoEm
    +totalConfirmacoes() Number
    +statusAtual() String
  }
  Usuario "1" --> "*" Relato : registra
  Usuario "*" --> "*" Relato : confirma
```

## 5. Como rodar

Pré-requisitos: Node.js 22.13+ (ou 24+), uma conta no Firebase e o app **Expo Go** no celular (ou um emulador Android).

### 5.1 Firebase

1. Crie um projeto em https://console.firebase.google.com.
2. *Configurações do projeto → Seus apps → Web (`</>`)*: registre um app e copie os valores do `firebaseConfig`.
3. *Authentication → Método de login*: ative **E-mail/senha**.
4. *Firestore Database → Criar banco de dados*. Na aba **Regras**, cole o conteúdo de `firestore.rules` e publique.

O Firebase Storage não é usado: a foto é reduzida no aparelho e salva em base64 dentro do relato (ver `src/services/storageService.js`), o que funciona no plano gratuito.

### 5.2 Executar

```bash
npm ci
cp .env.example .env      # no PowerShell: Copy-Item .env.example .env
npx expo start -c
```

Preencha o `.env` com os dados do Firebase antes de rodar. Leia o QR code com o Expo Go (SDK 58), com o celular e o computador no mesmo Wi-Fi; se não conectar, use `npx expo start -c --tunnel`. O e-mail de confirmação pode cair no spam.

O `.npmrc` (`legacy-peer-deps=true`) precisa ficar na pasta: sem ele a instalação falha por um conflito de versão entre `react` e `react-dom` (o `react-dom` só é usado na versão web do Expo Router).

### 5.3 Gerar o APK

```bash
npx eas-cli@latest login
npx eas-cli@latest build -p android --profile preview
```

O `.easignore` envia o `.env` para o build (o `.gitignore` impede que ele vá para o GitHub). Baixe o `.apk` pelo link do EAS e anexe em **Releases**.

### 5.4 Testes e verificação

```bash
npm test               # modelos, validações, foto e mensagens de erro
npm run test:telas     # telas e navegação (Jest + Testing Library)
npm run test:firebase  # regras do Firestore e relatoService no emulador (precisa do Java 21+)
npm run lint
npx expo-doctor
```

O `test:firebase` sobe o emulador do Firestore com o `firestore.rules` do projeto (projeto `demo-aguaalerta`, nada vai para o Firebase real) e testa:

- `tests/regras.test.mjs`: quem pode ler, criar, editar, confirmar e excluir;
- `tests/servicos.test.mjs`: as funções do `relatoService` como as telas chamam (criar com foto, listar, 3 confirmações → "Em análise", editar, resolver, excluir, bloqueio de outro usuário e de conta sem e-mail confirmado).

O `test:telas` abre as rotas reais de `src/app` com o Firebase e os serviços externos simulados em memória, toca nos botões e confere a navegação: login e cadastro (com validações), Serviços → Novo relato → Meus Relatos, GPS e foto, editar, resolver e excluir, confirmar na Comunidade até "Em análise", erro de conexão com "Tentar novamente", editar perfil, alterar senha, sair e as abas.

O fluxo de login real (`authAuthService`) depende do Firebase Authentication e é testado no celular, seguindo o roteiro: cadastro → confirmar e-mail → login → relato com GPS e foto → segunda conta confirmando.

## 6. APIs e serviços (todos gratuitos)

| Serviço | Uso | Arquivo |
|---------|-----|---------|
| Firebase Authentication | cadastro, login, confirmação de e-mail, recuperação de senha | `src/services/authAuthService.js` |
| Cloud Firestore | CRUD de usuários e relatos | `src/services/relatoService.js` |
| ViaCEP | endereço a partir do CEP | `src/services/viaCepService.js` |
| OpenStreetMap (Nominatim) | endereço a partir do GPS | `src/services/localizacaoService.js` |
| Câmera e galeria (expo-image-picker) | foto do problema | `src/services/cameraService.js` |

Dados de endereço © contribuidores do OpenStreetMap (https://www.openstreetmap.org/copyright). O Nominatim pede identificação no `User-Agent` e no máximo 1 consulta por segundo; o app faz uma consulta por toque no botão de GPS.

## 7. Estrutura

```
src/
  app/            rotas do Expo Router (arquivos que apontam para src/screens)
    (auth)/       login, cadastro, recuperar-senha
    (app)/        área logada: novo-relato e as abas Serviços, Relatos e Perfil
  components/     Botao, Campo, CardRelato, StatusChip, Estados (carregando/erro/vazio)...
  config/         firebase.js
  constants/      tema (cores e fontes) e categorias
  context/        AuthContext (compartilha o useAuthService)
  models/         Usuario, Relato
  screens/        uma tela por arquivo
  services/       auth, relatos, câmera, localização, ViaCEP, foto
  utils/          validações e mensagens de erro
tests/            testes automatizados (node:test e, em tests/telas, Jest)
firestore.rules   regras de segurança do banco
firebase.json     configuração do emulador e das regras
```

## 8. Equipe

_Preencher com o nome de cada integrante e o que cada um desenvolveu._

## 9. Código fonte

Repositório: _inserir o link do GitHub_
