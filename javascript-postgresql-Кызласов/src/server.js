const { createApp } = require('./app');
const { pool } = require('./db');

const port = Number(process.env.PORT || 3000);
const server = createApp({ pool }).listen(port, () => {
  console.log(`Todo app listening on http://localhost:${port}`);
});

function shutdown() {
  server.close(() => pool.end().finally(() => process.exit(0)));
}

process.on('SIGINT', shutdown);
process.on('SIGTERM', shutdown);
