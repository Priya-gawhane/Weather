"use client";

import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Loader2, MapPin, Search, Sun, Moon } from "lucide-react";

type WeatherData = {
  temperature: number;
  windspeed: number;
  winddirection: number;
  is_day: number;
};

export default function WeatherDashboard() {
  const [city, setCity] = useState<string>("");
  const [weather, setWeather] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [darkMode, setDarkMode] = useState<boolean>(true);

  useEffect(() => {
    getCurrentLocationWeather();
  }, []);

  const getCurrentLocationWeather = () => {
    if (!navigator.geolocation) {
      setError("Geolocation not supported by this browser.");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        await fetchWeather(latitude, longitude);
      },
      () => setError("Unable to access your location."),
      { enableHighAccuracy: true }
    );
  };

  const fetchWeather = async (latitude: number, longitude: number) => {
    try {
      setLoading(true);
      setError("");
      setWeather(null);

      const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current_weather=true`;
      const res = await fetch(url);

      if (!res.ok) throw new Error("Network error");

      const data = await res.json();
      setWeather(data.current_weather);
    } catch (err) {
      setError("Failed to fetch weather data.");
    } finally {
      setLoading(false);
    }
  };

  const searchByCity = async () => {
    if (!city) return;
    try {
      setLoading(true);
      setError("");
      setWeather(null);

      const geoRes = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${city}`);
      const geoData = await geoRes.json();

      if (!geoData.results || geoData.results.length === 0) {
        setError("City not found.");
        return;
      }

      const { latitude, longitude } = geoData.results[0];
      await fetchWeather(latitude, longitude);
    } catch (err) {
      setError("Failed to find city.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`${darkMode ? "bg-gradient-to-b from-gray-900 to-black text-white" : "bg-gradient-to-b from-blue-100 to-white text-gray-900"} min-h-screen flex flex-col items-center justify-start p-6 transition-colors duration-300`}>
      <div className="w-full max-w-xl">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-3xl font-bold tracking-tight">Weather Dashboard</h1>
          <Button variant="ghost" size="icon" onClick={() => setDarkMode(!darkMode)}>
            {darkMode ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
          </Button>
        </div>

        <div className="flex gap-2 mb-4">
          <Input
            placeholder="Search city..."
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="flex-1"
          />
          <Button onClick={searchByCity} disabled={loading}>
            {loading ? <Loader2 className="animate-spin h-5 w-5" /> : <Search className="h-5 w-5" />}
          </Button>
          <Button variant="outline" className="text-black" onClick={getCurrentLocationWeather}>
            <MapPin className="h-5 w-5" />

          </Button>
        </div>

        {error && <p className="text-red-500 text-sm text-center mb-4">{error}</p>}

        {weather && (
          <div className={`rounded-2xl shadow-lg p-6 mt-4 text-center transition-all duration-300 ${darkMode ? "bg-gray-800/60" : "bg-white/80"}`}>
            <div className="flex justify-center mb-4">
              {weather.is_day ? (
                <Sun className="text-yellow-400 h-12 w-12" />
              ) : (
                <Moon className="text-blue-400 h-12 w-12" />
              )}
            </div>
            <h2 className="text-5xl font-semibold mb-2">{weather.temperature}°C</h2>
            <p className="text-sm opacity-80 mb-2">{weather.is_day ? "Daytime" : "Nighttime"}</p>
            <p className="text-sm">💨 {weather.windspeed} km/h | 🧭 {weather.winddirection}°</p>
          </div>
        )}
      </div>

      {/* SVG background illustration */}
      <svg className="absolute bottom-0 left-0 w-full h-40 opacity-20" viewBox="0 0 1440 320" xmlns="http://www.w3.org/2000/svg">
        <path
          fill={darkMode ? "#1e293b" : "#60a5fa"}
          fillOpacity="1"
          d="M0,160L80,165.3C160,171,320,181,480,165.3C640,149,800,107,960,122.7C1120,139,1280,213,1360,250.7L1440,288L1440,320L1360,320C1280,320,1120,320,960,320C800,320,640,320,480,320C320,320,160,320,80,320L0,320Z"
        ></path>
      </svg>
    </div>
  );
}