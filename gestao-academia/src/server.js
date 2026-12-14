const express = require('express');
const cookieParser = require('cookie-parser');
const path = require('path');
const sequelize = require('./config/banco');
const { Usuario } = require('./modelo/Associacoes');
const AlunoClasse = require('./classes/AlunoClasse');
const dao = require('./dao/AcademiaDAO');

const app = express();
const PORT = 3000;

app.use(express.json());
app.use(cookieParser());
app.use(express.static(path.join(__dirname, '../public')));

// Middleware simples para verificar se o usuario esta logado via cookie
function exigirLogin(req, res, next) {
  if (req.cookies.logado === 'true' && req.cookies.usuarioEmail) {
    return next();
  }
  return res.status(401).json({ erro: 'Usuario nao autenticado. Faca login primeiro.' });
}

// ===== AUTENTICACAO COM COOKIES =====
app.post('/api/login', async (req, res) => {
  try {
    const { email, senha } = req.body;
    if (!email || !senha) {
      return res.status(400).json({ erro: 'Informe e-mail e senha.' });
    }

    const usuario = await Usuario.findOne({ where: { email } });
    if (!usuario) {
      return res.status(404).json({ erro: 'Usuario nao encontrado.' });
    }

    const senhaValida = await usuario.validarSenha(senha);
    if (!senhaValida) {
      return res.status(401).json({ erro: 'Senha incorreta.' });
    }

    res.cookie('logado', 'true', { httpOnly: false });
    res.cookie('usuarioEmail', usuario.email, { httpOnly: false });
    res.cookie('usuarioNome', usuario.nome, { httpOnly: false });

    res.status(200).json({
      mensagem: 'Login realizado com sucesso.',
      usuario: { id: usuario.id, nome: usuario.nome, email: usuario.email, perfil: usuario.perfil }
    });
  } catch (err) {
    res.status(500).json({ erro: 'Erro ao realizar login: ' + err.message });
  }
});

app.post('/api/registrar', async (req, res) => {
  try {
    const { nome, email, senha, perfil } = req.body;
    if (!nome || !email || !senha) {
      return res.status(400).json({ erro: 'Preencha nome, e-mail e senha.' });
    }
    const usuario = await Usuario.create({ nome, email, senha, perfil: perfil || 'instrutor' });
    res.status(201).json({ id: usuario.id, nome: usuario.nome, email: usuario.email });
  } catch (err) {
    res.status(400).json({ erro: 'Nao foi possivel cadastrar usuario: ' + err.message });
  }
});

app.post('/api/logout', (req, res) => {
  res.clearCookie('logado');
  res.clearCookie('usuarioEmail');
  res.clearCookie('usuarioNome');
  res.status(200).json({ mensagem: 'Logout realizado.' });
});

// ===== ALUNOS (GET, POST, PUT, PATCH, DELETE + /excluirAluno/:id) =====
app.get('/api/alunos', exigirLogin, async (req, res) => {
  try {
    res.json(await dao.listarAlunos());
  } catch (err) {
    res.status(500).json({ erro: 'Erro ao listar alunos: ' + err.message });
  }
});

app.get('/api/alunos/:id', exigirLogin, async (req, res) => {
  try {
    const aluno = await dao.buscarAlunoPorId(req.params.id);
    if (!aluno) return res.status(404).json({ erro: 'Aluno nao encontrado.' });
    res.json(aluno);
  } catch (err) {
    res.status(500).json({ erro: 'Erro ao buscar aluno: ' + err.message });
  }
});

app.post('/api/alunos', exigirLogin, async (req, res) => {
  try {
    const alunoObj = new AlunoClasse(req.body);
    const criado = await dao.criarAluno(alunoObj.paraObjeto());
    res.status(201).json(criado);
  } catch (err) {
    res.status(400).json({ erro: 'Erro ao cadastrar aluno: ' + err.message });
  }
});

app.put('/api/alunos/:id', exigirLogin, async (req, res) => {
  try {
    const atualizado = await dao.atualizarAluno(req.params.id, req.body);
    if (!atualizado) return res.status(404).json({ erro: 'Aluno nao encontrado.' });
    res.json(atualizado);
  } catch (err) {
    res.status(400).json({ erro: 'Erro ao atualizar aluno: ' + err.message });
  }
});

app.patch('/api/alunos/:id/status', exigirLogin, async (req, res) => {
  try {
    const atualizado = await dao.atualizarAluno(req.params.id, { ativo: Boolean(req.body.ativo) });
    if (!atualizado) return res.status(404).json({ erro: 'Aluno nao encontrado.' });
    res.json(atualizado);
  } catch (err) {
    res.status(400).json({ erro: 'Erro ao alterar status do aluno: ' + err.message });
  }
});

app.delete('/api/alunos/:id', exigirLogin, async (req, res) => {
  try {
    const removido = await dao.removerAluno(req.params.id);
    if (!removido) return res.status(404).json({ erro: 'Aluno nao encontrado.' });
    res.json({ mensagem: 'Aluno removido com sucesso.' });
  } catch (err) {
    res.status(500).json({ erro: 'Erro ao remover aluno: ' + err.message });
  }
});

app.delete('/excluirAluno/:id', exigirLogin, async (req, res) => {
  try {
    const removido = await dao.removerAluno(req.params.id);
    if (!removido) return res.status(404).json({ erro: 'Aluno nao encontrado.' });
    res.json({ mensagem: 'Aluno removido com sucesso.' });
  } catch (err) {
    res.status(500).json({ erro: 'Erro ao remover aluno: ' + err.message });
  }
});

// ===== EXERCICIOS (GET, POST, PUT, DELETE + /excluirExercicio/:id) =====
app.get('/api/exercicios', exigirLogin, async (req, res) => {
  try {
    res.json(await dao.listarExercicios());
  } catch (err) {
    res.status(500).json({ erro: 'Erro ao listar exercicios: ' + err.message });
  }
});

app.post('/api/exercicios', exigirLogin, async (req, res) => {
  try {
    const criado = await dao.criarExercicio(req.body);
    res.status(201).json(criado);
  } catch (err) {
    res.status(400).json({ erro: 'Erro ao cadastrar exercicio: ' + err.message });
  }
});

app.put('/api/exercicios/:id', exigirLogin, async (req, res) => {
  try {
    const atualizado = await dao.atualizarExercicio(req.params.id, req.body);
    if (!atualizado) return res.status(404).json({ erro: 'Exercicio nao encontrado.' });
    res.json(atualizado);
  } catch (err) {
    res.status(400).json({ erro: 'Erro ao atualizar exercicio: ' + err.message });
  }
});

app.delete('/api/exercicios/:id', exigirLogin, async (req, res) => {
  try {
    const removido = await dao.removerExercicio(req.params.id);
    if (!removido) return res.status(404).json({ erro: 'Exercicio nao encontrado.' });
    res.json({ mensagem: 'Exercicio removido com sucesso.' });
  } catch (err) {
    res.status(500).json({ erro: 'Erro ao remover exercicio: ' + err.message });
  }
});

app.delete('/excluirExercicio/:id', exigirLogin, async (req, res) => {
  try {
    const removido = await dao.removerExercicio(req.params.id);
    if (!removido) return res.status(404).json({ erro: 'Exercicio nao encontrado.' });
    res.json({ mensagem: 'Exercicio removido com sucesso.' });
  } catch (err) {
    res.status(500).json({ erro: 'Erro ao remover exercicio: ' + err.message });
  }
});

// ===== FICHAS DE TREINO E ITENS (N:N) =====
app.get('/api/fichas', exigirLogin, async (req, res) => {
  try {
    res.json(await dao.listarFichas());
  } catch (err) {
    res.status(500).json({ erro: 'Erro ao listar fichas: ' + err.message });
  }
});

app.post('/api/fichas', exigirLogin, async (req, res) => {
  try {
    const criada = await dao.criarFicha(req.body);
    res.status(201).json(criada);
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});

app.put('/api/fichas/:id', exigirLogin, async (req, res) => {
  try {
    const atualizada = await dao.atualizarFicha(req.params.id, req.body);
    if (!atualizada) return res.status(404).json({ erro: 'Ficha nao encontrada.' });
    res.json(atualizada);
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});

app.delete('/api/fichas/:id', exigirLogin, async (req, res) => {
  try {
    const removida = await dao.removerFicha(req.params.id);
    if (!removida) return res.status(404).json({ erro: 'Ficha nao encontrada.' });
    res.json({ mensagem: 'Ficha removida com sucesso.' });
  } catch (err) {
    res.status(500).json({ erro: 'Erro ao remover ficha: ' + err.message });
  }
});

app.delete('/excluirFicha/:id', exigirLogin, async (req, res) => {
  try {
    const removida = await dao.removerFicha(req.params.id);
    if (!removida) return res.status(404).json({ erro: 'Ficha nao encontrada.' });
    res.json({ mensagem: 'Ficha removida com sucesso.' });
  } catch (err) {
    res.status(500).json({ erro: 'Erro ao remover ficha: ' + err.message });
  }
});

app.post('/api/fichas/:id/itens', exigirLogin, async (req, res) => {
  try {
    const item = await dao.adicionarItemFicha(req.params.id, req.body);
    res.status(201).json(item);
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});

app.delete('/api/itens-ficha/:id', exigirLogin, async (req, res) => {
  try {
    const ok = await dao.removerItemFicha(req.params.id);
    if (!ok) return res.status(404).json({ erro: 'Item nao encontrado.' });
    res.json({ mensagem: 'Exercicio removido da ficha.' });
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

// ===== PLANOS E MENSALIDADES =====
app.get('/api/planos', exigirLogin, async (req, res) => {
  try {
    res.json(await dao.listarPlanos());
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.post('/api/planos', exigirLogin, async (req, res) => {
  try {
    res.status(201).json(await dao.criarPlano(req.body));
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});

app.get('/api/mensalidades', exigirLogin, async (req, res) => {
  try {
    res.json(await dao.listarMensalidades());
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.post('/api/mensalidades', exigirLogin, async (req, res) => {
  try {
    res.status(201).json(await dao.gerarMensalidade(req.body));
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});

app.patch('/api/mensalidades/:id/pagar', exigirLogin, async (req, res) => {
  try {
    const paga = await dao.registrarPagamento(req.params.id);
    if (!paga) return res.status(404).json({ erro: 'Mensalidade nao encontrada.' });
    res.json(paga);
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});

// ===== TREINOS E EVOLUCAO =====
app.get('/api/treinos', exigirLogin, async (req, res) => {
  try {
    res.json(await dao.listarTreinos(req.query.alunoId));
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.post('/api/treinos', exigirLogin, async (req, res) => {
  try {
    res.status(201).json(await dao.registrarTreino(req.body));
  } catch (err) {
    res.status(400).json({ erro: err.message });
  }
});

app.get('/api/evolucao', exigirLogin, async (req, res) => {
  try {
    const { alunoId, exercicioId } = req.query;
    if (!alunoId || !exercicioId) {
      return res.status(400).json({ erro: 'Informe alunoId e exercicioId.' });
    }
    res.json(await dao.evolucaoCarga(alunoId, exercicioId));
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

// ===== RELATORIOS =====
app.get('/api/relatorios/atrasados', exigirLogin, async (req, res) => {
  try {
    res.json(await dao.relatorioMensalidadesAtrasadas());
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.get('/api/relatorios/frequencia', exigirLogin, async (req, res) => {
  try {
    res.json(await dao.relatorioFrequenciaMes());
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

app.get('/api/relatorios/exercicios-populares', exigirLogin, async (req, res) => {
  try {
    res.json(await dao.relatorioExerciciosMaisUtilizados());
  } catch (err) {
    res.status(500).json({ erro: err.message });
  }
});

// Redireciona raiz para login se nao estiver logado
app.get('/', (req, res) => {
  if (req.cookies.logado === 'true') {
    return res.sendFile(path.join(__dirname, '../public/index.html'));
  }
  return res.redirect('/login.html');
});

sequelize.sync().then(() => {
  console.log('Banco de dados conectado e sincronizado!');
  app.listen(PORT, () => {
    console.log(`Servidor rodando em http://localhost:${PORT}`);
  });
}).catch((err) => {
  console.error('Erro ao conectar no banco:', err);
});
