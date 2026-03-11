const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, '../data/database.db');

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Erro ao conectar ao banco de dados:', err);
  } else {
    console.log('Conectado ao SQLite em:', dbPath);
    
    // Configurar UTF-8 como charset padrão e outras pragmas importantes
    db.serialize(() => {
      db.run('PRAGMA encoding = "UTF-8"');
      db.run('PRAGMA journal_mode = WAL');
      db.run('PRAGMA synchronous = NORMAL');
      console.log('Charset UTF-8 e pragmas configurados com sucesso');
      initializeTables();
    });
  }
});

function initializeTables() {
  // Tabela Municipios
  db.run(`
    CREATE TABLE IF NOT EXISTS municipios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL UNIQUE,
      estado TEXT NOT NULL,
      codigoIbge TEXT,
      dataCriacao DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Tabela Empreendedores
  db.run(`
    CREATE TABLE IF NOT EXISTS empreendedores (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL UNIQUE,
      email TEXT,
      telefone TEXT,
      dataCriacao DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Tabela Empreendimentos
  db.run(`
    CREATE TABLE IF NOT EXISTS empreendimentos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nomeEmpreendimento TEXT NOT NULL,
      empreendedorId INTEGER,
      municipioId INTEGER,
      segmento TEXT NOT NULL,
      email TEXT NOT NULL,
      telefone TEXT,
      status BOOLEAN DEFAULT 1,
      dataCriacao DATETIME DEFAULT CURRENT_TIMESTAMP,
      dataAtualizacao DATETIME DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (empreendedorId) REFERENCES empreendedores(id),
      FOREIGN KEY (municipioId) REFERENCES municipios(id)
    )
  `, (err) => {
    if (err) {
      console.error('Erro ao criar tabelas:', err);
    } else {
      console.log('Tabelas criadas/verificadas com sucesso!');
    }
  });
}

module.exports = db;
