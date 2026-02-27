const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const { execSync } = require('child_process');
require('dotenv').config();

const { mongodbConn } = require('./database/dbConnection');

const app = express();

const HOST = process.env.HOST || '0.0.0.0';
const PORT = Number(process.env.PORT) || 3000;
const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  console.error('Missing MONGODB_URI in environment.');
  process.exit(1);
}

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

app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use(express.static(__dirname));

async function getCalculations() {
  return Calculation.find({}).sort({ createdAt: -1 }).lean();
}

function getNetworkIps() {
  if (process.platform !== 'win32') return [];
  try {
    const ipOutput = execSync('ipconfig', { encoding: 'utf8' });
    const ipMatches = ipOutput.match(/IPv4[^\n]*:\s*(\d+\.\d+\.\d+\.\d+)/g) || [];
    return ipMatches
      .map(match => match.match(/(\d+\.\d+\.\d+\.\d+)/))
      .filter(Boolean)
      .map(parts => parts[1])
      .filter(ip => !ip.startsWith('127.') && !ip.startsWith('169.254.'));
  } catch (error) {
    return [];
  }
}

app.get('/api/calculations', async (_req, res) => {
  try {
    const calculations = await getCalculations();
    return res.json({ calculations });
  } catch (error) {
    return res.status(500).json({ error: 'Error al leer los datos' });
  }
});

app.post('/api/calculations', async (req, res) => {
  const item = req.body;
  if (!item || typeof item !== 'object' || Array.isArray(item)) {
    return res.status(400).json({ error: 'Cuerpo inválido' });
  }

  try {
    const payload = { ...item, id: Number(item.id) || Date.now() };
    await Calculation.create(payload);
    const calculations = await getCalculations();
    return res.json({ calculations });
  } catch (error) {
    return res.status(500).json({ error: 'Error al guardar' });
  }
});

app.delete('/api/calculations/:id', async (req, res) => {
  const id = Number.parseInt(req.params.id, 10);
  if (Number.isNaN(id)) {
    return res.status(400).json({ error: 'ID inválido' });
  }

  try {
    await Calculation.deleteOne({ id });
    const calculations = await getCalculations();
    return res.json({ calculations });
  } catch (error) {
    return res.status(500).json({ error: 'Error al eliminar' });
  }
});

async function startServer() {
  try {
    await mongodbConn();
    app.listen(PORT, HOST, () => {
      console.log('\n========================================');
      console.log('Calculador de Intereses - Servidor iniciado');
      console.log('========================================');
      console.log(`Escuchando en: ${HOST}:${PORT}`);
      console.log(`Local:  http://localhost:${PORT}`);

      const ips = getNetworkIps();
      if (ips.length > 0) {
        console.log('\nAcceso desde la red:');
        ips.forEach(ip => console.log(`  http://${ip}:${PORT}`));
      }

      console.log('\n========================================\n');
    });
  } catch (error) {
    console.error('No se pudo iniciar el servidor.', error);
    process.exit(1);
  }
}

startServer();
