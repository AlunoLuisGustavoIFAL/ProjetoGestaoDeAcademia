// Leitura simples de cookies
function lerCookie(nome) {
  const partes = document.cookie.split('; ');
  for (const p of partes) {
    const [k, v] = p.split('=');
    if (k === nome) return decodeURIComponent(v || '');
  }
  return '';
}

if (lerCookie('logado') !== 'true') {
  window.location.href = '/login.html';
}

document.getElementById('emailUsuario').textContent = lerCookie('usuarioEmail');

async function sair() {
  await fetch('/api/logout', { method: 'POST' });
  window.location.href = '/login.html';
}

function abrirSecao(nome, botao) {
  document.querySelectorAll('.secao').forEach((s) => s.classList.add('oculto'));
  document.getElementById('sec-' + nome).classList.remove('oculto');
  document.querySelectorAll('.menu button').forEach((b) => b.classList.remove('ativo'));
  if (botao) botao.classList.add('ativo');

  if (nome === 'relatorios') carregarRelatorios();
  if (nome === 'mensalidades') carregarMensalidades();
  if (nome === 'treinos') carregarTreinos();
}

function fecharForm(id) {
  document.getElementById(id).classList.add('oculto');
}

// ===== ALUNOS =====
let listaAlunos = [];
let listaPlanos = [];
let listaExercicios = [];
let listaFichas = [];

async function carregarPlanos() {
  const res = await fetch('/api/planos');
  listaPlanos = await res.json();
  const sel = document.getElementById('alunoPlanoId');
  sel.innerHTML = listaPlanos.map((p) => `<option value="${p.id}">${p.nome} - R$ ${p.valor.toFixed(2)}</option>`).join('');
}

async function carregarAlunos() {
  const res = await fetch('/api/alunos');
  listaAlunos = await res.json();
  const tbody = document.getElementById('tabelaAlunos');
  tbody.innerHTML = listaAlunos.map((a) => `
    <tr>
      <td>${a.id}</td>
      <td>${a.nome}</td>
      <td>${a.email}</td>
      <td>${a.Plano ? a.Plano.nome : '-'}</td>
      <td>${a.objetivo}</td>
      <td>${a.ativo ? 'Sim' : 'Nao'}</td>
      <td>
        <button class="btn btn-editar" onclick="editarAluno(${a.id})">Atualizar</button>
        <button class="btn btn-remover" onclick="removerAluno(${a.id})">Remover</button>
      </td>
    </tr>
  `).join('');

  const opts = listaAlunos.map((a) => `<option value="${a.id}">${a.nome}</option>`).join('');
  document.getElementById('fichaAlunoId').innerHTML = opts;
  document.getElementById('mensAlunoId').innerHTML = opts;
  document.getElementById('treinoAlunoId').innerHTML = opts;
}

function novoAluno() {
  document.getElementById('formAluno').reset();
  document.getElementById('alunoId').value = '';
  document.getElementById('msgAluno').textContent = '';
  document.getElementById('formAluno').classList.remove('oculto');
}

function editarAluno(id) {
  const a = listaAlunos.find((x) => x.id === id);
  if (!a) return;
  document.getElementById('alunoId').value = a.id;
  document.getElementById('alunoNome').value = a.nome;
  document.getElementById('alunoEmail').value = a.email;
  document.getElementById('alunoTelefone').value = a.telefone;
  document.getElementById('alunoCpf').value = a.cpf;
  document.getElementById('alunoPlanoId').value = a.planoId;
  document.getElementById('alunoObjetivo').value = a.objetivo;
  document.querySelector(`input[name="alunoSexo"][value="${a.sexo}"]`).checked = true;
  document.getElementById('alunoAtivo').checked = a.ativo;
  document.getElementById('formAluno').classList.remove('oculto');
}

async function removerAluno(id) {
  if (!confirm('Deseja realmente remover este aluno?')) return;
  await fetch(`/excluirAluno/${id}`, { method: 'DELETE' });
  await carregarAlunos();
}

document.getElementById('formAluno').addEventListener('submit', async (e) => {
  e.preventDefault();
  const id = document.getElementById('alunoId').value;
  const payload = {
    nome: document.getElementById('alunoNome').value,
    email: document.getElementById('alunoEmail').value,
    telefone: document.getElementById('alunoTelefone').value,
    cpf: document.getElementById('alunoCpf').value,
    planoId: Number(document.getElementById('alunoPlanoId').value),
    objetivo: document.getElementById('alunoObjetivo').value,
    sexo: document.querySelector('input[name="alunoSexo"]:checked').value,
    ativo: document.getElementById('alunoAtivo').checked
  };

  const url = id ? `/api/alunos/${id}` : '/api/alunos';
  const method = id ? 'PUT' : 'POST';
  const res = await fetch(url, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const dados = await res.json();
  if (!res.ok) {
    document.getElementById('msgAluno').textContent = dados.erro || 'Erro ao salvar aluno.';
    return;
  }
  fecharForm('formAluno');
  await carregarAlunos();
});

// ===== EXERCICIOS =====
async function carregarExercicios() {
  const res = await fetch('/api/exercicios');
  listaExercicios = await res.json();
  const tbody = document.getElementById('tabelaExercicios');
  tbody.innerHTML = listaExercicios.map((ex) => `
    <tr>
      <td>${ex.id}</td>
      <td>${ex.nome}</td>
      <td>${ex.grupoMuscular}</td>
      <td>${ex.equipamento}</td>
      <td>${ex.dificuldade}</td>
      <td>${ex.requerAcompanhamento ? 'Sim' : 'Nao'}</td>
      <td>
        <button class="btn btn-editar" onclick="editarExercicio(${ex.id})">Atualizar</button>
        <button class="btn btn-remover" onclick="removerExercicio(${ex.id})">Remover</button>
      </td>
    </tr>
  `).join('');

  const opts = listaExercicios.map((ex) => `<option value="${ex.id}">${ex.nome} (${ex.grupoMuscular})</option>`).join('');
  document.getElementById('itemExercicioId').innerHTML = opts;
  document.getElementById('treinoExercicioId').innerHTML = opts;
}

function novoExercicio() {
  document.getElementById('formExercicio').reset();
  document.getElementById('exercicioId').value = '';
  document.getElementById('msgExercicio').textContent = '';
  document.getElementById('formExercicio').classList.remove('oculto');
}

function editarExercicio(id) {
  const ex = listaExercicios.find((x) => x.id === id);
  if (!ex) return;
  document.getElementById('exercicioId').value = ex.id;
  document.getElementById('exNome').value = ex.nome;
  document.getElementById('exGrupo').value = ex.grupoMuscular;
  document.getElementById('exEquipamento').value = ex.equipamento;
  document.querySelector(`input[name="exDificuldade"][value="${ex.dificuldade}"]`).checked = true;
  document.getElementById('exDescricao').value = ex.descricao;
  document.getElementById('exAcompanhamento').checked = ex.requerAcompanhamento;
  document.getElementById('formExercicio').classList.remove('oculto');
}

async function removerExercicio(id) {
  if (!confirm('Deseja realmente remover este exercicio?')) return;
  await fetch(`/excluirExercicio/${id}`, { method: 'DELETE' });
  await carregarExercicios();
}

document.getElementById('formExercicio').addEventListener('submit', async (e) => {
  e.preventDefault();
  const id = document.getElementById('exercicioId').value;
  const payload = {
    nome: document.getElementById('exNome').value,
    grupoMuscular: document.getElementById('exGrupo').value,
    equipamento: document.getElementById('exEquipamento').value,
    dificuldade: document.querySelector('input[name="exDificuldade"]:checked').value,
    descricao: document.getElementById('exDescricao').value,
    requerAcompanhamento: document.getElementById('exAcompanhamento').checked
  };
  const res = await fetch(id ? `/api/exercicios/${id}` : '/api/exercicios', {
    method: id ? 'PUT' : 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const dados = await res.json();
  if (!res.ok) {
    document.getElementById('msgExercicio').textContent = dados.erro || 'Erro ao salvar exercicio.';
    return;
  }
  fecharForm('formExercicio');
  await carregarExercicios();
});

// ===== FICHAS DE TREINO =====
async function carregarFichas() {
  const res = await fetch('/api/fichas');
  listaFichas = await res.json();
  const tbody = document.getElementById('tabelaFichas');
  tbody.innerHTML = listaFichas.map((f) => {
    const itens = (f.ItemFichas || [])
      .map((i) => `${i.Exercicio ? i.Exercicio.nome : ''} (${i.series}x${i.repeticoes} - ${i.carga}kg)`)
      .join('<br>');
    const badge = f.vencida
      ? '<span class="badge-vencida">VENCIDA</span>'
      : '<span class="badge-ok">Em dia</span>';
    return `
      <tr class="${f.vencida ? 'vencida' : ''}">
        <td>${f.id}</td>
        <td>${f.Aluno ? f.Aluno.nome : '-'}</td>
        <td><b>${f.letra}</b></td>
        <td>${f.objetivo}</td>
        <td>${f.dataValidade} ${badge}</td>
        <td>${itens || 'Nenhum'}</td>
        <td>
          <button class="btn btn-editar" onclick="editarFicha(${f.id})">Atualizar</button>
          <button class="btn btn-remover" onclick="removerFicha(${f.id})">Remover</button>
        </td>
      </tr>
    `;
  }).join('');

  const opts = listaFichas.map((f) => `<option value="${f.id}">Ficha ${f.letra} - ${f.Aluno ? f.Aluno.nome : ''}</option>`).join('');
  document.getElementById('itemFichaId').innerHTML = opts;
  document.getElementById('treinoFichaId').innerHTML = opts;
}

function novaFicha() {
  document.getElementById('formFicha').reset();
  document.getElementById('fichaId').value = '';
  document.getElementById('msgFicha').textContent = '';
  document.getElementById('formFicha').classList.remove('oculto');
}

function editarFicha(id) {
  const f = listaFichas.find((x) => x.id === id);
  if (!f) return;
  document.getElementById('fichaId').value = f.id;
  document.getElementById('fichaAlunoId').value = f.alunoId;
  document.getElementById('fichaLetra').value = f.letra;
  document.getElementById('fichaObjetivo').value = f.objetivo;
  document.getElementById('fichaInicio').value = f.dataInicio;
  document.getElementById('fichaValidade').value = f.dataValidade;
  document.getElementById('fichaObs').value = f.observacoes || '';
  document.getElementById('fichaAtiva').checked = f.ativa;
  document.getElementById('formFicha').classList.remove('oculto');
}

async function removerFicha(id) {
  if (!confirm('Deseja realmente remover esta ficha?')) return;
  await fetch(`/excluirFicha/${id}`, { method: 'DELETE' });
  await carregarFichas();
}

document.getElementById('formFicha').addEventListener('submit', async (e) => {
  e.preventDefault();
  const id = document.getElementById('fichaId').value;
  const payload = {
    alunoId: Number(document.getElementById('fichaAlunoId').value),
    letra: document.getElementById('fichaLetra').value,
    objetivo: document.getElementById('fichaObjetivo').value,
    dataInicio: document.getElementById('fichaInicio').value,
    dataValidade: document.getElementById('fichaValidade').value,
    observacoes: document.getElementById('fichaObs').value,
    ativa: document.getElementById('fichaAtiva').checked
  };
  const res = await fetch(id ? `/api/fichas/${id}` : '/api/fichas', {
    method: id ? 'PUT' : 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const dados = await res.json();
  if (!res.ok) {
    document.getElementById('msgFicha').textContent = dados.erro || 'Erro ao salvar ficha.';
    return;
  }
  fecharForm('formFicha');
  await carregarFichas();
});

document.getElementById('formItemFicha').addEventListener('submit', async (e) => {
  e.preventDefault();
  const fichaId = document.getElementById('itemFichaId').value;
  const payload = {
    exercicioId: Number(document.getElementById('itemExercicioId').value),
    series: Number(document.getElementById('itemSeries').value),
    repeticoes: Number(document.getElementById('itemRepeticoes').value),
    carga: Number(document.getElementById('itemCarga').value)
  };
  const res = await fetch(`/api/fichas/${fichaId}/itens`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload)
  });
  const dados = await res.json();
  document.getElementById('msgItemFicha').textContent = res.ok ? '' : (dados.erro || 'Erro ao adicionar item.');
  if (res.ok) await carregarFichas();
});

// ===== MENSALIDADES =====
async function carregarMensalidades() {
  const res = await fetch('/api/mensalidades');
  const lista = await res.json();
  document.getElementById('tabelaMensalidades').innerHTML = lista.map((m) => `
    <tr>
      <td>${m.id}</td>
      <td>${m.Aluno ? m.Aluno.nome : '-'}</td>
      <td>R$ ${Number(m.valor).toFixed(2)}</td>
      <td>${m.dataVencimento}</td>
      <td>${m.dataPagamento || '-'}</td>
      <td>${m.status}</td>
      <td>
        ${m.status !== 'paga' ? `<button class="btn btn-novo" onclick="pagarMensalidade(${m.id})">Registrar Pagamento</button>` : 'Quitada'}
      </td>
    </tr>
  `).join('');
}

async function pagarMensalidade(id) {
  await fetch(`/api/mensalidades/${id}/pagar`, { method: 'PATCH' });
  await carregarMensalidades();
}

document.getElementById('formMensalidade').addEventListener('submit', async (e) => {
  e.preventDefault();
  await fetch('/api/mensalidades', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      alunoId: Number(document.getElementById('mensAlunoId').value),
      valor: Number(document.getElementById('mensValor').value),
      dataVencimento: document.getElementById('mensVencimento').value
    })
  });
  await carregarMensalidades();
});

// ===== TREINOS =====
async function carregarTreinos() {
  const res = await fetch('/api/treinos');
  const lista = await res.json();
  document.getElementById('tabelaTreinos').innerHTML = lista.map((t) => `
    <tr>
      <td>${t.dataTreino}</td>
      <td>${t.Aluno ? t.Aluno.nome : '-'}</td>
      <td>${t.FichaTreino ? 'Ficha ' + t.FichaTreino.letra : '-'}</td>
      <td>${t.Exercicio ? t.Exercicio.nome : '-'}</td>
      <td>${t.cargaUtilizada} kg</td>
    </tr>
  `).join('');
}

document.getElementById('formTreino').addEventListener('submit', async (e) => {
  e.preventDefault();
  const res = await fetch('/api/treinos', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      alunoId: Number(document.getElementById('treinoAlunoId').value),
      fichaId: Number(document.getElementById('treinoFichaId').value),
      exercicioId: Number(document.getElementById('treinoExercicioId').value),
      cargaUtilizada: Number(document.getElementById('treinoCarga').value),
      dataTreino: document.getElementById('treinoData').value
    })
  });
  const dados = await res.json();
  document.getElementById('msgTreino').textContent = res.ok ? '' : (dados.erro || 'Erro ao registrar treino.');
  if (res.ok) await carregarTreinos();
});

// ===== RELATORIOS =====
async function carregarRelatorios() {
  const [atr, freq, exs] = await Promise.all([
    fetch('/api/relatorios/atrasados').then((r) => r.json()),
    fetch('/api/relatorios/frequencia').then((r) => r.json()),
    fetch('/api/relatorios/exercicios-populares').then((r) => r.json())
  ]);

  document.getElementById('relAtrasados').innerHTML = atr.map((m) => `
    <tr>
      <td>${m.Aluno ? m.Aluno.nome : '-'}</td>
      <td>${m.Aluno && m.Aluno.Plano ? m.Aluno.Plano.nome : '-'}</td>
      <td>${m.dataVencimento}</td>
      <td>R$ ${Number(m.valor).toFixed(2)}</td>
    </tr>
  `).join('') || '<tr><td colspan="4">Nenhum aluno atrasado.</td></tr>';

  document.getElementById('relFrequencia').innerHTML = freq.map((f) => `
    <tr>
      <td>${f.Aluno ? f.Aluno.nome : '-'}</td>
      <td>${f.Aluno ? f.Aluno.email : '-'}</td>
      <td>${f.totalTreinos}</td>
    </tr>
  `).join('') || '<tr><td colspan="3">Sem treinos registrados neste mes.</td></tr>';

  document.getElementById('relExercicios').innerHTML = exs.map((e) => `
    <tr>
      <td>${e.Exercicio ? e.Exercicio.nome : '-'}</td>
      <td>${e.Exercicio ? e.Exercicio.grupoMuscular : '-'}</td>
      <td>${e.vezesNasFichas}</td>
    </tr>
  `).join('') || '<tr><td colspan="3">Nenhum exercicio cadastrado nas fichas.</td></tr>';
}

// Inicializacao
(async function iniciar() {
  await carregarPlanos();
  await carregarAlunos();
  await carregarExercicios();
  await carregarFichas();
})();
