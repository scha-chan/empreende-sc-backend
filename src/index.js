require('dotenv').config();
const express = require('express');
const cors = require('cors');
const db = require('./database');

// Importar rotas
const empreendimentosRotas = require('./routes/empreendimentos');
const empreendedoresRotas = require('./routes/empreendedores');
const municipiosRotas = require('./routes/municipios');

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares
app.use(cors());
app.use(express.json());

// Rotas da API
app.use('/api/empreendimentos', empreendimentosRotas);
app.use('/api/empreendedores', empreendedoresRotas);
app.use('/api/municipios', municipiosRotas);

// Rota de health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', message: 'Servidor rodando normalmente' });
});

// Iniciar servidor
app.listen(PORT, () => {
  console.log(`
    ╔═════════════════════════════════════════╗
    ║  CRUD EMPREENDIMENTOS - Backend        ║
    ╠═════════════════════════════════════════╣
    ║  Servidor rodando em: http://localhost:${PORT}  ║
    ║  Health Check: http://localhost:${PORT}/health ║
    ║  API: http://localhost:${PORT}/api              ║
    ╚═════════════════════════════════════════╝
  `);
});

// Tratamento de erros global
process.on('unhandledRejection', (reason, promise) => {
  console.error('Promise Rejection:', reason);
});

process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
  process.exit(1);
});
