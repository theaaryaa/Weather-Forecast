const axios = require('axios');
const { getCacheEntry, setCacheEntry } = require('../utils/cache');

const baseUrl = process.env.OPENWEATHER_BASE_URL || 'https://api.openweathermap.org/data/2.5';
const apiKey = process.env.OPENWEATHER_API_KEY;
const timeout = Number(process.env.REQUEST_TIMEOUT_MS || 7000);
const cacheEnabled = String(process.env.ENABLE_CACHE || 'true').toLowerCase() === 'true';
const cacheTtlMs = Number(process.env.CACHE_TTL_MS || 300000);

function normalizeCity(city) {
  return city.trim().toLowerCase();
}

function formatWeather(data) {
  return {
    city: data.name,
    country: data.sys.country,
    temperature: data.main.temp,
    feelsLike: data.main.feels_like,
    humidity: data.main.humidity,
    description: data.weather?.[0]?.description || 'No description',
    icon: data.weather?.[0]?.icon || null,
    windSpeed: data.wind.speed,
    updatedAt: new Date().toISOString()
  };
}

async function fetchWeatherByCity(city) {
  if (!apiKey) {
    const configError = new Error('Server is missing OPENWEATHER_API_KEY configuration.');
    configError.status = 500;
    configError.code = 'MISSING_API_KEY';
    throw configError;
  }

  const key = normalizeCity(city);
  if (cacheEnabled) {
    const cached = getCacheEntry(key, cacheTtlMs);
    if (cached.hit) {
      return {
        data: cached.value,
        meta: { fromCache: true, stale: false }
      };
    }
  }

  try {
    const response = await axios.get(`${baseUrl}/weather`, {
      params: {
        q: city,
        appid: apiKey,
        units: 'metric'
      },
      timeout
    });

    const formatted = formatWeather(response.data);

    if (cacheEnabled) {
      setCacheEntry(key, formatted);
    }

    return {
      data: formatted,
      meta: { fromCache: false, stale: false }
    };
  } catch (error) {
    if (error.response?.status === 404) {
      const notFoundError = new Error(`City \"${city}\" was not found.`);
      notFoundError.status = 404;
      notFoundError.code = 'CITY_NOT_FOUND';
      throw notFoundError;
    }

    if (cacheEnabled) {
      const stale = getCacheEntry(key, 0);
      if (stale.stale && stale.value) {
        return {
          data: stale.value,
          meta: {
            fromCache: true,
            stale: true,
            warning: 'Live weather service is unavailable. Showing last known data.'
          }
        };
      }
    }

    const serviceError = new Error('Weather service is currently unavailable. Please try again shortly.');
    serviceError.status = 502;
    serviceError.code = 'UPSTREAM_UNAVAILABLE';
    throw serviceError;
  }
}

module.exports = {
  fetchWeatherByCity
};