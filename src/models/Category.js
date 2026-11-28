const { DataTypes } = require('sequelize');
const db = require('../config/database');

module.exports = db.define('Category', {
  name: { type: DataTypes.STRING(100), allowNull: false, unique: true }
}, { tableName: 'Categories', timestamps: false });
