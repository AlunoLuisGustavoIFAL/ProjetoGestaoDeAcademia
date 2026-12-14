# Diagrama de Classes (POO)

```text
+-----------------------+
|        Pessoa         |
+-----------------------+
| - #id                 |
| - #nome               |
| - #email              |
+-----------------------+
| + resumo()            |
+-----------------------+
       ^         ^
       |         |
+------+---+ +---+---------------+
|AlunoClasse| |  UsuarioClasse    |
+----------+ +-------------------+
| - #cpf   | | - #perfil         |
| - #plano | +-------------------+
| - #ativo | | + resumo()        |
+----------+ +-------------------+

+-----------------------+
|      AcademiaDAO      |
+-----------------------+
| + listarAlunos()      |
| + criarAluno()        |
| + listarExercicios()  |
| + criarFicha()        |
| + registrarTreino()   |
| + relatorioAtrasados()|
+-----------------------+
```
