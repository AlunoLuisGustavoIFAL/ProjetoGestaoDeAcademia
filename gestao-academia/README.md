# Projeto Integrado 4o Bimestre (2026) - Gestao de Academia

Sistema web completo para controle de alunos, planos, mensalidades, exercicios, fichas de treino e registro de treinos.

## Equipe e Divisao dos Cadastros Principais
- **Luis Gustavo Carneiro Matos do Nascimento** — Cadastro completo de **Alunos** (tabela, classe, rotas e telas)
- **Nicollas Santana de Oliveira** — Cadastro completo de **Exercicios** (tabela, classe, rotas e telas)
- **Keviny Vinicius Ferreira da Cunha** — Cadastro completo de **Fichas de Treino** e itens N:N (tabela, classe, rotas e telas)

## Tema
**Tema 8: Gestao de Academia**

## Tecnologias Utilizadas
- Node.js + Express (rotas GET, POST, PUT, PATCH e DELETE)
- Sequelize ORM + SQLite3
- bcrypt (criptografia de senhas) e cookie-parser (autenticacao por cookies)
- HTML5, CSS3 e JavaScript puro no front-end

## Como Executar
1. Instale as dependencias:
   ```bash
   npm install
   ```
2. Popule o banco de dados com os registros iniciais:
   ```bash
   npm run seed
   ```
3. Inicie o servidor:
   ```bash
   npm start
   ```
4. Acesse no navegador: `http://localhost:3000`

## Usuario de Teste
- **E-mail:** `admin@academia.com`
- **Senha:** `123456`
