// ==========================================================================
//  Weather App - Main JavaScript
// ==========================================================================

// API key for OpenWeatherMap (never commit this to public repos in production!)
const apiKey = "1b1909191c02dbd3f039fa4578dada2c";

// DOM element references
const searchInput = document.querySelector(".search input");
const searchBtn   = document.querySelector(".search button");
const tempEl      = document.querySelector(".temperture");
const cityEl      = document.querySelector(".city");
const humidityEl  = document.querySelector(".humidity");
const windEl      = document.querySelector(".wind");
const icon        = document.querySelector(".weather-logo");
const conditionEl = document.querySelector(".condition");
const forecastBox = document.querySelector(".forecast");
const card        = document.querySelector(".card");
const modeBtn     = document.querySelector(".mode-toggle");

// Toggle light/dark mode
modeBtn.onclick = () => {
    card.classList.toggle("dark");
    card.classList.toggle("light");
    
    // Switch icon between sun (light) and moon (dark)
    modeBtn.textContent = card.classList.contains("dark") ? "☀️" : "🌙";
};

// Fetch current weather data and update UI
async function getWeather(city) {
    try {
        const res = await fetch(
            `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`
        );
        
        if (!res.ok) throw new Error("City not found");
        
        const data = await res.json();

        // Update main weather display
        tempEl.textContent     = Math.round(data.main.temp) + "°C";
        cityEl.textContent     = data.name;
        humidityEl.textContent = data.main.humidity + "%";
        windEl.textContent     = data.wind.speed + " km/h";
        conditionEl.textContent = data.weather[0].main;

        // Set weather icon
        setIcon(data.weather[0].main);

        // Load 5-day forecast
        getForecast(city);
    } catch (error) {
        alert("Error: " + error.message);
    }
}

// Fetch 5-day forecast (using 3-hour intervals → every 8th item = daily)
async function getForecast(city) {
    try {
        const res = await fetch(
            `https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}&units=metric`
        );
        
        if (!res.ok) return;
        
        const data = await res.json();
        forecastBox.innerHTML = ""; // Clear previous forecast

        // Show next 5 days (one sample per day ≈ every 8 entries)
        for (let i = 0; i < 5; i++) {
            const day = data.list[i * 8];
            if (!day) break;

            const date = new Date(day.dt_txt).toLocaleDateString("en-US", {
                weekday: "short"
            });

            const box = document.createElement("div");
            box.innerHTML = `
                <p><strong>${date}</strong></p>
                <p>${Math.round(day.main.temp_min)}° / ${Math.round(day.main.temp_max)}°</p>
                <p>${day.weather[0].main}</p>
            `;
            forecastBox.appendChild(box);
        }
    } catch (error) {
        console.error("Forecast fetch failed:", error);
    }
}

// Set appropriate weather icon based on condition
function setIcon(type) {
    switch (type) {
        case "Clear":      icon.src = "sun.png";    break;
        case "Clouds":     icon.src = "clouds.png"; break;
        case "Rain":       icon.src = "rain.png";   break;
        case "Snow":       icon.src = "snow.png";   break;
        default:           icon.src = "mist.png";   break;
    }
}

// Search button click handler
searchBtn.onclick = () => {
    const city = searchInput.value.trim();
    if (city) {
        getWeather(city);
        searchInput.value = ""; // Optional: clear input after search
    }
};

// Load default city on page load
getWeather("New York");