const express = require('express')
const cors = require('cors')
const rateLimit = require('express-rate-limit')
require('dotenv').config()

const authMiddleware = require('./middlewares/auth')
const todayRoutes = require('./routes/today')
const entriesRoutes = require('./routes/entries')
const activitiesRoutes = require('./routes/activities')
const historyRoutes = require('./routes/history')
const accountRoutes = require('./routes/account')

const app = express()
const PORT = process.env.PORT || 3000

// No anunciar que el servidor es Express
app.disable('x-powered-by')

// En Render hay un proxy delante: confiar en un salto para leer la IP real del visitante
// (necesario para que el límite de peticiones cuente por persona y no por proxy)
app.set('trust proxy', 1)

// Middlewares globales
app.use(cors({
    origin: process.env.FRONTEND_URL,
    credentials: true
}))
app.use(express.json({ limit: '20kb' }))

// Límite de peticiones por IP en la API: holgado para el uso normal,
// suficiente para frenar abusos y bucles de peticiones
const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    limit: 600,
    standardHeaders: 'draft-8',
    legacyHeaders: false,
    message: { error: 'Demasiadas peticiones. Espera unos minutos e inténtalo de nuevo.' },
})
app.use('/api', apiLimiter)

// Ruta de salud — para verificar que el servidor está vivo
app.get('/health', (req, res) => {
    res.json({ status: 'ok', message: 'Cronos Flow API running' })
})

// Rutas protegidas — todas requieren token
app.use('/api/today', authMiddleware, todayRoutes)
app.use('/api/entries', authMiddleware, entriesRoutes)
app.use('/api/activities', authMiddleware, activitiesRoutes)
app.use('/api/history', authMiddleware, historyRoutes)
app.use('/api/account', authMiddleware, accountRoutes)

// Manejo de rutas no encontradas
app.use((req, res) => {
    res.status(404).json({ error: 'Ruta no encontrada' })
})

// Errores no controlados: respuesta en JSON sin detalles internos (el detalle queda en el log)
// eslint-disable-next-line no-unused-vars
app.use((err, req, res, next) => {
    if (err.type === 'entity.parse.failed') {
        return res.status(400).json({ error: 'El cuerpo de la petición no es JSON válido' })
    }
    if (err.type === 'entity.too.large') {
        return res.status(413).json({ error: 'El cuerpo de la petición es demasiado grande' })
    }
    const status = err.status || err.statusCode
    if (status >= 400 && status < 500) {
        return res.status(status).json({ error: 'Petición no válida' })
    }
    console.error(err)
    res.status(500).json({ error: 'Error interno del servidor' })
})

app.listen(PORT, () => {
    console.log(`🚀 Cronos Flow API corriendo en http://localhost:${PORT}`)
})