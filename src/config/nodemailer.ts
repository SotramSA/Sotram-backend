import nodemailer from 'nodemailer'
import dotenv from 'dotenv'

dotenv.config()

const config = () => {
    return {
        host: process.env.SMTP_HOST,
        port: +process.env.SMTP_PORT!,
        secure: true, // true para puerto 465, false para otros puertos
        auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS
        },
        authMethod: 'PLAIN', // Especificar método de autenticación
        tls: {
            rejectUnauthorized: false, // Para servidores con certificados autofirmados
            servername: process.env.SMTP_HOST // Especificar el nombre del servidor
        },
        debug: true, // Habilitar debug para ver más información
        logger: true // Habilitar logging
    }
}

export const transport = nodemailer.createTransport(config())