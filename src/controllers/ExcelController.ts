import type { Request, Response } from 'express';
import ExcelJS from 'exceljs';
import path from 'path';
import fs from 'fs';
import { fillExcelFile } from '../utils/excelService';

// Desde src/controllers necesitamos subir dos niveles para llegar a backend/uploads
const UPLOADS_DIR = path.join(__dirname, '../../uploads');
const BASE_FILENAME = 'hoja de vida SOTRAM S.xlsx';
const BASE_FILE_PATH = path.join(UPLOADS_DIR, BASE_FILENAME);

const SHEET_NAME = 'Datos';

function ensureBaseFileExists() {
  if (!fs.existsSync(BASE_FILE_PATH)) {
    throw new Error(`No se encontró el archivo base en: ${BASE_FILE_PATH}`);
  }
}

function normalizeLabel(label: string | undefined): string {
  return (label || '').replace(/\r?\n/g, ' ').trim();
}

export class ExcelController {
  static listarPreguntas = async (_req: Request, res: Response) => {
    try {
      ensureBaseFileExists();
      const workbook = new ExcelJS.Workbook();
      await workbook.xlsx.readFile(BASE_FILE_PATH);

      const worksheet = workbook.getWorksheet(SHEET_NAME);
      if (!worksheet) {
        return res.status(404).json({ error: `Hoja "${SHEET_NAME}" no encontrada` });
      }

      const preguntas: Array<{ fila: number; etiqueta: string; respuestaActual: string }> = [];
      worksheet.eachRow((row, rowNumber) => {
        const etiqueta = normalizeLabel(row.getCell(1).text);
        const respuestaActual = row.getCell(2).text || '';
        if (etiqueta) {
          preguntas.push({ fila: rowNumber, etiqueta, respuestaActual });
        }
      });

      res.json({ archivo: BASE_FILENAME, hoja: SHEET_NAME, total: preguntas.length, preguntas });
    } catch (error: any) {
      res.status(500).json({ error: error.message || 'Error al listar preguntas' });
    }
  };

  /**
   * Body esperado:
   * {
   *   respuestasPorEtiqueta: { "Nombres": "Juan Pérez", ... },
   *   sobrescribirMaster?: boolean // Default false
   * }
   */
  static llenarExcel = async (req: Request, res: Response) => {
    try {
      const { respuestasPorEtiqueta, sobrescribirMaster } = req.body as {
        respuestasPorEtiqueta: Record<string, string>;
        sobrescribirMaster?: boolean;
      };

      if (!respuestasPorEtiqueta || typeof respuestasPorEtiqueta !== 'object') {
        return res.status(400).json({ error: 'Se requieren respuestasPorEtiqueta como objeto' });
      }

      ensureBaseFileExists();
      const { filledPath, filledName, actualizadas, faltantes } = await fillExcelFile(respuestasPorEtiqueta, true);

      // Opcionalmente, sobrescribir el master (no recomendado por defecto)
      if (sobrescribirMaster === true) {
        const wb = new ExcelJS.Workbook();
        await wb.xlsx.readFile(filledPath);
        await wb.xlsx.writeFile(BASE_FILE_PATH);
      }

      const staticPath = `/uploads/${filledName}`;
      const publicUrl = `${req.protocol}://${req.get('host')}${staticPath}`;
      res.json({
        message: 'Hoja de vida generada correctamente',
        archivoBase: BASE_FILENAME,
        hoja: SHEET_NAME,
        actualizadas,
        faltantes,
        urlDescarga: publicUrl,
      });
    } catch (error: any) {
      console.error(error);
      res.status(500).json({ error: error.message || 'Error al llenar el Excel' });
    }
  };
}