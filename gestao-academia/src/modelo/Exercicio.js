const { DataTypes } = require('sequelize');
const sequelize = require('../config/banco');

const Exercicio = sequelize.define('Exercicio', {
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
  grupoMuscular: {
    type: DataTypes.STRING,
    allowNull: false
  },
  equipamento: {
    type: DataTypes.STRING,
    allowNull: false
  },
  dificuldade: {
    type: DataTypes.STRING,
    allowNull: false
  },
  descricao: {
    type: DataTypes.STRING,
    allowNull: false
  },
  requerAcompanhamento: {
    type: DataTypes.BOOLEAN,
    allowNull: false,
    defaultValue: false
  }
});

module.exports = Exercicio;
