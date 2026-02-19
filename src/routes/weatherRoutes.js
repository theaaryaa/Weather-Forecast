const express = require('express');
const { fetchWeatherByCity } = require('../services/weatherService');

const router = express.Router();

router.get('/', async (req, res, next) => {
  try {
    const city = req.query.city;

    if (!city || typeof city !== 'string' || !city.trim()) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_CITY',
          message: 'Query parameter \"city\" is required.'
        }
      });
    }

    const payload = await fetchWeatherByCity(city.trim());

    return res.status(200).json({
      success: true,
      data: payload.data,
      meta: payload.meta
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;