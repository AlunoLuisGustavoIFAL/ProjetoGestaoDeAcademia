# Modelo Conceitual (DER) e Modelo Logico

## Entidades e Relacionamentos
- **Plano (1) --- (N) Aluno**: um plano pode ter varios alunos; cada aluno pertence a um plano.
- **Aluno (1) --- (N) Mensalidade**: um aluno possui varias mensalidades.
- **Aluno (1) --- (N) FichaTreino**: um aluno pode ter varias fichas (A, B, C...), mas apenas uma ativa por letra.
- **FichaTreino (N) --- (N) Exercicio** atraves de **ItemFicha** (com `series`, `repeticoes`, `carga`).
- **Aluno (1) --- (N) RegistroTreino**, vinculado tambem a **FichaTreino** e **Exercicio**.
- **Usuario**: usuarios do sistema (admin / instrutor) com senha criptografada via bcrypt.
