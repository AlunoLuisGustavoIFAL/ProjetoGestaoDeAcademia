const Usuario = require('./Usuario');
const Plano = require('./Plano');
const Aluno = require('./Aluno');
const Mensalidade = require('./Mensalidade');
const Exercicio = require('./Exercicio');
const FichaTreino = require('./FichaTreino');
const ItemFicha = require('./ItemFicha');
const RegistroTreino = require('./RegistroTreino');

// 1:N Plano -> Aluno
Plano.hasMany(Aluno, { foreignKey: 'planoId' });
Aluno.belongsTo(Plano, { foreignKey: 'planoId' });

// 1:N Aluno -> Mensalidade
Aluno.hasMany(Mensalidade, { foreignKey: 'alunoId', onDelete: 'CASCADE' });
Mensalidade.belongsTo(Aluno, { foreignKey: 'alunoId' });

// 1:N Aluno -> FichaTreino
Aluno.hasMany(FichaTreino, { foreignKey: 'alunoId', onDelete: 'CASCADE' });
FichaTreino.belongsTo(Aluno, { foreignKey: 'alunoId' });

// N:N FichaTreino <-> Exercicio atraves de ItemFicha
FichaTreino.belongsToMany(Exercicio, {
  through: ItemFicha,
  foreignKey: 'fichaId',
  otherKey: 'exercicioId'
});

Exercicio.belongsToMany(FichaTreino, {
  through: ItemFicha,
  foreignKey: 'exercicioId',
  otherKey: 'fichaId'
});

FichaTreino.hasMany(ItemFicha, { foreignKey: 'fichaId', onDelete: 'CASCADE' });
ItemFicha.belongsTo(FichaTreino, { foreignKey: 'fichaId' });
Exercicio.hasMany(ItemFicha, { foreignKey: 'exercicioId', onDelete: 'CASCADE' });
ItemFicha.belongsTo(Exercicio, { foreignKey: 'exercicioId' });

// 1:N RegistroTreino
Aluno.hasMany(RegistroTreino, { foreignKey: 'alunoId', onDelete: 'CASCADE' });
RegistroTreino.belongsTo(Aluno, { foreignKey: 'alunoId' });

FichaTreino.hasMany(RegistroTreino, { foreignKey: 'fichaId', onDelete: 'CASCADE' });
RegistroTreino.belongsTo(FichaTreino, { foreignKey: 'fichaId' });

Exercicio.hasMany(RegistroTreino, { foreignKey: 'exercicioId', onDelete: 'CASCADE' });
RegistroTreino.belongsTo(Exercicio, { foreignKey: 'exercicioId' });

module.exports = {
  Usuario,
  Plano,
  Aluno,
  Mensalidade,
  Exercicio,
  FichaTreino,
  ItemFicha,
  RegistroTreino
};
