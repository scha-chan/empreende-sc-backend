const express = require('express');
const db = require('../database');
const router = express.Router();

// GET todas os empreendimentos (com paginação e filtro opcional)
router.get('/', (req, res) => {
  const page = parseInt(req.query.page) || 1;
  const limit = parseInt(req.query.limit) || 10;
  const offset = (page - 1) * limit;
  const { nome } = req.query;

  // Validações
  if (page < 1) {
    return res.status(400).json({ error: 'Página deve ser maior que 0' });
  }
  if (limit < 1 || limit > 100) {
    return res.status(400).json({ error: 'Limite deve estar entre 1 e 100' });
  }

  // Construir filtro
  let whereClause = '';
  let params = [];
  if (nome) {
    whereClause = ` WHERE e.nomeEmpreendimento LIKE ?`;
    params.push(`%${nome}%`);
  }

  // Obter total de registros
  db.get(`SELECT COUNT(*) as total FROM empreendimentos e${whereClause}`, params, (err, countResult) => {
    if (err) {
      return res.status(500).json({ error: err.message });
    }

    const total = countResult.total;

    // Obter paginação
    db.all(
      `
      SELECT e.id, e.nomeEmpreendimento, e.empreendedorId, e.municipioId, e.segmento, e.email, e.telefone, e.status, e.dataCriacao, e.dataAtualizacao,
             emp.id as emp_id, emp.nome as emp_nome, emp.email as emp_email, emp.telefone as emp_telefone, emp.dataCriacao as emp_dataCriacao,
             m.id as m_id, m.nome as m_nome, m.estado as m_estado, m.codigoIbge as m_codigoIbge, m.dataCriacao as m_dataCriacao
      FROM empreendimentos e
      LEFT JOIN empreendedores emp ON e.empreendedorId = emp.id
      LEFT JOIN municipios m ON e.municipioId = m.id
      ${whereClause}
      ORDER BY e.dataCriacao DESC
      LIMIT ? OFFSET ?
      `,
      [...params, limit, offset],
      (err, rows) => {
        if (err) {
          return res.status(500).json({ error: err.message });
        }

        const totalPages = Math.ceil(total / limit);

        // Transformar dados para incluir empreendedor e municipio como objetos completos
        const data = rows.map(row => ({
          id: row.id,
          nomeEmpreendimento: row.nomeEmpreendimento,
          segmento: row.segmento,
          email: row.email,
          telefone: row.telefone,
          status: row.status,
          dataCriacao: row.dataCriacao,
          dataAtualizacao: row.dataAtualizacao,
          empreendedor: row.emp_id ? {
            id: row.emp_id,
            nome: row.emp_nome,
            email: row.emp_email,
            telefone: row.emp_telefone,
            dataCriacao: row.emp_dataCriacao
          } : null,
          municipio: row.m_id ? {
            id: row.m_id,
            nome: row.m_nome,
            estado: row.m_estado,
            codigoIbge: row.m_codigoIbge,
            dataCriacao: row.m_dataCriacao
          } : null
        }));

        res.json({
          data,
          pagination: {
            page,
            limit,
            total,
            totalPages,
            hasNextPage: page < totalPages,
            hasPreviousPage: page > 1,
          },
        });
      }
    );
  });
});

// GET empreendimento por ID
router.get('/:id', (req, res) => {
  const { id } = req.params;
  db.get(
    `
    SELECT e.id, e.nomeEmpreendimento, e.empreendedorId, e.municipioId, e.segmento, e.email, e.telefone, e.status, e.dataCriacao, e.dataAtualizacao,
           emp.id as emp_id, emp.nome as emp_nome, emp.email as emp_email, emp.telefone as emp_telefone, emp.dataCriacao as emp_dataCriacao,
           m.id as m_id, m.nome as m_nome, m.estado as m_estado, m.codigoIbge as m_codigoIbge, m.dataCriacao as m_dataCriacao
    FROM empreendimentos e
    LEFT JOIN empreendedores emp ON e.empreendedorId = emp.id
    LEFT JOIN municipios m ON e.municipioId = m.id
    WHERE e.id = ?
    `,
    [id],
    (err, row) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      if (!row) {
        return res.status(404).json({ error: 'Empreendimento não encontrado' });
      }

      // Transformar dados para incluir empreendedor e municipio como objetos completos
      const result = {
        id: row.id,
        nomeEmpreendimento: row.nomeEmpreendimento,
        segmento: row.segmento,
        email: row.email,
        telefone: row.telefone,
        status: row.status,
        dataCriacao: row.dataCriacao,
        dataAtualizacao: row.dataAtualizacao,
        empreendedor: row.emp_id ? {
          id: row.emp_id,
          nome: row.emp_nome,
          email: row.emp_email,
          telefone: row.emp_telefone,
          dataCriacao: row.emp_dataCriacao
        } : null,
        municipio: row.m_id ? {
          id: row.m_id,
          nome: row.m_nome,
          estado: row.m_estado,
          codigoIbge: row.m_codigoIbge,
          dataCriacao: row.m_dataCriacao
        } : null
      };

      res.json(result);
    }
  );
});

// POST criar novo empreendimento
router.post('/', (req, res) => {
  const { nomeEmpreendimento, empreendedorId, municipioId, segmento, email, telefone, status } = req.body;

  if (!nomeEmpreendimento || !segmento || !email) {
    return res.status(400).json({ error: 'Campos obrigatórios faltando' });
  }

  db.run(
    `
    INSERT INTO empreendimentos (nomeEmpreendimento, empreendedorId, municipioId, segmento, email, telefone, status)
    VALUES (?, ?, ?, ?, ?, ?, ?)
    `,
    [nomeEmpreendimento, empreendedorId || null, municipioId || null, segmento, email, telefone || null, status ? 1 : 0],
    function (err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.status(201).json({
        id: this.lastID,
        nomeEmpreendimento,
        empreendedorId,
        municipioId,
        segmento,
        email,
        telefone,
        status,
      });
    }
  );
});

// PUT atualizar empreendimento
router.put('/:id', (req, res) => {
  const { id } = req.params;
  const { nomeEmpreendimento, empreendedorId, municipioId, segmento, email, telefone, status } = req.body;

  db.run(
    `
    UPDATE empreendimentos
    SET nomeEmpreendimento = ?, empreendedorId = ?, municipioId = ?, segmento = ?, email = ?, telefone = ?, status = ?, dataAtualizacao = CURRENT_TIMESTAMP
    WHERE id = ?
    `,
    [nomeEmpreendimento, empreendedorId || null, municipioId || null, segmento, email, telefone || null, status ? 1 : 0, id],
    function (err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      if (this.changes === 0) {
        return res.status(404).json({ error: 'Empreendimento não encontrado' });
      }
      res.json({ message: 'Empreendimento atualizado com sucesso' });
    }
  );
});

// DELETE deletar empreendimento
router.delete('/:id', (req, res) => {
  const { id } = req.params;
  db.run(`DELETE FROM empreendimentos WHERE id = ?`, [id], function (err) {
    if (err) {
      return res.status(500).json({ error: err.message });
    }
    if (this.changes === 0) {
      return res.status(404).json({ error: 'Empreendimento não encontrado' });
    }
    res.json({ message: 'Empreendimento deletado com sucesso' });
  });
});

module.exports = router;
