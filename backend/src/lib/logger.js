import pino from 'pino';

const isDev = process.env.NODE_ENV !== 'production';
const level = process.env.LOG_LEVEL || (isDev ? 'debug' : 'info');

const logger = pino({
  level,
  ...(isDev ? {
    transport: {
      target: 'pino-pretty',
      options: { colorize: true, translateTime: 'HH:MM:ss' }
    }
  } : {}),
  redact: ['req.headers.authorization', 'req.headers.cookie', 'body.password', 'req.body.password']
});

export function requestLogger(req, res, next) {
  const start = Date.now();
  res.on('finish', () => {
    const ms = Date.now() - start;
    const lvl = res.statusCode >= 500 ? 'error' : res.statusCode >= 400 ? 'warn' : 'info';
    logger[lvl]({ req: { method: req.method, url: req.originalUrl }, res: { statusCode: res.statusCode, ms } });
  });
  next();
}

export default logger;
