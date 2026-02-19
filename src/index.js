require('dotenv').config();

const express = require('express');
const cors = require('cors');
const morgan = require('morgan');

const weatherRoutes = require('./routes/weatherRoutes');

const app = express();
const port = Number(process.env.PORT || 5000);

app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

app.get('/health', (_req, res) => {
  res.status(200).json({ status: 'ok', service: 'weather-api-proxy' });
});

app.use('/api/weather', weatherRoutes);

app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: {
      code: 'NOT_FOUND',
      message: `Route ${req.method} ${req.originalUrl} does not exist.`
    }
  });
});

app.use((err, _req, res, _next) => {
  const status = err.status || 500;

  res.status(status).json({
    success: false,
    error: {
      code: err.code || 'INTERNAL_SERVER_ERROR',
      message: err.message || 'Unexpected server error.'
    }
  });
});

app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});