import db from "./database.js";

function validarIdentificador(nome) {
  if (!/^[a-zA-Z_][a-zA-Z0-9_]*$/.test(nome)) {
    throw new Error(`Identificador SQL invalido: ${nome}`);
  }

  return nome;
}

function executarSelect(sql, parametros = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, parametros, (error, rows) => {
      if (error) {
        reject(error);
        return;
      }

      resolve(rows);
    });
  });
}

export function inserir(tabela, dados) {
  tabela = validarIdentificador(tabela);

  const colunas = Object.keys(dados).map(validarIdentificador);
  const placeholders = colunas.map(() => "?").join(", ");
  const valores = Object.values(dados);

  const sql = `INSERT INTO ${tabela} (${colunas.join(", ")}) VALUES (${placeholders})`;
  console.log(sql);


  db.run(sql, valores, function (error) {
    if (error) {
      console.error("Erro ao inserir dados:", error.message);
    } else {
      console.log(`Dados inseridos com sucesso. ID: ${this.lastID}`);
      return this.lastID;
    }
  });
}

export async function selecionarTabelas() {
  const sql = `
    SELECT name
    FROM sqlite_master
    WHERE type = 'table'
      AND name NOT LIKE 'sqlite_%'
    ORDER BY name
  `;

  try {
    const rows = await executarSelect(sql);
    const tabelas = {};

    for (const row of rows) {
      const tabela = validarIdentificador(row.name);
      const colunas = await executarSelect(`PRAGMA table_info(${tabela})`);

      tabelas[tabela] = colunas.map((coluna) => coluna.name);
    }

    console.log(tabelas);
    return tabelas;
  } catch (error) {
    console.error("Erro ao selecionar tabelas:", error.message);
    return null;
  }
}

export function selecionar({tabela=null, one = false, id = null}) {
  tabela = validarIdentificador(tabela);
  let sql = `SELECT * FROM ${tabela}`;
  const parametros = [];

  if (id !== null) {
    sql += ` WHERE id = ?`;
    parametros.push(id);
  }

  db.all(sql, parametros, (error, rows) => {
    if (error) {
      console.error("Erro ao selecionar dados:", error.message);
      return null;
    } else {
      if (one) {
        console.log(rows[0]);
        return rows[0];
      } else {
        console.log(rows);
        return rows;
      }
    }
  });

}



 
