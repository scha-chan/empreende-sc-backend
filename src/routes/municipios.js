const express = require('express');
const db = require('../database');
const router = express.Router();

// GET todos os municípios com filtro opcional por nome
router.get('/', (req, res) => {
  const { nome } = req.query;
  
  let query = `SELECT * FROM municipios`;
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

// GET município por ID
router.get('/:id', (req, res) => {
  const { id } = req.params;
  db.get(
    `SELECT * FROM municipios WHERE id = ?`,
    [id],
    (err, row) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      if (!row) {
        return res.status(404).json({ error: 'Município não encontrado' });
      }
      res.json(row);
    }
  );
});

// POST criar novo município
router.post('/', (req, res) => {
  const { nome, estado, codigoIbge } = req.body;

  if (!nome || !estado) {
    return res.status(400).json({ error: 'Nome e Estado são obrigatórios' });
  }

  db.run(
    `INSERT INTO municipios (nome, estado, codigoIbge) VALUES (?, ?, ?)`,
    [nome, estado, codigoIbge || null],
    function (err) {
      if (err) {
        if (err.message.includes('UNIQUE')) {
          return res.status(409).json({ error: 'Município já existe' });
        }
        return res.status(500).json({ error: err.message });
      }
      res.status(201).json({
        id: this.lastID,
        nome,
        estado,
        codigoIbge,
      });
    }
  );
});

// PUT atualizar município
router.put('/:id', (req, res) => {
  const { id } = req.params;
  const { nome, estado, codigoIbge } = req.body;

  db.run(
    `UPDATE municipios SET nome = ?, estado = ?, codigoIbge = ? WHERE id = ?`,
    [nome, estado, codigoIbge || null, id],
    function (err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      if (this.changes === 0) {
        return res.status(404).json({ error: 'Município não encontrado' });
      }
      res.json({ message: 'Município atualizado com sucesso' });
    }
  );
});

// DELETE deletar município
router.delete('/:id', (req, res) => {
  const { id } = req.params;
  db.run(`DELETE FROM municipios WHERE id = ?`, [id], function (err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Município não encontrado' });
    }
    res.json({ message: 'Município deletado com sucesso' });
  });
});

module.exports = router;
