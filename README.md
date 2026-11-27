# Trabajo Práctico 09: Reservas de salas con MongoDB

Aplicación web y API REST para administrar reservas de salas de estudio. Esta entrega parte de la aplicación de reservas de la entrega anterior, identificada como TP-08 en el README original, y adapta su persistencia para usar MongoDB Atlas.

## Tecnologías y versiones

Versiones verificadas en el entorno de trabajo:

- Node.js 22.14.0
- npm 10.9.2
- Express 5.2.1
- Mongoose 9.11.4
- EJS 3.1.10
- express-ejs-layouts 2.5.1
- Morgan 1.12.1

Las dependencias y sus rangos también están declarados en `package.json`.

## Configuración de MongoDB Atlas

1. Crear una base de datos y un usuario en MongoDB Atlas.
2. Autorizar la IP desde la sección **Network Access** de Atlas.
3. Crear un archivo `.env` en la raíz del proyecto con la URI de conexión:

   ```env
   MONGODB_URI=mongodb+srv://USUARIO:CLAVE@CLUSTER.mongodb.net/reservas_salas?retryWrites=true&w=majority
   PORT=3000
   ```

   Reemplazar los valores de ejemplo por los propios. No subir `.env`, usuarios, contraseñas ni URI reales al repositorio.

La conexión está en `src/config/base-datos.js`. Para la resolución DNS de Atlas, la aplicación configura los servidores `8.8.8.8` y `1.1.1.1`. Si falla la conexión, revisar la URI, las credenciales, **Network Access** y la resolución del registro SRV del clúster. Por ejemplo:

```powershell
nslookup -type=SRV _mongodb._tcp.CLUSTER.mongodb.net
```

Reemplazar `CLUSTER.mongodb.net` por el host del clúster, sin incluir credenciales.

## Instalación e inicio

Se verificó el proyecto con Node.js 22.14.0.

```bash
npm install
npm start
```

`npm start` ejecuta `node --env-file .env src/index.js`. Para desarrollo:

```bash
npm run dev
```

El servidor espera a que MongoDB se conecte antes de aceptar solicitudes.

## Capas del proyecto

- `src/rutas/`: define las rutas web y los endpoints de la API.
- `src/controladores/`: recibe las solicitudes y prepara las respuestas HTTP o las vistas.
- `src/middleware/`: valida datos y centraliza el manejo de errores.
- `src/servicios/`: contiene las operaciones de lectura y escritura con Mongoose.
- `src/modelos/`: define el esquema y las validaciones de una reserva.
- `src/config/`: configura el entorno y la conexión a MongoDB.
- `views/`: plantillas EJS de la aplicación web.
- `scripts/`: scripts auxiliares para comprobar la conexión y consultar o crear reservas.

## Datos y validaciones

Una reserva contiene:

| Campo | Regla |
| --- | --- |
| `estudiante` | Texto obligatorio |
| `email` | Texto obligatorio que debe incluir `@` |
| `sala` | `Sala Norte`, `Sala Sur` o `Sala Multimedia` |
| `fecha` | Texto obligatorio; no se valida la existencia de la fecha en el calendario |
| `turno` | `Mañana`, `Tarde` o `Noche` |
| `personas` | Número entero entre 1 y 6 |
| `estado` | `pendiente` o `confirmada`; por defecto `pendiente` al crear |

El identificador `_id` lo genera MongoDB. Al crear, el cliente envía los seis campos originales; el servicio no toma `estado` del cuerpo y el modelo aplica el valor por defecto.

## Contrato HTTP de la API

Base local: `http://localhost:3000/api/reservas`. En Postman, seleccionar **Body → raw → JSON** para las solicitudes con cuerpo.

| Método y ruta | Cuerpo | Resultado |
| --- | --- | --- |
| `GET /api/reservas` | — | `200` y un arreglo de reservas |
| `GET /api/reservas/:id` | — | `200` y la reserva, o `404` si no existe |
| `POST /api/reservas` | Seis campos originales; no enviar `estado` ni `_id` | `201`, recurso creado, cabecera `Location`; estado inicial `pendiente` |
| `PUT /api/reservas/:id` | Los siete campos editables, incluido `estado` | `200` y el recurso reemplazado con el mismo ID; exige la reserva completa |
| `PATCH /api/reservas/:id` | Solo `personas`, `estado` o ambos; al menos uno | `200` y el recurso actualizado con el mismo ID |
| `DELETE /api/reservas/:id` | — | `204` sin cuerpo si se eliminó; `404` si no existía |

Ejemplo de creación:

```json
{
  "estudiante": "Ana Pérez",
  "email": "ana@example.com",
  "sala": "Sala Norte",
  "fecha": "2026-11-26",
  "turno": "Mañana",
  "personas": 2
}
```

Ejemplo de reemplazo PUT:

```json
{
  "estudiante": "Ana Pérez",
  "email": "ana@example.com",
  "sala": "Sala Norte",
  "fecha": "2026-11-26",
  "turno": "Mañana",
  "personas": 3,
  "estado": "confirmada"
}
```

Ejemplos de PATCH:

```json
{ "personas": 4 }
```

```json
{ "estado": "confirmada" }
```

El PATCH no acepta campos como `estudiante`, `_id` ni operadores MongoDB. El PUT requiere todos los campos editables; no es una actualización de un solo campo.

### Errores HTTP

- ID con formato inválido: `400`.
- ID válido pero recurso inexistente: `404`.
- Cuerpo o valores no válidos: `400` JSON, sin crear ni modificar la reserva.
- Error inesperado del servidor: `500` con un mensaje general, sin detalles internos.

## Pruebas manuales en Postman

Para probar la secuencia completa, crear primero una reserva con POST y guardar el `id` devuelto. Usar ese ID en GET, PUT y PATCH. Probar DELETE al final, porque elimina la reserva.

| Prueba realizada | Resultado observado |
| --- | --- |
| POST con los seis campos | Se creó la reserva de Ana; GET permitió volver a leerla |
| POST incompleto, sin `turno` | `400` JSON con mensaje de validación |
| GET de una reserva existente | Devuelve la reserva consultada |
| PUT con todos los campos, incluido `estado` | Aceptado |
| PUT incompleto o de un solo campo | Rechazado; PUT requiere reemplazo completo |
| PATCH con `personas` solamente | Aceptado |
| PATCH con `estado` solamente | Aceptado |
| PATCH incluyendo campos distintos de `personas` o `estado` | Rechazado |
| DELETE de una reserva existente | Eliminada |
| Consultar o borrar nuevamente un ID inexistente | `404`, recurso no encontrado |
| GET con ID mal formado (`no-es-un-id`) | `400` JSON: identificador debe tener 24 caracteres hexadecimales |
| GET con ID válido pero inexistente | `404` JSON: reserva no encontrada |

La respuesta segura `500` se comprobó localmente con un error simulado en el servicio: la API devolvió JSON genérico sin incluir detalles internos. No se provocó una falla real en MongoDB ni se generó este caso desde Postman.

Pendiente: guardar capturas o el resultado de Postman como evidencia y completar los códigos exactos de las demás pruebas.

## Comprobación de persistencia tras reiniciar

Comprobación realizada manualmente:

1. Se creó una reserva antes de detener el servidor.
2. Se detuvo y se inició nuevamente con `npm start`.
3. Se consultó `GET /api/reservas` y la reserva seguía apareciendo en el listado.

Esto confirma que la reserva persistió tras reiniciar. En esta prueba se consultó el listado completo, no el recurso por su ID.

## Criterio de borrado

El borrado es físico: el servicio ejecuta `deleteOne` en MongoDB. Una eliminación exitosa responde `204` sin cuerpo. Al consultar después el mismo ID válido, la API responde `404`; un ID mal formado responde `400`.

## Colección Postman

La colección es opcional. Si se entrega, usar variables para el host y el ID de la reserva, y no guardar contraseñas ni URI con credenciales.
