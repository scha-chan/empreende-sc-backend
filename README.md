# CRUD Empreendimentos - Backend

API REST em Node.js com SQLite para gerenciar Empreendimentos, Empreendedores e Municípios.

## 📋 Pré-requisitos

- Node.js v14+ 
- npm ou yarn

## 🚀 Instalação

```bash
# Clonar repositório ou copiar a pasta
cd empreende-sc-backend

# Instalar dependências
npm install

# Copiar arquivo de configuração
cp .env.example .env
```

## 🔧 Configuração

Edit `.env` se necessário (padrão: PORT=3000)

## 📁 Estrutura de Pastas

```
empreende-sc-backend/
├── src/
│   ├── index.js              # Servidor principal
│   ├── database.js           # Configuração SQLite
│   └── routes/
│       ├── empreendimentos.js
│       ├── empreendedores.js
│       └── municipios.js
├── data/
│   └── database.db           # Arquivo do banco (criado automaticamente)
├── package.json
├── .env.example
└── README.md
```

## 🏃 Executar o servidor

**Desenvolvimento (com auto-reload):**
```bash
npm run dev
```

**Produção:**
```bash
npm start
```

O servidor iniciará em: `http://localhost:3000`

## 🗄️ Banco de Dados

Tabelas criadas automaticamente:

### 1. municipios
```
- id (INTEGER, PK)
- nome (TEXT, UNIQUE)
- estado (TEXT)
- codigoIbge (TEXT)
- dataCriacao (DATETIME)
```

### 2. empreendedores
```
- id (INTEGER, PK)
- nome (TEXT, UNIQUE)
- email (TEXT)
- telefone (TEXT)
- dataCriacao (DATETIME)
```

### 3. empreendimentos
```
- id (INTEGER, PK)
- nomeEmpreendimento (TEXT)
- empreendedorId (FK)
- municipioId (FK)
- segmento (TEXT)
- email (TEXT)
- telefone (TEXT)
- status (BOOLEAN)
- dataCriacao (DATETIME)
- dataAtualizacao (DATETIME)
```

## 📡 Endpoints da API

### Empreendimentos
- `GET /api/empreendimentos` - Listar todos com paginação
  - Query params: `page` (padrão: 1), `limit` (padrão: 10, máx: 100), `nome` (filtro por nome)
  - Resposta inclui: dados com relacionamentos expandidos, objeto `pagination` com info de paginação
- `GET /api/empreendimentos/:id` - Obter por ID (inclui empreendedor e município expandidos)
- `POST /api/empreendimentos` - Criar novo
- `PUT /api/empreendimentos/:id` - Atualizar
- `DELETE /api/empreendimentos/:id` - Deletar

### Empreendedores
- `GET /api/empreendedores` - Listar todos com filtro opcional por nome
  - Query params: `nome` (filtro por nome)
- `GET /api/empreendedores/:id` - Obter por ID
- `POST /api/empreendedores` - Criar novo
- `PUT /api/empreendedores/:id` - Atualizar
- `DELETE /api/empreendedores/:id` - Deletar

### Municípios
- `GET /api/municipios` - Listar todos com filtro opcional por nome
  - Query params: `nome` (filtro por nome)
- `GET /api/municipios/:id` - Obter por ID
- `POST /api/municipios` - Criar novo
- `PUT /api/municipios/:id` - Atualizar
- `DELETE /api/municipios/:id` - Deletar

## 📝 Exemplos de Requisições

### Criar Empreendimento
```bash
curl -X POST http://localhost:3000/api/empreendimentos \
  -H "Content-Type: application/json" \
  -d '{
    "nomeEmpreendimento": "Empresa XYZ",
    "empreendedorId": 1,
    "municipioId": 1,
    "segmento": "tecnologia",
    "email": "contato@empresa.com",
    "telefone": "(47) 99999-8888",
    "status": true
  }'
```

### Criar Empreendedor
```bash
curl -X POST http://localhost:3000/api/empreendedores \
  -H "Content-Type: application/json" \
  -d '{
    "nome": "João Silva",
    "email": "joao@email.com",
    "telefone": "(11) 98765-4321"
  }'
```

### Listar Empreendimentos com Paginação
```bash
# Primeira página com 15 itens
curl "http://localhost:3000/api/empreendimentos?page=1&limit=15"

# Segunda página
curl "http://localhost:3000/api/empreendimentos?page=2&limit=15"

# Filtrar por nome com paginação
curl "http://localhost:3000/api/empreendimentos?nome=Empresa&page=1&limit=10"
```

**Resposta:**
```json
{
  "data": [
    {
      "id": 1,
      "nomeEmpreendimento": "Empresa XYZ",
      "segmento": "tecnologia",
      "email": "contato@empresa.com",
      "telefone": "(47) 99999-8888",
      "status": true,
      "dataCriacao": "2026-03-10T14:30:00.000Z",
      "dataAtualizacao": "2026-03-10T14:30:00.000Z",
      "empreendedor": {
        "id": 1,
        "nome": "João Silva",
        "email": "joao@email.com",
        "telefone": "(11) 98765-4321",
        "dataCriacao": "2026-03-10T14:25:00.000Z"
      },
      "municipio": {
        "id": 1,
        "nome": "Abdon Batista",
        "estado": "SC",
        "codigoIbge": "4200001",
        "dataCriacao": "2026-03-08T10:30:45.000Z"
      }
    }
  ],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 42,
    "totalPages": 5,
    "hasNextPage": true,
    "hasPreviousPage": false
  }
}
```

### Filtrar Empreendedores por Nome
```bash
curl "http://localhost:3000/api/empreendedores?nome=João"
```

### Filtrar Municípios por Nome
```bash
curl "http://localhost:3000/api/municipios?nome=Florianópolis"
```

## 🏙️ Buscar Municípios sem Paginação

### Listar todos os municípios de SC

**Requisição:**
```bash
curl http://localhost:3000/api/municipios
```

**Resposta (200 OK):**
```json
[
  {
    "id": 1,
    "nome": "Abdon Batista",
    "estado": "SC",
    "codigoIbge": "4200001",
    "dataCriacao": "2026-03-08T10:30:45.000Z"
  },
  {
    "id": 2,
    "nome": "Abelardo Luz",
    "estado": "SC",
    "codigoIbge": "4200027",
    "dataCriacao": "2026-03-08T10:30:45.000Z"
  },
  // ... mais 293 municípios
]
```

### Com cURL (completo):
```bash
curl -X GET http://localhost:3000/api/municipios \
  -H "Accept: application/json"
```

### Com JavaScript/Fetch:
```javascript
fetch('http://localhost:3000/api/municipios')
  .then(response => response.json())
  .then(data => {
    console.log(`Total de municípios: ${data.length}`);
    data.forEach(municipio => {
      console.log(`${municipio.id} - ${municipio.nome}`);
    });
  })
  .catch(error => console.error('Erro:', error));
```

### Com Axios:
```javascript
const axios = require('axios');

axios.get('http://localhost:3000/api/municipios')
  .then(response => {
    const municipios = response.data;
    console.log(`Encontrados ${municipios.length} municípios`);
    municipios.forEach(m => console.log(m.nome));
  })
  .catch(error => console.error('Erro:', error));
```

### Com Python/Requests:
```python
import requests

response = requests.get('http://localhost:3000/api/municipios')
municipios = response.json()

print(f"Total de municípios: {len(municipios)}")
for municipio in municipios:
    print(f"{municipio['id']} - {municipio['nome']}")
```

### Buscar um município específico por ID:
```bash
curl http://localhost:3000/api/municipios/1
```

**Resposta:**
```json
{
  "id": 1,
  "nome": "Abdon Batista",
  "estado": "SC",
  "codigoIbge": "4200001",
  "dataCriacao": "2026-03-08T10:30:45.000Z"
}
```

### Filtrar por nome (se implementado):
```bash
curl "http://localhost:3000/api/municipios?nome=Florianópolis"
```

> **Nota:** A API retorna todos os 295 municípios de Santa Catarina sem paginação. Se necessário paginar no futuro, configure os parâmetros `limit` e `offset` na requisição.

## ✅ Health Check

```bash
curl http://localhost:3000/health
```

## 🔒 CORS

API está configurada para aceitar requisições de qualquer origem. Para produção, altere em `src/index.js`:

```javascript
app.use(cors({
  origin: 'https://seu-dominio.com'
}));
```

## 📦 Dependências

- **express** - Framework web
- **sqlite3** - Driver SQLite
- **cors** - Middleware CORS
- **dotenv** - Variáveis de ambiente

## 📄 Licença

MIT
