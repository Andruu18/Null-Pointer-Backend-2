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
