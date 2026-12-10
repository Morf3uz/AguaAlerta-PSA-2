# ÁguaAlerta

Aplicativo para registrar falta de água e vazamentos no bairro. O morador escolhe o tipo de problema, informa onde está acontecendo (pelo CEP, pelo GPS ou digitando), descreve o que viu e, se quiser, anexa uma foto. Depois acompanha a situação do relato: Aberto, Em análise ou Resolvido.

Outros moradores também podem confirmar um relato tocando em "Também acontece comigo". Quando um relato chega a 3 confirmações, ele passa a aparecer como Em análise. Assim fica mais fácil saber quais problemas atingem mais gente.

Projeto final da disciplina de PSA II, feito em React Native com Expo e Firebase.

Integrantes: Douglas, Everton e Larissa.

## ODS 6

O projeto se relaciona com o Objetivo de Desenvolvimento Sustentável 6 da ONU, Água Potável e Saneamento. Quanto antes um vazamento ou uma falta de água é avisado, menos água se perde.

## O que o app faz

- Cadastro com nome, e-mail e senha, com confirmação por link enviado ao e-mail
- Login com sessão salva no aparelho e recuperação de senha por e-mail
- Menu com 6 tipos de ocorrência: falta de água na residência ou na rua e vazamento na calçada, na rua, na caixa padrão ou no cavalete
- Novo relato com urgência, endereço, descrição e foto da câmera ou da galeria
- Endereço preenchido pelo CEP (ViaCEP) ou pela localização do celular (OpenStreetMap)
- Lista dos próprios relatos, com opções para editar, marcar como resolvido e excluir
- Lista da comunidade, onde dá para confirmar relatos de outros moradores
- Perfil com edição de nome, telefone e CEP, troca de senha e saída da conta

As funções principais ficam a no máximo 3 toques da tela inicial. Por exemplo, abrir um novo relato leva 1 toque, e editar um relato ou sair da conta leva 3.

## Telas

| Tela | Para que serve |
|------|----------------|
| Login | Entrar, criar conta ou recuperar a senha |
| Cadastro | Criar a conta (o CEP é opcional e completa bairro e cidade) |
| Recuperar senha | Receber por e-mail o link para criar uma nova senha |
| Serviços | Tela inicial, com os 6 tipos de ocorrência |
| Novo relato | Formulário do relato, que também é usado para editar |
| Relatos | Abas "Meus" e "Comunidade" |
| Perfil | Dados do usuário, editar perfil, alterar senha, sobre o app e sair |

A navegação usa o Expo Router: um Stack para as telas de login e outro para a área logada, com três abas embaixo (Serviços, Relatos e Perfil).

## Tecnologias

- React Native 0.88 e React 19
- Expo SDK 58 e Expo Router
- Firebase Authentication para login, cadastro e recuperação de senha
- Cloud Firestore para usuários e relatos (coleções `Usuarios` e `Relatos`)
- expo-image-picker para câmera e galeria, e expo-location para o GPS
- APIs externas: ViaCEP para o CEP e Nominatim (OpenStreetMap) para o endereço a partir do GPS

A foto é reduzida antes do envio e salva junto com o relato no Firestore. Com isso o projeto continua no plano gratuito do Firebase, sem usar o Storage.

## Estrutura

```
src/
  app/          rotas do Expo Router (auth, abas e novo relato)
  components/   botão, campo, cabeçalho, cartão de relato, estados de carregando/erro/vazio
  config/       inicialização do Firebase
  constants/    tema (cores e fontes) e categorias
  context/      AuthContext, com o usuário logado
  models/       Usuario e Relato, com os conversores do Firestore
  screens/      conteúdo de cada tela
  services/     autenticação, relatos, câmera, localização, foto e ViaCEP
  utils/        validações e mensagens de erro
tests/          testes de lógica, regras do Firestore, serviços e telas
firestore.rules regras de acesso do banco
```

## Como rodar

Você vai precisar do Node.js 22 ou mais novo, de um projeto no Firebase com Authentication (e-mail e senha) e Firestore ativados, e do app Expo Go no celular ou de um emulador Android.

1. Clone o repositório e instale as dependências:

   ```bash
   git clone https://github.com/Morf3uz/AguaAlerta-PSA-2.git
   cd AguaAlerta-PSA-2
   npm install
   ```

2. Copie o `.env.example` para `.env` e preencha com os dados do seu app da Web no Firebase. O `.env` está no `.gitignore`, então as credenciais não vão para o GitHub.

3. Publique as regras do Firestore (opcional, mas recomendado):

   ```bash
   npx firebase-tools deploy --only firestore:rules
   ```

4. Inicie o projeto e leia o QR code com o Expo Go:

   ```bash
   npx expo start
   ```

## Testes

```bash
npm test               # lógica: status, conversores, validações e mensagens de erro
npm run test:firebase  # regras do Firestore e serviços, no emulador do Firebase (precisa de Java)
npm run test:telas     # navegação e telas, com Jest
```

## APK

O APK para Android fica na aba [Releases](https://github.com/Morf3uz/AguaAlerta-PSA-2/releases). Ele é gerado com o EAS Build pelo perfil `preview`:

```bash
npx eas-cli build -p android --profile preview
```

## Uso de IA

Usamos ferramentas de IA para ajudar no planejamento do projeto e na escrita dos testes.

## Licença

Distribuído sob a licença que está no arquivo [LICENSE](LICENSE).
