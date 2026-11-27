const express = require('express');
const helmet = require('helmet');
const path = require('path');
const { parseTaskId, validateTaskInput } = require('./validation');

function createApp({ pool }) {
  const app = express();
  app.use(helmet());
  app.use(express.json({ limit: '10kb' }));
  app.use(express.static(path.join(__dirname, '..', 'public')));

  app.get('/api/tasks', async (req, res) => {
    try {
      const result = await pool.query(
        'SELECT id, title, description, completed, created_at FROM tasks ORDER BY completed ASC, created_at DESC'
      );
      return res.status(200).json(result.rows);
    } catch (error) {
      return res.status(500).json({ error: 'Unable to load tasks.' });
    }
  });

  app.post('/api/tasks', async (req, res) => {
    const validation = validateTaskInput(req.body);
    if (validation.error) return res.status(400).json({ error: validation.error });
    try {
      const { title, description } = validation.value;
      const result = await pool.query(
        'INSERT INTO tasks (title, description) VALUES ($1, $2) RETURNING id, title, description, completed, created_at',
        [title, description]
      );
      return res.status(201).json(result.rows[0]);
    } catch (error) {
      return res.status(500).json({ error: 'Unable to create task.' });
    }
  });

  app.patch('/api/tasks/:id/complete', async (req, res) => {
    const id = parseTaskId(req.params.id);
    if (id === null) return res.status(400).json({ error: 'Invalid task id.' });
    try {
      const result = await pool.query(
        'UPDATE tasks SET completed = TRUE WHERE id = $1 RETURNING id, title, description, completed, created_at',
        [id]
      );
      if (!result.rows[0]) return res.status(404).json({ error: 'Task not found.' });
      return res.status(200).json(result.rows[0]);
    } catch (error) {
      return res.status(500).json({ error: 'Unable to complete task.' });
    }
  });

  app.delete('/api/tasks/:id', async (req, res) => {
    const id = parseTaskId(req.params.id);
    if (id === null) return res.status(400).json({ error: 'Invalid task id.' });
    try {
      const result = await pool.query('DELETE FROM tasks WHERE id = $1 RETURNING id', [id]);
      if (!result.rows[0]) return res.status(404).json({ error: 'Task not found.' });
      return res.status(204).send();
    } catch (error) {
      return res.status(500).json({ error: 'Unable to delete task.' });
    }
  });

  app.use((error, req, res, next) => {
    if (error instanceof SyntaxError && error.status === 400 && error.type === 'entity.parse.failed') {
      return res.status(400).json({ error: 'Invalid JSON.' });
    }
    return next(error);
  });

  return app;
}

module.exports = { createApp };
