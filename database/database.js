const sqlite3 = require('sqlite3').verbose();
const path = require('path');

const dbPath = path.join(__dirname, 'memes.db');

class Database {
    constructor() {
        this.db = new sqlite3.Database(dbPath, (err) => {
            if (err) {
                console.error('Erreur DB:', err.message);
            } else {
                console.log('✅ Connecté à la base SQLite.');
                this.initTables();
            }
        });
    }

    initTables() {
        const createTableSQL = `
            CREATE TABLE IF NOT EXISTS memes (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                filename TEXT NOT NULL,
                top_text TEXT,
                bottom_text TEXT,
                created_at DATETIME DEFAULT CURRENT_TIMESTAMP
            )
        `;

        this.db.run(createTableSQL, (err) => {
            if (err) {
                console.error('Erreur création table:', err);
            } else {
                console.log('✅ Table memes prête.');
            }
        });
    }

    insertMeme(filename, topText = '', bottomText = '') {
        return new Promise((resolve, reject) => {
            const sql = `INSERT INTO memes (filename, top_text, bottom_text) VALUES (?, ?, ?)`;
            
            this.db.run(sql, [filename, topText, bottomText], function(err) {
                if (err) {
                    reject(err);
                } else {
                    resolve({ id: this.lastID, filename, topText, bottomText });
                }
            });
        });
    }

    getAllMemes() {
        return new Promise((resolve, reject) => {
            const sql = `SELECT * FROM memes ORDER BY created_at DESC`;
            
            this.db.all(sql, [], (err, rows) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(rows);
                }
            });
        });
    }

    getMemeById(id) {
        return new Promise((resolve, reject) => {
            const sql = `SELECT * FROM memes WHERE id = ?`;
            
            this.db.get(sql, [id], (err, row) => {
                if (err) {
                    reject(err);
                } else {
                    resolve(row);
                }
            });
        });
    }

    deleteMeme(id) {
        return new Promise((resolve, reject) => {
            const sql = `DELETE FROM memes WHERE id = ?`;
            
            this.db.run(sql, [id], function(err) {
                if (err) {
                    reject(err);
                } else {
                    resolve({ deleted: this.changes });
                }
            });
        });
    }
}

module.exports = new Database();