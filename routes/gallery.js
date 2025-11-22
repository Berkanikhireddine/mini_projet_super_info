const express = require('express');
const db = require('../database/database');
const router = express.Router();

// Récupérer la galerie complète
router.get('/', async (req, res) => {
    try {
        const memes = await db.getAllMemes();
        res.json(memes);
    } catch (error) {
        console.error('Erreur galerie:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors du chargement de la galerie.'
        });
    }
});

// Récupérer un mème spécifique
router.get('/:id', async (req, res) => {
    try {
        const meme = await db.getMemeById(req.params.id);
        
        if (!meme) {
            return res.status(404).json({
                success: false,
                message: 'Mème non trouvé.'
            });
        }

        res.json(meme);
    } catch (error) {
        console.error('Erreur récupération mème:', error);
        res.status(500).json({
            success: false,
            message: 'Erreur lors de la récupération du mème.'
        });
    }
});

module.exports = router;