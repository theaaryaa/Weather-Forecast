import { useMemo, useState } from 'react';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000';

function App() {
  const [city, setCity] = useState('');
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [warning, setWarning] = useState('');

  const iconUrl = useMemo(() => {
    if (!weather?.icon) return null;
    return `https://openweathermap.org/img/wn/${weather.icon}@2x.png`;
  }, [weather]);

  async function handleSubmit(event) {
    event.preventDefault();
    const trimmed = city.trim();

    if (!trimmed) {
      setError('Please enter a city name.');
      setWarning('');
      setWeather(null);
      return;
    }

    setLoading(true);
    setError('');
    setWarning('');

    try {
      const response = await fetch(`${API_BASE_URL}/api/weather?city=${encodeURIComponent(trimmed)}`);
      const payload = await response.json();

      if (!response.ok || !payload.success) {
        throw new Error(payload?.error?.message || 'Unable to fetch weather right now.');
      }

      setWeather(payload.data);
      setWarning(payload.meta?.warning || '');
    } catch (fetchError) {
      setWeather(null);
      setWarning('');
      setError(fetchError.message || 'Unexpected error occurred.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="app-shell">
      <section className="weather-card">
        <h1>Weather Forecast</h1>
        <p className="subtitle">Live weather from OpenWeatherMap via secure backend proxy.</p>

        <form onSubmit={handleSubmit} className="search-row">
          <input
            type="text"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            placeholder="Enter city (e.g., New York)"
            aria-label="City"
          />
          <button type="submit" disabled={loading}>
            {loading ? 'Loading...' : 'Get Weather'}
          </button>
        </form>

        {error && <p className="message error">{error}</p>}
        {warning && <p className="message warning">{warning}</p>}

        {weather && (
          <article className="result">
            <header>
              <h2>
                {weather.city}, {weather.country}
              </h2>
              <p>{weather.description}</p>
            </header>

            <div className="details">
              {iconUrl && <img src={iconUrl} alt={weather.description} />}
              <ul>
                <li>Temperature: {Math.round(weather.temperature)}°C</li>
                <li>Feels like: {Math.round(weather.feelsLike)}°C</li>
                <li>Humidity: {weather.humidity}%</li>
                <li>Wind Speed: {weather.windSpeed} m/s</li>
                <li>Updated: {new Date(weather.updatedAt).toLocaleString()}</li>
              </ul>
            </div>
          </article>
        )}
      </section>
    </main>
  );
}

export default App;
