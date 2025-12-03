// server.js
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const nodemailer = require('nodemailer');
const twilio = require('twilio');

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares
app.use(cors());
app.use(express.json({ limit: '10mb' })); // para recibir la imagen en base64 si hace falta
app.use(express.static('public'));

// Configuración de Nodemailer (correo)
const transporter = nodemailer.createTransport({
  service: 'gmail', // puedes cambiar a otro proveedor
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS
  }
});

// Configuración de Twilio (WhatsApp)
const twilioClient = twilio(
  process.env.TWILIO_ACCOUNT_SID,
  process.env.TWILIO_AUTH_TOKEN
);

// Endpoint para recibir pedidos
app.post('/api/pedidos', async (req, res) => {
  try {
    const {
      producto,
      detallesProducto,
      cliente,
      imagenNombre,
      imagenDataURL
    } = req.body;

    // 1. Armar contenido del correo
    const subject = `Nuevo pedido de ${cliente.nombre} - ${producto}`;
    const text = `
Nuevo pedido para Sublimados ELFER:

PRODUCTO:
  - Tipo: ${producto}
  - Detalles: ${detallesProducto}

DATOS DEL CLIENTE:
  - Nombre: ${cliente.nombre}
  - Teléfono: ${cliente.telefono}
  - Email: ${cliente.email}
  - Dirección: ${cliente.direccion || 'No indicada'}

NOTAS ADICIONALES:
  - ${cliente.notas || 'Sin notas adicionales'}

Si la imagen no viene adjunta, pídele al cliente que la envíe por correo o WhatsApp.
    `;

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: process.env.EMAIL_TO,
      subject,
      text
    };

    // Adjuntar imagen si viene como base64
    if (imagenDataURL) {
      // imagenDataURL es del tipo: data:image/png;base64,xxxxx
      const base64Data = imagenDataURL.split(';base64,').pop();
      const contentType = imagenDataURL.substring(
        imagenDataURL.indexOf(':') + 1,
        imagenDataURL.indexOf(';')
      );

      mailOptions.attachments = [
        {
          filename: imagenNombre || 'diseño_cliente.png',
          content: base64Data,
          encoding: 'base64',
          contentType
        }
      ];
    }

    // 2. Enviar correo
    await transporter.sendMail(mailOptions);

    // 3. Enviar notificación por WhatsApp
    const whatsappBody = `
Nuevo pedido Sublimados ELFER

Producto: ${producto}
Detalles: ${detallesProducto}

Cliente: ${cliente.nombre}
Tel: ${cliente.telefono}
Email: ${cliente.email}

Notas: ${cliente.notas || 'Sin notas'}
    `;

    await twilioClient.messages.create({
      from: process.env.TWILIO_WHATSAPP_FROM,
      to: process.env.WHATSAPP_TO,
      body: whatsappBody
    });

    res.json({ ok: true, message: 'Pedido enviado correctamente' });
  } catch (error) {
    console.error('Error al procesar el pedido:', error);
    res.status(500).json({
      ok: false,
      message: 'Error al procesar el pedido',
      error: error.message
    });
  }
});

// Arrancar servidor
app.listen(PORT, () => {
  console.log(`Servidor Sublimados ELFER escuchando en http://localhost:${PORT}`);
});
