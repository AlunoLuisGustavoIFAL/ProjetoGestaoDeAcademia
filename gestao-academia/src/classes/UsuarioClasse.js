const Pessoa = require('./Pessoa');

// Heranca: UsuarioClasse herda de Pessoa
class UsuarioClasse extends Pessoa {
  #perfil;

  constructor(dados) {
    super(dados.id || null, dados.nome, dados.email);
    this.#perfil = dados.perfil || 'instrutor';
  }

  get perfil() { return this.#perfil; }

  resumo() {
    return `[${this.#perfil}] ${super.resumo()}`;
  }
}

module.exports = UsuarioClasse;
