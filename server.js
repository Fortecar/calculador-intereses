const express = require('express');
const cors = require('cors');
const path = require('path');
const mongoose = require('mongoose');
require('dotenv').config();
const { mongodbConn } = require('./database/dbConnection');

const app = express();
const PORT = process.env.PORT;
const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error('Missing MONGODB_URI in environment.');
  process.exit(1);
}

app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use(express.static(__dirname));

const calculationSchema = new mongoose.Schema(
  {
    id: { type: Number, index: true },
    operador: String,
    ref: String,
    tipo: String,
    detalle: String,
    importe: String,
    interes: String,
    total: String,
    fechaComprobante: String
  },
  { timestamps: true }
);

const Calculation = mongoose.model('Calculation', calculationSchema);

app.get('/api/calculations', async (req, res) => {
  try {
    const calculations = await Calculation.find({})
      .sort({ createdAt: -1 })
      .lean();
    res.json({ calculations });
  } catch (e) {
    res.status(500).json({ error: 'Error al leer los datos' });
  }
});

app.post('/api/calculations', async (req, res) => {
  const item = req.body;
  if (!item || typeof item !== 'object') {
    return res.status(400).json({ error: 'Cuerpo inválido' });
  }
  try {
    const payload = { ...item, id: item.id || Date.now() };
    await Calculation.create(payload);
    const calculations = await Calculation.find({})
      .sort({ createdAt: -1 })
      .lean();
    res.json({ calculations });
  } catch (e) {
    res.status(500).json({ error: 'Error al guardar' });
  }
});

app.delete('/api/calculations/:id', async (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) return res.status(400).json({ error: 'ID inválido' });
  try {
    await Calculation.deleteOne({ id });
    const calculations = await Calculation.find({})
      .sort({ createdAt: -1 })
      .lean();
    res.json({ calculations });
  } catch (e) {
    res.status(500).json({ error: 'Error al eliminar' });
  }
});

const HOST = process.env.HOST || '0.0.0.0';
mongodbConn();

app.listen(PORT, HOST, () => {
  console.log('\n========================================');
  console.log('Calculador de Intereses - Servidor iniciado');
  console.log('========================================');
  console.log(`Escuchando en: ${HOST}:${PORT}`);
  console.log(`Local:  http://localhost:${PORT}`);
  if (process.platform === 'win32') {
    try {
      const { execSync } = require('child_process');
      const ipOutput = execSync('ipconfig', { encoding: 'utf8' });
      const ipMatches = ipOutput.match(/IPv4[^\n]*:\s*(\d+\.\d+\.\d+\.\d+)/g);
      if (ipMatches) {
        const ips = ipMatches
          .map(m => m.match(/(\d+\.\d+\.\d+\.\d+)/)[1])
          .filter(ip => !ip.startsWith('127.') && !ip.startsWith('169.254.'));
        if (ips.length > 0) {
          console.log('\nAcceso desde la red:');
          ips.forEach(ip => console.log(`  http://${ip}:${PORT}`));
        }
      }
    } catch (e) {}
  }
  console.log('\n========================================\n');
});
