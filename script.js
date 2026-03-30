let currentTempC = 0;
let unit = 'C';

const weatherIcons = {
  0: '☀️', 1: '🌤️', 2: '⛅', 3: '☁️',
  45: '🌫️', 48: '🌫️',
  51: '🌦️', 61: '🌧️', 63: '🌧️', 65: '🌧️',
  71: '🌨️', 73: '🌨️', 75: '❄️',
  80: '🌦️', 81: '🌧️', 82: '⛈️',
  95: '⛈️', 96: '⛈️', 99: '⛈️'
};

const weatherDesc = {
  0: 'Clear sky', 1: 'Mainly clear', 2: 'Partly cloudy', 3: 'Overcast',
  45: 'Foggy', 48: 'Icy fog',
  51: 'Light drizzle', 61: 'Light rain', 63: 'Moderate rain', 65: 'Heavy rain',
  71: 'Light snow', 73: 'Moderate snow', 75: 'Heavy snow',
  80: 'Light showers', 81: 'Showers', 82: 'Heavy showers',
  95: 'Thunderstorm', 96: 'Thunderstorm', 99: 'Heavy thunderstorm'
};

async function getWeather() {
  const city   = document.getElementById('cityInput').value.trim();
  const card   = document.getElementById('weatherCard');
  const errMsg = document.getElementById('errorMsg');
  const loader = document.getElementById('loadingBar');

  if (!city) return;

  card.style.display  = 'none';
  errMsg.style.display = 'none';
  loader.classList.add('active');

  try {
    const geoRes  = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${city}&count=1`);
    const geoData = await geoRes.json();

    if (!geoData.results) {
      errMsg.style.display = 'block';
      loader.classList.remove('active');
      return;
    }

    const { latitude, longitude, name, country } = geoData.results[0];

    const wRes  = await fetch(
      `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true&hourly=apparent_temperature`
    );
    const wData = await wRes.json();
    const w = wData.current_weather;

    currentTempC = w.temperature;
    const feelsC = wData.hourly.apparent_temperature[new Date().getHours()];

    document.getElementById('cityName').textContent    = `${name}, ${country}`;
    document.getElementById('weatherIcon').textContent = weatherIcons[w.weathercode] || '🌤️';
    document.getElementById('description').textContent = weatherDesc[w.weathercode] || 'Clear';
    document.getElementById('wind').textContent        = `${Math.round(w.windspeed)} km/h`;
    document.getElementById('winddir').textContent     = `${w.winddirection}°`;

    document.getElementById('feelslike').textContent =
      unit === 'C'
        ? `${Math.round(feelsC)}°C`
        : `${Math.round(feelsC * 9/5 + 32)}°F`;

    setUnit(unit);

    loader.classList.remove('active');
    card.style.display = 'block';

  } catch (e) {
    errMsg.style.display = 'block';
    loader.classList.remove('active');
  }
}

function setUnit(u) {
  unit = u;
  document.getElementById('btnC').classList.toggle('active', u === 'C');
  document.getElementById('btnF').classList.toggle('active', u === 'F');
  document.getElementById('temperature').textContent =
    u === 'C'
      ? `${Math.round(currentTempC)}°C`
      : `${Math.round(currentTempC * 9/5 + 32)}°F`;
}

document.getElementById('cityInput').addEventListener('keypress', e => {
  if (e.key === 'Enter') getWeather();
});