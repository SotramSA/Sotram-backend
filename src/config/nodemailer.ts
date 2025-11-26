import nodemailer from 'nodemailer'
import dotenv from 'dotenv'

dotenv.config()

const config = () => {
    const host = process.env.SMTP_HOST
    const port = Number(process.env.SMTP_PORT || 587)
    const secure = port === 465 // true solo para 465 (SSL). 587 usa STARTTLS.

    return {
        host,
        port,
        secure,
        auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS,
        },
        // No forzar authMethod; dejar que el servidor negocie (LOGIN/PLAIN)
        // Mejorar compatibilidad con proveedores que requieren STARTTLS en 587
        requireTLS: !secure,
        tls: {
            // Mantener flexibilidad para certificados intermedios/self-signed en algunos proveedores
            rejectUnauthorized: false,
            servername: host,
        },
        // Evitar quedarnos colgados en entorno de producción cuando el proveedor o puerto está bloqueado
        connectionTimeout: 20000, // 20s
        socketTimeout: 20000, // 20s
        // Útil para diagnósticos en producción; puedes desactivar si hace ruido en logs
        debug: true,
        logger: true,
    }
}

export const transport = nodemailer.createTransport(config())
