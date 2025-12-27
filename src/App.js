import React, { useState, useEffect } from 'react';
import { Cloud, CloudRain, Sun, Wind, Droplets, Eye, Gauge, Sunrise, Sunset, MapPin, Search, Calendar, TrendingUp, CloudSnow, CloudDrizzle, Zap, CloudFog, Thermometer, Umbrella, Activity } from 'lucide-react';

const WeatherApp = () => {
  const [city, setCity] = useState('Chennai');
  const [searchInput, setSearchInput] = useState('');
  const [weatherData, setWeatherData] = useState(null);
  const [forecast, setForecast] = useState([]);
  const [hourlyForecast, setHourlyForecast] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [unit, setUnit] = useState('metric');
  const [backgroundGradient, setBackgroundGradient] = useState('from-blue-400 via-blue-500 to-blue-600');
  const API_KEY = '82f607b73e4984e289a6f5b9f42cab06';

  const fetchWeatherByCoords = async (lat, lon) => {
  setLoading(true);
  try {
    const weatherRes = await fetch(
      `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=${unit}&appid=${API_KEY}`
    );
    const data = await weatherRes.json();
    fetchWeather(data.name); // This re-uses your existing fetch logic to get forecast
  } catch (err) {
    setError("Could not detect location.");
  }
};

 useEffect(() => {
  fetchWeather(city);
  // eslint-disable-next-line react-hooks/exhaustive-deps
}, [unit, city]);

useEffect(() => {
  if (navigator.geolocation) {
    navigator.geolocation.getCurrentPosition(
      (position) => {
        fetchWeatherByCoords(position.coords.latitude, position.coords.longitude);
      },
      () => {
        fetchWeather(city); // Fallback to default city if user denies location
      }
    );
  } else {
    fetchWeather(city);
  }
  // eslint-disable-next-line react-hooks/exhaustive-deps
}, [unit]);

  const getBackgroundGradient = (weatherMain, hour) => {
    const isNight = hour < 6 || hour > 19;
    
    switch(weatherMain?.toLowerCase()) {
      case 'clear':
        return isNight 
          ? 'from-indigo-900 via-purple-900 to-pink-900'
          : 'from-blue-400 via-cyan-400 to-blue-500';
      case 'clouds':
        return isNight
          ? 'from-gray-800 via-gray-700 to-slate-800'
          : 'from-gray-400 via-gray-500 to-gray-600';
      case 'rain':
      case 'drizzle':
        return 'from-slate-700 via-slate-600 to-blue-900';
      case 'thunderstorm':
        return 'from-gray-900 via-purple-900 to-indigo-900';
      case 'snow':
        return 'from-blue-200 via-blue-300 to-cyan-300';
      case 'mist':
      case 'fog':
        return 'from-gray-500 via-slate-400 to-gray-500';
      default:
        return 'from-blue-400 via-blue-500 to-blue-600';
    }
  };

  const fetchWeather = async (cityName) => {
    setLoading(true);
    setError('');
    
    try {
      const weatherRes = await fetch(
        `https://api.openweathermap.org/data/2.5/weather?q=${cityName}&units=${unit}&appid=${API_KEY}`
      );
      
      if (!weatherRes.ok) throw new Error('City not found');
      
      const weather = await weatherRes.json();
      setWeatherData(weather);
      
      const currentHour = new Date().getHours();
      const gradient = getBackgroundGradient(weather.weather[0].main, currentHour);
      setBackgroundGradient(gradient);

      const forecastRes = await fetch(
        `https://api.openweathermap.org/data/2.5/forecast?q=${cityName}&units=${unit}&appid=${API_KEY}`
      );
      
      const forecastData = await forecastRes.json();
      
      const hourly = forecastData.list.slice(0, 8);
      setHourlyForecast(hourly);
      
      const dailyForecasts = forecastData.list.filter(item => 
        item.dt_txt.includes('12:00:00')
      ).slice(0, 5);
      
      setForecast(dailyForecasts);
      setCity(cityName);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    if (searchInput.trim()) {
      fetchWeather(searchInput);
      setSearchInput('');
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const getWeatherIcon = (weatherMain, size = 48) => {
    const iconProps = { size, className: "drop-shadow-lg" };
    switch(weatherMain?.toLowerCase()) {
      case 'clear': return <Sun {...iconProps} className="text-yellow-300 drop-shadow-lg animate-pulse" />;
      case 'clouds': return <Cloud {...iconProps} className="text-gray-200 drop-shadow-lg" />;
      case 'rain': return <CloudRain {...iconProps} className="text-blue-300 drop-shadow-lg" />;
      case 'drizzle': return <CloudDrizzle {...iconProps} className="text-blue-200 drop-shadow-lg" />;
      case 'thunderstorm': return <Zap {...iconProps} className="text-yellow-400 drop-shadow-lg" />;
      case 'snow': return <CloudSnow {...iconProps} className="text-blue-100 drop-shadow-lg" />;
      case 'mist':
      case 'fog':
      case 'haze': return <CloudFog {...iconProps} className="text-gray-300 drop-shadow-lg" />;
      default: return <Cloud {...iconProps} className="text-white drop-shadow-lg" />;
    }
  };

  const formatTime = (timestamp) => {
    return new Date(timestamp * 1000).toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const formatHour = (timestamp) => {
    return new Date(timestamp * 1000).toLocaleTimeString('en-US', {
      hour: 'numeric'
    });
  };

  const formatDate = (timestamp) => {
    return new Date(timestamp * 1000).toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric'
    });
  };

  const formatDay = (timestamp) => {
    return new Date(timestamp * 1000).toLocaleDateString('en-US', {
      weekday: 'short'
    });
  };

  const tempUnit = unit === 'metric' ? '°C' : '°F';
  const speedUnit = unit === 'metric' ? 'm/s' : 'mph';

  if (!API_KEY || API_KEY === 'YOUR_API_KEY_HERE') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-600 via-pink-500 to-red-500 p-8 flex items-center justify-center">
        <div className="bg-white/10 backdrop-blur-xl rounded-3xl p-8 max-w-2xl border border-white/20 shadow-2xl">
          <div className="flex items-center justify-center mb-6">
            <Sun size={64} className="text-yellow-300 animate-pulse" />
          </div>
          <h2 className="text-3xl font-bold text-white mb-6 text-center">Setup Required</h2>
          <div className="text-white space-y-4">
            <p className="text-lg">To use this weather app, you need an API key from OpenWeatherMap:</p>
            <div className="bg-white/10 rounded-2xl p-6 space-y-3">
              <div className="flex items-start gap-3">
                <div className="bg-white/20 rounded-full w-8 h-8 flex items-center justify-center flex-shrink-0 mt-0.5">1</div>
                <p>Go to <a href="https://openweathermap.org/api" target="_blank" rel="noopener noreferrer" className="underline font-semibold hover:text-yellow-300 transition">openweathermap.org/api</a></p>
              </div>
              <div className="flex items-start gap-3">
                <div className="bg-white/20 rounded-full w-8 h-8 flex items-center justify-center flex-shrink-0 mt-0.5">2</div>
                <p>Sign up for a free account</p>
              </div>
              <div className="flex items-start gap-3">
                <div className="bg-white/20 rounded-full w-8 h-8 flex items-center justify-center flex-shrink-0 mt-0.5">3</div>
                <p>Get your API key from the dashboard</p>
              </div>
              <div className="flex items-start gap-3">
                <div className="bg-white/20 rounded-full w-8 h-8 flex items-center justify-center flex-shrink-0 mt-0.5">4</div>
                <p>Replace 'YOUR_API_KEY_HERE' in the code with your actual API key</p>
              </div>
            </div>
            <p className="text-sm text-white/80 text-center mt-6 bg-white/10 rounded-xl p-4">
              💡 The free tier includes 1,000 API calls per day - perfect for personal use!
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen bg-gradient-to-br ${backgroundGradient} p-4 md:p-8 transition-all duration-1000`}>
      <div className="max-w-7xl mx-auto">
        {/* Header with Search */}
        <div className="bg-white/10 backdrop-blur-xl rounded-3xl p-6 mb-6 border border-white/20 shadow-2xl">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="bg-white/20 p-3 rounded-2xl">
                {getWeatherIcon(weatherData?.weather[0].main, 32)}
              </div>
              <div>
                <h1 className="text-3xl md:text-4xl font-bold text-white">Weather</h1>
                <p className="text-white/70 text-sm">Real-time forecast & conditions</p>
              </div>
            </div>
            
            <div className="flex gap-2 w-full md:w-auto">
              <div className="flex-1 md:w-80 relative">
                <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-white/60" size={20} />
                <input
                  type="text"
                  value={searchInput}
                  onChange={(e) => setSearchInput(e.target.value)}
                  onKeyPress={handleKeyPress}
                  placeholder="Search city..."
                  className="w-full pl-12 pr-4 py-3 rounded-xl bg-white/20 backdrop-blur-md border border-white/30 text-white placeholder-white/50 focus:outline-none focus:ring-2 focus:ring-white/50 focus:bg-white/30 transition"
                />
              </div>
              <button
                onClick={handleSearch}
                className="px-6 py-3 bg-white/30 backdrop-blur-md rounded-xl text-white font-semibold hover:bg-white/40 transition border border-white/30 hover:scale-105 transform"
              >
                Search
              </button>
            </div>
          </div>

          {/* Unit Toggle */}
          <div className="flex justify-center mt-4">
            <div className="bg-white/20 backdrop-blur-md rounded-full p-1 flex gap-1 border border-white/30">
              <button
                onClick={() => setUnit('metric')}
                className={`px-6 py-2 rounded-full transition-all duration-300 ${unit === 'metric' ? 'bg-white text-blue-600 shadow-lg scale-105' : 'text-white hover:bg-white/10'}`}
              >
                °C
              </button>
              <button
                onClick={() => setUnit('imperial')}
                className={`px-6 py-2 rounded-full transition-all duration-300 ${unit === 'imperial' ? 'bg-white text-blue-600 shadow-lg scale-105' : 'text-white hover:bg-white/10'}`}
              >
                °F
              </button>
            </div>
          </div>
        </div>

        {error && (
          <div className="bg-red-500/20 backdrop-blur-xl border border-red-300/50 text-white p-4 rounded-2xl mb-6 text-center shadow-xl animate-pulse">
            <span className="font-semibold">⚠️ {error}</span>
          </div>
        )}

        {loading && (
          <div className="text-center text-white text-xl flex flex-col items-center gap-4">
            <div className="animate-spin">
              <Cloud size={64} />
            </div>
            <p className="font-semibold">Loading weather data...</p>
          </div>
        )}

        {!loading && weatherData && (
          <>
            {/* Main Weather Display */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
              {/* Current Weather - Large Card */}
              <div className="lg:col-span-2 bg-white/10 backdrop-blur-xl rounded-3xl p-8 border border-white/20 shadow-2xl hover:shadow-3xl transition-all duration-300 hover:scale-[1.02]">
                <div className="flex items-start justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <MapPin className="text-white" size={28} />
                    <div>
                      <h2 className="text-4xl font-bold text-white">{weatherData.name}</h2>
                      <p className="text-white/70 text-lg">{weatherData.sys.country}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <Calendar size={20} className="inline mr-2 text-white/70" />
                    <span className="text-white/70">{formatDate(weatherData.dt)}</span>
                  </div>
                </div>

                <div className="flex flex-col md:flex-row items-center justify-between gap-8">
                  <div className="flex items-center gap-8">
                    <div className="transform hover:scale-110 transition-transform duration-300">
                      {getWeatherIcon(weatherData.weather[0].main, 120)}
                    </div>
                    <div>
                      <div className="text-8xl font-bold text-white mb-2 tracking-tight">
                        {Math.round(weatherData.main.temp)}{tempUnit}
                      </div>
                      <div className="text-2xl text-white/90 capitalize font-medium mb-1">
                        {weatherData.weather[0].description}
                      </div>
                      <div className="text-white/70 text-lg flex items-center gap-2">
                        <Thermometer size={20} />
                        Feels like {Math.round(weatherData.main.feels_like)}{tempUnit}
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-6">
                    <div className="bg-white/10 rounded-2xl p-4 backdrop-blur-sm border border-white/20">
                      <TrendingUp size={24} className="text-red-300 mb-2" />
                      <div className="text-white/70 text-sm">High</div>
                      <div className="text-2xl font-bold text-white">{Math.round(weatherData.main.temp_max)}{tempUnit}</div>
                    </div>
                    <div className="bg-white/10 rounded-2xl p-4 backdrop-blur-sm border border-white/20">
                      <TrendingUp size={24} className="rotate-180 text-blue-300 mb-2" />
                      <div className="text-white/70 text-sm">Low</div>
                      <div className="text-2xl font-bold text-white">{Math.round(weatherData.main.temp_min)}{tempUnit}</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Sun Times - Vertical Card */}
              <div className="space-y-4">
                <div className="bg-gradient-to-br from-orange-400/20 to-yellow-400/20 backdrop-blur-xl rounded-3xl p-6 border border-white/20 shadow-2xl hover:scale-105 transition-all duration-300">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="bg-orange-500/30 p-4 rounded-2xl">
                      <Sunrise className="text-yellow-200" size={40} />
                    </div>
                    <div>
                      <div className="text-white/80 text-sm font-medium">Sunrise</div>
                      <div className="text-white text-3xl font-bold">{formatTime(weatherData.sys.sunrise)}</div>
                    </div>
                  </div>
                  <div className="bg-white/10 h-1 rounded-full"></div>
                </div>

                <div className="bg-gradient-to-br from-purple-400/20 to-pink-400/20 backdrop-blur-xl rounded-3xl p-6 border border-white/20 shadow-2xl hover:scale-105 transition-all duration-300">
                  <div className="flex items-center gap-4 mb-4">
                    <div className="bg-purple-500/30 p-4 rounded-2xl">
                      <Sunset className="text-orange-300" size={40} />
                    </div>
                    <div>
                      <div className="text-white/80 text-sm font-medium">Sunset</div>
                      <div className="text-white text-3xl font-bold">{formatTime(weatherData.sys.sunset)}</div>
                    </div>
                  </div>
                  <div className="bg-white/10 h-1 rounded-full"></div>
                </div>
              </div>
            </div>

            {/* Hourly Forecast */}
            <div className="bg-white/10 backdrop-blur-xl rounded-3xl p-6 mb-6 border border-white/20 shadow-2xl">
              <h3 className="text-2xl font-bold text-white mb-4 flex items-center gap-2">
                <Activity size={28} />
                Hourly Forecast
              </h3>
              <div className="flex overflow-x-auto gap-4 pb-2 scrollbar-hide">
                {hourlyForecast.map((hour, idx) => (
                  <div key={idx} className="bg-white/10 rounded-2xl p-4 min-w-[120px] text-center backdrop-blur-sm border border-white/20 hover:bg-white/20 transition-all hover:scale-105 transform">
                    <div className="text-white/80 text-sm font-medium mb-2">
                      {formatHour(hour.dt)}
                    </div>
                    <div className="flex justify-center mb-2">
                      {getWeatherIcon(hour.weather[0].main, 36)}
                    </div>
                    <div className="text-white font-bold text-xl mb-1">
                      {Math.round(hour.main.temp)}{tempUnit}
                    </div>
                    <div className="text-white/60 text-xs flex items-center justify-center gap-1">
                      <Umbrella size={12} />
                      {hour.pop ? Math.round(hour.pop * 100) : 0}%
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Weather Details Grid */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <div className="bg-gradient-to-br from-blue-400/20 to-cyan-400/20 backdrop-blur-xl rounded-2xl p-6 border border-white/20 shadow-xl hover:scale-105 transition-all duration-300">
                <Wind className="text-white mb-3" size={36} />
                <div className="text-white/70 text-sm font-medium">Wind Speed</div>
                <div className="text-white text-3xl font-bold">{weatherData.wind.speed}</div>
                <div className="text-white/60 text-sm">{speedUnit}</div>
              </div>

              <div className="bg-gradient-to-br from-blue-500/20 to-indigo-500/20 backdrop-blur-xl rounded-2xl p-6 border border-white/20 shadow-xl hover:scale-105 transition-all duration-300">
                <Droplets className="text-white mb-3" size={36} />
                <div className="text-white/70 text-sm font-medium">Humidity</div>
                <div className="text-white text-3xl font-bold">{weatherData.main.humidity}</div>
                <div className="text-white/60 text-sm">percent</div>
              </div>

              <div className="bg-gradient-to-br from-purple-400/20 to-pink-400/20 backdrop-blur-xl rounded-2xl p-6 border border-white/20 shadow-xl hover:scale-105 transition-all duration-300">
                <Eye className="text-white mb-3" size={36} />
                <div className="text-white/70 text-sm font-medium">Visibility</div>
                <div className="text-white text-3xl font-bold">{(weatherData.visibility / 1000).toFixed(1)}</div>
                <div className="text-white/60 text-sm">km</div>
              </div>

              <div className="bg-gradient-to-br from-orange-400/20 to-red-400/20 backdrop-blur-xl rounded-2xl p-6 border border-white/20 shadow-xl hover:scale-105 transition-all duration-300">
                <Gauge className="text-white mb-3" size={36} />
                <div className="text-white/70 text-sm font-medium">Pressure</div>
                <div className="text-white text-3xl font-bold">{weatherData.main.pressure}</div>
                <div className="text-white/60 text-sm">hPa</div>
              </div>
            </div>

            {/* 5-Day Forecast */}
            <div className="bg-white/10 backdrop-blur-xl rounded-3xl p-6 border border-white/20 shadow-2xl">
              <h3 className="text-2xl font-bold text-white mb-6 flex items-center gap-2">
                <Calendar size={28} />
                5-Day Forecast
              </h3>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                {forecast.map((day, idx) => (
                  <div key={idx} className="bg-white/10 rounded-2xl p-5 text-center backdrop-blur-sm border border-white/20 hover:bg-white/20 transition-all hover:scale-105 transform">
                    <div className="text-white font-bold text-lg mb-3">
                      {formatDay(day.dt)}
                    </div>
                    <div className="flex justify-center mb-3">
                      {getWeatherIcon(day.weather[0].main, 48)}
                    </div>
                    <div className="text-white font-bold text-2xl mb-2">
                      {Math.round(day.main.temp)}{tempUnit}
                    </div>
                    <div className="text-white/70 text-sm capitalize mb-2">
                      {day.weather[0].description}
                    </div>
                    <div className="flex items-center justify-center gap-1 text-white/60 text-xs">
                      <Droplets size={14} />
                      {day.main.humidity}%
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </>
        )}
      </div>

      <style jsx>{`
        .scrollbar-hide::-webkit-scrollbar {
          display: none;
        }
        .scrollbar-hide {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </div>
  );
};

export default WeatherApp;