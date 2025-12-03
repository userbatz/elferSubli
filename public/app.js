// app.js

let productoSeleccionado = null;
let imagenDataURL = null;
let imagenNombre = null;

document.addEventListener('DOMContentLoaded', () => {
  const productButtons = document.querySelectorAll('.product-btn');
  const selectedProductText = document.getElementById('selected-product');
  const configBlocks = document.querySelectorAll('.config-block');
  const imagenInput = document.getElementById('imagen-input');
  const previewImage = document.getElementById('preview-image');
  const btnEnviar = document.getElementById('btn-enviar');
  const statusMessage = document.getElementById('status-message');

  // Selección de producto
  productButtons.forEach(btn => {
    btn.addEventListener('click', () => {
      productButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      productoSeleccionado = btn.dataset.producto;
      selectedProductText.textContent = `Producto seleccionado: ${productoSeleccionado}`;

      // Mostrar config correspondiente
      configBlocks.forEach(block => {
        if (block.dataset.config === productoSeleccionado) {
          block.classList.remove('hidden');
        } else {
          block.classList.add('hidden');
        }
      });
    });
  });

  // Subir imagen y mostrar en mockup
  imagenInput.addEventListener('change', (e) => {
    const file = e.target.files[0];
    if (!file) return;

    imagenNombre = file.name;
    const reader = new FileReader();
    reader.onload = () => {
      imagenDataURL = reader.result;
      previewImage.src = imagenDataURL;
      previewImage.classList.add('visible');
    };
    reader.readAsDataURL(file);
  });

  // Enviar pedido
  btnEnviar.addEventListener('click', async () => {
    statusMessage.textContent = '';
    statusMessage.classList.remove('success', 'error');

    if (!productoSeleccionado) {
      statusMessage.textContent = 'Por favor, selecciona un tipo de producto.';
      statusMessage.classList.add('error');
      return;
    }

    const nombre = document.getElementById('nombre-cliente').value.trim();
    const telefono = document.getElementById('telefono-cliente').value.trim();
    const email = document.getElementById('email-cliente').value.trim();
    const direccion = document.getElementById('direccion-cliente').value.trim();
    const notas = document.getElementById('notas-cliente').value.trim();

    if (!nombre || !telefono || !email) {
      statusMessage.textContent = 'Por favor completa nombre, teléfono y correo.';
      statusMessage.classList.add('error');
      return;
    }

    // Armar detalles de producto según selección
    let detallesProducto = '';

    if (productoSeleccionado === 'Playera') {
      const talla = document.getElementById('talla').value;
      const color = document.getElementById('color-playera').value.trim();
      const cantidad = document.getElementById('cantidad-playera').value;

      detallesProducto = `Talla: ${talla}, Color: ${color || 'no especificado'}, Cantidad: ${cantidad}`;
    }

    if (productoSeleccionado === 'Taza') {
      const tipo = document.getElementById('tipo-taza').value;
      const cantidad = document.getElementById('cantidad-taza').value;
      detallesProducto = `Tipo: ${tipo}, Cantidad: ${cantidad}`;
    }

    if (productoSeleccionado === 'Pachón') {
      const material = document.getElementById('material-pachon').value;
      const cantidad = document.getElementById('cantidad-pachon').value;
      detallesProducto = `Material: ${material}, Cantidad: ${cantidad}`;
    }

    if (productoSeleccionado === 'Cuaderno') {
      const tipo = document.getElementById('tipo-cuaderno').value;
      const cantidad = document.getElementById('cantidad-cuaderno').value;
      detallesProducto = `Tipo: ${tipo}, Cantidad: ${cantidad}`;
    }

    const payload = {
      producto: productoSeleccionado,
      detallesProducto,
      cliente: {
        nombre,
        telefono,
        email,
        direccion,
        notas
      },
      imagenNombre,
      imagenDataURL
    };

    try {
      btnEnviar.disabled = true;
      btnEnviar.textContent = 'Enviando...';

      const resp = await fetch('/api/pedidos', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(payload)
      });

      const data = await resp.json();

      if (resp.ok && data.ok) {
        statusMessage.textContent =
          '¡Gracias! Tu pedido ha sido enviado. Nos comunicaremos contigo por WhatsApp o correo.';
        statusMessage.classList.add('success');

        // Opcional: limpiar formulario (excepto producto y vista previa)
        // document.getElementById('nombre-cliente').value = '';
        // ...
      } else {
        throw new Error(data.message || 'Error desconocido');
      }
    } catch (err) {
      console.error(err);
      statusMessage.textContent =
        'Ocurrió un error al enviar tu pedido. Por favor inténtalo de nuevo o escribe directamente a nuestro WhatsApp.';
      statusMessage.classList.add('error');
    } finally {
      btnEnviar.disabled = false;
      btnEnviar.textContent = 'Enviar pedido';
    }
  });
});
