import { Router } from 'express';
import { ExcelController } from '../controllers/ExcelController';

const router = Router();

// Listar etiquetas de la columna A y valor actual en B
router.get('/preguntas', ExcelController.listarPreguntas);

// Llenar el Excel (copia) y devolver URL de descarga
router.post('/llenar', ExcelController.llenarExcel);

export default router;