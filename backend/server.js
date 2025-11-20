const express = require('express');
const cors = require('cors');
require('dotenv').config();
const linkRoutes = require('./routes/links');
const healthRoutes = require('./routes/health');

const { Sequelize } = require('sequelize');
const sequelize = new Sequelize(process.env.DATABASE_URL);
const LinkModel = require('./models/link')(sequelize);

const app = express();
app.use(cors());
app.use(express.json());

// Sync Sequelize
(async () => {
  try {
    await sequelize.authenticate();
    console.log('Database connected!');
    await sequelize.sync(); // creates table if not exists
  } catch (err) {
    console.error('Sequelize connection error:', err);
  }
})();

app.use('/api/links', linkRoutes);
app.use('/healthz', healthRoutes);

// Redirect route using Sequelize
app.get('/:code', async (req, res) => {
  const { code } = req.params;
  try {
    const link = await LinkModel.findOne({ where: { code } });
    if (!link) return res.status(404).send('Link not found');

    link.clicks += 1;
    link.lastClicked = new Date();
    await link.save();

    res.redirect(link.originalUrl);
  } catch (err) {
    res.status(500).send('Server error');
  }
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
