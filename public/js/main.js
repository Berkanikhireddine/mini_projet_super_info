class MemeGenerator {
    constructor() {
        this.memeEditor = memeEditor;
        this.currentMemeId = null;
        this.initEventListeners();
        this.loadGallery();
    }

    initEventListeners() {
        // Upload d'image
        document.getElementById('uploadArea').addEventListener('click', () => {
            document.getElementById('imageInput').click();
        });

        document.getElementById('imageInput').addEventListener('change', (e) => {
            this.handleImageUpload(e.target.files[0]);
        });

        // Contrôles de texte
        document.getElementById('topText').addEventListener('input', (e) => {
            this.updateText('top', e.target.value);
        });

        document.getElementById('bottomText').addEventListener('input', (e) => {
            this.updateText('bottom', e.target.value);
        });

        document.getElementById('textColor').addEventListener('input', (e) => {
            this.memeEditor.updateTextColor(e.target.value);
        });

        document.getElementById('textSize').addEventListener('input', (e) => {
            this.memeEditor.updateTextSize(e.target.value);
        });

        // Boutons
        document.getElementById('addTextBtn').addEventListener('click', () => {
            const text = prompt('Entrez votre texte:');
            if (text) {
                this.memeEditor.addCustomText(text);
            }
        });

        document.getElementById('resetBtn').addEventListener('click', () => {
            this.memeEditor.resetCanvas();
            document.getElementById('topText').value = '';
            document.getElementById('bottomText').value = '';
        });

        document.getElementById('downloadBtn').addEventListener('click', () => {
            this.downloadMeme();
        });

        document.getElementById('saveBtn').addEventListener('click', () => {
            this.saveMeme();
        });

        document.getElementById('shareBtn').addEventListener('click', () => {
            this.shareMeme();
        });

        // Drag and drop
        this.initDragAndDrop();
    }

    initDragAndDrop() {
        const uploadArea = document.getElementById('uploadArea');

        uploadArea.addEventListener('dragover', (e) => {
            e.preventDefault();
            uploadArea.style.borderColor = '#667eea';
            uploadArea.style.background = '#f0f4ff';
        });

        uploadArea.addEventListener('dragleave', () => {
            uploadArea.style.borderColor = '#cbd5e0';
            uploadArea.style.background = '';
        });

        uploadArea.addEventListener('drop', (e) => {
            e.preventDefault();
            uploadArea.style.borderColor = '#cbd5e0';
            uploadArea.style.background = '';
            
            const file = e.dataTransfer.files[0];
            if (file && file.type.startsWith('image/')) {
                this.handleImageUpload(file);
            }
        });
    }

    async handleImageUpload(file) {
        if (!file || !file.type.startsWith('image/')) {
            alert('Veuillez sélectionner une image valide.');
            return;
        }

        try {
            // Upload vers le serveur
            const formData = new FormData();
            formData.append('image', file);

            const response = await fetch('/api/upload', {
                method: 'POST',
                body: formData
            });

            const result = await response.json();
            
            if (result.success) {
                await this.memeEditor.loadImage(file);
                this.showEditor();
            } else {
                alert('Erreur lors du téléchargement de l\'image.');
            }
        } catch (error) {
            console.error('Erreur:', error);
            alert('Erreur lors du téléchargement de l\'image.');
        }
    }

    showEditor() {
        document.getElementById('editSection').style.display = 'block';
        document.getElementById('actionSection').style.display = 'block';
        
        // Scroll vers l'éditeur
        document.getElementById('editSection').scrollIntoView({ 
            behavior: 'smooth' 
        });
    }

    updateText(position, text) {
        // Trouver le texte existant ou en créer un nouveau
        let textObj = this.memeEditor.textObjects.find(obj => 
            obj.top === (position === 'top' ? 20 : 400)
        );

        if (text) {
            if (textObj) {
                textObj.set('text', text);
            } else {
                this.memeEditor.addText(text, position);
            }
        } else if (textObj) {
            this.memeEditor.canvas.remove(textObj);
            this.memeEditor.textObjects = this.memeEditor.textObjects.filter(obj => obj !== textObj);
        }
        
        this.memeEditor.canvas.renderAll();
    }

    async downloadMeme() {
        try {
            const dataUrl = this.memeEditor.getImageDataURL();
            const link = document.createElement('a');
            link.download = `meme-${Date.now()}.png`;
            link.href = dataUrl;
            link.click();
        } catch (error) {
            console.error('Erreur lors du téléchargement:', error);
            alert('Erreur lors du téléchargement du mème.');
        }
    }

    async saveMeme() {
        try {
            const blob = await this.memeEditor.exportImage();
            const formData = new FormData();
            formData.append('meme', blob, `meme-${Date.now()}.png`);
            formData.append('topText', document.getElementById('topText').value);
            formData.append('bottomText', document.getElementById('bottomText').value);

            const response = await fetch('/api/memes/save', {
                method: 'POST',
                body: formData
            });

            const result = await response.json();
            
            if (result.success) {
                alert('Mème sauvegardé dans la galerie !');
                this.loadGallery();
            } else {
                alert('Erreur lors de la sauvegarde du mème.');
            }
        } catch (error) {
            console.error('Erreur:', error);
            alert('Erreur lors de la sauvegarde du mème.');
        }
    }

    shareMeme() {
        // Créer une image temporaire pour le partage
        const dataUrl = this.memeEditor.getImageDataURL();
        
        // Pour les réseaux sociaux, on créerait normalement une URL permanente
        // Pour cette démo, on utilise une approche simplifiée
        const text = "Regardez le mème que j'ai créé !";
        const url = window.location.href;
        
        // Ouvrir une fenêtre de partage Twitter (exemple)
        const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`;
        window.open(twitterUrl, '_blank', 'width=600,height=400');
    }

    async loadGallery() {
        try {
            const response = await fetch('/api/gallery');
            const memes = await response.json();

            const galleryGrid = document.getElementById('galleryGrid');
            galleryGrid.innerHTML = '';

            if (memes.length === 0) {
                galleryGrid.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: #718096;">Aucun mème dans la galerie pour le moment.</p>';
                return;
            }

            memes.forEach(meme => {
                const memeElement = document.createElement('div');
                memeElement.className = 'gallery-item';
                memeElement.innerHTML = `
                    <img src="/memes/${meme.filename}" alt="Mème ${meme.id}" loading="lazy">
                `;
                galleryGrid.appendChild(memeElement);
            });
        } catch (error) {
            console.error('Erreur lors du chargement de la galerie:', error);
        }
    }
}

// Démarrer l'application quand la page est chargée
document.addEventListener('DOMContentLoaded', () => {
    new MemeGenerator();
});