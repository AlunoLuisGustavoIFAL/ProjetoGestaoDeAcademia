const { DataTypes } = require('sequelize');
const sequelize = require('../config/banco');

const Mensalidade = sequelize.define('Mensalidade', {
  id: {
    type: DataTypes.INTEGER,
    autoIncrement: true,
    primaryKey: true
  },
  valor: {
    type: DataTypes.FLOAT,
    allowNull: false,
    validate: { min: 0.01 }
  },
  dataVencimento: {
    type: DataTypes.DATEONLY,
    allowNull: false
  },
  dataPagamento: {
    type: DataTypes.DATEONLY,
    allowNull: true
  },
  status: {
    type: DataTypes.STRING,
    allowNull: false,
    defaultValue: 'pendente'
  }
});

module.exports = Mensalidade;
