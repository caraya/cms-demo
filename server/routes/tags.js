import express from 'express';
import { query } from '../db.js';
const router = express.Router();

router.get('/', async (req, res) => {
    try {
        const { rows } = await query('SELECT * FROM tags ORDER BY name');
        res.json(rows);
    } catch (err) {
        console.error("Error in GET /api/tags:", err);
        res.status(500).send('Server error');
    }
});

router.post('/', async (req, res) => {
    const { name } = req.body;
    if (!name) {
        return res.status(400).json({ msg: 'Tag name is required' });
    }
    try {
        const { rows } = await query(
            'INSERT INTO tags (name) VALUES ($1) ON CONFLICT (name) DO UPDATE SET name=EXCLUDED.name RETURNING *',
            [name.toLowerCase()]
        );
        res.status(201).json(rows[0]);
    } catch (err) {
        console.error("Error in POST /api/tags:", err);
        res.status(500).send('Server error');
    }
});

export default router;