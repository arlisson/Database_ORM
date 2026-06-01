const defaultModels = require('./models');

function createCrud(db, models = defaultModels) {
  const database = db || require('./database');

  function getModel(entidade) {
    const model = models[entidade];

    if (!model) {
      throw new Error(`Entidade nao permitida: ${entidade}`);
    }

    return model;
  }

  function quoteIdentifier(identifier) {
    return `"${identifier.replace(/"/g, '""')}"`;
  }

  function validateFields(model, dados, permission) {
    const campos = Object.keys(dados);

    if (campos.length === 0) {
      throw new Error('Nenhum campo informado');
    }

    return campos.map((campo) => {
      const field = model.fields[campo];

      if (!field) {
        throw new Error(`Campo inexistente: ${campo}`);
      }

      if (!field[permission]) {
        throw new Error(`Campo nao permitido: ${campo}`);
      }

      return {
        name: campo,
        column: field.column,
        value: dados[campo],
      };
    });
  }

  function validateFilters(model, filtros) {
    return Object.keys(filtros).map((campo) => {
      const field = model.fields[campo];

      if (!field) {
        throw new Error(`Campo inexistente: ${campo}`);
      }

      if (!field.filterable) {
        throw new Error(`Campo nao permitido para filtro: ${campo}`);
      }

      return {
        column: field.column,
        value: filtros[campo],
      };
    });
  }

  function run(sql, params = []) {
    return new Promise((resolve, reject) => {
      database.run(sql, params, function onRun(error) {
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

  function all(sql, params = []) {
    return new Promise((resolve, reject) => {
      database.all(sql, params, (error, rows) => {
        if (error) {
          reject(error);
          return;
        }

        resolve(rows);
      });
    });
  }

  async function inserir(entidade, dados) {
    const model = getModel(entidade);
    const fields = validateFields(model, dados, 'insertable');
    const table = quoteIdentifier(model.table);
    const columns = fields.map((field) => quoteIdentifier(field.column)).join(', ');
    const placeholders = fields.map(() => '?').join(', ');
    const values = fields.map((field) => field.value);
    const sql = `INSERT INTO ${table} (${columns}) VALUES (${placeholders})`;

    return run(sql, values);
  }

  async function listar(entidade, filtros = {}) {
    const model = getModel(entidade);
    const filters = validateFilters(model, filtros);
    const table = quoteIdentifier(model.table);
    const columns = Object.values(model.fields)
      .filter((field) => field.selectable)
      .map((field) => quoteIdentifier(field.column))
      .join(', ');

    const where = filters.length
      ? ` WHERE ${filters.map((field) => `${quoteIdentifier(field.column)} = ?`).join(' AND ')}`
      : '';

    const values = filters.map((field) => field.value);
    const sql = `SELECT ${columns} FROM ${table}${where}`;

    return all(sql, values);
  }

  async function editar(entidade, id, dados) {
    const model = getModel(entidade);
    const fields = validateFields(model, dados, 'updateable');
    const table = quoteIdentifier(model.table);
    const primaryKey = quoteIdentifier(model.fields[model.primaryKey].column);
    const sets = fields.map((field) => `${quoteIdentifier(field.column)} = ?`).join(', ');
    const values = fields.map((field) => field.value);
    const sql = `UPDATE ${table} SET ${sets} WHERE ${primaryKey} = ?`;

    return run(sql, [...values, id]);
  }

  async function excluir(entidade, id) {
    const model = getModel(entidade);
    const table = quoteIdentifier(model.table);
    const primaryKey = quoteIdentifier(model.fields[model.primaryKey].column);
    const sql = `DELETE FROM ${table} WHERE ${primaryKey} = ?`;

    return run(sql, [id]);
  }

  return {
    inserir,
    listar,
    editar,
    excluir,
  };
}

let defaultCrud;

function getDefaultCrud() {
  if (!defaultCrud) {
    defaultCrud = createCrud();
  }

  return defaultCrud;
}

module.exports = {
  inserir: (...args) => getDefaultCrud().inserir(...args),
  listar: (...args) => getDefaultCrud().listar(...args),
  editar: (...args) => getDefaultCrud().editar(...args),
  excluir: (...args) => getDefaultCrud().excluir(...args),
  createCrud,
};
