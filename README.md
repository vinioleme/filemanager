# FileSpace – Gerenciador de Arquivos

Aplicação full-stack de gerenciamento de arquivos desenvolvida para o teste técnico de Desenvolvimento Web Júnior. Permite que usuários façam upload, visualizem, baixem e excluam arquivos com isolamento por conta.

---

## Rodando o projeto

### Com Docker (recomendado)

Certifique-se de que o Docker Desktop está rodando, depois execute na raiz do projeto:

```bash
make up
```

Caso não tenha o `make`:

```bash
docker compose up -d --build
```

Serviços disponíveis depois do boot:

| Serviço     | URL                     |
| :---------- | :---------------------- |
| Frontend    | http://localhost:5173   |
| Backend/API | http://localhost:5001   |
| PostgreSQL  | localhost:5432          |

Outros comandos úteis do Makefile:

```bash
make down     # para os containers (mantém os dados)
make logs     # acompanha os logs em tempo real
make clean    # remove containers e volumes (reset total)
make rebuild  # reconstrói tudo do zero
```

---

### Rodando sem Docker

**Backend (Flask)**

```bash
cd backend
python -m venv venv
source venv/bin/activate  # Windows: venv\Scripts\activate
pip install -r requirements_local.txt
flask db upgrade
flask run
```

**Frontend (React + Vite)**

```bash
cd frontend
npm install
npm run dev
```

---

## Arquitetura

O backend é uma API Flask organizada em camadas (rotas → serviços → modelos). O frontend é React com Vite e TypeScript, se comunicando com o backend via Axios com token JWT no header.

```
Navegador  <──JWT──>  API Flask  <──SQLAlchemy──>  PostgreSQL
                          │
                     /app/uploads  (volumes Docker)
```

**Frontend**
- React 19 + Vite + TypeScript
- Tailwind CSS (dark mode)
- Context API pra gerenciamento de sessão

**Backend**
- Flask (Python 3.11)
- PostgreSQL 15 + Flask-SQLAlchemy + Flask-Migrate
- Autenticação via JWT (Flask-JWT-Extended)
- Arquivos salvos em disco com nome UUID

---

## Decisões técnicas

- **Nomes UUID no disco**: os arquivos são salvos com nomes gerados por `uuid4`, evitando colisões e exposição do nome original no storage. O nome original fica só no banco.
- **Isolamento de dados**: todas as queries de download, listagem e exclusão verificam o `user_id` do JWT. Não tem como acessar arquivo de outro usuário.
- **Sem streaming**: o limite é 10MB por arquivo, então o `send_file` padrão do Flask resolve bem sem precisar implementar streaming em chunks.
- **Layout em lista**: foquei em deixar a tabela boa (ordenação por colunas, filtros, busca) em vez de ter dois modos de visualização pela metade.

---

## Funcionalidades

- Cadastro e login com JWT persistido no localStorage
- Upload com drag-and-drop e feedback visual de progresso
- Listagem dos arquivos com nome, tamanho e data
- Ordenação por coluna (nome, tamanho, data)
- Busca em tempo real e filtros por categoria (docs, imagens, mídia, compactados)
- Download e exclusão (remove do disco e do banco)
- Validação de extensão e tamanho (10MB) no frontend e backend

**O que não foi implementado:**
- Streaming de upload/download — fora do escopo pra 10MB
- Links com expiração — decidi focar nas operações básicas bem feitas
- Armazenamento em S3/MinIO — volume Docker é suficiente pro que foi pedido

---

## Uso de IA no desenvolvimento

Usei ferramentas de IA (Antigravity e Claude) como assistentes durante o desenvolvimento:

- Estruturação inicial da arquitetura e configuração do Docker
- Auxílio na implementação de upload, download, exclusão e filtros
- Estilização com Tailwind CSS
- Implementação de funcionalidades React (Context API, hooks)
- Refatorações pontuais de código
# filemanager
