class MemeEditor {
    constructor() {
        this.canvas = new fabric.Canvas('memeCanvas');
        this.currentImage = null;
        this.textObjects = [];
        this.initCanvas();
    }

    initCanvas() {
        this.canvas.setWidth(500);
        this.canvas.setHeight(500);
        this.canvas.backgroundColor = '#f7fafc';
    }

    loadImage(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            
            reader.onload = (e) => {
                fabric.Image.fromURL(e.target.result, (img) => {
                    // Ajuster la taille de l'image pour s'adapter au canvas
                    const scale = Math.min(
                        500 / img.width,
                        500 / img.height,
                        1
                    );
                    
                    img.scale(scale);
                    img.set({
                        left: 250 - (img.width * scale) / 2,
                        top: 250 - (img.height * scale) / 2,
                        selectable: false,
                        evented: false
                    });

                    this.canvas.clear();
                    this.canvas.add(img);
                    this.currentImage = img;
                    this.textObjects = [];
                    
                    resolve(img);
                });
            };
            
            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
    }

    addText(text, position = 'top') {
        const textObj = new fabric.Text(text, {
            left: 50,
            top: position === 'top' ? 20 : 400,
            fontSize: parseInt(document.getElementById('textSize').value),
            fill: document.getElementById('textColor').value,
            fontFamily: 'Impact, Arial',
            stroke: '#000000',
            strokeWidth: 2,
            padding: 10,
            editable: true
        });

        this.canvas.add(textObj);
        this.textObjects.push(textObj);
        this.canvas.setActiveObject(textObj);
    }

    addCustomText(text) {
        const textObj = new fabric.Text(text, {
            left: 100,
            top: 200,
            fontSize: parseInt(document.getElementById('textSize').value),
            fill: document.getElementById('textColor').value,
            fontFamily: 'Impact, Arial',
            stroke: '#000000',
            strokeWidth: 2,
            padding: 10,
            editable: true
        });

        this.canvas.add(textObj);
        this.textObjects.push(textObj);
        this.canvas.setActiveObject(textObj);
    }

    updateTextColor(color) {
        const activeObject = this.canvas.getActiveObject();
        if (activeObject && activeObject.type === 'text') {
            activeObject.set('fill', color);
            this.canvas.renderAll();
        }
    }

    updateTextSize(size) {
        const activeObject = this.canvas.getActiveObject();
        if (activeObject && activeObject.type === 'text') {
            activeObject.set('fontSize', parseInt(size));
            this.canvas.renderAll();
        }
    }

    resetCanvas() {
        if (this.currentImage) {
            this.canvas.clear();
            this.canvas.add(this.currentImage);
            this.textObjects = [];
        }
    }

    exportImage() {
        return new Promise((resolve) => {
            this.canvas.getElement().toBlob((blob) => {
                resolve(blob);
            }, 'image/png', 1.0);
        });
    }

    getImageDataURL() {
        return this.canvas.toDataURL({
            format: 'png',
            quality: 1.0
        });
    }
}

// Initialiser l'éditeur
const memeEditor = new MemeEditor();