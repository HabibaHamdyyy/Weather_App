import { useState, useEffect } from "react";
import DaysDropdown from "./DaysDropdown";


export default function App() {
  const [city, setCity] = useState("");
  const [selectedCity, setSelectedCity] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [weather, setWeather] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [days, setDays] = useState(3);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [unit, setUnit] = useState("c");
  const [autoRefresh, setAutoRefresh] = useState(false);

  const API_KEY = "c00e451ac6ea48a3b2b193333250709";

  const fetchWeather = async (cityName, daysCount) => {
    setLoading(true);
    setError("");
    try {
      const res = await fetch(
        `https://api.weatherapi.com/v1/forecast.json?key=${API_KEY}&q=${cityName}&days=${daysCount}`
      );
      if (!res.ok) throw new Error("City not found");
      const data = await res.json();
      if (data.error) throw new Error(data.error.message);

      setWeather(data);
      setForecast(data.forecast.forecastday);
    } catch (err) {
      setError(err.message);
      setWeather(null);
      setForecast([]);
    } finally {
      setLoading(false);
    }
  };

  // Auto detect location on first load
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const lat = position.coords.latitude;
          const lon = position.coords.longitude;
          fetchWeather(`${lat},${lon}`, days);
        },
        (err) => {
          console.warn("Geolocation denied or failed:", err.message);
        }
      );
    }
  }, []);

  // Auto refresh when enabled
  useEffect(() => {
    if (!autoRefresh || !selectedCity) return;
    const id = setInterval(() => {
      fetchWeather(selectedCity, days);
    }, 5 * 60 * 1000);
    return () => clearInterval(id);
  }, [autoRefresh, selectedCity, days]);

  const handleInputChange = async (e) => {
    const value = e.target.value;
    setCity(value);

    if (value.length > 0) {
      try {
        const res = await fetch(
          `https://api.weatherapi.com/v1/search.json?key=${API_KEY}&q=${value}`
        );
        const data = await res.json();
        setSuggestions(data);
      } catch (error) {
        console.error("Error fetching city suggestions:", error);
      }
    } else {
      setSuggestions([]);
    }
  };

  const handleSuggestionClick = (cityName) => {
    setCity(cityName);
    setSelectedCity(cityName);
    setSuggestions([]);
    fetchWeather(cityName, days);
  };

  const handleSearch = (e) => {
    e.preventDefault();
    if (city.trim() !== "") {
      setSelectedCity(city);
      setSuggestions([]);
      fetchWeather(city, days);
    }
  };

  const handleDaysChange = (d) => {
    setDays(d);
    if (selectedCity) {
      fetchWeather(selectedCity, d);
    }
  };

  const getBackgroundClass = (weather) => {
    if (!weather) return "from-blue-500 to-indigo-700";
    const isDay = weather.current.is_day === 1;
    const condition = weather.current.condition.text.toLowerCase();

    if (condition.includes("rain")) {
      return isDay ? "from-blue-400 to-blue-700" : "from-gray-800 to-black";
    }
    if (condition.includes("cloud") || condition.includes("overcast")) {
      return isDay ? "from-gray-300 to-gray-600" : "from-gray-700 to-black";
    }
    if (condition.includes("snow")) {
      return isDay ? "from-blue-100 to-blue-400" : "from-gray-600 to-gray-900";
    }
    if (condition.includes("thunder") || condition.includes("storm")) {
      return isDay ? "from-purple-600 to-indigo-800" : "from-purple-900 to-black";
    }
    if (condition.includes("mist") || condition.includes("fog") || condition.includes("haze")) {
      return isDay ? "from-gray-200 to-gray-500" : "from-gray-700 to-gray-900";
    }
    if (condition.includes("sun") || condition.includes("clear")) {
      return isDay ? "from-yellow-300 to-blue-500" : "from-indigo-900 to-black";
    }
    return isDay ? "from-green-400 to-blue-500" : "from-gray-900 to-black";
  };

  return (

    <div
      className={`min-h-screen text-white flex flex-col items-center p-4 sm:p-6 transition-colors duration-500
    ${!weather ? "bg-[#47BBE1]" : `bg-gradient-to-br ${getBackgroundClass(weather)}`}
  `}
    >

      {/* Search Bar */}
      <div className="w-full max-w-xl relative mb-6 sm:mb-8">
        <div className="w-full text-center mb-2 text-white/90">
          <span className="text-sm sm:text-base">{(() => { const hour = new Date().getHours(); const g = hour < 12 ? "Good morning" : hour < 18 ? "Good afternoon" : "Good evening"; return selectedCity ? `${g}! Here's the latest for ${selectedCity}.` : `${g}! Search for a city to get started.`; })()}</span>
        </div>
        <form
          onSubmit={handleSearch}
          className="flex flex-col sm:flex-row gap-2 bg-white/20 backdrop-blur-lg rounded-2xl p-3 shadow-lg"
        >
          <input
            type="text"
            placeholder="🔍 Search for a city..."
            value={city}
            onChange={handleInputChange}
            className="flex-1 p-3 rounded-xl bg-transparent text-white placeholder-white/70 focus:outline-none text-base sm:text-lg"
          />
          <button
            type="submit"
            className="p-3 rounded-xl font-semibold 
               shadow-lg hover:scale-105 transition flex items-center justify-center w-full sm:w-auto"
          >
            Search
          </button>
        </form>
        <div className="mt-2 flex flex-col sm:flex-row gap-2 sm:items-center sm:justify-between text-sm text-white/90">
          <div className="inline-flex items-center gap-2">
            <span className={`px-3 py-1 rounded-lg cursor-pointer ${unit === "c" ? "bg-white/30" : "bg-white/10"}`} onClick={() => setUnit("c")}>
              °C
            </span>
            <span className={`px-3 py-1 rounded-lg cursor-pointer ${unit === "f" ? "bg-white/30" : "bg-white/10"}`} onClick={() => setUnit("f")}>
              °F
            </span>
          </div>
          <label className="inline-flex items-center gap-2 cursor-pointer">
            <input type="checkbox" className="accent-white" checked={autoRefresh} onChange={(e) => setAutoRefresh(e.target.checked)} />
            <span>Auto refresh every 5 min</span>
          </label>
        </div>

        {/* Suggestions */}
        {suggestions.length > 0 && (
          <ul className="absolute mt-2 w-full rounded-2xl shadow-2xl z-10 max-h-64 sm:max-h-60 overflow-y-auto 
                         bg-white/20 backdrop-blur-lg text-white border border-white/10">
            {suggestions.map((s, i) => (
              <li
                key={i}
                onClick={() => handleSuggestionClick(s.name)}
                className="p-3 cursor-pointer hover:bg-white/30 transition rounded-xl text-base sm:text-lg"
              >
                <span className="font-semibold">{s.name}</span>
                {s.country ? <span className="opacity-80"> ({s.country})</span> : ""}
              </li>
            ))}
          </ul>
        )}
      </div>

      {/* Current Weather */}
      {loading ? (
        <div className="flex flex-col items-center px-2">
          <div className="w-12 h-12 border-4 border-white border-t-transparent rounded-full animate-spin"></div>
          <p className="mt-4">Loading weather...</p>
        </div>
      ) : error ? (
        <p className="text-red-300 text-lg">{error}</p>
      ) : weather ? (
        <div className="bg-white/20 backdrop-blur-lg p-5 sm:p-6 rounded-3xl shadow-2xl w-full max-w-lg text-center">
          <h2 className="text-2xl sm:text-3xl font-bold">
            {weather.location.name}, {weather.location.country}
          </h2>
          <p className="text-5xl sm:text-6xl font-extrabold mt-4">
            {unit === "c" ? `${weather.current.temp_c}°C` : `${weather.current.temp_f}°F`}
          </p>
          <p className="capitalize text-lg sm:text-xl mt-2">
            {weather.current.condition.text}
          </p>
          <img
            src={weather.current.condition.icon}
            alt={weather.current.condition.text}
            className="mx-auto mt-4 w-16 sm:w-20"
          />
          <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 text-left text-sm sm:text-base">
            <p>💧 Humidity: {weather.current.humidity}%</p>
            <p>🌧 Precipitation: {weather.current.precip_mm} mm</p>
            <p>🌡 Feels like: {unit === "c" ? `${weather.current.feelslike_c}°C` : `${weather.current.feelslike_f}°F`}</p>
            <p>💨 Wind: {weather.current.wind_kph} kph</p>
          </div>
        </div>
      ) : (
        <div className="flex-1 flex items-center justify-center w-full">
          <div className="bg-white/20 backdrop-blur-lg p-6 rounded-3xl shadow-2xl text-center max-w-md animate-fadeIn ">
            <h3 className="text-2xl sm:text-3xl font-bold tracking-wide drop-shadow-lg">
              Find the Weather Anywhere 🌍
            </h3>
            <p className="mt-3 text-white/80 text-lg sm:text-xl">
              Start by searching for your city above
            </p>
          </div>
        </div>

      )}

      {/* Forecast */}
      {forecast.length > 0 && (
        <div className="max-w-6xl w-full mt-8 sm:mt-10 px-1 sm:px-0">
          <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-3 sm:gap-0 mb-4 sm:mb-6">
            <h2 className="text-2xl font-bold">Forecast</h2>
            <DaysDropdown days={days} onChange={handleDaysChange} />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-6">
            {forecast.map((day, i) => (
              <div
                key={i}
                className="bg-white/20 backdrop-blur-lg rounded-2xl p-5 text-center shadow-lg 
                 hover:scale-105 transition transform duration-300 ease-out opacity-0 animate-fadeIn"
                style={{ animationDelay: `${i * 0.2}s` }}
              >
                <p className="font-semibold">{day.date}</p>
                <img
                  src={day.day.condition.icon}
                  alt={day.day.condition.text}
                  className="mx-auto w-16 my-2"
                />
                <p className="text-lg font-semibold">{unit === "c" ? `${day.day.avgtemp_c}°C` : `${day.day.avgtemp_f}°F`}</p>
                <p className="text-sm">{day.day.condition.text}</p>
                <p className="text-cyan-200 text-sm mt-2">
                  💧 {day.day.daily_chance_of_rain}% rain
                </p>
              </div>
            ))}
          </div>

        </div>
      )}
    </div>
  );
}
