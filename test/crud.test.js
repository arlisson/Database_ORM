const assert = require('node:assert/strict');
const { afterEach, beforeEach, describe, it } = require('node:test');
const sqlite3 = require('sqlite3').verbose();
const { createCrud } = require('../crud');
const models = require('../models');

let db;
let crud;

function run(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function onRun(error) {
      if (error) {
        reject(error);
        return;
      }

      resolve({
        id: this.lastID,
        changes: this.changes,
      });
    });
  });
}

function closeDb() {
  return new Promise((resolve, reject) => {
    db.close((error) => {
      if (error) {
        reject(error);
        return;
      }

      resolve();
    });
  });
}

describe('CRUD generico', () => {
  beforeEach(async () => {
    db = new sqlite3.Database(':memory:');
    crud = createCrud(db, models);

    await run(`
      CREATE TABLE usuario (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        nome TEXT,
        sobrenome TEXT
      )
    `);

    await run(`
      CREATE TABLE endereco (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        rua TEXT
      )
    `);
  });

  afterEach(async () => {
    await closeDb();
  });

  it('insere e lista usuario', async () => {
    const result = await crud.inserir('usuario', {
      nome: 'Joao',
      sobrenome: 'Silva',
    });

    const usuarios = await crud.listar('usuario');

    assert.equal(result.id, 1);
    assert.deepEqual(usuarios, [
      {
        id: 1,
        nome: 'Joao',
        sobrenome: 'Silva',
      },
    ]);
  });

  it('lista usuario filtrando por campo permitido', async () => {
    await crud.inserir('usuario', { nome: 'Joao', sobrenome: 'Silva' });
    await crud.inserir('usuario', { nome: 'Maria', sobrenome: 'Souza' });

    const usuarios = await crud.listar('usuario', { nome: 'Maria' });

    assert.deepEqual(usuarios, [
      {
        id: 2,
        nome: 'Maria',
        sobrenome: 'Souza',
      },
    ]);
  });

  it('edita usuario por id', async () => {
    const { id } = await crud.inserir('usuario', {
      nome: 'Joao',
      sobrenome: 'Silva',
    });

    const result = await crud.editar('usuario', id, {
      sobrenome: 'Santos',
    });
    const usuarios = await crud.listar('usuario', { id });

    assert.equal(result.changes, 1);
    assert.equal(usuarios[0].sobrenome, 'Santos');
  });

  it('exclui usuario por id', async () => {
    const { id } = await crud.inserir('usuario', {
      nome: 'Joao',
      sobrenome: 'Silva',
    });

    const result = await crud.excluir('usuario', id);
    const usuarios = await crud.listar('usuario');

    assert.equal(result.changes, 1);
    assert.deepEqual(usuarios, []);
  });

  it('usa as mesmas funcoes para inserir e listar endereco', async () => {
    const result = await crud.inserir('endereco', {
      rua: 'Rua das Flores',
    });

    const enderecos = await crud.listar('endereco');

    assert.equal(result.id, 1);
    assert.deepEqual(enderecos, [
      {
        id: 1,
        rua: 'Rua das Flores',
      },
    ]);
  });

  it('usa as mesmas funcoes para editar e excluir endereco', async () => {
    const { id } = await crud.inserir('endereco', {
      rua: 'Rua Antiga',
    });

    const updateResult = await crud.editar('endereco', id, {
      rua: 'Rua Nova',
    });
    const enderecosAtualizados = await crud.listar('endereco', { id });

    assert.equal(updateResult.changes, 1);
    assert.equal(enderecosAtualizados[0].rua, 'Rua Nova');

    const deleteResult = await crud.excluir('endereco', id);
    const enderecos = await crud.listar('endereco');

    assert.equal(deleteResult.changes, 1);
    assert.deepEqual(enderecos, []);
  });

  it('bloqueia entidade inexistente', async () => {
    await assert.rejects(
      () => crud.inserir('usuarios; DROP TABLE usuario; --', { nome: 'Joao' }),
      /Entidade nao permitida/
    );
  });

  it('bloqueia campo inexistente', async () => {
    await assert.rejects(
      () => crud.inserir('usuario', { apelido: 'Jota' }),
      /Campo inexistente/
    );
  });

  it('bloqueia campo com tentativa de SQL injection', async () => {
    await assert.rejects(
      () => crud.inserir('usuario', { 'nome) VALUES ("x"); DROP TABLE usuario; --': 'Joao' }),
      /Campo inexistente/
    );

    await crud.inserir('usuario', {
      nome: 'Maria',
      sobrenome: 'Souza',
    });

    const usuarios = await crud.listar('usuario');

    assert.equal(usuarios.length, 1);
  });
});
