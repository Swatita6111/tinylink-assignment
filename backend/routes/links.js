const express = require('express');
const router = express.Router();
const { Sequelize } = require('sequelize');
const sequelize = new Sequelize(process.env.DATABASE_URL);
const LinkModel = require('../models/link')(sequelize);

// -------------------------
// Create a new link
// -------------------------
router.post('/', async (req, res) => {
    const { originalUrl, code } = req.body;

    // Validate both fields
    if (!originalUrl || !/^https?:\/\//.test(originalUrl)) {
        return res.status(400).json({ error: 'Invalid or missing URL' });
    }
    if (!code || code.trim() === '') {
        return res.status(400).json({ error: 'Code is required' });
    }

    try {
        const existing = await LinkModel.findOne({ where: { code } });
        if (existing) return res.status(409).json({ error: 'Code already exists' });

        const newLink = await LinkModel.create({ code, original_url: originalUrl });
        res.json({
            id: newLink.id,
            code: newLink.code,
            originalUrl: newLink.original_url,
            clicks: newLink.clicks,
            lastClicked: newLink.last_clicked,
            createdAt: newLink.created_at
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// -------------------------
// Get all links (Dashboard)
// -------------------------
router.get('/', async (req, res) => {
    try {
        const links = await LinkModel.findAll({ order: [['created_at', 'DESC']] });
        const formatted = links.map(link => ({
            id: link.id,
            code: link.code,
            originalUrl: link.original_url,
            clicks: link.clicks,
            lastClicked: link.last_clicked,
            createdAt: link.created_at
        }));
        res.json(formatted);
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// -------------------------
// Get stats for a single code
// -------------------------
router.get('/code/:code', async (req, res) => {
    const { code } = req.params;
    try {
        const link = await LinkModel.findOne({ where: { code } });
        if (!link) return res.status(404).json({ error: 'Link not found' });

        res.json({
            id: link.id,
            code: link.code,
            originalUrl: link.original_url,
            clicks: link.clicks,
            lastClicked: link.last_clicked,
            createdAt: link.created_at
        });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

// -------------------------
// Increment click and return URL
// -------------------------
router.get('/click/:code', async (req, res) => {
    const { code } = req.params;
    try {
        const link = await LinkModel.findOne({ where: { code } });
        if (!link) return res.status(404).json({ error: 'Link not found' });

        link.clicks += 1;
        link.last_clicked = new Date();
        await link.save();

        res.json({
            originalUrl: link.original_url,
            clicks: link.clicks,
            lastClicked: link.last_clicked
        });
    } catch (err) {
        console.error('Click error:', err);
        res.status(500).json({ error: 'Server error' });
    }
});

// -------------------------
// Delete a link by code
// -------------------------
router.delete('/:code', async (req, res) => {
    try {
        const deleted = await LinkModel.destroy({ where: { code: req.params.code } });
        if (!deleted) return res.status(404).json({ error: 'Link not found' });

        res.status(204).end();
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Server error' });
    }
});

module.exports = router;
