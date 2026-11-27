
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const message = document.getElementById("message");

async function getWeather() {
    const city = cityInput.value.trim();

    if (!city) {
        message.textContent = "Masukkan nama kota dulu ya ♡";
        return;
    }

    searchBtn.disabled = true;
    message.textContent = "Sedang mencari cuaca... ☁️";

    try {
        // Mencari koordinat kota
        const geoURL = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=id&format=json`;

        const geoResponse = await fetch(geoURL);
        if (!geoResponse.ok) throw new Error("Gagal mencari kota.");

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error("Kota tidak ditemukan. Coba lagi ya!");
        }

        const place = geoData.results[0];

        // Mengambil data cuaca
        const weatherURL = `https://api.open-meteo.com/v1/forecast?latitude=${place.latitude}&longitude=${place.longitude}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m&timezone=auto`;

        const weatherResponse = await fetch(weatherURL);
        if (!weatherResponse.ok) throw new Error("Gagal mengambil data cuaca.");

        const weatherData = await weatherResponse.json();
        const weather = weatherData.current;

        // Menentukan ikon dan deskripsi
        const conditions = {
            0: ["☀️", "Cerah"],
            1: ["🌤️", "Cerah berawan"],
            2: ["⛅", "Berawan sebagian"],
            3: ["☁️", "Berawan"],
            45: ["🌫️", "Berkabut"],
            48: ["🌫️", "Kabut tebal"],
            51: ["🌦️", "Gerimis ringan"],
            53: ["🌦️", "Gerimis"],
            55: ["🌧️", "Gerimis lebat"],
            61: ["🌧️", "Hujan ringan"],
            63: ["🌧️", "Hujan"],
            65: ["🌧️", "Hujan lebat"],
            80: ["🌦️", "Hujan lokal"],
            81: ["🌧️", "Hujan lokal"],
            82: ["⛈️", "Hujan sangat lebat"],
            95: ["⛈️", "Badai petir"],
            96: ["⛈️", "Badai petir dan hujan es"],
            99: ["⛈️", "Badai petir dan hujan es lebat"]
        };

        const condition = conditions[weather.weather_code] || ["🌈", "Kondisi lainnya"];

        // Menampilkan hasil
        document.getElementById("cityName").textContent =
            place.name + (place.country ? ", " + place.country : "");

        document.getElementById("weatherIcon").textContent = condition[0];

        document.getElementById("temperature").textContent =
            Math.round(weather.temperature_2m) + "°C";

        document.getElementById("description").textContent = condition[1];

        document.getElementById("humidity").textContent =
            weather.relative_humidity_2m + "%";

        document.getElementById("wind").textContent =
            weather.wind_speed_10m + " km/h";

        message.textContent = "Cuaca berhasil ditemukan! ♡";

    } catch (error) {
        message.textContent = error.message;
    } finally {
        searchBtn.disabled = false;
    }
}

searchBtn.addEventListener("click", getWeather);

cityInput.addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        getWeather();
    }
});
