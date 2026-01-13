import express from 'express';
import { open } from 'sqlite';
import sqlite3 from 'sqlite3';

const app = express();
const PORT = 3000;

// Middleware to parse JSON bodies
app.use(express.json());

// Database setup
// We use 'any' type here to avoid complex type errors during the challenge
let db: any;

async function initDB() {
    db = await open({
        filename: './database.db',
        driver: sqlite3.Database
    });

    // Create a simple table if it doesn't exist
    await db.exec(`
        CREATE TABLE IF NOT EXISTS resources (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            description TEXT,
            type TEXT
        )
    `);
    console.log('Connected to SQLite database');
}

// --- CRUD Routes ---

// 1. Create a Resource
app.post('/resources', async (req: express.Request, res: express.Response) => {
    const { name, description, type } = req.body;
    if (!name) {
        res.status(400).json({ error: 'Name is required' });
        return;
    }
    
    try {
        const result = await db.run(
            'INSERT INTO resources (name, description, type) VALUES (?, ?, ?)',
            [name, description, type]
        );
        res.status(201).json({ id: result.lastID, name, description, type });
    } catch (error) {
        res.status(500).json({ error: 'Failed to create resource' });
    }
});

// 2. List Resources with Basic Filters
app.get('/resources', async (req: express.Request, res: express.Response) => {
    const { name, type } = req.query;
    let query = 'SELECT * FROM resources WHERE 1=1';
    const params: any[] = [];

    if (name) {
        query += ' AND name LIKE ?';
        params.push(`%${name}%`);
    }
    if (type) {
        query += ' AND type = ?';
        params.push(type);
    }

    try {
        const resources = await db.all(query, params);
        res.json(resources);
    } catch (error) {
        res.status(500).json({ error: 'Failed to retrieve resources' });
    }
});

// 3. Get Details of a Resource
app.get('/resources/:id', async (req: express.Request, res: express.Response) => {
    const { id } = req.params;
    try {
        const resource = await db.get('SELECT * FROM resources WHERE id = ?', [id]);
        if (!resource) {
            res.status(404).json({ error: 'Resource not found' });
            return;
        }
        res.json(resource);
    } catch (error) {
        res.status(500).json({ error: 'Failed to retrieve resource' });
    }
});

// 4. Update Resource Details
app.put('/resources/:id', async (req: express.Request, res: express.Response) => {
    const { id } = req.params;
    const { name, description, type } = req.body;

    try {
        const result = await db.run(
            `UPDATE resources SET name = COALESCE(?, name), description = COALESCE(?, description), type = COALESCE(?, type) WHERE id = ?`,
            [name, description, type, id]
        );
        
        if (result.changes === 0) {
            res.status(404).json({ error: 'Resource not found' });
            return;
        }
        
        const updated = await db.get('SELECT * FROM resources WHERE id = ?', [id]);
        res.json(updated);
    } catch (error) {
        res.status(500).json({ error: 'Failed to update resource' });
    }
});

// 5. Delete a Resource
app.delete('/resources/:id', async (req: express.Request, res: express.Response) => {
    const { id } = req.params;
    try {
        const result = await db.run('DELETE FROM resources WHERE id = ?', [id]);
        if (result.changes === 0) {
            res.status(404).json({ error: 'Resource not found' });
            return;
        }
        res.json({ message: 'Resource deleted successfully' });
    } catch (error) {
        res.status(500).json({ error: 'Failed to delete resource' });
    }
});

// Start the server
initDB().then(() => {
    app.listen(PORT, () => {
        console.log(`Server is running on http://localhost:${PORT}`);
    });
});