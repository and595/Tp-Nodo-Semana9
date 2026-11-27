const express = require("express");
const { prepararAreaReservas, validarReserva } = require("../middleware/reservas");

function crearRutasReservas(controlador) {
  const router = express.Router();

  router.use(prepararAreaReservas);

  router.get("/", controlador.listarReservas);
  router.get("/nueva", controlador.mostrarFormulario);
  router.get("/:id", controlador.mostrarDetalleReserva);
  router.post("/", validarReserva, controlador.crearReserva);

  return router;
}

module.exports = { crearRutasReservas };