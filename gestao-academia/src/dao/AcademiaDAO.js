const { Op, fn, col, literal } = require('sequelize');
const {
  Usuario,
  Plano,
  Aluno,
  Mensalidade,
  Exercicio,
  FichaTreino,
  ItemFicha,
  RegistroTreino
} = require('../modelo/Associacoes');

// Prazo configuravel de tolerancia de atraso (em dias) para bloquear treinos
const DIAS_TOLERANCIA_ATRASO = 10;

class AcademiaDAO {
  // ===== ALUNOS (Luis Gustavo) =====
  async listarAlunos() {
    return await Aluno.findAll({
      include: [{ model: Plano }],
      order: [['id', 'ASC']]
    });
  }

  async buscarAlunoPorId(id) {
    return await Aluno.findByPk(id, { include: [{ model: Plano }] });
  }

  async criarAluno(dados) {
    return await Aluno.create(dados);
  }

  async atualizarAluno(id, dados) {
    const aluno = await Aluno.findByPk(id);
    if (!aluno) return null;
    return await aluno.update(dados);
  }

  async removerAluno(id) {
    const aluno = await Aluno.findByPk(id);
    if (!aluno) return false;
    await aluno.destroy();
    return true;
  }

  // ===== EXERCICIOS (Nicollas Santana) =====
  async listarExercicios() {
    return await Exercicio.findAll({ order: [['id', 'ASC']] });
  }

  async buscarExercicioPorId(id) {
    return await Exercicio.findByPk(id);
  }

  async criarExercicio(dados) {
    return await Exercicio.create(dados);
  }

  async atualizarExercicio(id, dados) {
    const exercicio = await Exercicio.findByPk(id);
    if (!exercicio) return null;
    return await exercicio.update(dados);
  }

  async removerExercicio(id) {
    const exercicio = await Exercicio.findByPk(id);
    if (!exercicio) return false;
    await exercicio.destroy();
    return true;
  }

  // ===== FICHAS DE TREINO (Keviny Vinicius) =====
  async listarFichas() {
    const fichas = await FichaTreino.findAll({
      include: [
        { model: Aluno },
        { model: ItemFicha, include: [{ model: Exercicio }] }
      ],
      order: [['id', 'ASC']]
    });

    const hoje = new Date().toISOString().slice(0, 10);
    return fichas.map((f) => {
      const obj = f.toJSON();
      obj.vencida = obj.dataValidade < hoje;
      return obj;
    });
  }

  async buscarFichaPorId(id) {
    return await FichaTreino.findByPk(id, {
      include: [
        { model: Aluno },
        { model: ItemFicha, include: [{ model: Exercicio }] }
      ]
    });
  }

  async criarFicha(dados) {
    // Regra de negocio: um aluno so pode ter uma ficha ativa de cada letra
    if (dados.ativa !== false) {
      const existente = await FichaTreino.findOne({
        where: {
          alunoId: dados.alunoId,
          letra: dados.letra.toUpperCase(),
          ativa: true
        }
      });
      if (existente) {
        throw new Error(`Este aluno ja possui uma ficha ativa com a letra ${dados.letra.toUpperCase()}.`);
      }
    }

    dados.letra = dados.letra.toUpperCase();
    return await FichaTreino.create(dados);
  }

  async atualizarFicha(id, dados) {
    const ficha = await FichaTreino.findByPk(id);
    if (!ficha) return null;

    const novaLetra = (dados.letra || ficha.letra).toUpperCase();
    const novaAtiva = dados.ativa !== undefined ? Boolean(dados.ativa) : ficha.ativa;
    const novoAlunoId = dados.alunoId || ficha.alunoId;

    if (novaAtiva) {
      const existente = await FichaTreino.findOne({
        where: {
          alunoId: novoAlunoId,
          letra: novaLetra,
          ativa: true,
          id: { [Op.ne]: id }
        }
      });
      if (existente) {
        throw new Error(`Este aluno ja possui outra ficha ativa com a letra ${novaLetra}.`);
      }
    }

    return await ficha.update({ ...dados, letra: novaLetra });
  }

  async removerFicha(id) {
    const ficha = await FichaTreino.findByPk(id);
    if (!ficha) return false;
    await ficha.destroy();
    return true;
  }

  async adicionarItemFicha(fichaId, { exercicioId, series, repeticoes, carga }) {
    // Regra de negocio: series, repeticoes e carga devem ser positivos
    if (Number(series) <= 0 || Number(repeticoes) <= 0 || Number(carga) <= 0) {
      throw new Error('Series, repeticoes e carga devem ser valores positivos maiores que zero.');
    }
    return await ItemFicha.create({
      fichaId,
      exercicioId,
      series: Number(series),
      repeticoes: Number(repeticoes),
      carga: Number(carga)
    });
  }

  async removerItemFicha(itemId) {
    const item = await ItemFicha.findByPk(itemId);
    if (!item) return false;
    await item.destroy();
    return true;
  }

  // ===== PLANOS E MENSALIDADES =====
  async listarPlanos() {
    return await Plano.findAll({ order: [['id', 'ASC']] });
  }

  async criarPlano(dados) {
    return await Plano.create(dados);
  }

  async listarMensalidades() {
    return await Mensalidade.findAll({
      include: [{ model: Aluno }],
      order: [['dataVencimento', 'DESC']]
    });
  }

  async gerarMensalidade({ alunoId, valor, dataVencimento }) {
    if (Number(valor) <= 0) {
      throw new Error('O valor da mensalidade deve ser positivo.');
    }
    return await Mensalidade.create({
      alunoId,
      valor: Number(valor),
      dataVencimento,
      status: 'pendente'
    });
  }

  async registrarPagamento(mensalidadeId) {
    const m = await Mensalidade.findByPk(mensalidadeId);
    if (!m) return null;
    const hoje = new Date().toISOString().slice(0, 10);
    return await m.update({
      dataPagamento: hoje,
      status: 'paga'
    });
  }

  // ===== REGISTRO DE TREINOS E EVOLUCAO =====
  async registrarTreino({ alunoId, fichaId, exercicioId, dataTreino, cargaUtilizada, observacoes }) {
    if (Number(cargaUtilizada) <= 0) {
      throw new Error('A carga utilizada deve ser um valor positivo.');
    }

    // Regra de negocio: aluno com mensalidade vencida ha mais de X dias nao pode registrar treinos
    const dataLimite = new Date();
    dataLimite.setDate(dataLimite.getDate() - DIAS_TOLERANCIA_ATRASO);
    const limiteStr = dataLimite.toISOString().slice(0, 10);

    const mensalidadeAtrasada = await Mensalidade.findOne({
      where: {
        alunoId,
        status: { [Op.ne]: 'paga' },
        dataVencimento: { [Op.lt]: limiteStr }
      }
    });

    if (mensalidadeAtrasada) {
      throw new Error(
        `Aluno bloqueado: possui mensalidade vencida em ${mensalidadeAtrasada.dataVencimento} (mais de ${DIAS_TOLERANCIA_ATRASO} dias de atraso).`
      );
    }

    return await RegistroTreino.create({
      alunoId,
      fichaId,
      exercicioId,
      dataTreino: dataTreino || new Date().toISOString().slice(0, 10),
      cargaUtilizada: Number(cargaUtilizada),
      observacoes: observacoes || ''
    });
  }

  async listarTreinos(alunoId) {
    const where = alunoId ? { alunoId } : {};
    return await RegistroTreino.findAll({
      where,
      include: [{ model: Aluno }, { model: FichaTreino }, { model: Exercicio }],
      order: [['dataTreino', 'DESC'], ['id', 'DESC']]
    });
  }

  async evolucaoCarga(alunoId, exercicioId) {
    return await RegistroTreino.findAll({
      where: { alunoId, exercicioId },
      include: [{ model: Exercicio }],
      order: [['dataTreino', 'ASC'], ['id', 'ASC']]
    });
  }

  // ===== RELATORIOS (3 JOINs + GROUP BY) =====
  async relatorioMensalidadesAtrasadas() {
    const hoje = new Date().toISOString().slice(0, 10);
    return await Mensalidade.findAll({
      where: {
        status: { [Op.ne]: 'paga' },
        dataVencimento: { [Op.lt]: hoje }
      },
      include: [{ model: Aluno, include: [{ model: Plano }] }],
      order: [['dataVencimento', 'ASC']]
    });
  }

  async relatorioFrequenciaMes() {
    const agora = new Date();
    const inicioMes = `${agora.getFullYear()}-${String(agora.getMonth() + 1).padStart(2, '0')}-01`;
    return await RegistroTreino.findAll({
      where: { dataTreino: { [Op.gte]: inicioMes } },
      attributes: [
        'alunoId',
        [fn('COUNT', col('RegistroTreino.id')), 'totalTreinos']
      ],
      include: [{ model: Aluno, attributes: ['id', 'nome', 'email'] }],
      group: ['RegistroTreino.alunoId', 'Aluno.id'],
      order: [[literal('totalTreinos'), 'DESC']]
    });
  }

  async relatorioExerciciosMaisUtilizados() {
    return await ItemFicha.findAll({
      attributes: [
        'exercicioId',
        [fn('COUNT', col('ItemFicha.id')), 'vezesNasFichas']
      ],
      include: [{ model: Exercicio, attributes: ['id', 'nome', 'grupoMuscular'] }],
      group: ['ItemFicha.exercicioId', 'Exercicio.id'],
      order: [[literal('vezesNasFichas'), 'DESC']]
    });
  }
}

module.exports = new AcademiaDAO();
