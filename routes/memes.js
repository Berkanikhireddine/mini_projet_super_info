const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const db = require('../database/database');
const router = express.Router();

// Configuration pour sauvegarder les mèmes
const memeStorage = multer.diskStorage({
    destination: (req, file, cb) => {
        const dir = 'public/memes/';
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
        }
        cb(null, dir);
    },
    filename: (req, file, cb) => {
        const uniqueName = `meme-${Date.now()}-${Math.round(Math.random() * 1E9)}.png`;
        cb(null, uniqueName);
    }
});

const uploadMeme = multer({
    storage: memeStorage,
    limits: { fileSize: 5 * 1024 * 1024 } // 5MB max
});

// Sauvegarder un mème
router.post('/save', uploadMeme.single('meme'), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: 'Aucun mème à sauvegarder.'
            });
        }

        const { topText = '', bottomText = '' } = req.body;
        
        // Sauvegarder dans la base de données
        const meme = await db.insertMeme(req.file.filename, topText, bottomText);

        res.json({
            success: true,
            meme: {
                id: meme.id,
                filename: meme.filename,
                topText: meme.topText,
                bottomText: meme.bottomText
            },
            message: 'Mème sauvegardé avec succès.'
        });

    } catch (error) {
        console.error('Erreur sauvegarde mème:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors de la sauvegarde du mème.'
        });
    }
});

// Récupérer tous les mèmes
router.get('/', async (req, res) => {
    try {
        const memes = await db.getAllMemes();
        res.json(memes);
    } catch (error) {
        console.error('Erreur récupération mèmes:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors de la récupération des mèmes.'
        });
    }
});

// Supprimer un mème
router.delete('/:id', async (req, res) => {
    try {
        const memeId = req.params.id;
        const meme = await db.getMemeById(memeId);
        
        if (!meme) {
            return res.status(404).json({
                success: false,
                message: 'Mème non trouvé.'
            });
        }

        // Supprimer le fichier
        const filePath = path.join('public/memes/', meme.filename);
        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath);
        }

        // Supprimer de la base de données
        await db.deleteMeme(memeId);

        res.json({
            success: true,
            message: 'Mème supprimé avec succès.'
        });

    } catch (error) {
        console.error('Erreur suppression mème:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors de la suppression du mème.'
        });
    }
});

module.exports = router;