const express = require('express');
const multer = require('multer');
const path = require('path');
const router = express.Router();

// Configuration de multer pour le stockage
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'public/uploads/');
    },
    filename: (req, file, cb) => {
        const uniqueName = `upload-${Date.now()}-${Math.round(Math.random() * 1E9)}${path.extname(file.originalname)}`;
        cb(null, uniqueName);
    }
});

const upload = multer({
    storage: storage,
    limits: { fileSize: 10 * 1024 * 1024 }, // 10MB max
    fileFilter: (req, file, cb) => {
        const allowedTypes = /jpeg|jpg|png|gif/;
        const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
        const mimetype = allowedTypes.test(file.mimetype);

        if (mimetype && extname) {
            return cb(null, true);
        } else {
            cb(new Error('Seules les images sont autorisées (JPEG, PNG, GIF)'));
        }
    }
});

// Route pour uploader une image
router.post('/', upload.single('image'), (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'Aucune image téléchargée.'
            });
        }

        res.json({
            success: true,
            filename: req.file.filename,
            message: 'Image téléchargée avec succès.'
        });

    } catch (error) {
        console.error('Erreur upload:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors du téléchargement de l\'image.'
        });
    }
});

// Gestion des erreurs multer
router.use((error, req, res, next) => {
    if (error instanceof multer.MulterError) {
        if (error.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).json({
                success: false,
                message: 'Fichier trop volumineux (max 10MB).'
            });
        }
    }
    
    res.status(400).json({
        success: false,
        message: error.message
    });
});

module.exports = router;