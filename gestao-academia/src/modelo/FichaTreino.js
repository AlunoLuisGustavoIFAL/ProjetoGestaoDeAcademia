const { DataTypes } = require('sequelize');
const sequelize = require('../config/banco');

const FichaTreino = sequelize.define('FichaTreino', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  letra: {
    type: DataTypes.STRING,
    allowNull: false
  },
  objetivo: {
    type: DataTypes.STRING,
    allowNull: false
  },
  dataInicio: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  dataValidade: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  observacoes: {
    type: DataTypes.STRING,
    allowNull: true
  },
  ativa: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: true
  }
});

module.exports = FichaTreino;
