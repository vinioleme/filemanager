# FileSpace – Gerenciador de Arquivos

Aplicação full-stack de gerenciamento de arquivos desenvolvida para o teste técnico de Desenvolvimento Web Júnior.
A aplicação é totalmente containerizada e permite que os usuários façam upload, visualizem, baixem e excluam arquivos com segurança e isolamento por conta.

## Como Rodar a Aplicação

### Pré-requisito: Docker & Docker Compose

A forma mais fácil e rápida de rodar toda a stack é através do Docker. Certifique-se de que o Docker Desktop está aberto e ativo.

#### 1. Iniciar os Serviços (Comando Único)

Execute o comando abaixo na raiz do projeto para buildar as imagens e subir os containers (Banco de Dados, Backend e Frontend):

```bash
make up
```

Se o utilitário `make` não estiver instalado na sua máquina, você pode usar o comando direto do Docker Compose:

```bash
docker compose up -d --build
```

Após o término da inicialização, a aplicação estará disponível nos seguintes endereços:

| Serviço           | URL de Acesso           | Descrição                                      |
| :---------------- | :---------------------- | :--------------------------------------------- |
| **Frontend**      | [http://localhost:5173] | Interface React com painel e login             |
| **Backend / API** | [http://localhost:5001] | Endpoints da API Flask (interno na porta 5000) |
| **PostgreSQL**    | `localhost:5432`        | Banco de dados relacional                      |

#### 2. Comandos do Makefile Úteis

- `make up` – Constrói as imagens e inicia todos os serviços em segundo plano.
- `make down` – Para e remove os containers (mantém os dados salvos).
- `make logs` – Mostra e acompanha os logs de todos os containers ativos em tempo real.
- `make clean` – Remove os containers e exclui permanentemente os volumes (limpa o banco de dados).
- `make rebuild` – Força a recriação completa de todas as imagens Docker do zero.

---

## 🛠️ Desenvolvimento Local (Sem Docker)

### 🐍 Backend (Flask)

1. Navegue até o diretório backend:
   ```bash
   cd backend
   ```
2. Crie e ative um ambiente virtual do Python:
   ```bash
   python -m venv venv
   source venv/bin/activate  # No Windows use: venv\Scripts\activate
   ```
3. Instale as dependências:
   ```bash
   pip install -r requirements_local.txt
   ```
4. Execute as migrações do banco de dados (certifique-se de configurar as variáveis no `.env` local):
   ```bash
   flask db upgrade
   ```
5. Inicie o servidor Flask:
   ```bash
   flask run
   ```

### ⚛️ Frontend (React + Vite)

1. Navegue até o diretório frontend:
   ```bash
   cd frontend
   ```
2. Instale os pacotes NPM:
   ```bash
   npm install
   ```
3. Inicie o servidor de desenvolvimento:
   ```bash
   npm run dev
   ```

## 📐 Descrição da Arquitetura

O projeto foi estruturado seguindo o padrão de arquitetura de camadas com separação clara de responsabilidades:

    Client[Navegador / Cliente React] <-->|HTTP / JWT| Backend[API Flask]
    Backend <-->|SQLAlchemy ORM| DB[(Banco de Dados Postgres)]
    Backend <-->|Leitura/Escrita Física| Storage[Volume Local /uploads]

### 💻 Frontend (Interface do Usuário)

- **Framework**: React 18 com Vite e TypeScript para carregamento instantâneo (HMR) e tipagem estática segura.
- **Estilização**: Tailwind CSS com design dark mode moderno, efeitos de glassmorphism e transições suaves.
- **Gerenciamento de Estado**: React Context API (`AuthContext`) controlando a persistência da sessão via LocalStorage.
- **Componentização**: Layout principal simplificado baseado em um `Header` central e uma tabela interativa única em formato de lista (`FileList`).

### ⚙️ Backend (Serviço de API)

- **Framework**: Flask (Python 3.11) estruturado em pacotes organizados por Rotas, Serviços, Modelos e Validadores.
- **Banco de Dados & ORM**: PostgreSQL 15 gerenciado através do Flask-SQLAlchemy e migrado com Flask-Migrate (Alembic).
- **Segurança e Sessão**: Controle de acesso por JWT (`Flask-JWT-Extended`), garantindo que apenas usuários autenticados acessem a API.
- **Persistência**: Upload físico de arquivos no sistema de arquivos do container (`/app/uploads`), com cópias persistentes via volumes Docker.

---

## 💡 Decisões Técnicas Tomadas

1. **Clean & Minimal UI (Simplificação de Layout)**: Removemos todos os elementos poluídos da interface (como o painel lateral de detalhes do arquivo, barras de progresso de uso de disco e menus laterais complexos). Toda a navegação e ações de upload/logout foram consolidadas em um Header centralizado e os arquivos listados em uma tabela dinâmica única de fácil escaneamento.
2. **Visualização Exclusiva em Lista**: Optou-se por focar e aprimorar exclusivamente na visualização em Lista (tabela), removendo a visualização em grade. A lista oferece melhor ordenação de colunas por nome, tamanho e data, além de facilitar a leitura e gerenciamento de arquivos.
3. **Persistência Física Desacoplada**: Os arquivos reais são salvos em disco com nomes criptografados via hash UUID (`uuid4`). Isso previne vazamentos de segurança (Path Traversal) e colisões de nomes de arquivos duplicados. O banco de dados armazena apenas os metadados associados ao arquivo original.
4. **Isolamento de Segurança de Dados**: Filtros rígidos no banco de dados garantem que operações de download, listagem e exclusão verifiquem sempre o ID do usuário autenticado no token JWT. Não é possível ler ou alterar metadados ou arquivos físicos pertencentes a outros usuários.
5. **Estilização com Tailwind CSS**: Substituição de folhas de estilo CSS clássicas por classes utilitárias do Tailwind CSS, mantendo a consistência do design, acelerando o desenvolvimento e reduzindo o tamanho final de carregamento dos recursos do frontend.

---

## 📋 Funcionalidades

### ✅ Implementadas

- **Autenticação de Usuários**: Cadastro de conta e autenticação via e-mail e senha. Persistência de token JWT.
- **Visualização de Arquivos**: Lista dos arquivos carregados pelo usuário logado com detalhes de Nome original, Tamanho formatado e Data de envio.
- **Envio de Arquivos (Upload)**: Componente do tipo drag-and-drop no cabeçalho.
- **Restrições de Upload**: Tamanho limite de 10MB por arquivo e validação rigorosa de extensões (`.png`, `.jpg`, `.pdf`, `.txt`) no backend e frontend.
- **Filtros e Categorização**: Busca por texto em tempo real e categorias rápidas para filtrar documentos, imagens, mídias e compactados.
- **Ordenação Dinâmica**: Ordenação da tabela clicando nos cabeçalhos das colunas (Nome, Tamanho, Data de Upload) de forma crescente ou decrescente.
- **Ações rápidas**: Copiar link do arquivo para área de transferência, fazer download do arquivo e exclusão física (remove do disco e banco).

### ❌ Não Implementadas (Bônus) & Justificativas

- **Upload/Download com Streaming**: Não implementado para manter a simplicidade do escopo do projeto de nível Júnior. Os arquivos estão limitados a 10MB, tamanho no qual o método padrão `send_file` do Flask atua com excelente performance sem a complexidade extra de gerenciar buffers em pedaços (chunks).
- **Links com Expiração e Versionamento**: Decidiu-se focar na robustez, estabilidade e segurança das operações CRUD essenciais e do fluxo de autenticação obrigatório.
- **Armazenamento no S3 / MinIO**: O armazenamento local estruturado em pasta isolada dentro do container e persistido via Docker Volume é suficiente e econômico para os requisitos descritos no teste.
- **Visualização em Grade**: Removida intencionalmente para focar em uma experiência de usuário (UX) mais limpa, focada em formato de lista (requisito direto da simplificação de design).

## 🤖 Uso de Inteligência Artificial (IA)

No desenvolvimento desta aplicação, ferramentas de IA generativa (como o agente Antigravity) foram utilizadas de forma colaborativa:

- **Estruturação da Arquitetura**: Planejamento e organização da estrutura de pastas da aplicação, separação de responsabilidades (camadas de rotas, serviços, modelos e utilitários) e configuração do ambiente Docker multi-stage.
- **Refatoração Visual**: Conversão rápida e precisa de folhas de estilo CSS manuais para classes Tailwind CSS nativas.
- **Simplificação de UX**: Auxílio na remoção segura de componentes legados (`Sidebar`, `FileDetailsDrawer`) e consolidação de toda a estrutura lógica em `Header.tsx` e `FileList.tsx`.
- **Auditoria de Código**: Verificação e validação estática de tipos do TypeScript para assegurar que a ausência de componentes legados não resultasse em bugs de compilação.
