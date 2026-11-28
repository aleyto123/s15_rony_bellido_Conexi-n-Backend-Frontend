const { DataTypes: T } = require('sequelize');
const db = require('../config/database');

const Role = db.define('Role', {
  name: { type: T.STRING(16), primaryKey: true }
}, { tableName: 'roles', timestamps: false });

const User = db.define('User', {
  email: { type: T.STRING(254), allowNull: false, unique: true },
  passwordHash: { type: T.STRING(180), allowNull: false },
  roleName: { type: T.STRING(16), allowNull: false }
}, { tableName: 'users' });
User.belongsTo(Role, { foreignKey: 'roleName' });

const Session = db.define('Session', {
  fingerprint: { type: T.CHAR(64), primaryKey: true },
  expiresAt: { type: T.DATE, allowNull: false },
  userId: { type: T.INTEGER, allowNull: false }
}, { tableName: 'sessions', timestamps: false, indexes: [{ fields: ['expiresAt'] }] });
Session.belongsTo(User, { foreignKey: 'userId', onDelete: 'CASCADE' });

module.exports = { Role, User, Session };
