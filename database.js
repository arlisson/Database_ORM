import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sqlite3Module from 'sqlite3';

const sqlite3 = sqlite3Module.verbose();
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dbPath = path.resolve(__dirname, 'teste.db');

const db = new sqlite3.Database(dbPath, (error) => {
  if (error) {
    console.error('Erro ao conectar ao banco de dados:', error.message);
    return;
  }

  console.log('Conectado ao banco de dados teste.db');
});

if (process.argv[1] === __filename) {
  db.get('SELECT sqlite_version() AS version', (error, row) => {
    if (error) {
      console.error('Erro ao testar a conexao:', error.message);
    } else {
      console.log(`SQLite version: ${row.version}`);
    }

    db.close();
  });
}

export default db;
