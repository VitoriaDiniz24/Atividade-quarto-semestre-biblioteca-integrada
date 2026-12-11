# BookFlow

Sistema web full stack para gerenciamento de biblioteca (acervo de livros, autores, usuários e controle de empréstimos), desenvolvido para a disciplina de **Construção de Software** — Curso Superior de Tecnologia em Sistemas para Internet, **Universidade Estadual de Goiás (UEG)**, Unidade Universitária de Goianésia.

* **Orientador:** Prof. Cristiano Couto
* **Autoras:** Vitória Maria Diniz Pereira e Wanessa Santos Oliveira

## Visão Geral da Arquitetura

O sistema foi construído em uma arquitetura de três camadas desacopladas, garantindo separação de responsabilidades entre interface, regras de aplicação e persistência transacional:

```
┌───────────────────────────┐      HTTP / JSON       ┌───────────────────────────┐      Sequelize / SQL      ┌───────────────────────────┐
│         Front-end         │ ─────────────────────▶ │         Back-end          │ ────────────────────────▶ │      Banco de Dados       │
│  HTML5 / CSS3 / VanillaJS │ ◀───────────────────── │   Node.js / Express / JWT │ ◀──────────────────────── │        PostgreSQL         │
└───────────────────────────┘   Authorization Header └───────────────────────────┘   Procedures & Triggers   └───────────────────────────┘
```

1. **Front-end (`frontend/`):** Páginas estáticas que consomem a API via `fetch`, armazenam o token JWT localmente, exibem controles condicionais de acordo com o perfil autenticado (`leitor` ou `bibliotecario`) e renderizam dados com `textContent`.
2. **Back-end (`backend/`):** API RESTful organizada em `routes`, `middlewares`, `controllers` e `models`, responsável por autenticação JWT, autorização baseada em perfil, validação de entrada e mapeamento de erros.
3. **Banco de Dados (`backend/database/`):** PostgreSQL responsável pela integridade referencial e pela execução atômica de empréstimos, cálculo de atrasos e auditoria via *Stored Procedure*, *Function* e *Triggers*.

## Tecnologias Utilizadas

| Camada | Tecnologias |
| :--- | :--- |
| **Back-end** | Node.js, Express, Sequelize ORM, `pg` (node-postgres), `jsonwebtoken`, `bcryptjs`/`bcrypt`, `dotenv`, `cors`, `nodemon` (dev) |
| **Banco de Dados** | PostgreSQL (administrado via pgAdmin / `psql`) |
| **Front-end** | HTML5, CSS3, JavaScript (ES6+) |
| **Testes e Verificação** | Thunder Client (extensão VS Code), pgAdmin e Playwright (E2E/Integração) |

## Estrutura do Projeto

```
BOOKFLOW/
├── .gitignore
├── README.md
├── package.json                        # Configuração e dependências do Playwright (raiz)
├── playwright.config.js                # Configuração dos navegadores (Chromium, Firefox, WebKit)
├── tests/                              # Suíte de testes automatizados (Playwright)
│   ├── autores.spec.js
│   ├── emprestimo.spec.js
│   ├── livros.spec.js
│   └── login.spec.js
├── backend/
│   ├── .env                            # Variáveis de ambiente (configurar antes da execução)
│   ├── package.json                    # Dependências e scripts (start, dev)
│   ├── package-lock.json
│   ├── database/
│   │   ├── criartabelas.sql            # 1º: Tabelas, chaves primárias, estrangeiras e checks
│   │   ├── procedureemprestimo.sql     # 2º: Stored Procedure realizar_emprestimo
│   │   ├── functionemprestimo.sql      # 3º: Function calcular_dias_atraso
│   │   ├── triggerauditoria.sql        # 4º: Triggers de estoque e auditoria_emprestimos
│   │   └── consultaremprestimo.sql     # Consultas SQL auxiliares
│   └── src/
│       ├── app.js                      # Instância Express, middlewares globais e registro de rotas
│       ├── server.js                   # Inicialização do servidor HTTP (porta 3000)
│       ├── config/
│       │   └── database.js             # Configuração da conexão Sequelize
│       ├── controllers/
│       │   ├── authController.js       # Cadastro e autenticação de usuários
│       │   ├── autorController.js      # CRUD de autores
│       │   ├── livroController.js      # CRUD de livros e cálculo de disponibilidade
│       │   ├── emprestimoController.js # Empréstimos, devoluções e consulta de atraso
│       │   └── usuarioController.js    # Listagem de usuários
│       ├── middlewares/
│       │   ├── authMiddleware.js       # Verificação de Bearer Token JWT e controle de perfil
│       │   ├── logger.js               # Log de requisições HTTP no terminal
│       │   ├── tratamentoerros.js      # Interceptador global de exceções e códigos SQLSTATE
│       │   └── validarIdParam.js       # Validação de parâmetros numéricos :id
│       ├── models/
│       │   ├── index.js                # Relacionamentos entre modelos
│       │   ├── Usuario.js
│       │   ├── Autor.js
│       │   ├── Livro.js
│       │   └── Emprestimo.js
│       └── routes/
│           ├── authRoutes.js
│           ├── autorRoutes.js
│           ├── livroRoutes.js
│           ├── emprestimoRoutes.js
│           └── usuarioRoutes.js
└── frontend/
    ├── index.html                      # Tela de login
    ├── cadastro.html                   # Tela de cadastro
    ├── livros.html                     # Acervo de livros
    ├── autores.html                    # Cadastro e consulta de autores
    ├── emprestimos.html                # Gestão de empréstimos e devoluções
    ├── css/
    │   └── style.css
    └── js/
        ├── api.js                      # Wrapper fetch com injeção de token e tratamento 401
        ├── auth.js                     # Fluxo de login, cadastro e logout
        ├── livros.js                   # Operações de livros no front-end
        ├── autores.js                  # Operações de autores no front-end
        └── emprestimos.js              # Operações de empréstimos no front-end
```

## Instalação e Execução

### Pré-requisitos

* [Node.js](https://nodejs.org/) v18 ou superior
* [PostgreSQL](https://www.postgresql.org/) v14 ou superior em execução
* Navegador web (e extensão **Live Server** no VS Code, opcional, para servir o front-end)

### 1. Instalar dependências

```bash
cd backend
npm install
```

### 2. Configurar variáveis de ambiente

O repositório já contém o arquivo `backend/.env. Edite-o preenchendo as credenciais do seu PostgreSQL e uma chave secreta para assinatura dos tokens:

```env
PORT=3000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=bookflow
DB_USER=postgres
DB_PASSWORD=sua_senha_postgres
JWT_SECRET=sua_chave_secreta_jwt
```

> **Importante:** Não deixe `JWT_SECRET` em branco. Caso contrário, o servidor iniciará, mas todas as operações de login e validação de rotas protegidas falharão.

### 3. Iniciar o servidor

```bash
# Modo produção / padrão
npm start

# Modo desenvolvimento (com nodemon)
npm run dev
```

Saída esperada no terminal:

```text
BookFlow rodando na porta 3000
```

Para acessar o front-end, abra `frontend/index.html` no navegador ou utilize o Live Server apontando para a pasta `frontend/`.

## Configuração do Banco de Dados

Crie um banco de dados chamado `bookflow` no PostgreSQL (via **pgAdmin**, Dbeaver ou `psql`) e execute os scripts da pasta `backend/database/` **rigorosamente na ordem abaixo**:

1. `criartabelas.sql` — Cria as tabelas `usuarios`, `autores`, `livros`, `emprestimos` e `auditoria_emprestimos`.
2. `procedureemprestimo.sql` — Cria a procedure `realizar_emprestimo`.
3. `functionemprestimo.sql` — Cria a function `calcular_dias_atraso`.
4. `triggerauditoria.sql` — Cria os triggers de atualização de estoque e gravação de log na tabela `auditoria_emprestimos`.

*(O arquivo `consultaremprestimo.sql` contém apenas queries de apoio para inspeção manual).*

## Perfis de Acesso e Primeiro Uso

O sistema possui dois perfis de autorização embutidos no payload do token JWT (válido por **1 hora**):

* **`leitor`:** Consulta livros e autores, realiza empréstimos para si próprio, lista seus empréstimos e verifica seus atrasos.
* **`bibliotecario`:** Acesso administrativo completo — cadastra, edita e remove autores e livros; lista todos os usuários; lista todos os empréstimos; cria empréstimos para qualquer usuário; registra devoluções.

### Promoção para `bibliotecario` (Passo Obrigatório)

A rota pública `POST /auth/cadastro` cria usuários **exclusivamente com o perfil `leitor`** (campos `perfil` enviados na requisição são ignorados por segurança) e não há script de *seed* inicial. Para utilizar as rotas administrativas:

1. Crie uma conta pela tela `cadastro.html` ou via `POST /auth/cadastro` (ex.: `vitoria@bookflow.com`).
2. Execute o comando SQL abaixo no **pgAdmin**:

   ```sql
   UPDATE usuarios
   SET perfil = 'bibliotecario'
   WHERE email = 'vitoria@bookflow.com';
   ```

3. Efetue um **novo login** (`POST /auth/login`) para obter um token JWT atualizado com o perfil `bibliotecario`.

## Regras de Negócio

* **Estoque de Livros:**
  * Na criação (`POST /livros`), `quantidade_disponivel` recebe o valor de `quantidade_total`.
  * Na atualização (`PUT /livros/:id`), `quantidade_disponivel` é recalculada automaticamente conforme a diferença entre o novo total e os exemplares emprestados ativos (impedindo reduzir o total abaixo dos exemplares já emprestados).
  * No empréstimo (`realizar_emprestimo`), o estoque disponível é decrementado em `1`.
  * Na devolução (`triggerauditoria.sql`), um trigger incrementa `+1` no estoque disponível e impede reabertura manual de registros devolvidos caso o estoque esteja zerado.
* **Restrições de Empréstimo:**
  * Limite máximo de **3 empréstimos ativos** simultâneos por usuário.
  * Proibição de empréstimo duplicado do **mesmo livro** enquanto houver um empréstimo ativo desse título para o mesmo usuário.
  * Bloqueio de empréstimo quando `quantidade_disponivel <= 0`.
  * Exigência de `dias_prazo` inteiro e maior que zero.
* **Auditoria Automática:**
  * Inserções e alterações de status em `emprestimos` são registradas automaticamente na tabela `auditoria_emprestimos` (`CRIACAO` e `ALTERACAO`).
* **Integridade Referencial:**
  * Autores com livros associados não podem ser excluídos (`409 Conflict`).

## Endpoints da API

Rotas autenticadas exigem o cabeçalho HTTP:

```http
Authorization: Bearer <token_jwt>
```

### Geral e Autenticação

| Método | Rota | Permissão | Descrição |
| :--- | :--- | :--- | :--- |
| `GET` | `/` | Pública | Healthcheck da API (`200 OK`) |
| `POST` | `/auth/cadastro` | Pública | Cadastra novo usuário como `leitor` (`201 Created`) |
| `POST` | `/auth/login` | Pública | Autentica credenciais e retorna token JWT (`200 OK`) |

### Usuários

| Método | Rota | Permissão | Descrição |
| :--- | :--- | :--- | :--- |
| `GET` | `/usuarios` | `bibliotecario` | Lista usuários cadastrados (`id`, `nome`, `email`, `perfil`) |

### Autores

| Método | Rota | Permissão | Descrição |
| :--- | :--- | :--- | :--- |
| `GET` | `/autores` | Autenticado | Lista autores (filtro opcional `?nome=...`) |
| `GET` | `/autores/:id` | Autenticado | Retorna detalhes de um autor (`200` ou `404`) |
| `POST` | `/autores` | `bibliotecario` | Cadastra novo autor (`201 Created`) |
| `PUT` | `/autores/:id` | `bibliotecario` | Atualiza dados de um autor (`200 OK`) |
| `DELETE` | `/autores/:id` | `bibliotecario` | Remove autor sem livros vinculados (`200` ou `409`) |

### Livros

| Método | Rota | Permissão | Descrição |
| :--- | :--- | :--- | :--- |
| `GET` | `/livros` | Autenticado | Lista livros e seus autores (filtros `?titulo=...` e `?autor=...`) |
| `GET` | `/livros/:id` | Autenticado | Retorna detalhes de um livro (`200` ou `404`) |
| `POST` | `/livros` | `bibliotecario` | Cadastra livro vinculado a um `autor_id` existente (`201 Created`) |
| `PUT` | `/livros/:id` | `bibliotecario` | Atualiza livro e recalcula estoque disponível (`200 OK`) |
| `DELETE` | `/livros/:id` | `bibliotecario` | Remove um livro (`200 OK`) |

### Empréstimos

| Método | Rota | Permissão | Descrição |
| :--- | :--- | :--- | :--- |
| `GET` | `/emprestimos` | Autenticado | **Leitor:** lista apenas os seus. **Bibliotecário:** lista todos (`?status=ativo|devolvido`) |
| `POST` | `/emprestimos` | Autenticado | **Leitor:** vincula ao próprio `usuario_id` do token (`403` se informar outro). **Bibliotecário:** exige `usuario_id` no JSON (`201 Created`) |
| `PUT` | `/emprestimos/:id/devolver` | `bibliotecario` | Efetiva devolução, atualiza status e aciona trigger de estoque/auditoria (`200 OK`) |
| `GET` | `/emprestimos/:id/atraso` | Autenticado | Calcula dias de atraso via function SQL (`403` se leitor consultar empréstimo alheio) |

## Códigos de Status e Tratamento de Erros

| Status HTTP | Descrição | Cenários de Ocorrência |
| :--- | :--- | :--- |
| `200 OK` | Sucesso | Consultas, login, atualizações, exclusões e devoluções. |
| `201 Created` | Criado | Cadastro de usuário, autor, livro ou empréstimo concluído. |
| `400 Bad Request` | Requisição inválida | Campos obrigatórios ausentes, JSON inválido, e-mail malformado, senha `< 6` caracteres, `:id` não numérico ou violação de regra da procedure (estoque zerado, limite de 3 empréstimos, duplicidade ativa). |
| `401 Unauthorized` | Não autenticado | Token ausente, inválido ou expirado; e-mail/senha incorretos. No front-end (`api.js`), limpa o token e **redireciona para `index.html`**. |
| `403 Forbidden` | Proibido | Perfil `leitor` tentando executar ação exclusiva de `bibliotecario` ou acessar recurso de outro usuário. No front-end, exibe alerta sem deslogar. |
| `404 Not Found` | Não encontrado | Registro inexistente no banco (`autor_id`, `livro_id`, `emprestimo_id`). |
| `409 Conflict` | Conflito | E-mail ou ISBN duplicado (`SQLSTATE 23505`) ou tentativa de excluir autor com livros vinculados. |
| `500 Internal Server Error` | Erro interno | Falha inesperada de servidor ou banco de dados. |

## Testes de Integração

Os testes de integração do projeto foram conduzidos de forma **manual** e **automatizada**, validando a comunicação real ponta a ponta (**Interface Web / Cliente HTTP ↔ API Express ↔ PostgreSQL**) sem utilização de *stubs*.

### 1. Testes Manuais (Thunder Client + pgAdmin)

Nos testes manuais, o **Thunder Client** atuou como *driver* das requisições HTTP e o **pgAdmin** foi utilizado para auditar a persistência dos dados diretamente nas tabelas.

#### Pré-condições

1. Serviço do PostgreSQL em execução com os 4 scripts SQL aplicados no banco `bookflow`.
2. Back-end rodando (`npm start` na porta `3000`).
3. Usuário com perfil `bibliotecario` ativo no banco (ver [Perfis de Acesso e Primeiro Uso](#perfis-de-acesso-e-primeiro-uso)).
4. Pelo menos um autor previamente cadastrado (ex.: `autor_id: 3`).

#### Casos de Teste Executados (Autenticação e Cadastro de Livros)

| ID | Caso de Teste | Requisição | Pré-condição / Entrada | Resultado Esperado | Verificação Ponta a Ponta |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **CT-01** | Login válido | `POST /auth/login` | E-mail e senha de usuário `bibliotecario` | `200 OK` + `token` JWT | Log registrado no terminal Node.js |
| **CT-02** | Cadastro de livro válido | `POST /livros` | Bearer Token (`bibliotecario`) + payload JSON com `autor_id` válido | `201 Created` (`quantidade_disponivel == quantidade_total`) | Registro persistido em `livros` (pgAdmin) e exibido em `livros.html` |
| **CT-03** | Cadastro sem token | `POST /livros` | Sem cabeçalho `Authorization` | `401 Unauthorized` | Nenhum registro criado no banco |
| **CT-04** | Cadastro com perfil `leitor` | `POST /livros` | Bearer Token (`leitor`) + payload JSON válido | `403 Forbidden` | Nenhum registro criado no banco |
| **CT-05** | Autor inexistente | `POST /livros` | Bearer Token (`bibliotecario`) + `autor_id` inexistente | `404 Not Found` | Nenhum registro criado no banco |
| **CT-06** | ISBN duplicado | `POST /livros` | Bearer Token (`bibliotecario`) + `isbn` já cadastrado | `409 Conflict` | Integridade única mantida no PostgreSQL |

---

### 2. Testes Automatizados (Playwright)

Além da validação manual via API, o projeto conta com uma suíte de testes automatizados desenvolvida com **Playwright**, que simula interações reais do usuário no navegador e valida a integração entre front-end, back-end e banco de dados.

* **Arquivos de Teste (`tests/`):** `autores.spec.js`, `livros.spec.js`, `emprestimo.spec.js` e `login.spec.js`.
* **Navegadores Executados:** Chromium, Firefox e WebKit (`playwright.config.js`).
* **Cobertura dos Cenários:**
  * **Livros:** abertura da página, visualização dos campos do formulário, validação de cadastro com campos obrigatórios vazios, pesquisa de livros e filtro por autor.
  * **Autores:** abertura da página, visualização dos campos do formulário, validação de cadastro vazio, cadastro de autor com nacionalidade e exibição da listagem.
  * **Empréstimos e Autenticação:** fluxo de login, abertura da página de empréstimos, validação de campos obrigatórios, filtro por status e exibição da tabela de registros.

#### Como Executar os Testes Automatizados

Certifique-se de que o banco de dados PostgreSQL, o servidor back-end (porta `3000`) e o servidor front-end (ex.: Live Server na porta `5500`) estejam ativos e execute na raiz do projeto:

```bash
# Instalar dependências do Playwright (caso ainda não tenha instalado)
npm install
npx playwright install

# Executar todos os testes nos navegadores configurados
npx playwright test

# Abrir o relatório HTML com os resultados
npx playwright show-report
```