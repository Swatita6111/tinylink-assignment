require('dotenv').config();
const { Sequelize } = require('sequelize');

// Extract database info from DATABASE_URL
const databaseUrl = process.env.DATABASE_URL;

// Connect to default 'postgres' database temporarily
const sequelize = new Sequelize('postgres', 'postgres', '1234', {
  host: 'localhost',
  port: 5432,
  dialect: 'postgres',
  logging: false,
});

(async () => {
  try {
    await sequelize.authenticate();
    console.log('Connected to default postgres database!');

    // Extract DB name from DATABASE_URL
    const dbName = databaseUrl.split('/').pop();

    // Create target database
    await sequelize.query(`CREATE DATABASE "${dbName}"`);
    console.log(`Database "${dbName}" created successfully!`);
    process.exit(0);
  } catch (err) {
    if (err.original && err.original.code === '42P04') {
      console.log(`Database already exists!`);
      process.exit(0);
    } else {
      console.error('Error creating database:', err);
      process.exit(1);
    }
  }
})();
