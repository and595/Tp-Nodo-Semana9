function crearControladorReservas(servicioReservas) {

  async function listarReservas(req, res) {
    const reservas = await servicioReservas.listar();
    res.render("reservas/lista", {
      titulo: "Reservas de salas",
      reservas,
    });
  }

  function mostrarFormulario(req, res) {
    res.render("reservas/nueva", {
      titulo: "Nueva reserva",
      seccion: "Gestión de Reservas",
      error: null,
      valores: {},
      salas: ["Sala Norte", "Sala Sur", "Sala Multimedia"],
      turnos: ["Mañana", "Tarde", "Noche"],
    });
  }

  async function mostrarDetalleReserva(req, res) {
    // Ya no se usa Number(req.params.id) porque MongoDB usa IDs de texto (ObjectIds)
    const reserva = await servicioReservas.obtenerPorId(req.params.id);

    if (!reserva) {
      return res.status(404).render("no-encontrado", {
        titulo: "Reserva no encontrada",
        mensaje: "No existe una reserva con ese identificador.",
      });
    }
    res.render("reservas/detalle", {
      titulo: `Reserva de ${reserva.estudiante}`,
      reserva,
    });
  }

  async function crearReserva(req, res) {
    await servicioReservas.crear(req.reservaValidada);
    res.redirect("/reservas");
  }

  async function listarApi(req, res) {
    // Recibe req.query.sala por si se usa el filtro exacto por sala
    const reservas = await servicioReservas.listar(req.query.sala);
    res.json(reservas);
  }

  async function obtenerApi(req, res) {
    const reserva = await servicioReservas.obtenerPorId(req.params.id);
    if (!reserva) {
      return res.status(404).json({ error: "Reserva no encontrada." });
    }
    res.json(reserva);
  }

  async function crearApi(req, res) {
    const reserva = await servicioReservas.crear(req.reservaValidada);
    // Devuelve estado 201, la cabecera Location y el JSON del recurso creado
    res.location(`/api/reservas/${reserva.id}`).status(201).json(reserva);
  }

  async function eliminarApi(req, res) {
    const eliminado = await servicioReservas.eliminar(req.params.id);
    if (!eliminado) {
      return res.status(404).json({ error: "Recurso no encontrado." });
    }
    res.status(204).end();
  }

  async function reemplazarApi(req, res) {
    const reserva = await servicioReservas.reemplazar(req.params.id, req.cambiosValidos);
    if (!reserva) {
      return res.status(404).json({ error: "Recurso no encontrado." });
    }
    res.json(reserva);
  }
  
  async function actualizarApi(req, res) {
    const reserva = await servicioReservas.actualizar(req.params.id, req.cambiosValidos);
    if (!reserva) {
      return res.status(404).json({ error: "Recurso no encontrado." });
    }
    res.json(reserva);
  }

  return {
    listarReservas,
    mostrarFormulario,
    mostrarDetalleReserva,
    crearReserva,
    listarApi,
    obtenerApi,
    crearApi,
    eliminarApi,
    reemplazarApi,
    actualizarApi
  };
}

module.exports = { crearControladorReservas };
