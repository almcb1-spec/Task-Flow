import 'dotenv/config';
import { createApp } from './app.js';
import { createDatabase } from './database/connection.js';
import { seedDatabase } from './database/seeders/seed.js';

const database = createDatabase();
seedDatabase(database);
const app = createApp({
  database,
  currentUserName: process.env.TASKFLOW_USER_NAME || 'Ana Lara',
});

const PORT = process.env.PORT || 3333;

const server = app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});

function shutdown() {
  server.close(() => {
    database.close();
    process.exit(0);
  });
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);