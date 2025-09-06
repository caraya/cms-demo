import express from 'express';
import { query } from '../db.js';
const router = express.Router();

router.get('/', async (req, res) => {
    try {
        const { rows } = await query('SELECT * FROM categories ORDER BY name');
        res.json(rows);
    } catch (err) {
        console.error("Error in GET /api/categories:", err);
        res.status(500).send('Server error');
    }
});

router.post('/', async (req, res) => {
    const { name } = req.body;
    if (!name) {
        return res.status(400).json({ msg: 'Category name is required' });
    }
    try {
        const { rows } = await query(
            'INSERT INTO categories (name) VALUES ($1) ON CONFLICT (name) DO UPDATE SET name=EXCLUDED.name RETURNING *',
            [name]
        );
        res.status(201).json(rows[0]);
    } catch (err) {
        console.error("Error in POST /api/categories:", err);
        res.status(500).send('Server error');
    }
});

export default router;