import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import router from './routes.js';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const port = process.env.PORT || 3001;

app.use(express.json());
app.use((req, _res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.originalUrl}`);
  next();
});
app.use('/api', router);
app.use('/api', (_req, res) => {
  res.status(404).json({
    success: false,
    error: {
      message: 'API endpoint not found',
      code: 'NOT_FOUND',
    },
    status: 404,
  });
});
app.use(express.static(path.join(__dirname, '../dist')));

app.use((err, _req, res, _next) => {
  res.status(500).json({ success: false, error: 'Internal Server Error' });
});

app.get('*', (_req, res) => {
  res.sendFile(path.join(__dirname, '../dist/index.html'));
});

app.listen(port, () => {
  console.log(`Server listening on http://localhost:${port}`);
});
