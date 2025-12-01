import { Request, Response } from "express";
import axios from "axios";
import PQRS from "../models/Pqrs";
import { sendEmail } from "../utils/emailService";


import dotenv from 'dotenv'

dotenv.config()

// Extendemos el tipo Request para incluir Multer
interface MulterRequest extends Request {
    file?: Express.Multer.File;
}

export const createPQRS = async (req: MulterRequest, res: Response) => {


  try {
    const { tipo, nombre, correo, numero, asunto, descripcion } = req.body;
    const archivo = req.file ? req.file.originalname : undefined;
    const archivoUrl = req.file ? req.file.path : undefined;

    const nuevaPQRS = new PQRS({
      tipo,
      nombre,
      correo,
      numero,
      asunto,
      descripcion,
      archivo: archivoUrl, // Guarda la URL de Cloudinary
    });

   const htmlContent = `
  <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; border: 1px solid #e2e8f0; border-radius: 8px; padding: 24px; background-color: #f9fafb;">
    <h2 style="color: #179c3c; text-align: center;">Nueva PQRS recibida</h2>
    <table style="width: 100%; border-collapse: collapse; font-size: 14px;">
      <tr>
        <td style="padding: 8px; font-weight: bold; width: 30%;">Tipo:</td>
        <td style="padding: 8px;">${tipo}</td>
      </tr>
      <tr style="background-color: #f1f5f9;">
        <td style="padding: 8px; font-weight: bold;">Nombre:</td>
        <td style="padding: 8px;">${nombre}</td>
      </tr>
      <tr>
        <td style="padding: 8px; font-weight: bold;">Correo:</td>
        <td style="padding: 8px;">${correo}</td>
      </tr>
      <tr style="background-color: #f1f5f9;">
        <td style="padding: 8px; font-weight: bold;">Teléfono:</td>
        <td style="padding: 8px;">${numero}</td>
      </tr>
      <tr>
        <td style="padding: 8px; font-weight: bold;">Asunto:</td>
        <td style="padding: 8px;">${asunto}</td>
      </tr>
      <tr style="background-color: #f1f5f9;">
        <td style="padding: 8px; font-weight: bold; vertical-align: top;">Descripción:</td>
        <td style="padding: 8px;">${descripcion.replace(/\n/g, '<br>')}</td>
      </tr>
    </table>
    <p style="text-align: center; font-size: 12px; color: #6b7280; margin-top: 24px;">
      Este mensaje fue generado automáticamente por la página de SOTRAM.
      Si tienes dudas comunicate al área de sistemas: maicol.antonio@sotramsa.com
    </p>
  </div>
`;


    // Enviar correo
    let attachments = [];
    if (archivo && archivoUrl) {
      try {
        const response = await axios.get(archivoUrl, { responseType: 'arraybuffer' });
        attachments.push({
          filename: archivo,
          content: Buffer.from(response.data, 'binary'),
        });
      } catch (err) {
        console.error('Error descargando archivo de Cloudinary:', err);
      }
    }
    const result = await sendEmail({
      from: process.env.RESEND_FROM || 'maicol.antonio@sotramsa.com',
      to: process.env.PQRS!,
      subject: `PQRS - ${asunto}`,
      html: htmlContent,
      attachments,
    })
    

    await nuevaPQRS.save();

    if (result.ok) {
      res.status(201).json({ message: (result as any).info })
    } else {
      console.error('Error al enviar email:', (result as any).error)
      res.status(201).json({ message: 'PQRS recibida, pero falló envío de email', emailSent: false, error: (result as any).error })
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Error al crear PQRS" });
  }
};


export const getAllPqrs = async (req: Request, res: Response) => {
    try {
        // Obtener parámetros de paginación
        const page = parseInt(req.query.page as string) || 1;
        const limit = parseInt(req.query.limit as string) || 12;
        const skip = (page - 1) * limit;

        // Consultar registros paginados y ordenados por fecha de creación
        const [pqrs, total] = await Promise.all([
            PQRS.find()
                .sort({ createdAt: -1 }) // más recientes primero
                .skip(skip)
                .limit(limit),
            PQRS.countDocuments()
        ]);

        res.json({
            pqrs, // antes estaba como items
            total,
            currentPage: page,
            totalPages: Math.ceil(total / limit),
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: "Error al obtener PQRS" });
    }
};


export const getPqrsById = async (req: Request, res: Response) => {

   
    const { id}  = req.params

    try {
        const pqrs = await PQRS.findById(id)

        if(!pqrs){
            const error = new Error('PQRS no encontrado')
            return res.status(404).json({error: error.message})
        }
        res.json(pqrs)

    }catch(error){
        console.log(error)
    }
}
