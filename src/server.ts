import express from 'express'
import mongoose from 'mongoose'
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
import testEmailRoutes from './routes/testEmailRoutes'
import noticiasRoutes from './routes/noticiasRoutes'

// ⬆️ Setup inicial
dotenv.config();
connectDB();
const app = express();

// Estado del servidor. El frontend la llama al abrir la página para "despertar" el
// servicio en Render (plan gratuito) antes de que el usuario la necesite. Va antes de
// morgan para no llenar el log y admite cualquier origen porque no expone datos.
app.get(['/health', '/api/health'], cors(), (_req, res) => {
  res.set('Cache-Control', 'no-store');
  res.json({ status: 'ok', db: mongoose.connection.readyState === 1 ? 'conectada' : 'conectando', uptime: Math.round(process.uptime()) });
});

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
app.use('/api/test-email', testEmailRoutes);
app.use('/api/noticias', noticiasRoutes);

export default app
