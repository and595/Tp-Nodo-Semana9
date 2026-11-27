const express = require("express");
const { validarReserva } = require("../middleware/reservas");
const { validarReemplazoProducto, validarActualizacionParcial } = require("../middleware/cambios-reservas");

function crearRouterReservasApi(controlador) {
  const router = express.Router();

  // Endpoints de la API JSON
  router.get("/", controlador.listarApi);
  router.get("/:id", controlador.obtenerApi);
  router.post("/", validarReserva, controlador.crearApi);
  router.delete("/:id", controlador.eliminarApi);
  router.put("/:id", validarReserva, validarReemplazoProducto, controlador.reemplazarApi);
  router.patch("/:id", validarActualizacionParcial, controlador.actualizarApi);

  return router;
}

module.exports = crearRouterReservasApi;