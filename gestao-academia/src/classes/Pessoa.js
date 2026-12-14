// Classe base para demonstrar encapsulamento e heranca (POO)
class Pessoa {
  #id;
  #nome;
  #email;

  constructor(id, nome, email) {
    this.#id = id;
    this.#nome = nome;
    this.#email = email;
  }

  get id() { return this.#id; }
  get nome() { return this.#nome; }
  set nome(valor) {
    if (!valor || valor.trim().length < 2) {
      throw new Error('O nome precisa ter pelo menos 2 caracteres.');
    }
    this.#nome = valor.trim();
  }

  get email() { return this.#email; }
  set email(valor) {
    if (!valor || !valor.includes('@')) {
      throw new Error('E-mail invalido.');
    }
    this.#email = valor.trim();
  }

  resumo() {
    return `${this.#nome} (${this.#email})`;
  }
}

module.exports = Pessoa;
