import { Router, type NextFunction, type Request, type Response } from 'express';
import multer from 'multer';
import { CloudinaryStorage } from 'multer-storage-cloudinary';
import { v2 as cloudinary } from 'cloudinary';
import sanitizeHtml from 'sanitize-html';
import Noticia from '../models/Noticia';
import { authenticate } from '../middleware/auth';

const router = Router();

const MAX_FOTOS = 5;
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];

const storage = new CloudinaryStorage({
  cloudinary,
  params: async () => ({ folder: 'sotram/noticias', resource_type: 'image' as const }),
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024, files: MAX_FOTOS + 1 },
  fileFilter: (_req, file, cb) => cb(null, IMAGE_TYPES.includes(file.mimetype)),
});

// Express 4 no captura errores de funciones async: sin esto, un fallo de MongoDB
// deja la petición colgada o tumba el proceso.
type AsyncHandler = (req: Request, res: Response, next: NextFunction) => Promise<unknown>;
const handle = (fn: AsyncHandler) => (req: Request, res: Response, next: NextFunction) => {
  fn(req, res, next).catch(next);
};

/**
 * Limpia el HTML del editor. Los navegadores generan <div>, <b> o <i> al escribir en
 * un editor enriquecido; se convierten en etiquetas equivalentes para no perder los
 * saltos de párrafo ni el formato.
 */
export const cleanContenido = (html: string) => sanitizeHtml(html, {
  allowedTags: ['p', 'br', 'strong', 'em', 'u', 'h2', 'h3', 'ul', 'ol', 'li', 'blockquote', 'a'],
  allowedAttributes: { a: ['href', 'target', 'rel'] },
  allowedSchemes: ['https', 'http', 'mailto'],
  transformTags: {
    div: 'p',
    b: 'strong',
    i: 'em',
    h1: 'h2',
    h4: 'h3',
    a: (_tag, attribs) => ({
      tagName: 'a',
      attribs: { href: attribs.href || '', target: '_blank', rel: 'noopener noreferrer' },
    }),
  },
  exclusiveFilter: frame => frame.tag === 'p' && !frame.text.trim(),
});

const textOf = (html: string) => sanitizeHtml(html, { allowedTags: [], allowedAttributes: {} }).trim();
const validId = (id: string) => /^[a-f\d]{24}$/i.test(id);
const validImage = (url: unknown): url is string =>
  typeof url === 'string' && /^https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/(?:v\d+\/)?sotram\/noticias\//.test(url);

type NoticiaData = { titulo: string; resumen: string; contenido: string; portada: string; fotos: string[]; publicada: boolean };

/** Valida el cuerpo de creación/edición y devuelve un mensaje claro para el panel. */
export function parseNoticia(body: Record<string, unknown> | undefined): { data?: NoticiaData; error?: string } {
  const { titulo, resumen, portada, fotos = [], publicada = false } = body || {};
  if (typeof titulo !== 'string' || !titulo.trim()) return { error: 'El título es obligatorio.' };
  if (titulo.trim().length > 180) return { error: 'El título admite máximo 180 caracteres.' };
  if (typeof resumen !== 'string' || !resumen.trim()) return { error: 'El resumen es obligatorio.' };
  if (resumen.trim().length > 500) return { error: 'El resumen admite máximo 500 caracteres.' };
  if (!validImage(portada)) return { error: 'Sube una imagen de portada.' };
  if (!Array.isArray(fotos) || !fotos.every(validImage)) return { error: 'Alguna foto adicional no es válida.' };
  if (fotos.length > MAX_FOTOS) return { error: `La galería admite hasta ${MAX_FOTOS} fotos.` };
  if (typeof publicada !== 'boolean') return { error: 'El estado de publicación no es válido.' };
  const contenido = cleanContenido(String(body?.contenido || ''));
  if (!textOf(contenido)) return { error: 'Escribe el contenido de la noticia.' };
  return { data: { titulo: titulo.trim(), resumen: resumen.trim(), contenido, portada, fotos, publicada } };
}

// ---------- Rutas públicas ----------

router.get('/', handle(async (req, res) => {
  const limit = Math.min(Math.max(Number(req.query.limit) || 12, 1), 30);
  const page = Math.max(Number(req.query.page) || 1, 1);
  const noticias = await Noticia.find({ publicada: true })
    .sort({ publicadaEn: -1 })
    .skip((page - 1) * limit)
    .limit(limit)
    .select('-contenido')
    .populate('autor', 'nombre');
  res.json(noticias);
}));

// ---------- Rutas del panel (requieren token) ----------

router.get('/admin', authenticate, handle(async (_req, res) => {
  res.json(await Noticia.find().sort({ createdAt: -1 }).populate('autor', 'nombre'));
}));

router.post('/imagenes', authenticate, (req, res) => {
  upload.array('imagenes', MAX_FOTOS + 1)(req, res, error => {
    if (error) {
      const message = error instanceof multer.MulterError && error.code === 'LIMIT_FILE_SIZE'
        ? 'Cada imagen debe pesar 5 MB o menos.'
        : error instanceof multer.MulterError
          ? `Se admiten hasta ${MAX_FOTOS + 1} imágenes por envío.`
          : 'No se pudo subir la imagen. Comprueba Cloudinary e inténtalo de nuevo.';
      return res.status(error instanceof multer.MulterError ? 400 : 502).json({ error: message });
    }
    const files = (req.files as Express.Multer.File[] | undefined) || [];
    if (!files.length) return res.status(400).json({ error: 'Selecciona imágenes JPG, PNG o WebP.' });
    return res.json(files.map(file => ({ url: file.path })));
  });
});

router.delete('/imagenes', authenticate, handle(async (req, res) => {
  const imageUrl = req.body?.url;
  if (!validImage(imageUrl)) return res.status(400).json({ error: 'Imagen inválida.' });
  const parsed = new URL(imageUrl);
  const prefix = `/${cloudinary.config().cloud_name}/image/upload/`;
  if (!parsed.pathname.startsWith(prefix)) return res.status(400).json({ error: 'Imagen de otra cuenta.' });
  const path = parsed.pathname.slice(prefix.length).replace(/^v\d+\//, '');
  const publicId = path.replace(/\.(?:jpg|jpeg|png|webp)$/i, '');
  if (!/^sotram\/noticias\/[a-z\d_/-]+$/i.test(publicId)) return res.status(400).json({ error: 'Imagen inválida.' });
  if (await Noticia.exists({ $or: [{ portada: imageUrl }, { fotos: imageUrl }] })) {
    return res.status(409).json({ error: 'La imagen todavía pertenece a una noticia.' });
  }
  try {
    const result = await cloudinary.uploader.destroy(publicId);
    if (result.result !== 'ok' && result.result !== 'not found') return res.status(502).json({ error: 'Cloudinary no pudo eliminar la imagen.' });
    return res.status(204).end();
  } catch {
    return res.status(502).json({ error: 'No se pudo eliminar la imagen de Cloudinary.' });
  }
}));

router.post('/', authenticate, handle(async (req, res) => {
  const { data, error } = parseNoticia(req.body);
  if (!data) return res.status(400).json({ error });
  const noticia = await Noticia.create({
    ...data,
    publicadaEn: data.publicada ? new Date() : undefined,
    autor: req.user!._id,
  });
  return res.status(201).json(noticia);
}));

router.put('/:id', authenticate, handle(async (req, res) => {
  if (!validId(req.params.id)) return res.status(400).json({ error: 'ID inválido' });
  const noticia = await Noticia.findById(req.params.id);
  if (!noticia) return res.status(404).json({ error: 'Noticia no encontrada' });
  const { data, error } = parseNoticia(req.body);
  if (!data) return res.status(400).json({ error });
  Object.assign(noticia, data);
  noticia.publicadaEn = data.publicada ? noticia.publicadaEn || new Date() : undefined;
  await noticia.save();
  return res.json(noticia);
}));

// Publicar o pasar a borrador sin reenviar toda la noticia.
router.patch('/:id/estado', authenticate, handle(async (req, res) => {
  if (!validId(req.params.id)) return res.status(400).json({ error: 'ID inválido' });
  if (typeof req.body?.publicada !== 'boolean') return res.status(400).json({ error: 'El estado de publicación no es válido.' });
  const noticia = await Noticia.findById(req.params.id);
  if (!noticia) return res.status(404).json({ error: 'Noticia no encontrada' });
  noticia.publicada = req.body.publicada;
  noticia.publicadaEn = noticia.publicada ? noticia.publicadaEn || new Date() : undefined;
  await noticia.save();
  return res.json(noticia);
}));

router.delete('/:id', authenticate, handle(async (req, res) => {
  if (!validId(req.params.id)) return res.status(400).json({ error: 'ID inválido' });
  const noticia = await Noticia.findByIdAndDelete(req.params.id);
  if (!noticia) return res.status(404).json({ error: 'Noticia no encontrada' });
  // Las imágenes de la noticia borrada ya no se usan: se retiran de Cloudinary sin bloquear la respuesta.
  const ids = [noticia.portada, ...noticia.fotos]
    .map(url => { try { return new URL(url).pathname.split('/image/upload/')[1]?.replace(/^v\d+\//, '').replace(/\.(?:jpg|jpeg|png|webp)$/i, ''); } catch { return undefined; } })
    .filter((id): id is string => !!id && /^sotram\/noticias\/[a-z\d_/-]+$/i.test(id));
  void Promise.allSettled(ids.map(id => cloudinary.uploader.destroy(id)));
  return res.status(204).end();
}));

// Ruta pública de detalle al final para que no capture /admin ni /imagenes.
router.get('/:id', handle(async (req, res) => {
  if (!validId(req.params.id)) return res.status(400).json({ error: 'ID inválido' });
  const noticia = await Noticia.findOne({ _id: req.params.id, publicada: true }).populate('autor', 'nombre');
  return noticia ? res.json(noticia) : res.status(404).json({ error: 'Noticia no encontrada' });
}));

// Errores inesperados (MongoDB caído, validación de Mongoose, etc.).
router.use((error: unknown, _req: Request, res: Response, _next: NextFunction) => {
  console.error('Error en /api/noticias:', error);
  res.status(500).json({ error: 'Error interno al procesar la noticia.' });
});

export default router;
