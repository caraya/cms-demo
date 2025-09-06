import express from 'express';
import multer from 'multer';
import path from 'path';

const router = express.Router();

// Set up storage for uploaded files
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/');
    },
    filename: (req, file, cb) => {
        cb(null, `${Date.now()}-${file.originalname}`);
    }
});

// Create the multer instance
const upload = multer({ storage: storage });

// @route   POST /api/upload
// @desc    Upload a file
// @access  Public (in a real app, this should be protected)
router.post('/', upload.single('file'), (req, res) => {
    if (!req.file) {
        return res.status(400).send('No file uploaded.');
    }
    // The file is uploaded. Send back the path to the file.
    // The base URL will be added by the frontend.
    res.json({ filePath: `/uploads/${req.file.filename}` });
});

export default router;
