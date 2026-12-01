import { Schema, model, Types } from 'mongoose';

export interface INoticia {
  titulo: string;
  resumen: string;
  contenido: string;
  portada: string;
  fotos: string[];
  autor: Types.ObjectId;
  publicada: boolean;
  publicadaEn?: Date;
  createdAt: Date;
}

const noticiaSchema = new Schema<INoticia>({
  titulo: { type: String, required: true, trim: true, maxlength: 180 },
  resumen: { type: String, required: true, trim: true, maxlength: 500 },
  contenido: { type: String, required: true },
  portada: { type: String, required: true },
  fotos: { type: [String], default: [] },
  autor: { type: Schema.Types.ObjectId, ref: 'User', required: true },
  publicada: { type: Boolean, default: false },
  publicadaEn: Date,
}, { timestamps: true });

noticiaSchema.index({ publicada: 1, publicadaEn: -1 });
export default model<INoticia>('Noticia', noticiaSchema);
