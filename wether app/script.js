const apiKey = "01b3fe0caf114b08a96f6a3bb81edc2a";
const weatherCard = document.getElementById("weatherCard");
const loader = document.getElementById("loader");
const forecastDiv = document.getElementById("forecast");

// Search by city
async function getWeather() {
    const city = document.getElementById("cityInput").value;
    if (!city) return alert("Enter city name");

    showLoader(true);

    try {
        // Current weather
        const res = await fetch(`https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`);
        const data = await res.json();

        if (data.cod !== 200) throw new Error(data.message || "City not found");

        displayWeather(data);

        // 5-day forecast
        await getForecast(city);

    } catch (err) {
        alert("Error: " + err.message);
        showLoader(false);
    }
}

// Auto location
function getLocationWeather() {
    if (!navigator.geolocation) return alert("Geolocation not supported");
    showLoader(true);

    navigator.geolocation.getCurrentPosition(async pos => {
        const { latitude, longitude } = pos.coords;

        try {
            // Current weather
            const res = await fetch(`https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&appid=${apiKey}&units=metric`);
            const data = await res.json();
            displayWeather(data);

            // Forecast
            await getForecastByCoords(latitude, longitude);

        } catch (err) {
            alert("Error: " + err.message);
        } finally {
            showLoader(false);
        }

    }, err => {
        alert("Location denied");
        showLoader(false);
    });
}

// Display current weather
function displayWeather(data) {
    weatherCard.classList.remove("hidden");
    document.getElementById("city").innerText = data.name;
    document.getElementById("temp").innerText = Math.round(data.main.temp) + "°C";
    document.getElementById("desc").innerText = data.weather[0].description;
    document.getElementById("humidity").innerText = data.main.humidity + "%";
    document.getElementById("wind").innerText = data.wind.speed + " km/h";
    document.getElementById("feels").innerText = Math.round(data.main.feels_like) + "°C";
    document.getElementById("icon").src = `https://openweathermap.org/img/wn/${data.weather[0].icon}@4x.png`;
}

// Get 5-day forecast by city name
async function getForecast(city) {
    const res = await fetch(`https://api.openweathermap.org/data/2.5/forecast?q=${city}&appid=${apiKey}&units=metric`);
    const data = await res.json();

    if (data.cod !== "200") throw new Error("Forecast data not available");

    displayForecast(data);
}

// Get 5-day forecast by coordinates (for location)
async function getForecastByCoords(lat, lon) {
    const res = await fetch(`https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${apiKey}&units=metric`);
    const data = await res.json();

    if (data.cod !== "200") throw new Error("Forecast data not available");

    displayForecast(data);
}

// Display forecast cards (pick one per day)
function displayForecast(data) {
    forecastDiv.innerHTML = "";

    // OpenWeather gives forecast every 3 hours → pick first entry of each day
    const daily = {};
    data.list.forEach(item => {
        const date = new Date(item.dt * 1000);
        const day = date.toLocaleDateString('en-US', { weekday: 'short', month:'short', day:'numeric' });
        if (!daily[day]) daily[day] = item;
    });

    Object.keys(daily).forEach(day => {
        const item = daily[day];
        const card = document.createElement("div");
        card.className = "forecast-card";
        card.innerHTML = `
            <p>${day}</p>
            <img src="https://openweathermap.org/img/wn/${item.weather[0].icon}@2x.png">
            <p>${Math.round(item.main.temp)}°C</p>
        `;
        forecastDiv.appendChild(card);
    });

    showLoader(false);
}

// Loader toggle
function showLoader(show) {
    loader.classList.toggle("hidden", !show);
}