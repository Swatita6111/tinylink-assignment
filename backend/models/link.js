'use strict';

const { Model } = require('sequelize'); // Only import Model
const Sequelize = require('sequelize');  // Import Sequelize for DataTypes

module.exports = (sequelize) => {
    const { DataTypes } = require('sequelize');
    return sequelize.define('Link', {
        code: { type: DataTypes.STRING, allowNull: false, unique: true },
        original_url: { type: DataTypes.STRING, allowNull: false },
        clicks: { type: DataTypes.INTEGER, defaultValue: 0 },
        last_clicked: { type: DataTypes.DATE, allowNull: true },
        created_at: { type: DataTypes.DATE, defaultValue: DataTypes.NOW },
    }, {
        tableName: 'links',
        timestamps: false, // ❌ disables Sequelize auto camelCase timestamps
    });
};

