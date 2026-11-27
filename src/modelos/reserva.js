const mongoose = require("mongoose");

const reservaSchema = new mongoose.Schema(
  {
    estudiante: {
      type: String,
      required: true, 
      trim: true
    },
    email: {
      type: String,
      required: true, 
      trim: true,
      match: /@/ 
    },
    sala: {
      type: String,
      required: true,
      enum: {
        values: ["Sala Norte", "Sala Sur", "Sala Multimedia"]
      },
    },
    fecha: {
      type: String,
      required: true,
      trim: true
    },
    turno: {
      type: String,
      required: true,
      enum: {
        values: ["Mañana", "Tarde", "Noche"]
      },
    },
    personas: {
      type: Number,
      required: true, 
      min: 1, 
      max: 6, 
      validate: {
        validator: Number.isInteger,
      },
    },
    estado: {
      type: String,
      enum: {
        values: [ "pendiente", "confirmada" ]
      },
      default: "pendiente"
    },
  },
  {
    collection: "reservas",
  },
);

const Reserva = mongoose.model("Reserva", reservaSchema);

module.exports = { Reserva };