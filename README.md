# Calculador de intereses

Herramienta para calcular intereses por mora, recargo por tarjetas y depósitos bancarios. Las operaciones se guardan en el servidor y persisten entre sesiones.

## Requisitos

- Node.js (v14 o superior)

## Instalación

```bash
npm install
```

## Uso

```bash
npm start
```

Abre **http://localhost:3005** en el navegador.

## Funciones

- **Interés por mora**: cálculo con periodo de gracia de 7 días
- **Recargo por tarjetas**: tasa Axis configurable por cuotas
- **Depósito bancario**: recargo administrativo sobre el importe
- **Exportar a Excel**: descarga de la planilla en formato .xlsx

## Estructura del proyecto

- `index.html` - Interfaz web
- `server.js` - API REST (Express)
- `data/intereses.json` - Persistencia de operaciones
