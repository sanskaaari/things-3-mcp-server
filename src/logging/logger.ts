import pino from 'pino';

const logger = pino({
  transport: {
    target: 'pino/file',
    options: {
      destination: './logs/app.json',
      mkdir: true,
    },
  },
});

export default logger;
