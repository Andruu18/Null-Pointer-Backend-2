# Cerca · Backend

API REST de **Cerca**, una plataforma web que ayuda a adultos mayores, familiares y cuidadores a organizar los cuidados cotidianos. La persona mayor decide qué información comparte y con quién.

> Juntos, siempre.

Frontend: https://github.com/Andruu18/Null-Pointer-Frontends-2

## Tecnologías

- Node.js, Express 5 y TypeScript
- MongoDB con Mongoose
- JWT y bcryptjs para la autenticación
- express-validator y Zod para las validaciones
- express-rate-limit para limitar intentos
- API de Gemini para el análisis de estafas
- web-push para las notificaciones
- Cloudinary para las fotos de perfil

## Instalación

Necesitás Node.js 22.22 o superior, pnpm y una base de datos MongoDB (local o en Atlas).

```bash
git clone https://github.com/Andruu18/Null-Pointer-Backend-2.git
cd Null-Pointer-Backend-2
pnpm install
```

Creá el archivo `.env` a partir del ejemplo y completá los valores:

```bash
cp .env.example .env
```

Para generar un `JWT_KEY` seguro:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

Si usás Atlas, permití la IP de tu computadora en **Network Access**.

| Variable | Obligatoria | Descripción |
|---|---|---|
| `MONGO_URL` | Sí | Conexión a MongoDB |
| `JWT_KEY` | Sí | Clave para firmar los tokens |
| `PORT` | No | Puerto del servidor (por defecto, 3001) |
| `FRONTEND_URL` | En producción | Dirección del frontend permitida por CORS. `http://localhost:5173` siempre está permitida |
| `GEMINI_API_KEY` | Para estafas | Sin esta clave, el análisis de estafas responde 503 |
| `GEMINI_MODEL` | No | Modelo de Gemini (por defecto, `gemini-3.5-flash-lite`) |
| `SCAM_DAILY_LIMIT` | No | Análisis por usuario cada 24 horas (por defecto, 10) |
| `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY` | Para notificaciones | Par de claves de Web Push |
| `VAPID_SUBJECT` | Para notificaciones | Contacto del servidor, con formato `mailto:` o `https://` |
| `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` | Para fotos | Cuenta de Cloudinary donde se guardan las fotos de perfil |
| `OVERDUE_MARGIN_MINUTES` | No | Minutos de espera antes de marcar una toma como vencida (por defecto, 30) |
| `OVERDUE_CHECK_SECONDS` | No | Cada cuánto se revisan las tomas y los recordatorios (por defecto, 60) |

Las variables de notificaciones y de fotos no están en `.env.example`: agregalas si vas a usar esas funciones. Para generar las claves de Web Push:

```bash
pnpm exec web-push generate-vapid-keys
```

El archivo `.env` no se sube al repositorio.

## Comandos

| Comando | Qué hace |
|---|---|
| `pnpm dev` | Inicia el servidor en modo desarrollo |
| `pnpm build` | Compila TypeScript en `dist/` |
| `pnpm start` | Inicia la versión compilada |

Para comprobar que funciona, abrí `http://localhost:3001/health`. Tiene que responder `{"status":"ok"}`.

## Publicación en Vercel

`vercel.json` envía todos los pedidos a `api/index.ts`, que exporta la aplicación.

1. Importar el repositorio en Vercel.
2. Cargar las variables de entorno, con `FRONTEND_URL` apuntando al frontend publicado.
3. En MongoDB Atlas, permitir las conexiones desde Vercel en **Network Access**.
4. Comprobar que `/health` responda `{"status":"ok"}` en la URL publicada.

**Importante:** los recordatorios de actividades y el control de tomas vencidas se ejecutan cada 60 segundos desde `main.ts`. Vercel usa `api/index.ts`, así que ahí esas tareas no corren. Para que funcionen, el servidor tiene que estar iniciado con `pnpm dev` o `pnpm start`. El resto de la API, incluido el SOS, no depende de ellas.

## Arquitectura

```text
src/
├── Config/        Conexión a la base de datos y a Cloudinary
├── Routes/        Rutas de la API
├── Middleware/    Autenticación, permisos y validaciones
├── Controllers/   Reciben la petición y arman la respuesta
├── UseCases/      Reglas de negocio
├── Services/      Acceso a la base de datos y a servicios externos
├── Models/        Esquemas de Mongoose
├── Utils/         Funciones compartidas
├── types/         Tipos agregados a Express
├── app.ts         Configuración de Express
└── main.ts        Inicio del servidor y tareas periódicas
```

Recorrido de una petición: `Route → Middleware → Controller → UseCase → Service → Model`

## Roles y permisos

| Rol | Valor |
|---|---|
| Adulto mayor | `OLDER-ADULT` |
| Familiar | `FAMILY` |
| Cuidador/a | `CAREGIVER` |

- Cada persona entra a los grupos con el rol de su cuenta. Ser administrador es un permiso aparte, propio de cada grupo.
- Quien crea el grupo queda como administrador. Otro administrador no puede quitarlo ni sacarle ese permiso.
- El grupo siempre conserva al menos un administrador.
- Pertenecer a un grupo no da acceso a los datos de salud. La persona mayor autoriza a cada integrante por categoría y puede revocarlo cuando quiera.
- Categorías: `AGENDA`, `MEDICATION`, `TRACKING`, `ALERTS` y `LOCATION`.

## Endpoints

Salvo `/health`, `/register` y `/login`, todos requieren el encabezado `Authorization: Bearer <token>`. El token dura 1 hora.

### Usuarios

| Método | Ruta | Descripción |
|---|---|---|
| POST | `/register` | Crear una cuenta |
| POST | `/login` | Iniciar sesión |
| GET | `/me` | Ver el perfil propio |
| PUT | `/me` | Editar nombre, apellido, correo y teléfono |
| PUT | `/me/avatar` | Guardar la foto de perfil |
| DELETE | `/me/avatar` | Quitar la foto de perfil |
| GET | `/preferences` | Ver las preferencias de accesibilidad |
| PUT | `/preferences` | Guardar tamaño de letra, alto contraste, modo oscuro y lectura en voz alta |

### Grupos e integrantes

| Método | Ruta | Descripción | Acceso |
|---|---|---|---|
| POST | `/groups` | Crear un grupo | Familiar o cuidador |
| GET | `/groups` | Ver mis grupos | Usuario con sesión |
| PATCH | `/groups/:groupId` | Cambiar el nombre | Administrador |
| DELETE | `/groups/:groupId` | Eliminar el grupo | Creador |
| GET | `/groups/:groupId/history` | Ver el historial de acciones | Administrador |
| GET | `/groups/:groupId/members` | Ver integrantes | Integrante |
| PATCH | `/groups/:groupId/members/:userId` | Dar o quitar el permiso de administrador | Administrador |
| DELETE | `/groups/:groupId/members/:userId` | Quitar del grupo | Administrador |
| GET | `/groups/:groupId/people` | Ver adultos mayores del grupo | Integrante |

El historial devuelve 30 acciones por página. Para pedir la siguiente se envía `?before=` con el valor de `nextBefore`.

### Invitaciones

Los códigos son de un solo uso y vencen a las 48 horas.

| Método | Ruta | Descripción | Acceso |
|---|---|---|---|
| POST | `/groups/:groupId/invitations` | Generar un código | Administrador |
| GET | `/groups/:groupId/invitations` | Ver invitaciones | Administrador |
| GET | `/invitations/:code` | Consultar una invitación | Usuario con sesión |
| POST | `/invitations/:code/accept` | Aceptar | Usuario con sesión |
| POST | `/invitations/:code/reject` | Rechazar | Usuario con sesión |

### Consentimientos

Ruta base: `/groups/:groupId/people/:personId`

| Método | Ruta | Descripción | Acceso |
|---|---|---|---|
| GET | `/consents` | Ver permisos | La persona ve todos; los demás, solo los propios |
| PUT | `/consents` | Dar o quitar un permiso | La propia persona |
| GET | `/consents/history` | Ver cambios de permisos | La propia persona |
| GET | `/access/:category` | Comprobar si hay acceso | La propia persona o un integrante autorizado |
| GET | `/contacts` | Ver quiénes pueden recibir el SOS | La propia persona |

Los contactos del SOS son los integrantes autorizados en la categoría `ALERTS`.

### Tratamientos

Ruta base: `/groups/:groupId/people/:personId/treatments`

| Método | Ruta | Descripción | Acceso |
|---|---|---|---|
| GET | `/` | Ver tratamientos | La propia persona o un integrante autorizado |
| POST | `/` | Crear | La propia persona o un cuidador autorizado |
| PATCH | `/:treatmentId` | Editar | La propia persona o un cuidador autorizado |
| DELETE | `/:treatmentId` | Finalizar | La propia persona o un cuidador autorizado |

Al finalizar un tratamiento o cambiar sus horarios se borran solo las tomas futuras pendientes. Las anteriores quedan en el historial.

### Tomas de medicación

Se generan a partir de los días y horarios de cada tratamiento. Cada persona ve y registra solo las suyas.

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/intakes/today` | Ver las tomas de hoy |
| PATCH | `/intakes/:id/confirm` | Confirmar una toma |
| PATCH | `/intakes/:id/postpone` | Posponer 15, 30 o 60 minutos |
| PATCH | `/intakes/:id/skip` | Omitir una toma |

Una toma sin registrar pasa a vencida después de 30 minutos y se avisa a los contactos autorizados.

### Agenda propia

| Método | Ruta | Descripción |
|---|---|---|
| POST | `/agenda` | Crear una actividad única, diaria o semanal |
| GET | `/agenda/day` | Ver las actividades de hoy |
| GET | `/agenda/upcoming` | Ver los próximos 7 días |
| PUT | `/agenda/occurrence/:id` | Modificar o cancelar una repetición |
| PATCH | `/agenda/:id/complete` | Marcar como hecha una actividad de hoy |

### Agenda compartida

Ruta base: `/groups/:groupId/people/:personId/activities`. Acceden la propia persona y los integrantes autorizados en `AGENDA`.

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/` | Ver las actividades |
| POST | `/` | Crear una actividad |
| PATCH | `/:activityId` | Editar una actividad |
| PATCH | `/:activityId/occurrence` | Modificar o cancelar un solo día |
| PATCH | `/:activityId/cancel` | Cancelar una actividad |

### Seguimiento

Ruta base: `/groups/:groupId/people/:personId`

| Método | Ruta | Descripción | Acceso |
|---|---|---|---|
| GET | `/tracking?from=&to=` | Ver tomas y actividades entre dos fechas | La propia persona o un integrante autorizado |
| GET | `/observations` | Ver observaciones | La propia persona o un integrante autorizado |
| POST | `/observations` | Escribir una observación de hasta 1000 caracteres | Familiar o cuidador autorizado |

Las fechas usan el formato `AAAA-MM-DD` y el rango máximo es de 3 meses. Además del permiso `TRACKING`, para ver las tomas hace falta `MEDICATION` y para ver las actividades, `AGENDA`.

### Alertas y SOS

| Método | Ruta | Descripción | Acceso |
|---|---|---|---|
| POST | `/alerts/sos` | Pedir ayuda a los contactos elegidos | Adulto mayor |
| GET | `/alerts` | Ver los pedidos enviados o recibidos | Usuario con sesión |
| PATCH | `/alerts/:id/acknowledge` | Avisar que se está yendo | Contacto que recibió el pedido |
| PATCH | `/alerts/:id/resolve` | Cerrar un pedido ya atendido | Contacto que recibió el pedido |

### Notificaciones

| Método | Ruta | Descripción |
|---|---|---|
| GET | `/notifications` | Ver las últimas 20 y cuántas faltan leer |
| PATCH | `/notifications/read` | Marcar todas como leídas |
| GET | `/push/public-key` | Obtener la clave pública de Web Push |
| POST | `/push/subscribe` | Activar los avisos en un dispositivo |
| POST | `/push/unsubscribe` | Desactivarlos |
| POST | `/push/test` | Enviar un aviso de prueba |

Las notificaciones se borran solas a los 30 días.

### Detección de estafas

| Método | Ruta | Descripción | Acceso |
|---|---|---|---|
| POST | `/scams/analyze` | Analizar un mensaje de 10 a 1000 caracteres | Adulto mayor |

## Respuestas de error

| Código | Significado |
|---|---|
| 400 | Los datos enviados no son válidos |
| 401 | Falta el token, venció o los datos de ingreso son incorrectos |
| 403 | No se tiene permiso |
| 404 | No se encontró lo pedido |
| 409 | El pedido choca con el estado actual |
| 410 | La invitación ya se usó o venció |
| 429 | Se hicieron demasiados intentos |
| 502, 504 | Un servicio externo falló o tardó demasiado |
| 500 | Error inesperado del servidor |
| 503 | La base de datos no está disponible o falta configurar el análisis, las fotos o las notificaciones |

## Seguridad y privacidad

- De las contraseñas se guarda solo un hash de bcrypt.
- El inicio de sesión permite 5 intentos fallidos cada 15 minutos por IP.
- Los permisos se verifican en el servidor en cada petición.
- Las notificaciones no incluyen datos de salud ni ubicación.
- Antes de consultar a la IA se ocultan los correos, teléfonos, tarjetas, CBU y DNI que se detectan.
- Del análisis de estafas se guarda solo el resultado, nunca el mensaje original.

## Estado del proyecto

- [x] Registro, inicio de sesión, perfil y foto
- [x] Grupos, invitaciones, permisos e historial
- [x] Tratamientos
- [x] Detección de estafas
- [x] Agenda propia y compartida, con actividades completadas
- [x] Tomas: confirmar, posponer y omitir
- [x] Seguimiento y observaciones
- [x] Alertas y SOS
- [x] Notificaciones Web Push
- [x] Preferencias de accesibilidad
- [ ] Recordatorios y control de tomas vencidas en Vercel
- [ ] Aviso a la familia desde la detección de estafas
- [ ] Pruebas automatizadas

## Equipo Null Pointer

- Andruu ([@Andruu18](https://github.com/Andruu18))
- Clarisa Ledesma
- Jeronimo Geria
- Joaquin
