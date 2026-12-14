const Pessoa = require('./Pessoa');

// Heranca: AlunoClasse herda de Pessoa
class AlunoClasse extends Pessoa {
  #cpf;
  #telefone;
  #sexo;
  #objetivo;
  #planoId;
  #ativo;

  constructor(dados) {
    super(dados.id || null, dados.nome, dados.email);
    this.#cpf = dados.cpf;
    this.#telefone = dados.telefone;
    this.#sexo = dados.sexo;
    this.#objetivo = dados.objetivo;
    this.#planoId = dados.planoId;
    this.#ativo = dados.ativo !== undefined ? Boolean(dados.ativo) : true;
  }

  get cpf() { return this.#cpf; }
  get telefone() { return this.#telefone; }
  get sexo() { return this.#sexo; }
  get objetivo() { return this.#objetivo; }
  get planoId() { return this.#planoId; }
  get ativo() { return this.#ativo; }

  paraObjeto() {
    return {
      nome: this.nome,
      email: this.email,
      cpf: this.#cpf,
      telefone: this.#telefone,
      sexo: this.#sexo,
      objetivo: this.#objetivo,
      planoId: this.#planoId,
      ativo: this.#ativo
    };
  }
}

module.exports = AlunoClasse;
