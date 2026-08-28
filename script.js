/* =========================================
   WEATHER NOW
   WEATHER FORECAST JAVASCRIPT
========================================= */


/* =========================================
   ELEMENTS
========================================= */

const cityInput =
    document.getElementById("cityInput");

const statusText =
    document.getElementById("status");

const loading =
    document.getElementById("loading");

const weatherContent =
    document.getElementById("weatherContent");


/* =========================================
   SEARCH WEATHER
========================================= */

async function searchWeather() {

    const city =
        cityInput.value.trim();


    /* Check empty input */

    if (city === "") {

        showError(
            "Please enter a city name."
        );

        return;

    }


    /* Show loading */

    showLoading();


    try {

        /*
         * STEP 1
         * Find city coordinates
         */

        const geoURL =
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;


        const geoResponse =
            await fetch(geoURL);


        if (!geoResponse.ok) {

            throw new Error(
                "Unable to find location."
            );

        }


        const geoData =
            await geoResponse.json();


        /*
         * Check city
         */

        if (
            !geoData.results ||
            geoData.results.length === 0
        ) {

            throw new Error(
                "City not found. Please check the spelling."
            );

        }


        /*
         * Get location information
         */

        const location =
            geoData.results[0];


        const latitude =
            location.latitude;


        const longitude =
            location.longitude;


        const cityName =
            location.name;


        const country =
            location.country || "";


        const admin =
            location.admin1 || "";


        /*
         * STEP 2
         * Get weather data
         */

        const weatherURL =
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,precipitation,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset&timezone=auto&forecast_days=7`;


        const weatherResponse =
            await fetch(weatherURL);


        if (!weatherResponse.ok) {

            throw new Error(
                "Weather data could not be loaded."
            );

        }


        const weatherData =
            await weatherResponse.json();


        /*
         * Display data
         */

        displayWeather(
            location,
            weatherData
        );


    } catch (error) {

        console.error(error);

        showError(
            error.message ||
            "Something went wrong."
        );

    }

}


/* =========================================
   DISPLAY WEATHER
========================================= */

function displayWeather(
    location,
    data
) {


    /*
     * Location
     */

    document.getElementById(
        "cityName"
    ).innerText =
        location.name;


    let locationText =
        location.country || "";


    if (location.admin1) {

        locationText +=
            " • " +
            location.admin1;

    }


    document.getElementById(
        "locationDetails"
    ).innerText =
        locationText;


    /*
     * Current weather
     */

    const current =
        data.current;


    /*
     * Temperature
     */

    document.getElementById(
        "temperature"
    ).innerText =
        Math.round(
            current.temperature_2m
        ) + "°C";


    /*
     * Feels like
     */

    document.getElementById(
        "feelsLike"
    ).innerText =
        Math.round(
            current.apparent_temperature
        ) + "°C";


    /*
     * Humidity
     */

    document.getElementById(
        "humidity"
    ).innerText =
        current.relative_humidity_2m +
        "%";


    /*
     * Wind
     */

    document.getElementById(
        "wind"
    ).innerText =
        Math.round(
            current.wind_speed_10m
        ) +
        " km/h";


    /*
     * Rain / precipitation
     */

    document.getElementById(
        "rain"
    ).innerText =
        current.precipitation +
        " mm";


    /*
     * Weather condition
     */

    const condition =
        getWeatherDescription(
            current.weather_code
        );


    document.getElementById(
        "condition"
    ).innerText =
        condition;


    /*
     * Weather icon
     */

    document.getElementById(
        "weatherIcon"
    ).innerText =
        getWeatherIcon(
            current.weather_code
        );


    /*
     * Sunrise
     */

    document.getElementById(
        "sunrise"
    ).innerText =
        formatTime(
            data.daily.sunrise[0]
        );


    /*
     * Sunset
     */

    document.getElementById(
        "sunset"
    ).innerText =
        formatTime(
            data.daily.sunset[0]
        );


    /*
     * 7 day forecast
     */

    displayForecast(
        data.daily
    );


    /*
     * Show weather content
     */

    weatherContent.style.display =
        "block";


    /*
     * Clear status
     */

    statusText.innerText = "";

}


/* =========================================
   7 DAY FORECAST
========================================= */

function displayForecast(
    daily
) {

    const forecast =
        document.getElementById(
            "forecast"
        );


    forecast.innerHTML = "";


    /*
     * Loop through 7 days
     */

    for (
        let i = 0;
        i < daily.time.length;
        i++
    ) {


        const date =
            new Date(
                daily.time[i] +
                "T12:00:00"
            );


        const dayName =
            i === 0
                ? "Today"
                : date.toLocaleDateString(
                    "en-US",
                    {
                        weekday: "short"
                    }
                );


        /*
         * Weather information
         */

        const weatherCode =
            daily.weather_code[i];


        const maxTemp =
            Math.round(
                daily.temperature_2m_max[i]
            );


        const minTemp =
            Math.round(
                daily.temperature_2m_min[i]
            );


        const rainChance =
            daily
                .precipitation_probability_max[i];


        /*
         * Create card
         */

        const card =
            document.createElement(
                "div"
            );


        card.className =
            "forecast-card";


        card.innerHTML = `

            <div class="day">
                ${dayName}
            </div>

            <div class="forecast-icon">
                ${getWeatherIcon(weatherCode)}
            </div>

            <div class="max">
                ${maxTemp}°C
            </div>

            <div class="min">
                ${minTemp}°C
            </div>

            <div class="rain">
                🌧️ ${rainChance}% rain
            </div>

        `;


        forecast.appendChild(card);

    }

}


/* =========================================
   WEATHER DESCRIPTION
========================================= */

function getWeatherDescription(
    code
) {

    const descriptions = {

        0:
            "Clear Sky",

        1:
            "Mainly Clear",

        2:
            "Partly Cloudy",

        3:
            "Overcast",

        45:
            "Foggy",

        48:
            "Rime Fog",

        51:
            "Light Drizzle",

        53:
            "Moderate Drizzle",

        55:
            "Heavy Drizzle",

        56:
            "Freezing Drizzle",

        57:
            "Heavy Freezing Drizzle",

        61:
            "Light Rain",

        63:
            "Moderate Rain",

        65:
            "Heavy Rain",

        66:
            "Freezing Rain",

        67:
            "Heavy Freezing Rain",

        71:
            "Light Snow",

        73:
            "Moderate Snow",

        75:
            "Heavy Snow",

        77:
            "Snow Grains",

        80:
            "Light Showers",

        81:
            "Moderate Showers",

        82:
            "Heavy Showers",

        85:
            "Light Snow Showers",

        86:
            "Heavy Snow Showers",

        95:
            "Thunderstorm",

        96:
            "Thunderstorm with Hail",

        99:
            "Heavy Thunderstorm"

    };


    return (
        descriptions[code] ||
        "Unknown Weather"
    );

}


/* =========================================
   WEATHER ICON
========================================= */

function getWeatherIcon(
    code
) {

    if (code === 0) {

        return "☀️";

    }


    if (
        code === 1 ||
        code === 2
    ) {

        return "🌤️";

    }


    if (code === 3) {

        return "☁️";

    }


    if (
        code === 45 ||
        code === 48
    ) {

        return "🌫️";

    }


    if (
        code >= 51 &&
        code <= 57
    ) {

        return "🌦️";

    }


    if (
        code >= 61 &&
        code <= 67
    ) {

        return "🌧️";

    }


    if (
        code >= 71 &&
        code <= 77
    ) {

        return "❄️";

    }


    if (
        code >= 80 &&
        code <= 82
    ) {

        return "🌦️";

    }


    if (
        code === 85 ||
        code === 86
    ) {

        return "🌨️";

    }


    if (
        code === 95 ||
        code === 96 ||
        code === 99
    ) {

        return "⛈️";

    }


    return "🌤️";

}


/* =========================================
   FORMAT TIME
========================================= */

function formatTime(
    dateTime
) {

    if (!dateTime) {

        return "--";

    }


    const date =
        new Date(dateTime);


    return date.toLocaleTimeString(
        "en-US",
        {
            hour: "numeric",
            minute: "2-digit"
        }
    );

}


/* =========================================
   LOADING
========================================= */

function showLoading() {

    loading.style.display =
        "block";


    weatherContent.style.display =
        "none";


    statusText.innerText = "";

}


/* =========================================
   ERROR
========================================= */

function showError(
    message
) {

    loading.style.display =
        "none";


    weatherContent.style.display =
        "none";


    statusText.innerText =
        message;


    statusText.className =
        "status error";

}


/* =========================================
   ENTER KEY SEARCH
========================================= */

cityInput.addEventListener(
    "keydown",
    function(event) {

        if (
            event.key === "Enter"
        ) {

            searchWeather();

        }

    }
);


/* =========================================
   DEFAULT CITY
========================================= */

window.addEventListener(
    "load",
    function() {

        cityInput.value =
            "Lahore";

        searchWeather();

    }
);