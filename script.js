const apiKey = '0b162199b006e955da40f5c2553c9aae'; // Replace with your OpenWeatherMap API key

function getWeatherEmoji(main) {
  switch(main.toLowerCase()) {
    case 'clear': return '☀️';
    case 'clouds': return '☁️';
    case 'rain': return '🌧️';
    case 'drizzle': return '🌦️';
    case 'thunderstorm': return '⛈️';
    case 'snow': return '❄️';
    case 'mist':
    case 'smoke':
    case 'haze':
    case 'fog':
    case 'dust':
    case 'sand':
    case 'ash':
    case 'squall':
    case 'tornado':
      return '🌫️';
    default: return '';
  }
}

function getWeather() {
  const city = document.getElementById('cityInput').value.trim();
  if (!city) return;

  const currentUrl = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`;
  const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}&units=metric`;

  // Current weather
  fetch(currentUrl)
    .then(res => res.json())
    .then(data => {
      document.getElementById('city').textContent = data.name;
      document.getElementById('datetime').textContent = new Date().toLocaleString();
      document.getElementById('temp').textContent = `${Math.round(data.main.temp)}°C`;

      const emoji = getWeatherEmoji(data.weather[0].main);
      document.getElementById('description').textContent = `${emoji} ${data.weather[0].description}`;

      document.getElementById('humidity').textContent = `${data.main.humidity}%`;
      document.getElementById('wind').textContent = `${data.wind.speed} km/h`;
      document.getElementById('feels_like').textContent = `${Math.round(data.main.feels_like)}°C`;
    })
    .catch(() => alert('City not found, please try again.'));

  // Forecast
  fetch(forecastUrl)
    .then(res => res.json())
    .then(data => {
      const forecastDiv = document.getElementById('forecast');
      forecastDiv.innerHTML = '';

      // Group forecast by day
      const daily = {};

      data.list.forEach(item => {
        const date = new Date(item.dt_txt);
        const day = date.toLocaleDateString('en-US', { weekday: 'short' });

        if (!daily[day]) {
          daily[day] = {
            temp_min: item.main.temp_min,
            temp_max: item.main.temp_max,
            main: item.weather[0].main
          };
        } else {
          daily[day].temp_min = Math.min(daily[day].temp_min, item.main.temp_min);
          daily[day].temp_max = Math.max(daily[day].temp_max, item.main.temp_max);
        }
      });

      Object.entries(daily).slice(0, 5).forEach(([day, values]) => {
        const emoji = getWeatherEmoji(values.main);
        const card = document.createElement('div');
        card.className = 'forecast-card';
        card.innerHTML = `
          <p><strong>${day}</strong></p>
          <p>${emoji}</p>
          <p>${Math.round(values.temp_max)}° / ${Math.round(values.temp_min)}°</p>
        `;
        forecastDiv.appendChild(card);
      });
    });
}
