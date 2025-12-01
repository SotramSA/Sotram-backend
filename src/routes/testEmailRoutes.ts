import { Router } from 'express'
import { sendEmail } from '../utils/emailService'

const router = Router()

// POST /api/test-email
// body: { to: string, subject?: string, html?: string }
router.post('/', async (req, res) => {
  const { to, subject, html } = req.body || {}

  if (!to || typeof to !== 'string') {
    return res.status(400).json({
      ok: false,
      error: 'Falta el parámetro "to" (correo de destino)'
    })
  }

  const from = process.env.RESEND_FROM || 'maicol.antonio@sotramsa.com'
  const emailSubject = subject || 'Prueba de envío con Resend'
  const emailHtml = html || '<p>Este es un correo de prueba enviado desde el backend.</p>'

  const result = await sendEmail({ from, to, subject: emailSubject, html: emailHtml })
  if (result.ok) {
    return res.status(200).json({ ok: true, info: (result as any).info })
  }
  return res.status(500).json({ ok: false, error: (result as any).error })
})

export default router
