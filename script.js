const API_KEY = "2108a2abacf75bf42a8981726b725fa4";
const BASE_URL = "https://api.openweathermap.org/data/2.5/weather?units=metric&q=";

// Get DOM elements
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const loading = document.getElementById("loading");
const error = document.getElementById("error");
const errorMsg = document.getElementById("errorMsg");
const weatherData = document.getElementById("weatherData");

// Current weather elements
const cityName = document.getElementById("cityName");
const date = document.getElementById("date");
const weatherIcon = document.getElementById("weatherIcon");
const temperature = document.getElementById("temperature");
const description = document.getElementById("description");
const humidity = document.getElementById("humidity");
const windSpeed = document.getElementById("windSpeed");
const feelsLike = document.getElementById("feelsLike");
const forecastCards = document.getElementById("forecastCards");

async function fetchWeatherData(city) {
    const response = await fetch(`${BASE_URL}/weather?q=${city}&appid=${API_KEY}`);
    if (!response.ok) {
        throw new Error("City not found");
    }
    const data = await response.json();
    return data;
}

