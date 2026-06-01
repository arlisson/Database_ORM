const path = require('path');
const sqlite3 = require('sqlite3').verbose();

const dbPath = path.resolve(__dirname, 'teste.db');

const db = new sqlite3.Database(dbPath, (error) => {
  if (error) {
    console.error('Erro ao conectar ao banco de dados:', error.message);
    return;
  }

  console.log('Conectado ao banco de dados teste.db');
});

if (require.main === module) {
  db.get('SELECT sqlite_version() AS version', (error, row) => {
    if (error) {
      console.error('Erro ao testar a conexao:', error.message);
    } else {
      console.log(`SQLite version: ${row.version}`);
    }

    db.close();
  });
}

module.exports = db;
