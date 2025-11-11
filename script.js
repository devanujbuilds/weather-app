document.addEventListener("DOMContentLoaded", () => {
  const API_KEY = "2108a2abacf75bf42a8981726b725fa4";
  const CURRENT_URL =
    "https://api.openweathermap.org/data/2.5/weather?units=metric";
  const FORECAST_URL =
    "https://api.openweathermap.org/data/2.5/forecast?units=metric";

  // DOM refs
  const body = document.body;
  const themeToggle = document.getElementById("themeToggle");
  const cityInput = document.getElementById("search");
  const searchBtn = document.getElementById("searchBtn");
  const loading = document.getElementById("loading");
  const errorBox = document.getElementById("error");
  const errorMsg = document.getElementById("errorMsg");
  const weatherInfo = document.getElementById("weather-info");
  const cityName = document.getElementById("cityName");
  const dateEl = document.getElementById("date");
  const weatherIcon = document.getElementById("weatherIcon");
  const temperature = document.getElementById("temperature");
  const description = document.getElementById("description");
  const humidity = document.getElementById("humidity");
  const windSpeed = document.getElementById("windSpeed");
  const feelsLike = document.getElementById("feelsLike");
  const pressure = document.getElementById("pressure");
  const visibility = document.getElementById("visibility");
  const minmax = document.getElementById("minmax");
  const sunrise = document.getElementById("sunrise");
  const sunset = document.getElementById("sunset");
  const hourlyWrap = document.getElementById("hourly");
  const forecastCards = document.getElementById("forecastCards");

  // Helpers
  const showLoading = () => {
    loading.classList.remove("hidden");
    errorBox.classList.add("hidden");
    weatherInfo.classList.add("hidden");
  };
  const hideLoading = () => loading.classList.add("hidden");
  const showError = (msg) => {
    errorMsg.textContent = msg;
    errorBox.classList.remove("hidden");
    weatherInfo.classList.add("hidden");
    hideLoading();
  };
  const showWeather = () => {
    weatherInfo.classList.remove("hidden");
    errorBox.classList.add("hidden");
    hideLoading();
  };
  const kmFromMeters = (m) => (m / 1000).toFixed(1);

  const fmtTime = (ts) =>
    new Date(ts * 1000).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  const fmtDateLong = () =>
    new Date().toLocaleDateString(undefined, {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
    });

  const setBackgroundByWeather = (main) => {
    body.classList.remove(
      "weather-clear",
      "weather-clouds",
      "weather-rain",
      "weather-snow",
      "weather-thunder",
      "precip"
    );
    const k = (main || "").toLowerCase();
    if (k.includes("clear")) body.classList.add("weather-clear");
    else if (k.includes("cloud")) body.classList.add("weather-clouds");
    else if (k.includes("rain") || k.includes("drizzle")) {
      body.classList.add("weather-rain", "precip");
    } else if (k.includes("snow")) {
      body.classList.add("weather-snow", "precip");
    } else if (k.includes("thunder")) {
      body.classList.add("weather-thunder");
    } else body.classList.add("weather-clouds");
  };

  // Theme
  const savedTheme = localStorage.getItem("theme") || "dark";
  if (savedTheme === "light") body.classList.add("light");
  themeToggle.addEventListener("click", () => {
    body.classList.toggle("light");
    localStorage.setItem(
      "theme",
      body.classList.contains("light") ? "light" : "dark"
    );
  });

  // Fetchers
  async function fetchCurrentByCity(city) {
    showLoading();
    try {
      const url = `${CURRENT_URL}&q=${encodeURIComponent(
        city
      )}&appid=${API_KEY}`;
      const res = await fetch(url);
      if (!res.ok) {
        if (res.status === 404) throw new Error("City not found");
        if (res.status === 401) throw new Error("Invalid API key");
        throw new Error("Something went wrong");
      }
      return await res.json();
    } catch (e) {
      showError(e.message);
    }
  }
  async function fetchCurrentByCoords(lat, lon) {
    showLoading();
    try {
      const url = `${CURRENT_URL}&lat=${lat}&lon=${lon}&appid=${API_KEY}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error("Could not fetch current weather");
      return await res.json();
    } catch (e) {
      showError(e.message);
    }
  }
  async function fetchForecastByCity(city) {
    try {
      const url = `${FORECAST_URL}&q=${encodeURIComponent(
        city
      )}&appid=${API_KEY}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error("Could not fetch forecast");
      return await res.json();
    } catch (e) {
      console.error("Forecast error:", e);
    }
  }
  async function fetchForecastByCoords(lat, lon) {
    try {
      const url = `${FORECAST_URL}&lat=${lat}&lon=${lon}&appid=${API_KEY}`;
      const res = await fetch(url);
      if (!res.ok) throw new Error("Could not fetch forecast");
      return await res.json();
    } catch (e) {
      console.error("Forecast error:", e);
    }
  }

  // Renderers
  function renderCurrent(data) {
    const { name, sys, main, weather, wind, visibility: vis } = data;
    const w =
      weather && weather[0]
        ? weather[0]
        : { description: "-", icon: "01d", main: "Clear" };

    cityName.textContent = `${name || "—"}, ${sys?.country || ""}`;
    dateEl.textContent = fmtDateLong();
    description.textContent = w.description || "-";
    weatherIcon.src = `https://openweathermap.org/img/wn/${w.icon}@2x.png`;
    temperature.textContent = `${Math.round(main.temp)}°C`;
    humidity.textContent = `${main.humidity}%`;
    windSpeed.textContent = `${wind.speed.toFixed(1)} m/s`;
    feelsLike.textContent = `${Math.round(main.feels_like)}°C`;
    pressure.textContent = `${main.pressure} hPa`;
    visibility.textContent = `${kmFromMeters(vis || 0)} km`;
    minmax.textContent = `${Math.round(main.temp_min)}° / ${Math.round(
      main.temp_max
    )}°C`;
    sunrise.textContent = fmtTime(sys.sunrise);
    sunset.textContent = fmtTime(sys.sunset);

    setBackgroundByWeather(w.main || "");
    showWeather();
  }

  function renderHourly(list) {
    hourlyWrap.innerHTML = "";
    list.slice(0, 8).forEach((item) => {
      const hh = new Date(item.dt * 1000).toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      });
      const card = document.createElement("div");
      card.className = "hour-card";
      card.innerHTML = `
        <div class="h">${hh}</div>
        <img src="https://openweathermap.org/img/wn/${
          item.weather[0].icon
        }.png" alt="" />
        <div class="t">${Math.round(item.main.temp)}°C</div>
        <div class="h">${item.weather[0].main}</div>
      `;
      hourlyWrap.appendChild(card);
    });
  }

  function renderDaily(list) {
    forecastCards.innerHTML = "";
    const daily = list.filter((x) => x.dt_txt.includes("12:00:00")).slice(0, 5);
    daily.forEach((day) => {
      const dow = new Date(day.dt * 1000).toLocaleDateString(undefined, {
        weekday: "short",
      });
      const card = document.createElement("div");
      card.className = "forecast-card";
      card.innerHTML = `
        <p><strong>${dow}</strong></p>
        <img src="https://openweathermap.org/img/wn/${
          day.weather[0].icon
        }.png" alt="" />
        <p class="temp">${Math.round(day.main.temp)}°C</p>
        <p style="opacity:.8">${day.weather[0].main}</p>
      `;
      forecastCards.appendChild(card);
    });
  }

  // Flow
  async function loadCity(city) {
    if (!city) return;
    const current = await fetchCurrentByCity(city);
    if (current) {
      renderCurrent(current);
      localStorage.setItem("lastCity", city);
      const forecast = await fetchForecastByCity(city);
      if (forecast?.list) {
        renderHourly(forecast.list);
        renderDaily(forecast.list);
      }
    }
  }

  async function loadCoords(lat, lon) {
    const current = await fetchCurrentByCoords(lat, lon);
    if (current) {
      renderCurrent(current);
      const forecast = await fetchForecastByCoords(lat, lon);
      if (forecast?.list) {
        renderHourly(forecast.list);
        renderDaily(forecast.list);
      }
    }
  }

  // Interactions
  searchBtn.addEventListener("click", () => {
    const city = cityInput.value.trim();
    if (!city) return showError("Please enter a city name");
    loadCity(city);
  });
  cityInput.addEventListener("keydown", (e) => {
    if (e.key === "Enter") searchBtn.click();
  });

  // Initial load: geolocation -> last city -> Delhi
  const last = localStorage.getItem("lastCity");
  if ("geolocation" in navigator) {
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        loadCoords(latitude, longitude);
      },
      (err) => {
        if (last) {
          cityInput.value = last;
          loadCity(last);
        } else {
          cityInput.value = "Delhi";
          loadCity("Delhi");
        }
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 600000 }
    );
  } else {
    if (last) {
      cityInput.value = last;
      loadCity(last);
    } else {
      cityInput.value = "Delhi";
      loadCity("Delhi");
    }
  }
});
