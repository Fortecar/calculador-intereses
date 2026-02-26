const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3005;
const DATA_FILE = path.join(__dirname, 'data', 'intereses.json');

let lastWrite = Promise.resolve();

app.use(cors());
app.use(express.json({ limit: '1mb' }));
app.use(express.static(__dirname));

function readData() {
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf8');
    return JSON.parse(raw);
  } catch (e) {
    return { calculations: [] };
  }
}

function writeData(data) {
  const dir = path.dirname(DATA_FILE);
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
}

function runMutated(fn) {
  return new Promise((resolve, reject) => {
    lastWrite = lastWrite
      .then(() => {
        try {
          resolve(fn());
        } catch (e) {
          reject(e);
        }
      })
      .catch(reject);
  });
}

app.get('/api/calculations', (req, res) => {
  try {
    const data = readData();
    res.json(data);
  } catch (e) {
    res.status(500).json({ error: 'Error al leer los datos' });
  }
});

app.post('/api/calculations', (req, res) => {
  const item = req.body;
  if (!item || typeof item !== 'object') {
    return res.status(400).json({ error: 'Cuerpo inválido' });
  }
  runMutated(() => {
    const data = readData();
    const calculations = Array.isArray(data.calculations) ? data.calculations : [];
    item.id = item.id || Date.now();
    calculations.unshift(item);
    data.calculations = calculations;
    writeData(data);
    return { calculations };
  })
    .then(data => res.json(data))
    .catch(() => res.status(500).json({ error: 'Error al guardar' }));
});

app.delete('/api/calculations/:id', (req, res) => {
  const id = parseInt(req.params.id, 10);
  if (isNaN(id)) return res.status(400).json({ error: 'ID inválido' });
  runMutated(() => {
    const data = readData();
    const calculations = Array.isArray(data.calculations) ? data.calculations : [];
    data.calculations = calculations.filter(c => c.id !== id);
    writeData(data);
    return { calculations: data.calculations };
  })
    .then(data => res.json(data))
    .catch(() => res.status(500).json({ error: 'Error al eliminar' }));
});

const HOST = process.env.HOST || '0.0.0.0';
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
        const ips = ipMatches.map(m => m.match(/(\d+\.\d+\.\d+\.\d+)/)[1])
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
