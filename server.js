const express = require('express');
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Store registered original hashes outside public/ so they are not directly downloadable
const HASHES_DIR = path.join(__dirname, 'hashes');
const HASH_STORE_PATH = path.join(HASHES_DIR, 'registered_hashes.json');
const SHA256_REGEX = /^[a-f0-9]{64}$/i;

app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

function readHashStore() {
    if (!fs.existsSync(HASH_STORE_PATH)) {
        return {};
    }
    try {
        const raw = fs.readFileSync(HASH_STORE_PATH, 'utf8');
        const parsed = JSON.parse(raw);
        return parsed && typeof parsed === 'object' ? parsed : {};
    } catch {
        return {};
    }
}

function writeHashStore(store) {
    if (!fs.existsSync(HASHES_DIR)) {
        fs.mkdirSync(HASHES_DIR, { recursive: true });
    }
    fs.writeFileSync(HASH_STORE_PATH, JSON.stringify(store, null, 2), 'utf8');
}

function sanitizeFileName(fileName) {
    if (typeof fileName !== 'string') {
        return '';
    }
    return path.basename(fileName.trim());
}

function hashesMatch(hashA, hashB) {
    const bufA = Buffer.from(hashA.toLowerCase(), 'utf8');
    const bufB = Buffer.from(hashB.toLowerCase(), 'utf8');
    return bufA.length === bufB.length && crypto.timingSafeEqual(bufA, bufB);
}

app.post('/api/save-original', (req, res) => {
    const safeName = sanitizeFileName(req.body.fileName);
    const hash = typeof req.body.hash === 'string' ? req.body.hash.trim().toLowerCase() : '';
    const fileSize = Number(req.body.fileSize);

    if (!safeName) {
        return res.status(400).json({ error: 'A valid file name is required.' });
    }
    if (!SHA256_REGEX.test(hash)) {
        return res.status(400).json({ error: 'A valid SHA-256 hash is required.' });
    }

    const store = readHashStore();
    const savedAt = new Date().toISOString();

    store[safeName] = {
        hash,
        fileSize: Number.isFinite(fileSize) ? fileSize : null,
        savedAt
    };

    writeHashStore(store);

    return res.json({
        success: true,
        message: 'Original file hash saved securely on server.',
        fileName: safeName,
        hash,
        savedAt
    });
});

app.post('/api/verify', (req, res) => {
    const safeName = sanitizeFileName(req.body.fileName);
    const newHash = typeof req.body.hash === 'string' ? req.body.hash.trim().toLowerCase() : '';

    if (!safeName) {
        return res.status(400).json({ error: 'A valid file name is required.' });
    }
    if (!SHA256_REGEX.test(newHash)) {
        return res.status(400).json({ error: 'A valid SHA-256 hash is required.' });
    }

    const store = readHashStore();
    const record = store[safeName];

    if (!record || !record.hash) {
        return res.json({
            status: 'not_registered',
            message: 'Original file not registered',
            fileName: safeName,
            originalHash: null,
            newHash
        });
    }

    const isMatch = hashesMatch(record.hash, newHash);

    return res.json({
        status: isMatch ? 'unchanged' : 'modified',
        message: isMatch ? 'File Unchanged' : 'File Modified',
        fileName: safeName,
        originalHash: record.hash,
        newHash,
        savedAt: record.savedAt
    });
});

app.listen(PORT, () => {
    console.log(`Dashboard running at http://127.0.0.1:${PORT}`);
});
