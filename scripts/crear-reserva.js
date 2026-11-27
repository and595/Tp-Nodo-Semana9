const { conectarBaseDatos, desconectarBaseDatos, } = require("../src/config/base-datos");
const { Reserva } = require("../src/modelos/reserva");

async function main() {
  try {
    await conectarBaseDatos();
    const reserva = await Reserva.create({
      estudiante: "Juan",
      email: "juan@gmail.com",
      sala: "Sala Sur",
      fecha: "2026-10-16",
      turno: "Tarde",
      personas: 5
    });
    console.log("Reserva guardado. _id:", reserva._id.toString());
  } finally {
    await desconectarBaseDatos();
  }
}
main().catch((error) => {
  console.error("No se pudo crear la reserva:", error.name);
  if (error.errors) {
    console.error("Campos a revisar:", Object.keys(error.errors).join(", "));
  }
  console.error("Revisar datos, configuración y disponibilidad de MongoDB.");
  process.exitCode = 1;
});
