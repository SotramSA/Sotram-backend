import express from 'express'
import dotenv from 'dotenv'
import cors from 'cors'
import { corsConfig } from './config/cors'
import { connectDB } from './config/db'
import authRouter from './routes/authRouter'
import trabajoRoutes from './routes/trabajoRoutes'
import pqrsRoutes from './routes/pqrsRoutes'
import rutaRoutes from './routes/rutaRoutes'
import morgan from 'morgan'
import path from 'path';
import bancoImagenesRoutes from './routes/bancoImagenesRoutes';
import empresaRoutes from './routes/empresaRoutes'
import solicitudTrabajoRoutes from './routes/solicitudTrabajoRoutes';
import excelRoutes from './routes/excelRoutes'
import { transport } from './config/nodemailer'

// ⬆️ Setup inicial
dotenv.config();
connectDB();
const app = express();


// 1. CORS primero
app.use(cors(corsConfig));

// 2. Middlewares básicos
app.use(morgan('dev'));
app.use(express.json()); // ⬅️ Este debe ir antes que la sesión


// 4. Archivos estáticos
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// 5. Rutas
app.use('/api/banco-imagenes', bancoImagenesRoutes);
app.use('/api/empresa', empresaRoutes);
app.use('/api/trabajo', trabajoRoutes);
app.use('/api/rutas', rutaRoutes);
app.use('/api/solicitud-trabajo', solicitudTrabajoRoutes);
app.use('/api/pqrs', pqrsRoutes);
app.use('/api/auth', authRouter);
app.use('/api/excel', excelRoutes);


// Verificar conexión SMTP al iniciar el servidor (útil para Render)
transport.verify()
  .then(() => {
    console.log('✅ SMTP listo: conexión verificada con', process.env.SMTP_HOST, 'puerto', process.env.SMTP_PORT)
  })
  .catch(err => {
    console.error('❌ SMTP verificación falló:', err?.code || err?.message || err)
  })

export default app
