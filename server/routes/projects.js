// ========== File: server/routes/projects.js ==========
import express from 'express';
import { query } from '../db.js';
const router = express.Router();

router.get('/', async (req, res) => {
    try {
        const { rows } = await query('SELECT * FROM projects ORDER BY created_at DESC');
        res.json(rows);
    } catch (err) {
        console.error("Error in GET /api/projects:", err);
        res.status(500).send('Server error');
    }
});

router.post('/', async (req, res) => {
    const { name, description } = req.body;
    if (!name) {
        return res.status(400).json({ msg: 'Please include a name for the project' });
    }
    try {
        const { rows } = await query(
            'INSERT INTO projects (name, description) VALUES ($1, $2) RETURNING *',
            [name, description]
        );
        res.status(201).json(rows[0]);
    } catch (err) {
        console.error("Error in POST /api/projects:", err);
        res.status(500).send('Server error');
    }
});

router.get('/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const { rows } = await query('SELECT * FROM projects WHERE id = $1', [id]);
        if (rows.length === 0) {
            return res.status(404).json({ msg: 'Project not found' });
        }
        res.json(rows[0]);
    } catch (err) {
        console.error(`Error in GET /api/projects/${id}:`, err);
        res.status(500).send('Server error');
    }
});

router.put('/:id', async (req, res) => {
    const { id } = req.params;
    const { name, description } = req.body;
    if (!name) {
        return res.status(400).json({ msg: 'Please include a name for the project' });
    }
    try {
        const { rows } = await query(
            'UPDATE projects SET name = $1, description = $2, updated_at = NOW() WHERE id = $3 RETURNING *',
            [name, description, id]
        );
        if (rows.length === 0) {
            return res.status(404).json({ msg: 'Project not found' });
        }
        res.json(rows[0]);
    } catch (err) {
        console.error(`Error in PUT /api/projects/${id}:`, err);
        res.status(500).send('Server error');
    }
});

router.delete('/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const result = await query('DELETE FROM projects WHERE id = $1 RETURNING *', [id]);
        if (result.rowCount === 0) {
            return res.status(404).json({ msg: 'Project not found' });
        }
        res.json({ msg: 'Project deleted successfully' });
    } catch (err) {
        console.error(`Error in DELETE /api/projects/${id}:`, err);
        res.status(500).send('Server error');
    }
});

export default router;