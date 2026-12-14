const sequelize = require('./config/banco');
const {
  Usuario,
  Plano,
  Aluno,
  Mensalidade,
  Exercicio,
  FichaTreino,
  ItemFicha,
  RegistroTreino
} = require('./modelo/Associacoes');

async function popularBanco() {
  await sequelize.sync({ force: true });

  await Usuario.create({
    nome: 'Administrador',
    email: 'admin@academia.com',
    senha: '123456',
    perfil: 'admin'
  });

  const planos = await Plano.bulkCreate([
    { nome: 'Mensal Basico', duracaoMeses: 1, valor: 99.90, ativo: true },
    { nome: 'Trimestral', duracaoMeses: 3, valor: 269.70, ativo: true },
    { nome: 'Semestral', duracaoMeses: 6, valor: 499.00, ativo: true },
    { nome: 'Anual VIP', duracaoMeses: 12, valor: 899.00, ativo: true }
  ]);

  const alunos = await Aluno.bulkCreate([
    { nome: 'Carlos Eduardo Silva', email: 'carlos@email.com', telefone: '82999110001', cpf: '111.111.111-01', sexo: 'M', objetivo: 'Hipertrofia', planoId: planos[0].id, ativo: true },
    { nome: 'Mariana Souza Lima', email: 'mariana@email.com', telefone: '82999110002', cpf: '111.111.111-02', sexo: 'F', objetivo: 'Emagrecimento', planoId: planos[1].id, ativo: true },
    { nome: 'Joao Pedro Alves', email: 'joao@email.com', telefone: '82999110003', cpf: '111.111.111-03', sexo: 'M', objetivo: 'Condicionamento', planoId: planos[2].id, ativo: true },
    { nome: 'Ana Beatriz Costa', email: 'ana@email.com', telefone: '82999110004', cpf: '111.111.111-04', sexo: 'F', objetivo: 'Hipertrofia', planoId: planos[3].id, ativo: true },
    { nome: 'Lucas Gabriel Rocha', email: 'lucas@email.com', telefone: '82999110005', cpf: '111.111.111-05', sexo: 'M', objetivo: 'Forca', planoId: planos[0].id, ativo: true },
    { nome: 'Fernanda Oliveira', email: 'fernanda@email.com', telefone: '82999110006', cpf: '111.111.111-06', sexo: 'F', objetivo: 'Emagrecimento', planoId: planos[1].id, ativo: true },
    { nome: 'Rafael Mendes Santos', email: 'rafael@email.com', telefone: '82999110007', cpf: '111.111.111-07', sexo: 'M', objetivo: 'Hipertrofia', planoId: planos[2].id, ativo: true },
    { nome: 'Juliana Ferreira', email: 'juliana@email.com', telefone: '82999110008', cpf: '111.111.111-08', sexo: 'F', objetivo: 'Condicionamento', planoId: planos[3].id, ativo: true },
    { nome: 'Matheus Henrique Dias', email: 'matheus@email.com', telefone: '82999110009', cpf: '111.111.111-09', sexo: 'M', objetivo: 'Forca', planoId: planos[0].id, ativo: true },
    { nome: 'Camila Araujo Pereira', email: 'camila@email.com', telefone: '82999110010', cpf: '111.111.111-10', sexo: 'F', objetivo: 'Hipertrofia', planoId: planos[1].id, ativo: true }
  ]);

  const exercicios = await Exercicio.bulkCreate([
    { nome: 'Supino Reto', grupoMuscular: 'Peito', equipamento: 'Barra', dificuldade: 'Intermediario', descricao: 'Deitado no banco reto, empurrar a barra para cima.', requerAcompanhamento: true },
    { nome: 'Agachamento Livre', grupoMuscular: 'Pernas', equipamento: 'Barra', dificuldade: 'Avancado', descricao: 'Agachar mantendo a coluna reta e joelhos alinhados.', requerAcompanhamento: true },
    { nome: 'Puxada Frontal', grupoMuscular: 'Costas', equipamento: 'Polia', dificuldade: 'Iniciante', descricao: 'Puxar a barra ate a altura do peito.', requerAcompanhamento: false },
    { nome: 'Rosca Direta', grupoMuscular: 'Biceps', equipamento: 'Barra', dificuldade: 'Iniciante', descricao: 'Flexao de cotovelos mantendo os bracos juntos ao corpo.', requerAcompanhamento: false },
    { nome: 'Triceps Corda', grupoMuscular: 'Triceps', equipamento: 'Polia', dificuldade: 'Iniciante', descricao: 'Extensao de cotovelos na polia alta com corda.', requerAcompanhamento: false },
    { nome: 'Leg Press 45', grupoMuscular: 'Pernas', equipamento: 'Maquina', dificuldade: 'Intermediario', descricao: 'Empurrar a plataforma com os pes afastados na largura dos ombros.', requerAcompanhamento: false },
    { nome: 'Desenvolvimento Halteres', grupoMuscular: 'Ombros', equipamento: 'Halteres', dificuldade: 'Intermediario', descricao: 'Elevar os halteres acima da cabeca.', requerAcompanhamento: false },
    { nome: 'Remada Curvada', grupoMuscular: 'Costas', equipamento: 'Barra', dificuldade: 'Avancado', descricao: 'Puxar a barra em direcao ao abdomen com tronco inclinado.', requerAcompanhamento: true },
    { nome: 'Cadeira Extensora', grupoMuscular: 'Pernas', equipamento: 'Maquina', dificuldade: 'Iniciante', descricao: 'Estender os joelhos de forma controlada.', requerAcompanhamento: false },
    { nome: 'Abdominal Supra', grupoMuscular: 'Abdomen', equipamento: 'Colchonete', dificuldade: 'Iniciante', descricao: 'Elevar o tronco contraindo o abdomen.', requerAcompanhamento: false }
  ]);

  const fichas = await FichaTreino.bulkCreate([
    { alunoId: alunos[0].id, letra: 'A', objetivo: 'Peito e Triceps', dataInicio: '2026-11-01', dataValidade: '2026-12-31', observacoes: 'Descanso de 60s', ativa: true },
    { alunoId: alunos[0].id, letra: 'B', objetivo: 'Costas e Biceps', dataInicio: '2026-11-01', dataValidade: '2026-12-31', observacoes: 'Foco em execucao', ativa: true },
    { alunoId: alunos[1].id, letra: 'A', objetivo: 'Inferiores', dataInicio: '2026-08-01', dataValidade: '2026-10-01', observacoes: 'Ficha vencida para teste', ativa: true },
    { alunoId: alunos[2].id, letra: 'A', objetivo: 'Full Body', dataInicio: '2026-11-10', dataValidade: '2027-01-10', observacoes: 'Adaptacao', ativa: true },
    { alunoId: alunos[3].id, letra: 'A', objetivo: 'Pernas e Gluteos', dataInicio: '2026-11-05', dataValidade: '2027-01-05', observacoes: 'Carga progressiva', ativa: true },
    { alunoId: alunos[4].id, letra: 'A', objetivo: 'Forca Superior', dataInicio: '2026-11-01', dataValidade: '2026-12-30', observacoes: 'Descanso 90s', ativa: true },
    { alunoId: alunos[5].id, letra: 'A', objetivo: 'Circuito', dataInicio: '2026-11-02', dataValidade: '2027-01-02', observacoes: 'Ritmo moderado', ativa: true },
    { alunoId: alunos[6].id, letra: 'A', objetivo: 'Peito e Ombro', dataInicio: '2026-11-03', dataValidade: '2027-01-03', observacoes: 'Aquecer manguito', ativa: true },
    { alunoId: alunos[7].id, letra: 'A', objetivo: 'Resistencia', dataInicio: '2026-11-04', dataValidade: '2027-01-04', observacoes: '15 repeticoes', ativa: true },
    { alunoId: alunos[8].id, letra: 'A', objetivo: 'Base Forca', dataInicio: '2026-11-05', dataValidade: '2027-01-05', observacoes: 'Usar cinto', ativa: true }
  ]);

  await ItemFicha.bulkCreate([
    { fichaId: fichas[0].id, exercicioId: exercicios[0].id, series: 4, repeticoes: 10, carga: 40 },
    { fichaId: fichas[0].id, exercicioId: exercicios[4].id, series: 3, repeticoes: 12, carga: 20 },
    { fichaId: fichas[1].id, exercicioId: exercicios[2].id, series: 4, repeticoes: 10, carga: 45 },
    { fichaId: fichas[1].id, exercicioId: exercicios[3].id, series: 3, repeticoes: 12, carga: 16 },
    { fichaId: fichas[2].id, exercicioId: exercicios[1].id, series: 4, repeticoes: 10, carga: 50 },
    { fichaId: fichas[3].id, exercicioId: exercicios[0].id, series: 3, repeticoes: 12, carga: 30 },
    { fichaId: fichas[4].id, exercicioId: exercicios[5].id, series: 4, repeticoes: 12, carga: 100 },
    { fichaId: fichas[5].id, exercicioId: exercicios[0].id, series: 5, repeticoes: 5, carga: 70 }
  ]);

  await Mensalidade.bulkCreate([
    { alunoId: alunos[0].id, valor: 99.90, dataVencimento: '2026-11-10', dataPagamento: '2026-11-08', status: 'paga' },
    { alunoId: alunos[1].id, valor: 269.70, dataVencimento: '2026-10-15', dataPagamento: null, status: 'pendente' }, // atrasada > 10 dias
    { alunoId: alunos[2].id, valor: 499.00, dataVencimento: '2026-11-20', dataPagamento: '2026-11-19', status: 'paga' },
    { alunoId: alunos[3].id, valor: 899.00, dataVencimento: '2026-12-05', dataPagamento: null, status: 'pendente' },
    { alunoId: alunos[4].id, valor: 99.90, dataVencimento: '2026-11-01', dataPagamento: null, status: 'pendente' }  // atrasada > 10 dias
  ]);

  await RegistroTreino.bulkCreate([
    { alunoId: alunos[0].id, fichaId: fichas[0].id, exercicioId: exercicios[0].id, dataTreino: '2026-11-05', cargaUtilizada: 36, observacoes: 'Facil' },
    { alunoId: alunos[0].id, fichaId: fichas[0].id, exercicioId: exercicios[0].id, dataTreino: '2026-11-12', cargaUtilizada: 40, observacoes: 'Boa evolucao' },
    { alunoId: alunos[0].id, fichaId: fichas[0].id, exercicioId: exercicios[0].id, dataTreino: '2026-11-20', cargaUtilizada: 44, observacoes: 'Subiu carga' },
    { alunoId: alunos[2].id, fichaId: fichas[3].id, exercicioId: exercicios[0].id, dataTreino: '2026-11-15', cargaUtilizada: 30, observacoes: 'Normal' }
  ]);

  console.log('Banco povoado com sucesso! Login: admin@academia.com / 123456');
  process.exit(0);
}

popularBanco().catch((err) => {
  console.error('Erro ao povoar banco:', err);
  process.exit(1);
});
