const { test } = require('node:test');
const assert = require('node:assert/strict');
const express = require('express');
const jwt = require('jsonwebtoken');
const { Types } = require('mongoose');
const cloudinary = require('cloudinary').v2;
const { Writable } = require('node:stream');
const Noticia = require('../dist/models/Noticia').default;
const User = require('../dist/models/User').default;
const noticias = require('../dist/routes/noticiasRoutes').default;

test('noticias públicas, autorización y limpieza del contenido', async () => {
  process.env.JWT_SECRET = 'clave-de-prueba-local';
  const originalFind = Noticia.find;
  const originalCreate = Noticia.create;
  const originalFindById = User.findById;
  const originalExists = Noticia.exists;
  const originalDestroy = cloudinary.uploader.destroy;
  const originalUploadStream = cloudinary.uploader.upload_stream;
  const userId = new Types.ObjectId();
  const queries = [];
  Noticia.find = query => {
    queries.push(query);
    return { sort: () => ({ skip: () => ({ limit: () => ({ select: () => ({ populate: async () => [] }) }) }) }) };
  };
  Noticia.create = async data => data;
  User.findById = () => ({ select: async () => ({ _id: userId }) });
  cloudinary.config({ cloud_name: 'demo' });
  const app = express();
  app.use(express.json());
  app.use('/api/noticias', noticias);
  const server = app.listen(0);
  const base = `http://127.0.0.1:${server.address().port}/api/noticias`;
  try {
    const list = await fetch(base);
    assert.equal(list.status, 200);
    assert.deepEqual(await list.json(), []);
    assert.deepEqual(queries[0], { publicada: true });
    assert.equal((await fetch(`${base}/admin`)).status, 401);
    assert.equal((await fetch(base, { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' })).status, 401);
    const token = jwt.sign({ id: userId.toString() }, process.env.JWT_SECRET);
    cloudinary.uploader.upload_stream = (_options, callback) => {
      let bytes = 0;
      return new Writable({
        write(chunk, _encoding, done) { bytes += chunk.length; done(); },
        final(done) {
          callback(null, { secure_url: 'https://res.cloudinary.com/demo/image/upload/v1/sotram/noticias/bus.jpg', public_id: 'sotram/noticias/bus', bytes });
          done();
        },
      });
    };
    const body = new FormData();
    body.append('imagenes', new Blob(['imagen pequeña'], { type: 'image/jpeg' }), 'bus.jpg');
    const uploaded = await fetch(`${base}/imagenes`, { method: 'POST', headers: { authorization: `Bearer ${token}` }, body });
    assert.equal(uploaded.status, 200);
    assert.deepEqual(await uploaded.json(), [{ url: 'https://res.cloudinary.com/demo/image/upload/v1/sotram/noticias/bus.jpg' }]);
    const response = await fetch(base, { method: 'POST', headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' }, body: JSON.stringify({ titulo: 'Prueba', resumen: 'Resumen', contenido: '<p>Texto</p><script>alert(1)</script>', portada: 'https://res.cloudinary.com/demo/image/upload/v1/sotram/noticias/portada.jpg', fotos: [], publicada: true }) });
    assert.equal(response.status, 201);
    const created = await response.json();
    assert.equal(created.contenido, '<p>Texto</p>');
    assert.equal(created.publicada, true);
    assert.ok(created.publicadaEn);
    const url = 'https://res.cloudinary.com/demo/image/upload/v1/sotram/noticias/prueba.jpg';
    const destroyCalls = [];
    Noticia.exists = async () => null;
    cloudinary.uploader.destroy = async publicId => { destroyCalls.push(publicId); return { result: 'ok' }; };
    const removeImage = () => fetch(`${base}/imagenes`, { method: 'DELETE', headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' }, body: JSON.stringify({ url }) });
    assert.equal((await removeImage()).status, 204);
    assert.deepEqual(destroyCalls, ['sotram/noticias/prueba']);
    Noticia.exists = async () => ({ _id: new Types.ObjectId() });
    assert.equal((await removeImage()).status, 409);
    assert.equal(destroyCalls.length, 1);
  } finally {
    server.close();
    Noticia.find = originalFind;
    Noticia.create = originalCreate;
    User.findById = originalFindById;
    Noticia.exists = originalExists;
    cloudinary.uploader.destroy = originalDestroy;
    cloudinary.uploader.upload_stream = originalUploadStream;
  }
});

test('el contenido del editor conserva párrafos, títulos y listas', () => {
  const { cleanContenido } = require('../dist/routes/noticiasRoutes');
  assert.equal(
    cleanContenido('<div>Línea 1</div><div><b>Línea</b> 2</div><h2>Título</h2><ol><li>uno</li></ol><script>x</script>'),
    '<p>Línea 1</p><p><strong>Línea</strong> 2</p><h2>Título</h2><ol><li>uno</li></ol>',
  );
  assert.equal(
    cleanContenido('<a href="https://sotram.co" onclick="x()">enlace</a>'),
    '<a href="https://sotram.co" target="_blank" rel="noopener noreferrer">enlace</a>',
  );
});

test('la validación explica qué dato falta', () => {
  const { parseNoticia } = require('../dist/routes/noticiasRoutes');
  const portada = 'https://res.cloudinary.com/demo/image/upload/v1/sotram/noticias/portada.jpg';
  const valid = { titulo: ' Título ', resumen: 'Resumen', contenido: '<p>Texto</p>', portada, fotos: [], publicada: false };
  assert.equal(parseNoticia({ ...valid, titulo: '' }).error, 'El título es obligatorio.');
  assert.equal(parseNoticia({ ...valid, resumen: ' ' }).error, 'El resumen es obligatorio.');
  assert.equal(parseNoticia({ ...valid, portada: '' }).error, 'Sube una imagen de portada.');
  assert.equal(parseNoticia({ ...valid, contenido: '<p><br></p>' }).error, 'Escribe el contenido de la noticia.');
  assert.equal(parseNoticia({ ...valid, fotos: Array(6).fill(portada) }).error, 'La galería admite hasta 5 fotos.');
  assert.equal(parseNoticia(valid).data.titulo, 'Título');
});

test('publicar o pasar a borrador y errores internos', async () => {
  process.env.JWT_SECRET = 'clave-de-prueba-local';
  const originalFindById = Noticia.findById;
  const originalUserFindById = User.findById;
  const originalFind = Noticia.find;
  const userId = new Types.ObjectId();
  const saved = [];
  const doc = { publicada: false, publicadaEn: undefined, save: async () => { saved.push({ publicada: doc.publicada, publicadaEn: doc.publicadaEn }); }, toJSON: () => ({ publicada: doc.publicada, publicadaEn: doc.publicadaEn }) };
  Noticia.findById = async () => doc;
  User.findById = () => ({ select: async () => ({ _id: userId }) });
  Noticia.find = () => { throw new Error('Mongo no disponible'); };
  const app = express();
  app.use(express.json());
  app.use('/api/noticias', noticias);
  const server = app.listen(0);
  const base = `http://127.0.0.1:${server.address().port}/api/noticias`;
  const token = jwt.sign({ id: userId.toString() }, process.env.JWT_SECRET);
  const patch = body => fetch(`${base}/${new Types.ObjectId()}/estado`, { method: 'PATCH', headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' }, body: JSON.stringify(body) });
  const originalError = console.error;
  console.error = () => {};
  try {
    assert.equal((await patch({ publicada: 'si' })).status, 400);
    assert.equal((await patch({ publicada: true })).status, 200);
    assert.equal(saved[0].publicada, true);
    assert.ok(saved[0].publicadaEn);
    assert.equal((await patch({ publicada: false })).status, 200);
    assert.equal(saved[1].publicadaEn, undefined);
    const failed = await fetch(base);
    assert.equal(failed.status, 500);
    assert.deepEqual(await failed.json(), { error: 'Error interno al procesar la noticia.' });
  } finally {
    console.error = originalError;
    server.close();
    Noticia.findById = originalFindById;
    User.findById = originalUserFindById;
    Noticia.find = originalFind;
  }
});

test('el endpoint /health responde sin autenticación y desde cualquier origen', async () => {
  // Valores ficticios: el servidor completo exige estas variables al cargar.
  for (const [key, value] of Object.entries({ DATABASE_URL: 'mongodb://127.0.0.1:1/prueba', CLOUDINARY_CLOUD_NAME: 'demo', CLOUDINARY_API_KEY: 'x', CLOUDINARY_API_SECRET: 'x', RESEND_API_KEY: 're_prueba' })) {
    process.env[key] = process.env[key] || value;
  }
  const mongoose = require('mongoose');
  const originalConnect = mongoose.connect;
  mongoose.connect = async () => ({ connection: { host: 'prueba', port: 0 } });
  const app = require('../dist/server').default;
  const server = app.listen(0);
  const base = `http://127.0.0.1:${server.address().port}`;
  try {
    for (const path of ['/health', '/api/health']) {
      const response = await fetch(base + path, { headers: { origin: 'https://otro-sitio.example' } });
      assert.equal(response.status, 200);
      assert.equal(response.headers.get('access-control-allow-origin'), '*');
      assert.equal((await response.json()).status, 'ok');
    }
  } finally {
    server.close();
    mongoose.connect = originalConnect;
  }
});
