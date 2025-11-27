import { useState } from "react";
import axios from "axios";

export default function Weather() {
  const [city, setCity] = useState("");
  const [weather, setWeather] = useState(null);
  const [error, setError] = useState("");

  const API_KEY = "e78ebfa834152f1a4a7586b0f78fb457";

  async function getWeather(searchCity) {
    const queryCity = searchCity || city; // use provided city or current input
    if (!queryCity) return;

    try {
      setError("");
      setWeather(null);

      const response = await axios.get(
        `https://api.openweathermap.org/data/2.5/weather?q=${queryCity}&appid=${API_KEY}`
      );

      const data = response.data;

      if (!data || data.cod === "404") {
        setError("City not found");
        return;
      }

      // ---- Calculate Accurate Local Date & Time ----
      const utcTime = new Date().getTime() + new Date().getTimezoneOffset() * 60000;
      const localTime = utcTime + data.timezone * 1000;
      const localDateObj = new Date(localTime);

      const formattedDate = localDateObj.toLocaleDateString("en-IN", {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
      });

      const formattedTime = localDateObj.toLocaleTimeString("en-IN", {
        hour: "2-digit",
        minute: "2-digit",
        second: "2-digit",
        hour12: true,
      });

      data.localDate = formattedDate;
      data.localTime = formattedTime;

      setWeather(data);
    } catch (err) {
      if (err.response && err.response.status === 404) {
        setError("City not found");
      } else {
        setError("Unable to fetch weather");
      }
      console.error(err);
    }
  }

  // Reset the UI
  function handleBack() {
    setCity("");
    setWeather(null);
    setError("");
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-gradient-to-r from-blue-400 via-purple-500 to-pink-500 p-6">
      <h2 className="text-5xl font-bold text-white mb-6 shadow-lg p-4 rounded-lg bg-black/30">
        Weather Report
      </h2>

      {!weather && (
        <div className="flex flex-col sm:flex-row gap-4 mb-6 w-full max-w-md">
          <input
            type="text"
            placeholder="Enter city name"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="flex-1 p-4 rounded-lg border-2 border-white/70 focus:outline-none focus:border-yellow-300 text-black text-lg"
          />

          <button
            onClick={() => getWeather()}
            className="bg-yellow-400 hover:bg-yellow-500 text-black font-bold px-6 py-4 rounded-lg transition text-lg"
          >
            Search
          </button>
        </div>
      )}

      {error && (
        <p className="text-red-600 font-semibold mb-4 bg-white/30 p-3 rounded text-lg">{error}</p>
      )}

      {weather && (
        <div className="weather-card bg-white/90 backdrop-blur-md shadow-xl rounded-2xl p-8 w-full max-w-md text-center text-black text-lg">
          <h3 className="text-4xl font-bold mb-3">{weather.name}</h3>

          <p className="mb-2">
            <strong>Date:</strong> {weather.localDate}
          </p>

          <p className="mb-2">
            <strong>Local Time:</strong> {weather.localTime}
          </p>

          <p className="mb-2">
            <strong>Temperature:</strong>{" "}
            {(weather.main.temp - 273.15).toFixed(2)}°C
          </p>

          <p className="mb-4 capitalize">
            <strong>Weather:</strong> {weather.weather[0].description}
          </p>

          <div className="flex justify-center gap-4 mt-4">
            <button
              onClick={() => getWeather(weather.name)}
              className="bg-green-400 hover:bg-green-500 text-black font-bold px-6 py-3 rounded-lg transition text-lg"
            >
              Refresh
            </button>

            <button
              onClick={handleBack}
              className="bg-red-400 hover:bg-red-500 text-black font-bold px-6 py-3 rounded-lg transition text-lg"
            >
              Back
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
