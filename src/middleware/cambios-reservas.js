function validarReemplazoProducto(req, res, next) {

  const datos = req.body;
  
  const permitidos = ["estudiante", "email", "sala", "fecha", "turno", "personas", "estado"];
  for (const campo of Object.keys(datos)) {
    if (!permitidos.includes(campo)) {
      return res.status(400).json({ error: "El campo " + campo + " no se puede modificar." });
    }
  }
  if (datos.estado !== "pendiente" && datos.estado !== "confirmada") {
    return res.status(400).json({
      error: "El estado debe ser pendiente o confirmada."
    });
  }
  req.cambiosValidos = req.reservaValidada;
  req.cambiosValidos.estado = datos.estado;
  next();
}

function validarActualizacionParcial(req, res, next) {
  const datos = req.body;
  const permitidos = ["personas", "estado"];

  if (!datos || typeof datos !== "object" || Array.isArray(datos) || Object.keys(datos).length === 0) {
    return res.status(400).json({ error: "Indica al menos un campo para actualizar." });
  }

  for (const campo of Object.keys(datos)) {
    if (!permitidos.includes(campo)) {
      return res.status(400).json({ error: "El campo " + campo + " no se puede modificar." });
    }
  }

  const cambios = {};

  if (Object.hasOwn(datos, "personas")) {
    const valor = datos.personas;
    const personas = typeof valor === "number"
      ? valor
      : typeof valor === "string" && valor.trim() !== ""
        ? Number(valor)
        : NaN;

    if (!Number.isInteger(personas) || personas < 1 || personas > 6) {
      return res.status(400).json({ error: "Personas debe ser un entero entre 1 y 6." });
    }
    cambios.personas = personas;
  }

  if (Object.hasOwn(datos, "estado")) {
    if (datos.estado !== "pendiente" && datos.estado !== "confirmada") {
      return res.status(400).json({ error: "El estado debe ser pendiente o confirmada." });
    }
    cambios.estado = datos.estado;
  }

  req.cambiosValidos = cambios;
  next();
}

module.exports = { validarReemplazoProducto, validarActualizacionParcial };
