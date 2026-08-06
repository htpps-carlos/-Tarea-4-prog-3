/**
 * utils/report.js
 *
 * Logger simple de la suite: imprime mensajes con timestamp por consola
 * y los persiste en /reports/logs/execution.log. También ofrece un
 * cronómetro para medir el tiempo de ejecución de cada prueba, cuyo
 * resultado se agrega al log (complementando la duración que ya reporta
 * Mochawesome por test).
 */

const fs = require('fs');
const path = require('path');

const LOG_DIR = path.resolve(__dirname, '..', 'reports', 'logs');
const LOG_FILE = path.join(LOG_DIR, 'execution.log');

function ensureLogDirExists() {
  if (!fs.existsSync(LOG_DIR)) {
    fs.mkdirSync(LOG_DIR, { recursive: true });
  }
}

function timestampNow() {
  return new Date().toISOString();
}

function writeLine(level, message) {
  ensureLogDirExists();
  const line = `[${timestampNow()}] [${level}] ${message}\n`;
  fs.appendFileSync(LOG_FILE, line, 'utf-8');
  const consoleMethod = level === 'ERROR' ? 'error' : 'log';
  // eslint-disable-next-line no-console
  console[consoleMethod](line.trim());
}

const Logger = {
  info(message) {
    writeLine('INFO', message);
  },
  success(message) {
    writeLine('PASS', message);
  },
  error(message) {
    writeLine('ERROR', message);
  },
  step(message) {
    writeLine('STEP', message);
  }
};

/**
 * Cronómetro reutilizable para medir la duración de una prueba o paso.
 * Uso:
 *   const timer = startTimer();
 *   ...
 *   const elapsedMs = timer.stop();
 */
function startTimer() {
  const start = process.hrtime.bigint();
  return {
    stop() {
      const end = process.hrtime.bigint();
      const elapsedMs = Number(end - start) / 1_000_000;
      return Math.round(elapsedMs);
    }
  };
}

module.exports = {
  Logger,
  startTimer,
  LOG_FILE
};
