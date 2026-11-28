async function startServer() {
  const sequelize = require('./config/database');
  const app = require('./app');
  const port = Number(process.env.PORT || 3001);
  if (!Number.isInteger(port) || port < 1 || port > 65535) {
    throw new Error('Configura PORT con un número entre 1 y 65535.');
  }

  await sequelize.authenticate();
  console.log('Conexión a la base de datos establecida');
  await require('./config/schema')();
  console.log('Modelos sincronizados');

  const server = app.listen(port, process.env.RENDER ? '0.0.0.0' : '127.0.0.1', () => {
    console.log('Servidor corriendo en http://localhost:' + port);
  });
  server.on('error', (error) => {
    console.error('Error al abrir el puerto:', error.code);
    process.exitCode = 1;
    void sequelize.close();
  });
}

startServer().catch((error) => {
  const dbCode = error.original?.code;
  if (dbCode) {
    console.error('Error de MySQL (' + dbCode + '). Revisa la URL pública y el estado de MySQL en Railway.');
  } else if (error.name === 'Error') {
    console.error('Error al iniciar el servidor:', error.message);
  } else {
    console.error('Error al iniciar el servidor:', error.name);
  }
  process.exitCode = 1;
});
