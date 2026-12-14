const { DataTypes } = require('sequelize');
const sequelize = require('../config/banco');

const ItemFicha = sequelize.define('ItemFicha', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  series: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: { min: 1 }
  },
  repeticoes: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: { min: 1 }
  },
  carga: {
    type: DataTypes.FLOAT,
    allowNull: false,
    validate: { min: 0.1 }
  }
});

module.exports = ItemFicha;
