const salasPermitidas = ["Sala Norte", "Sala Sur", "Sala Multimedia"];
const turnosPermitidos = ["Mañana", "Tarde", "Noche"];

function crearServicioReservas(reservasIniciales) {
  const reservas = [...reservasIniciales];

  function listar() {
    return reservas;
  }

  function buscarPorId(id) {
    return reservas.find((reserva) => reserva.id === id);
  }

  function contar() {
    return reservas.length;
  }

  function crear(datosValidos) {
    const ultimoId = reservas.reduce((mayorID, reserva) => Math.max(mayorID, reserva.id), 0);
    const nueva = { id: ultimoId + 1, ...datosValidos };
    reservas.push(nueva);
    return nueva;
  };

  function obtenerOpciones() {
    return { salas: salasPermitidas, turnos: turnosPermitidos };
  };
  return { listar, buscarPorId, contar, crear, obtenerOpciones };
}

module.exports = {
  crearServicioReservas, salasPermitidas, turnosPermitidos
  };
