import nodemailer from 'nodemailer'
import { Attachment } from 'nodemailer/lib/mailer'
import fs from 'fs'
import { Resend } from 'resend'

type SendArgs = {
  from: string
  to: string | string[]
  subject: string
  html: string
  attachments?: Attachment[]
}

export async function sendEmail({ from, to, subject, html, attachments = [] }: SendArgs) {
  // Envío EXCLUSIVO vía Resend (sin fallback SMTP)
  const resendApiKey = process.env.RESEND_API_KEY
  if (!resendApiKey) {
    return { ok: false, error: 'RESEND_API_KEY no configurada en el servidor.' }
  }

  try {
    const resend = new Resend(resendApiKey)
    const resendFrom = process.env.RESEND_FROM || from
    const resendAttachments = attachments.map(att => {
      if ((att as any).content) {
        return { filename: (att as any).filename, content: (att as any).content as Buffer }
      }
      if ((att as any).path) {
        const buffer = fs.readFileSync((att as any).path)
        return { filename: (att as any).filename, content: buffer }
      }
      return { filename: (att as any).filename || 'adjunto', content: Buffer.from('') }
    })

    const { data, error } = await resend.emails.send({
      from: resendFrom,
      to: Array.isArray(to) ? to : [to],
      subject,
      html,
      attachments: resendAttachments,
    })

    if (error) {
      console.error('⚠️  Resend error:', error)
      return { ok: false, error: (error as any)?.message || 'Error al enviar con Resend' }
    }

    console.log('✉️  Email enviado via Resend:', data?.id)
    return { ok: true, info: data }
  } catch (err: any) {
    console.error('⚠️  Excepción usando Resend:', err?.message || err)
    return { ok: false, error: err?.message || 'Excepción al usar Resend' }
  }
}
