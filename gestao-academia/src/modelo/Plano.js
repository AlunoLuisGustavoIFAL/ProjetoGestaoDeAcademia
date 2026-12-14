const { DataTypes } = require('sequelize');
const sequelize = require('../config/banco');

const Plano = sequelize.define('Plano', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  nome: {
    type: DataTypes.STRING,
    allowNull: false,
    unique: true
  },
  duracaoMeses: {
    type: DataTypes.INTEGER,
    allowNull: false,
    validate: { min: 1 }
  },
  valor: {
    type: DataTypes.FLOAT,
    allowNull: false,
    validate: { min: 0.01 }
  },
  ativo: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: true
  }
});

module.exports = Plano;
