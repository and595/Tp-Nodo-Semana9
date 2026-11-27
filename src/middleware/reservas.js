function prepararAreaReservas(req, res, next) {
  res.locals.seccion = "Gestión de reservas";
  next();
}

function validarReserva(req, res, next) {
  const valores = req.body ?? {};

  const estudiante = typeof valores.estudiante === "string" ? valores.estudiante.trim() : "";
  const email = typeof valores.email === "string" ? valores.email.trim() : "";
  const sala = typeof valores.sala === "string" ? valores.sala.trim() : "";
  const fecha = typeof valores.fecha === "string" ? valores.fecha.trim() : "";
  const turno = typeof valores.turno === "string" ? valores.turno.trim() : "";
  
  const personasRecibidas = valores.personas;
  const tipoPersonaValido =
    typeof personasRecibidas === "number" ||
    (typeof personasRecibidas === "string" && personasRecibidas.trim() !== "");
  
  const personas = tipoPersonaValido ? Number(personasRecibidas) : NaN;

  // Validaciones lógicas básicas de entrada
  const salasPermitidas = ["Sala Norte", "Sala Sur", "Sala Multimedia"];
  const turnosPermitidos = ["Mañana", "Tarde", "Noche"];

  const esValido =
    estudiante &&
    email.includes("@") &&
    salasPermitidas.includes(sala) &&
    fecha &&
    turnosPermitidos.includes(turno) &&
    Number.isInteger(personas) &&
    personas >= 1 &&
    personas <= 6;

  if (!esValido) {
    // Si la petición viene de la API, respondemos con JSON (código 400)
    if (req.baseUrl === "/api/reservas") {
      return res.status(400).json({
        error: "Completá los campos correctamente y revisa las restricciones."
      });
    }

    // Si viene del sitio web, renderizamos el formulario con el error y conservamos valores
    return res.status(400).render("reservas/nuevo", {
      titulo: "Nueva reserva",
      error: "Completá los campos correctamente y revisa las restricciones.",
      valores
    });
  }

  // Si pasa la validación, guardamos los datos limpios y pasamos al siguiente controlador
  req.reservaValidada = {
    estudiante,
    email,
    sala,
    fecha,
    turno,
    personas
  };

  next();
}

module.exports = { prepararAreaReservas, validarReserva };
