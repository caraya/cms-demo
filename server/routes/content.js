import express from 'express';
import { pool, query } from '../db.js';

// Note: These are for the export functionality.
// We are not using them yet, but they are here for the next phase.
import { Document, Packer, Paragraph, TextRun } from 'docx';
import PDFDocument from 'pdfkit';
import { unified } from 'unified';
import remarkParse from 'remark-parse';
import remarkRehype from 'remark-rehype';
import rehypeStringify from 'rehype-stringify';


const router = express.Router();

// GET all content for a specific project
router.get('/project/:projectId', async (req, res) => {
    try {
        const { projectId } = req.params;
        const { rows } = await query(
            'SELECT * FROM content WHERE project_id = $1 ORDER BY updated_at DESC',
            [projectId]
        );
        res.json(rows);
    } catch (err) {
        console.error(`Error in GET /api/content/project/${req.params.projectId}:`, err);
        res.status(500).send('Server error');
    }
});

// GET a single content item by ID, including its tags and categories
router.get('/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const contentResult = await query('SELECT * FROM content WHERE id = $1', [id]);
        if (contentResult.rows.length === 0) {
            return res.status(404).json({ msg: 'Content not found' });
        }
        const contentItem = contentResult.rows[0];

        // Fetch associated tags
        const tagsResult = await query(`
            SELECT t.id, t.name FROM tags t
            INNER JOIN content_tags ct ON t.id = ct.tag_id
            WHERE ct.content_id = $1
        `, [id]);
        contentItem.tags = tagsResult.rows;

        // Fetch associated categories
        const categoriesResult = await query(`
            SELECT c.id, c.name FROM categories c
            INNER JOIN content_categories cc ON c.id = cc.category_id
            WHERE cc.content_id = $1
        `, [id]);
        contentItem.categories = categoriesResult.rows;

        res.json(contentItem);
    } catch (err) {
        console.error(`Error in GET /api/content/${id}:`, err);
        res.status(500).send('Server error');
    }
});


// POST a new content item
router.post('/', async (req, res) => {
    // Basic implementation for creating content
    // This would be expanded in a real application
    const { title, project_id, markdown_content = '' } = req.body;
    if (!title || !project_id) {
        return res.status(400).json({ msg: 'Title and project_id are required' });
    }
    try {
        const { rows } = await query(
            'INSERT INTO content (project_id, title, markdown_content) VALUES ($1, $2, $3) RETURNING *',
            [project_id, title, markdown_content]
        );
        res.status(201).json(rows[0]);
    } catch (err) {
        console.error('Error in POST /api/content:', err);
        res.status(500).send('Server error');
    }
});


// PUT (update) a content item
router.put('/:id', async (req, res) => {
    const { id } = req.params;
    const { title, markdown_content, status, visibility, author, tags = [], categories = [] } = req.body;

    const client = await pool.connect();
    try {
        await client.query('BEGIN');

        // 1. Update the main content item
        const updateFields = { title, markdown_content, status, visibility, author };
        const setClauses = Object.keys(updateFields)
            .filter(key => updateFields[key] !== undefined)
            .map((key, i) => `${key} = $${i + 1}`)
            .join(', ');
        const values = Object.values(updateFields).filter(v => v !== undefined);

        if (setClauses) {
            await client.query(
                `UPDATE content SET ${setClauses}, updated_at = CURRENT_TIMESTAMP WHERE id = $${values.length + 1}`,
                [...values, id]
            );
        }

        // 2. Update tags
        await client.query('DELETE FROM content_tags WHERE content_id = $1', [id]);
        if (tags.length > 0) {
            const tagValues = tags.map(tag => `(${id}, ${tag.id})`).join(',');
            await client.query(`INSERT INTO content_tags (content_id, tag_id) VALUES ${tagValues}`);
        }

        // 3. Update categories
        await client.query('DELETE FROM content_categories WHERE content_id = $1', [id]);
        if (categories.length > 0) {
            const categoryValues = categories.map(cat => `(${id}, ${cat.id})`).join(',');
            await client.query(`INSERT INTO content_categories (content_id, category_id) VALUES ${categoryValues}`);
        }

        await client.query('COMMIT');

        // Fetch the updated item to return it
        const updatedItemResult = await query('SELECT * FROM content WHERE id = $1', [id]);
        const updatedItem = updatedItemResult.rows[0];
        
        const updatedTagsResult = await query('SELECT t.id, t.name FROM tags t JOIN content_tags ct ON t.id = ct.tag_id WHERE ct.content_id = $1', [id]);
        updatedItem.tags = updatedTagsResult.rows;

        const updatedCategoriesResult = await query('SELECT c.id, c.name FROM categories c JOIN content_categories cc ON c.id = cc.category_id WHERE cc.content_id = $1', [id]);
        updatedItem.categories = updatedCategoriesResult.rows;

        res.json(updatedItem);

    } catch (err) {
        await client.query('ROLLBACK');
        console.error(`Error in PUT /api/content/${id}:`, err);
        res.status(500).send('Server error');
    } finally {
        client.release();
    }
});


// DELETE a content item
router.delete('/:id', async (req, res) => {
    const { id } = req.params;
    const client = await pool.connect();
    try {
        await client.query('BEGIN');
        // Need to delete from join tables first due to foreign key constraints
        await client.query('DELETE FROM content_tags WHERE content_id = $1', [id]);
        await client.query('DELETE FROM content_categories WHERE content_id = $1', [id]);
        await client.query('DELETE FROM content_history WHERE content_id = $1', [id]);
        const result = await client.query('DELETE FROM content WHERE id = $1 RETURNING *', [id]);
        
        if (result.rowCount === 0) {
            await client.query('ROLLBACK');
            return res.status(404).json({ msg: 'Content not found' });
        }
        
        await client.query('COMMIT');
        res.json({ msg: 'Content deleted successfully' });
    } catch (err) {
        await client.query('ROLLBACK');
        console.error(`Error in DELETE /api/content/${id}:`, err);
        res.status(500).send('Server error');
    } finally {
        client.release();
    }
});


// GET content history
router.get('/:id/history', async (req, res) => {
    const { id } = req.params;
    try {
        const { rows } = await query('SELECT * FROM content_history WHERE content_id = $1 ORDER BY change_date DESC', [id]);
        res.json(rows);
    } catch (err) {
        console.error(`Error fetching history for content ${id}:`, err);
        res.status(500).send('Server error');
    }
});

// GET export content
router.get('/:id/export/:format', async (req, res) => {
    const { id, format } = req.params;
    try {
        const result = await query('SELECT title, markdown_content FROM content WHERE id = $1', [id]);
        if (result.rows.length === 0) {
            return res.status(404).send('Content not found');
        }
        const { title, markdown_content } = result.rows[0];
        const fileName = `${title.replace(/\s+/g, '_')}.${format}`;

        if (format === 'html') {
            const file = await unified()
                .use(remarkParse)
                .use(remarkRehype)
                .use(rehypeStringify)
                .process(markdown_content);

            res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
            res.setHeader('Content-Type', 'text/html');
            res.send(String(file));

        } else if (format === 'pdf') {
            const doc = new PDFDocument();
            res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
            res.setHeader('Content-Type', 'application/pdf');
            doc.pipe(res);
            doc.fontSize(25).text(title, { underline: true });
            doc.moveDown();
            doc.fontSize(12).text(markdown_content); // PDFKit doesn't natively render Markdown
            doc.end();

        } else if (format === 'docx') {
             const doc = new Document({
                sections: [{
                    properties: {},
                    children: [
                        new Paragraph({
                            children: [new TextRun({ text: title, bold: true, size: 32 })],
                        }),
                        new Paragraph({
                            children: [new TextRun(markdown_content)],
                        }),
                    ],
                }],
            });

            const buffer = await Packer.toBuffer(doc);
            res.setHeader('Content-Disposition', `attachment; filename="${fileName}"`);
            res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
            res.send(buffer);
        } else {
            res.status(400).send('Unsupported format');
        }
    } catch (err) {
        console.error(`Error exporting content ${id} to ${format}:`, err);
        res.status(500).send('Server error');
    }
});


export default router;

// import express from 'express';
// import { pool, query } from '../db.js'; // Use named imports
// import { unified } from 'unified';
// import remarkParse from 'remark-parse';
// import remarkRehype from 'remark-rehype';
// import rehypeStringify from 'rehype-stringify';
// import pdfkit from 'pdfkit';
// import { Document, Packer, Paragraph, TextRun } from 'docx';

// const router = express.Router();

// // GET /api/content - Get all content with filtering, sorting, and pagination
// router.get('/', async (req, res) => {
//     const { project_id, status, visibility, search, sortBy, order = 'DESC', page = 1, limit = 10 } = req.query;
//     try {
//         let queryStr = 'SELECT * FROM content';
//         const queryParams = [];
//         const whereClauses = [];
//         if (project_id) {
//             queryParams.push(project_id);
//             whereClauses.push(`project_id = $${queryParams.length}`);
//         }
//         if (status) {
//             queryParams.push(status);
//             whereClauses.push(`status = $${queryParams.length}`);
//         }
//         if (visibility) {
//             queryParams.push(visibility);
//             whereClauses.push(`visibility = $${queryParams.length}`);
//         }
//         if (search) {
//             queryParams.push(`%${search}%`);
//             whereClauses.push(`title ILIKE $${queryParams.length}`);
//         }
//         if (whereClauses.length > 0) {
//             queryStr += ' WHERE ' + whereClauses.join(' AND ');
//         }
//         const validSortBy = ['title', 'created_at', 'updated_at', 'status', 'visibility'];
//         const sortField = validSortBy.includes(sortBy) ? sortBy : 'created_at';
//         const sortOrder = order.toUpperCase() === 'ASC' ? 'ASC' : 'DESC';
//         queryStr += ` ORDER BY ${sortField} ${sortOrder}`;
//         const offset = (page - 1) * limit;
//         queryParams.push(limit);
//         queryStr += ` LIMIT $${queryParams.length}`;
//         queryParams.push(offset);
//         queryStr += ` OFFSET $${queryParams.length}`;
//         const { rows } = await query(queryStr, queryParams);
//         res.json(rows);
//     } catch (err) {
//         console.error(err.message);
//         res.status(500).send('Server error');
//     }
// });

// // POST /api/content - Create new content
// router.post('/', async (req, res) => {
//     const {
//         project_id,
//         title,
//         author,
//         markdown_content = '',
//         status = 'draft',
//         visibility = 'private'
//     } = req.body;

//     if (!project_id || !title) {
//         return res.status(400).json({ msg: 'Project ID and title are required.' });
//     }
//     try {
//         const { rows } = await query(
//             'INSERT INTO content (project_id, title, markdown_content, status, visibility, author) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *',
//             [project_id, title, markdown_content, status, visibility, author]
//         );
//         res.status(201).json(rows[0]);
//     } catch (err) {
//         console.error(err.message);
//         res.status(500).send('Server error');
//     }
// });


// // GET /api/content/:id - Get a single piece of content with its metadata
// router.get('/:id', async (req, res) => {
//     const { id } = req.params;
//     try {
//         const contentRes = await query('SELECT * FROM content WHERE id = $1', [id]);
//         if (contentRes.rows.length === 0) {
//             return res.status(404).json({ msg: 'Content not found' });
//         }
        
//         const content = contentRes.rows[0];

//         // Fetch associated tags
//         const tagsRes = await query(
//             'SELECT t.id, t.name FROM tags t JOIN content_tags ct ON t.id = ct.tag_id WHERE ct.content_id = $1',
//             [id]
//         );
//         content.tags = tagsRes.rows;

//         // Fetch associated categories
//         const categoriesRes = await query(
//             'SELECT c.id, c.name FROM categories c JOIN content_categories cc ON c.id = cc.category_id WHERE cc.content_id = $1',
//             [id]
//         );
//         content.categories = categoriesRes.rows;

//         res.json(content);
//     } catch (err) {
//         console.error(err.message);
//         res.status(500).send('Server error');
//     }
// });

// // PUT /api/content/:id - Update content and its metadata (with correct transaction handling)
// router.put('/:id', async (req, res) => {
//     const { id } = req.params;
//     const { title, markdown_content, status, visibility, author, tags = [], categories = [] } = req.body;

//     if (!title) {
//         return res.status(400).json({ msg: 'Title is required.' });
//     }

//     const client = await pool.connect(); // Get a single client from the pool

//     try {
//         await client.query('BEGIN'); // Start transaction

//         // Save the current version to history before updating
//         const existingResult = await client.query('SELECT markdown_content FROM content WHERE id = $1', [id]);
//         if (existingResult.rows.length > 0) {
//             await client.query(
//                 'INSERT INTO content_history (content_id, markdown_content) VALUES ($1, $2)',
//                 [id, existingResult.rows[0].markdown_content]
//             );
//         }

//         // Update the main content table
//         await client.query(
//             'UPDATE content SET title = $1, markdown_content = $2, status = $3, visibility = $4, author = $5, updated_at = NOW() WHERE id = $6',
//             [title, markdown_content, status, visibility, author, id]
//         );

//         // Update tags
//         await client.query('DELETE FROM content_tags WHERE content_id = $1', [id]);
//         if (tags.length > 0) {
//             const tagValues = tags.map(tag => `(${id}, ${tag.id})`).join(',');
//             await client.query(`INSERT INTO content_tags (content_id, tag_id) VALUES ${tagValues}`);
//         }

//         // Update categories
//         await client.query('DELETE FROM content_categories WHERE content_id = $1', [id]);
//         if (categories.length > 0) {
//             const categoryValues = categories.map(cat => `(${id}, ${cat.id})`).join(',');
//             await client.query(`INSERT INTO content_categories (content_id, category_id) VALUES ${categoryValues}`);
//         }
        
//         await client.query('COMMIT'); // Commit transaction

//         // Fetch the fully updated content to return
//         const updatedContentRes = await query('SELECT * FROM content WHERE id = $1', [id]);
//         const updatedContent = updatedContentRes.rows[0];
//         updatedContent.tags = tags;
//         updatedContent.categories = categories;

//         res.json(updatedContent);

//     } catch (err) {
//         await client.query('ROLLBACK'); // Rollback on error
//         console.error(err.message);
//         res.status(500).send('Server error');
//     } finally {
//         client.release(); // Release the client back to the pool
//     }
// });

// // DELETE /api/content/:id - Delete content
// router.delete('/:id', async (req, res) => {
//     const { id } = req.params;
//     try {
//         const result = await query('DELETE FROM content WHERE id = $1 RETURNING *', [id]);
//         if (result.rowCount === 0) {
//             return res.status(404).json({ msg: 'Content not found' });
//         }
//         res.json({ msg: 'Content deleted successfully' });
//     } catch (err) {
//         console.error(err.message);
//         res.status(500).send('Server error');
//     }
// });

// // PUT /api/content/:id/status - Quickly update status
// router.put('/:id/status', async (req, res) => {
//     const { id } = req.params;
//     const { status } = req.body;
//     if (!status) {
//         return res.status(400).json({ msg: 'Status is required.' });
//     }
//     try {
//         const { rows } = await query(
//             'UPDATE content SET status = $1, updated_at = NOW() WHERE id = $2 RETURNING *',
//             [status, id]
//         );
//         if (rows.length === 0) {
//             return res.status(404).json({ msg: 'Content not found' });
//         }
//         res.json(rows[0]);
//     } catch (err) {
//         console.error(err.message);
//         res.status(500).send('Server error');
//     }
// });

// // PUT /api/content/:id/visibility - Quickly update visibility
// router.put('/:id/visibility', async (req, res) => {
//     const { id } = req.params;
//     const { visibility } = req.body;
//     if (!visibility) {
//         return res.status(400).json({ msg: 'Visibility is required.' });
//     }
//     try {
//         const { rows } = await query(
//             'UPDATE content SET visibility = $1, updated_at = NOW() WHERE id = $2 RETURNING *',
//             [visibility, id]
//         );
//         if (rows.length === 0) {
//             return res.status(404).json({ msg: 'Content not found' });
//         }
//         res.json(rows[0]);
//     } catch (err) {
//         console.error(err.message);
//         res.status(500).send('Server error');
//     }
// });

// // GET /api/content/:id/history - Get version history for a content item
// router.get('/:id/history', async (req, res) => {
//     const { id } = req.params;
//     try {
//         const { rows } = await query(
//             'SELECT id, created_at, SUBSTRING(markdown_content for 100) as preview FROM content_history WHERE content_id = $1 ORDER BY created_at DESC',
//             [id]
//         );
//         res.json(rows);
//     } catch (err) {
//         console.error(err.message);
//         res.status(500).send('Server Error');
//     }
// });

// // GET /api/content/:id/export - Export content in various formats
// router.get('/:id/export', async (req, res) => {
//     const { id } = req.params;
//     const { format = 'html' } = req.query;

//     try {
//         const { rows } = await query('SELECT title, markdown_content FROM content WHERE id = $1', [id]);
//         if (rows.length === 0) {
//             return res.status(404).json({ msg: 'Content not found' });
//         }
//         const { title, markdown_content } = rows[0];

//         switch (format.toLowerCase()) {
//             case 'html':
//                 const file = await unified()
//                     .use(remarkParse)
//                     .use(remarkRehype)
//                     .use(rehypeStringify)
//                     .process(markdown_content || '');

//                 res.header('Content-Disposition', `attachment; filename="${title}.html"`);
//                 res.send(String(file));
//                 break;

//             case 'pdf':
//                 const pdfDoc = new pdfkit();
//                 res.setHeader('Content-Type', 'application/pdf');
//                 res.setHeader('Content-Disposition', `attachment; filename="${title}.pdf"`);
//                 pdfDoc.pipe(res);
//                 pdfDoc.fontSize(25).text(title, { align: 'center' });
//                 pdfDoc.moveDown();
//                 pdfDoc.fontSize(12).text(markdown_content || '');
//                 pdfDoc.end();
//                 break;

//             case 'docx':
//                 const doc = new Document({
//                     sections: [{
//                         children: [
//                             new Paragraph({
//                                 children: [new TextRun({ text: title, bold: true, size: 32 })],
//                                 spacing: { after: 200 },
//                             }),
//                             ...(markdown_content || '').split('\n').map(p => new Paragraph(p))
//                         ],
//                     }],
//                 });

//                 const buffer = await Packer.toBuffer(doc);
//                 res.setHeader('Content-Disposition', `attachment; filename="${title}.docx"`);
//                 res.send(buffer);
//                 break;

//             default:
//                 res.status(400).json({ msg: 'Unsupported format requested' });
//         }
//     } catch (err) {
//         console.error(err.message);
//         res.status(500).send('Server Error');
//     }
// });

// export default router;
