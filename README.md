# Cerca - Backend

API de **Cerca**, una aplicación para acompañar a personas mayores junto a su
familia y sus cuidadores. Cada persona mayor decide quién puede ver su información.

## Tecnologías

- Node.js, Express y TypeScript
- MongoDB con Mongoose
- JWT y bcryptjs para la sesión y las contraseñas
- express-validator y Zod para validar datos
- Gemini para analizar mensajes sospechosos

## Instalación

Se necesita Node.js, pnpm y una base de datos en MongoDB Atlas.

1. Instalar las dependencias:

   ```bash
   pnpm install
   ```

2. Crear el archivo `.env` a partir del ejemplo y completar los valores:

   ```bash
   cp .env.example .env
   ```

3. En MongoDB Atlas, permitir la IP de la computadora en **Network Access**.

4. Levantar el servidor en modo desarrollo:

   ```bash
   pnpm dev
   ```

5. Comprobar que funciona en `http://localhost:3001/health`. Responde `{"status":"ok"}`.

## Variables de entorno

| Variable | Obligatoria | Para qué sirve |
| --- | --- | --- |
| `MONGO_URL` | Sí | Conexión a MongoDB Atlas |
| `JWT_KEY` | Sí | Firma de los tokens de sesión |
| `GEMINI_API_KEY` | Para el análisis de estafas | Clave de Google AI Studio |
| `GEMINI_MODEL` | No | Modelo de Gemini a usar |
| `FRONTEND_URL` | En producción | URL del frontend permitida por CORS |
| `PORT` | No | Puerto del servidor (3001 si no se indica) |
| `SCAM_DAILY_LIMIT` | No | Análisis de estafas por persona por día (10 si no se indica) |

## Comandos

| Comando | Qué hace |
| --- | --- |
| `pnpm dev` | Levanta el servidor y lo reinicia con cada cambio |
| `pnpm build` | Compila TypeScript en la carpeta `dist` |
| `pnpm start` | Ejecuta la versión compilada |

## Organización del código

Cada pedido recorre las capas en este orden:

`Routes` → `Middleware` → `Controllers` → `UseCases` → `Services` → `Models`

- **Routes:** definen la URL y qué controles se aplican.
- **Middleware:** revisan el token, los permisos y los datos recibidos.
- **Controllers:** reciben el pedido y arman la respuesta HTTP.
- **UseCases:** contienen las reglas de negocio.
- **Services:** hablan con la base de datos o con Gemini.
- **Models:** definen cómo se guardan los datos en MongoDB.

## Roles y permisos

| Rol | Valor | Qué puede hacer |
| --- | --- | --- |
| Persona mayor | `OLDER-ADULT` | Ver y cargar su información, elegir quién la ve y analizar mensajes |
| Cuidador/a | `CAREGIVER` | Crear grupos y, con autorización, ver y cargar la medicación |
| Familiar | `FAMILY` | Crear grupos y, con autorización, ver la medicación |

La persona mayor autoriza a cada integrante por categoría: `AGENDA`, `MEDICATION`,
`TRACKING`, `ALERTS` y `LOCATION`. Sin autorización, el servidor responde 403.
