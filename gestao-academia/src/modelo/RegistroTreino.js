const { DataTypes } = require('sequelize');
const sequelize = require('../config/banco');

const RegistroTreino = sequelize.define('RegistroTreino', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  dataTreino: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  cargaUtilizada: {
    type: DataTypes.FLOAT,
    allowNull: false,
    validate: { min: 0.1 }
  },
  observacoes: {
    type: DataTypes.STRING,
    allowNull: true
  }
});

module.exports = RegistroTreino;
