
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';

import { testConnection } from './db.js'; // FIX: Use named import for query
import projectRoutes from './routes/projects.js';
import contentRoutes from './routes/content.js';
import uploadRoutes from './routes/uploads.js';
import tagRoutes from './routes/tags.js'; // New
import categoryRoutes from './routes/categories.js'; // New

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3001;

const startServer = async () => {
    await testConnection();

    app.use(cors());
    app.use(express.json());
    app.use(express.urlencoded({ extended: true }));

    app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
    
    app.get('/', (req, res) => res.send('CMS Backend is running!'));
    
    // API Routes
    app.use('/api/projects', projectRoutes);
    app.use('/api/content', contentRoutes);
    app.use('/api/upload', uploadRoutes);
    app.use('/api/tags', tagRoutes); // New
    app.use('/api/categories', categoryRoutes); // New

    app.use((err, req, res, next) => {
        console.error(err.stack);
        res.status(500).send('Something broke!');
    });

    app.listen(PORT, () => {
        console.log(`🚀 Server is listening on port ${PORT}`);
    });
};

startServer().catch(err => {
    console.error("❌ Failed to start server:", err);
});