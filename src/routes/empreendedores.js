const express = require('express');
const db = require('../database');
const router = express.Router();

// GET todos os empreendedores com filtro opcional por nome
router.get('/', (req, res) => {
  const { nome } = req.query;
  
  let query = `SELECT * FROM empreendedores`;
  let params = [];
  
  if (nome) {
    query += ` WHERE nome LIKE ?`;
    params.push(`%${nome}%`);
  }
  
  query += ` ORDER BY nome ASC`;
  
  db.all(query, params, (err, rows) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    res.json(rows);
  });
});

// GET empreendedor por ID
router.get('/:id', (req, res) => {
  const { id } = req.params;
  db.get(
    `SELECT * FROM empreendedores WHERE id = ?`,
    [id],
    (err, row) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      if (!row) {
        return res.status(404).json({ error: 'Empreendedor não encontrado' });
      }
      res.json(row);
    }
  );
});

// POST criar novo empreendedor
router.post('/', (req, res) => {
  const { nome, email, telefone } = req.body;

  if (!nome) {
    return res.status(400).json({ error: 'Nome é obrigatório' });
  }

  db.run(
    `INSERT INTO empreendedores (nome, email, telefone) VALUES (?, ?, ?)`,
    [nome, email || null, telefone || null],
    function (err) {
      if (err) {
        if (err.message.includes('UNIQUE')) {
          return res.status(409).json({ error: 'Empreendedor já existe' });
        }
        return res.status(500).json({ error: err.message });
      }
      res.status(201).json({
        id: this.lastID,
        nome,
        email,
        telefone,
      });
    }
  );
});

// PUT atualizar empreendedor
router.put('/:id', (req, res) => {
  const { id } = req.params;
  const { nome, email, telefone } = req.body;

  db.run(
    `UPDATE empreendedores SET nome = ?, email = ?, telefone = ? WHERE id = ?`,
    [nome, email || null, telefone || null, id],
    function (err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      if (this.changes === 0) {
        return res.status(404).json({ error: 'Empreendedor não encontrado' });
      }
      res.json({ message: 'Empreendedor atualizado com sucesso' });
    }
  );
});

// DELETE deletar empreendedor
router.delete('/:id', (req, res) => {
  const { id } = req.params;
  db.run(`DELETE FROM empreendedores WHERE id = ?`, [id], function (err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Empreendedor não encontrado' });
    }
    res.json({ message: 'Empreendedor deletado com sucesso' });
  });
});

module.exports = router;
