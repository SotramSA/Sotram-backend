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

const envHost = process.env.SMTP_HOST
const envPort = Number(process.env.SMTP_PORT || 587)
const envUser = process.env.SMTP_USER
const envPass = process.env.SMTP_PASS

function createTransport(host: string, port: number) {
  const secure = port === 465
  return nodemailer.createTransport({
    host,
    port,
    secure,
    auth: { user: envUser, pass: envPass },
    requireTLS: !secure,
    tls: { rejectUnauthorized: false, servername: host },
    connectionTimeout: 20000,
    socketTimeout: 20000,
    debug: true,
    logger: true,
  })
}

export async function sendEmail({ from, to, subject, html, attachments = [] }: SendArgs) {
  // 1) Intentar vía Resend si está disponible
  const resendApiKey = process.env.RESEND_API_KEY
  if (resendApiKey) {
    try {
      const resend = new Resend(resendApiKey)
      // Normalizar adjuntos: Resend acepta { filename, content }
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
        from,
        to: Array.isArray(to) ? to : [to],
        subject,
        html,
        attachments: resendAttachments,
      })

      if (error) {
        console.error('⚠️  Resend error:', error)
      } else {
        console.log('✉️  Email enviado via Resend:', data?.id)
        return { ok: true, info: data }
      }
    } catch (err: any) {
      console.error('⚠️  Excepción usando Resend:', err?.message || err)
    }
  }

  // 2) Fallback a SMTP si Resend no está disponible o falla
  const targets = [
    { host: envHost!, port: envPort },
    { host: envHost!, port: 587 },
    { host: envHost!, port: 465 },
  ]

  const tried: string[] = []
  for (const { host, port } of targets) {
    const key = `${host}:${port}`
    if (tried.includes(key)) continue
    tried.push(key)

    try {
      const transport = createTransport(host, port)
      await transport.verify()
      const info = await transport.sendMail({ from, to, subject, html, attachments })
      console.log(`✉️  Email enviado via ${key}:`, info.messageId)
      return { ok: true, info }
    } catch (err: any) {
      const code = err?.code || err?.name || 'UNKNOWN'
      const cmd = err?.command || 'SEND'
      console.error(`⚠️  Falló envío en ${key}:`, code, cmd, err?.message || err)
      continue
    }
  }

  return { ok: false, error: 'No se pudo enviar el correo con Resend ni SMTP (587/465).' }
}
