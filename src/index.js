const { leerConfiguracion } = require("./config/entorno");
const { conectarBaseDatos, desconectarBaseDatos } = require("./config/base-datos");
// Cambiamos al servicio de reservas de MongoDB que armamos
const crearServicioReservasMongo = require("./servicios/reservas-mongo");
const { crearApp } = require("./app");

async function main() {
  const { puerto, formatoRegistro } = leerConfiguracion();
  
  // 1. Conexión obligatoria antes de levantar el servidor
  await conectarBaseDatos();
  
  // 2. Instanciamos el servicio (fíjate que en tu app.js esperábamos la propiedad 'servicio')
  const servicio = crearServicioReservasMongo();
  
  // 3. Creamos la app inyectando el servicio
  const app = crearApp({ servicio, formatoRegistro });
  
  const servidor = app.listen(puerto, () => {
    console.log(`Aplicación disponible en http://localhost:${puerto}`);
  });

  let cerrando = false;
  function cerrar() {
    if (cerrando) return;
    cerrando = true;
    servidor.close(async () => {
      try {
        await desconectarBaseDatos();
      } catch (error) {
        console.error("Error al cerrar:", error.name);
        process.exitCode = 1;
      }
    });
  }

  process.once("SIGINT", cerrar);
  process.once("SIGTERM", cerrar);

  servidor.on("error", (error) => {
    console.error("No se pudo escuchar el puerto:", error.code);
    process.exitCode = 1;
    desconectarBaseDatos().catch((fallo) => {
      console.error("Error al cerrar:", fallo.name);
    });
  });
}

main().catch(async (error) => {
  console.error("❌ ERROR REAL:", error);
  console.error("Revisar entorno, DNS, red, acceso de Atlas y puerto.");
  process.exitCode = 1;
  try {
    await desconectarBaseDatos();
  } catch (fallo) {
    console.error("Error al cerrar:", fallo.name);
  }
});
