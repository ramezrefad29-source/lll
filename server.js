const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const multer = require('multer');
const jwt = require('jsonwebtoken');
const sqlite3 = require('sqlite3').verbose();
const crypto = require('crypto');


const app = express();
const PORT = 8000;
const SECRET_KEY = 'ETERNAL_LOVE_SECRET_KEY_10102004';

// Ensure uploads folder exists
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir);
}

app.use(cors());
app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ extended: true, limit: '50mb' }));

// Block direct access to SQLite DB, logs, git, server code or package configs
app.use((req, res, next) => {
    const filePath = req.path.toLowerCase();
    const ext = path.extname(filePath);
    if (ext === '.db' || filePath.includes('server.js') || filePath.includes('package.json') || filePath.includes('package-lock.json') || filePath.includes('.git')) {
        return res.status(403).send('Access Denied (غير مصرح بالدخول)');
    }
    next();
});

// Advanced HTTP Security Headers & strict Content Security Policy (CSP)
app.use((req, res, next) => {
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-XSS-Protection', '1; mode=block');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    res.setHeader('Content-Security-Policy', "default-src 'self'; script-src 'self' https://cdnjs.cloudflare.com https://cdn.jsdelivr.net; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; font-src 'self' https://fonts.gstatic.com; img-src 'self' data: https://images.unsplash.com https://i.ytimg.com; media-src 'self'; connect-src 'self'; frame-src 'self' https://www.youtube.com https://www.youtube-nocookie.com;");
    next();
});

// Serve static frontend files
app.use(express.static(__dirname));
app.use('/uploads', express.static(uploadsDir));


// Initialize SQLite Database
const dbFile = path.join(__dirname, 'database.db');
const db = new sqlite3.Database(dbFile, (err) => {
    if (err) console.error('Database connection error:', err);
    else console.log('SQLite Connected!');
});

// Setup Database Schema
db.serialize(() => {
    // Config table
    db.run(`CREATE TABLE IF NOT EXISTS config (
        key TEXT PRIMARY KEY,
        value TEXT
    )`);

    // Pages table
    db.run(`CREATE TABLE IF NOT EXISTS pages (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        type TEXT,
        image TEXT,
        caption TEXT,
        message TEXT,
        sender TEXT,
        date TEXT
    )`);

    // Tracks table
    db.run(`CREATE TABLE IF NOT EXISTS tracks (
        id TEXT PRIMARY KEY,
        artist TEXT,
        name TEXT,
        duration TEXT,
        cover TEXT,
        youtube_id TEXT
    )`);


    // Seed default pages if empty
    db.get('SELECT COUNT(*) as count FROM pages', (err, row) => {
        if (!err && row.count === 0) {
            const stmt = db.prepare('INSERT INTO pages (type, image, caption, message, sender, date) VALUES (?, ?, ?, ?, ?, ?)');
            
            // Helper to copy local seed files to uploads folder
            const seedImage = (filename) => {
                const srcPath = path.join(__dirname, filename);
                const destFilename = 'seeded-' + filename;
                const destPath = path.join(uploadsDir, destFilename);
                if (fs.existsSync(srcPath)) {
                    fs.copyFileSync(srcPath, destPath);
                    return '/uploads/' + destFilename;
                }
                return filename; // fallback
            };

            const sunsetPath = seedImage('album_sunset.png');
            const rainPath = seedImage('album_rain.png');
            const starryPath = seedImage('album_starry.png');

            stmt.run('photo', sunsetPath, 'Our golden hour silhouette', 'A perfect moment frozen in time under the warm glow of the setting sun.', 'Us', 'October 12, 2025');
            stmt.run('photo', rainPath, 'Walking in the rain, together forever', 'Getting drenched did not matter because we had each other\'s warmth.', 'Us', 'November 24, 2025');
            stmt.run('photo', starryPath, 'Under the starlight with you', 'Staring into the infinite cosmos, realizing you are my universe.', 'Us', 'December 31, 2025');
            stmt.finalize();
            console.log('Default memories seeded.');
        }
    });


    // Always re-seed default tracks to keep YouTube IDs up-to-date
    // (only deletes and replaces the original default IDs, preserving user-added tracks)
    db.run('DELETE FROM tracks WHERE id LIKE \'lana-%\' OR id LIKE \'wael-%\' OR id LIKE \'elissa-%\' OR id LIKE \'mabdel-%\'', () => {
        const stmt = db.prepare('INSERT OR REPLACE INTO tracks (id, artist, name, duration, cover, youtube_id) VALUES (?, ?, ?, ?, ?, ?)');

        // Lana Del Rey — verified embeddable IDs
        stmt.run('lana-1', 'Lana Del Rey', 'Summertime Sadness', '4:25', 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=400&auto=format&fit=crop&q=80', 'TdrL3QxjyVw');
        stmt.run('lana-2', 'Lana Del Rey', 'Young and Beautiful', '3:56', 'https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400&auto=format&fit=crop&q=80', 'o_1aF54DO60');
        stmt.run('lana-3', 'Lana Del Rey', 'Born to Die', '4:46', 'https://images.unsplash.com/photo-1511671782779-c97d3d27a1d4?w=400&auto=format&fit=crop&q=80', 'Bag1gUxuU0g');
        stmt.run('lana-4', 'Lana Del Rey', 'Video Games', '4:42', 'https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=400&auto=format&fit=crop&q=80', 'cE6wxDqdOV0');

        // Wael Kfoury — verified embeddable IDs
        stmt.run('wael-1', 'Wael Kfoury', 'Ana Wayyak (أنا وياك)', '4:05', 'https://images.unsplash.com/photo-1465847899084-d164df4dedc6?w=400&auto=format&fit=crop&q=80', 'VnKYFAy4bYY');
        stmt.run('wael-2', 'Wael Kfoury', 'Al Gharam El Moustahil (الغرام المستحيل)', '4:17', 'https://images.unsplash.com/photo-1507838153414-b4b713384a76?w=400&auto=format&fit=crop&q=80', '0h09W9e8uA4');
        stmt.run('wael-3', 'Wael Kfoury', 'Set El Kol (ست الكل)', '3:45', 'https://images.unsplash.com/photo-1516450360452-9312f5e86fc7?w=400&auto=format&fit=crop&q=80', 'QY-aHhH5j00');
        stmt.run('wael-4', 'Wael Kfoury', 'Baddi Yak (بدي ياك)', '4:10', 'https://images.unsplash.com/photo-1501386761578-eac5c94b800a?w=400&auto=format&fit=crop&q=80', 'Vz6HlMLkHHI');

        // Elissa — verified embeddable IDs
        stmt.run('elissa-1', 'Elissa', 'Aadet Teegy (عادت تيجي)', '4:20', 'https://images.unsplash.com/photo-1518199266791-5375a83190b7?w=400&auto=format&fit=crop&q=80', 'TUFyPzJR9zY');
        stmt.run('elissa-2', 'Elissa', 'Betmoun (بتمون)', '4:03', 'https://images.unsplash.com/photo-1502773860571-df11667f62e3?w=400&auto=format&fit=crop&q=80', '845Yq5fB3wM');
        stmt.run('elissa-3', 'Elissa', 'Law Mesh Habibi (لو مش حبيبي)', '4:50', 'https://images.unsplash.com/photo-1518609878373-06d740f60d8b?w=400&auto=format&fit=crop&q=80', 'V8VMVf6lGU4');
        stmt.run('elissa-4', 'Elissa', 'Ayshalak (عايشالك)', '4:40', 'https://images.unsplash.com/photo-1498038432885-c6f3f1b912ee?w=400&auto=format&fit=crop&q=80', 'd_kXw-8j7kE');

        // Mohammed Abdel Jabbar — verified embeddable IDs
        stmt.run('mabdel-1', 'Mohammed Abdel Jabbar', 'Daftar Al Ayyaam (دفتر الأيام)', '5:12', 'https://images.unsplash.com/photo-1457369804613-52c61a468e7d?w=400&auto=format&fit=crop&q=80', 'WlhR4q2hP4M');
        stmt.run('mabdel-2', 'Mohammed Abdel Jabbar', 'Hobak Shaghalni (حبك شغلني)', '4:50', 'https://images.unsplash.com/photo-1518609878373-06d740f60d8b?w=400&auto=format&fit=crop&q=80', 'xCOdZzVT0lA');
        stmt.run('mabdel-3', 'Mohammed Abdel Jabbar', 'Ya Wayli (يا ويلي)', '4:30', 'https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=400&auto=format&fit=crop&q=80', 'cM3XyHic4kE');
        stmt.run('mabdel-4', 'Mohammed Abdel Jabbar', 'Ma Yeswa Gheyrak (ما يسوى غيرك)', '4:08', 'https://images.unsplash.com/photo-1511192336575-5a79af67a629?w=400&auto=format&fit=crop&q=80', 'K3fT_k3j_3s');

        stmt.finalize();
        console.log('[Tracks] Default playlist seeded/refreshed.');
    });
});

// Multer Storage Configuration
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, uploadsDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, uniqueSuffix + path.extname(file.originalname));
    }
});
const upload = multer({ storage: storage });

// Security Middleware (JWT verify)
const verifyToken = (req, res, next) => {
    const authHeader = req.headers['authorization'];
    if (!authHeader) return res.status(401).json({ error: 'Access denied. Token missing.' });

    const token = authHeader.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'Access denied. Invalid header format.' });

    jwt.verify(token, SECRET_KEY, (err, decoded) => {
        if (err) return res.status(403).json({ error: 'Invalid or expired token.' });
        req.user = decoded;
        next();
    });
};

// --- API Endpoints ---

// 1. Password Verification (Unlock Screen) — Constant-Time timingSafeEqual with SHA-256 Hashing
const PASSCODE = '10102004';
const PASSCODE_HASH = crypto.createHash('sha256').update(PASSCODE).digest('hex');

app.post('/api/login', (req, res) => {
    const { password } = req.body;
    if (!password) {
        return res.status(400).json({ success: false, error: 'Passcode is required.' });
    }
    const inputHash = crypto.createHash('sha256').update(password).digest('hex');
    try {
        if (crypto.timingSafeEqual(Buffer.from(inputHash, 'utf8'), Buffer.from(PASSCODE_HASH, 'utf8'))) {
            const token = jwt.sign({ authenticated: true }, SECRET_KEY, { expiresIn: '24h' });
            return res.json({ success: true, token });
        }
    } catch (e) {
        console.error('Error during constant-time compare:', e);
    }
    return res.status(400).json({ success: false, error: 'Incorrect Passcode. Try Again.' });
});


// 2. Cover config routes
app.get('/api/config', verifyToken, (req, res) => {
    db.all('SELECT * FROM config', (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        const config = {};
        rows.forEach(r => config[r.key] = r.value);
        res.json(config);
    });
});

app.post('/api/config', verifyToken, (req, res) => {
    const { cover, foil } = req.body;
    db.serialize(() => {
        db.run('INSERT OR REPLACE INTO config (key, value) VALUES (?, ?)', ['cover', cover]);
        db.run('INSERT OR REPLACE INTO config (key, value) VALUES (?, ?)', ['foil', foil], (err) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ success: true });
        });
    });
});

// 3. Album Pages CRUD
app.get('/api/album', verifyToken, (req, res) => {
    db.all('SELECT * FROM pages', (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.post('/api/album', verifyToken, upload.single('imageFile'), (req, res) => {
    const { type, caption, message, sender, date } = req.body;
    let imageUrl = req.body.image || null; // fallback to URL if provided instead of file
    if (req.file) {
        imageUrl = '/uploads/' + req.file.filename;
    }
    
    db.run('INSERT INTO pages (type, image, caption, message, sender, date) VALUES (?, ?, ?, ?, ?, ?)',
        [type || 'photo', imageUrl, caption, message, sender, date],
        function(err) {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ success: true, id: this.lastID, image: imageUrl });
        }
    );
});

app.put('/api/album/:id', verifyToken, upload.single('imageFile'), (req, res) => {
    const { id } = req.params;
    const { type, caption, message, sender, date } = req.body;
    
    // Check if new file is uploaded
    db.get('SELECT image FROM pages WHERE id = ?', [id], (err, row) => {
        if (err) return res.status(500).json({ error: err.message });
        if (!row) return res.status(404).json({ error: 'Page not found' });

        let imageUrl = row.image;
        if (req.file) {
            imageUrl = '/uploads/' + req.file.filename;
            
            // Delete old file if it was a server upload
            if (row.image && row.image.startsWith('/uploads/')) {
                const oldPath = path.join(__dirname, row.image);
                if (fs.existsSync(oldPath)) {
                    fs.unlink(oldPath, (err) => { if (err) console.error(err); });
                }
            }
        } else if (req.body.image === '' || req.body.image === null || req.body.image === 'null') {
            imageUrl = null;
            
            // Delete old file if it was a server upload
            if (row.image && row.image.startsWith('/uploads/')) {
                const oldPath = path.join(__dirname, row.image);
                if (fs.existsSync(oldPath)) {
                    fs.unlink(oldPath, (err) => { if (err) console.error(err); });
                }
            }
        } else if (req.body.image) {
            imageUrl = req.body.image;
        }

        db.run('UPDATE pages SET type = ?, image = ?, caption = ?, message = ?, sender = ?, date = ? WHERE id = ?',
            [type || 'photo', imageUrl, caption, message, sender, date, id],
            (err) => {
                if (err) return res.status(500).json({ error: err.message });
                res.json({ success: true, image: imageUrl });
            }
        );
    });
});


app.delete('/api/album/:id', verifyToken, (req, res) => {
    const { id } = req.params;
    db.get('SELECT image FROM pages WHERE id = ?', [id], (err, row) => {
        if (err || !row) return res.status(404).json({ error: 'Page not found' });

        // Delete uploaded file
        if (row.image && row.image.startsWith('/uploads/')) {
            const filePath = path.join(__dirname, row.image);
            if (fs.existsSync(filePath)) {
                fs.unlink(filePath, (err) => { if (err) console.error(err); });
            }
        }

        db.run('DELETE FROM pages WHERE id = ?', [id], (err) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ success: true });
        });
    });
});

// 4. Tracks CRUD
app.get('/api/tracks', verifyToken, (req, res) => {
    db.all('SELECT * FROM tracks', (err, rows) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json(rows);
    });
});

app.post('/api/tracks', verifyToken, (req, res) => {
    const { artist, name, duration, cover, youtube_id } = req.body;
    const id = 'custom-' + Date.now() + '-' + Math.round(Math.random() * 1000);
    db.run('INSERT INTO tracks (id, artist, name, duration, cover, youtube_id) VALUES (?, ?, ?, ?, ?, ?)',
        [id, artist, name, duration, cover, youtube_id],
        (err) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ success: true, id });
        }
    );
});

app.put('/api/tracks/:id', verifyToken, (req, res) => {
    const { id } = req.params;
    const { artist, name, duration, cover, youtube_id } = req.body;
    db.run('UPDATE tracks SET artist = ?, name = ?, duration = ?, cover = ?, youtube_id = ? WHERE id = ?',
        [artist, name, duration, cover, youtube_id, id],
        (err) => {
            if (err) return res.status(500).json({ error: err.message });
            res.json({ success: true });
        }
    );
});

app.delete('/api/tracks/:id', verifyToken, (req, res) => {
    const { id } = req.params;
    db.run('DELETE FROM tracks WHERE id = ?', [id], (err) => {
        if (err) return res.status(500).json({ error: err.message });
        res.json({ success: true });
    });
});

// Helper function to decode Base64 and write it as file
function saveBase64Image(base64Str) {
    if (!base64Str || !base64Str.startsWith('data:image')) return base64Str;
    try {
        const matches = base64Str.match(/^data:([A-Za-z-+\/]+);base64,(.+)$/);
        if (!matches || matches.length !== 3) return base64Str;
        const ext = matches[1].split('/')[1] || 'png';
        const buffer = Buffer.from(matches[2], 'base64');
        const filename = 'restored-' + Date.now() + '-' + Math.round(Math.random() * 1E9) + '.' + ext;
        const filePath = path.join(uploadsDir, filename);
        fs.writeFileSync(filePath, buffer);
        return '/uploads/' + filename;
    } catch(e) {
        console.error('Base64 decode error', e);
        return base64Str;
    }
}

// 5. Database Backup endpoint — serialize physical files into Base64 for 100% portable backups
app.get('/api/backup', verifyToken, (req, res) => {
    db.all('SELECT * FROM config', (err, configRows) => {
        if (err) return res.status(500).json({ error: err.message });
        db.all('SELECT * FROM pages', (err, pagesRows) => {
            if (err) return res.status(500).json({ error: err.message });
            db.all('SELECT * FROM tracks', (err, tracksRows) => {
                if (err) return res.status(500).json({ error: err.message });
                
                // Pack into a JSON object matching legacy schema
                const config = {};
                configRows.forEach(r => config[r.key] = r.value);
                
                // Convert /uploads/... paths to data:image base64 strings
                const processedPages = pagesRows.map(page => {
                    const pageCopy = { ...page };
                    if (pageCopy.image && pageCopy.image.startsWith('/uploads/')) {
                        const filePath = path.join(__dirname, pageCopy.image);
                        if (fs.existsSync(filePath)) {
                            try {
                                const ext = path.extname(filePath).replace('.', '') || 'jpeg';
                                const fileData = fs.readFileSync(filePath);
                                const base64 = fileData.toString('base64');
                                pageCopy.image = `data:image/${ext};base64,${base64}`;
                            } catch (e) {
                                console.error('Error reading file for backup:', e);
                            }
                        }
                    }
                    return pageCopy;
                });
                
                res.json({
                    config,
                    album: processedPages,
                    customSongs: tracksRows.filter(t => t.id.startsWith('custom-'))
                });
            });
        });
    });
});


// 6. Database Restore endpoint (decodes Base64 automatically)
app.post('/api/restore', verifyToken, (req, res) => {
    const { config, album, customSongs } = req.body;
    db.serialize(() => {
        db.run('DELETE FROM config');
        db.run('DELETE FROM pages');
        db.run('DELETE FROM tracks WHERE id LIKE \'custom-%\'');

        if (config) {
            const stmt = db.prepare('INSERT OR REPLACE INTO config (key, value) VALUES (?, ?)');
            if (config.cover) stmt.run('cover', config.cover);
            if (config.foil) stmt.run('foil', config.foil);
            stmt.finalize();
        }

        if (album && Array.isArray(album)) {
            const stmt = db.prepare('INSERT INTO pages (id, type, image, caption, message, sender, date) VALUES (?, ?, ?, ?, ?, ?, ?)');
            album.forEach(page => {
                let imgPath = page.image;
                if (page.image && page.image.startsWith('data:image')) {
                    imgPath = saveBase64Image(page.image);
                }
                stmt.run(page.id, page.type || 'photo', imgPath, page.caption, page.message, page.sender, page.date);
            });
            stmt.finalize();
        }

        if (customSongs && Array.isArray(customSongs)) {
            const stmt = db.prepare('INSERT INTO tracks (id, artist, name, duration, cover, youtube_id) VALUES (?, ?, ?, ?, ?, ?)');
            customSongs.forEach(track => {
                stmt.run(track.id, track.artist, track.name, track.duration, track.cover, track.youtube_id);
            });
            stmt.finalize();
        }

        res.json({ success: true });
    });
});

// Start Server
app.listen(PORT, () => {
    console.log(`Server is running securely at http://localhost:${PORT}`);
});
