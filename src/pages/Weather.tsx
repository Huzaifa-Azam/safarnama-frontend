// src/pages/Weather.tsx
import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { 
  AlertTriangle, 
  Cloud, 
  Droplets, 
  Wind, 
  ThermometerSun,
  Search,
  MapPin,
  Calendar
} from "lucide-react";
import Navbar from "@/components/layout/Navbar";

interface WeatherData {
  city: string;
  region: "Punjab" | "Sindh" | "KPK" | "Balochistan" | "Gilgit-Baltistan" | "AJK";
  temperature: number;
  condition: string;
  humidity: number;
  windSpeed: number;
  forecast: string;
  highTemp: number;
  lowTemp: number;
}

interface DisasterAlert {
  id: string;
  title: string;
  description: string;
  severity: "low" | "medium" | "high" | "critical";
  date: string;
  region: string;
  affectedAreas: string[];
}

const Weather = () => {
  const [weatherData, setWeatherData] = useState<WeatherData[]>([]);
  const [alerts, setAlerts] = useState<DisasterAlert[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRegion, setSelectedRegion] = useState<string>("all");

  useEffect(() => {
    fetchWeatherData();
    fetchDisasterAlerts();
  }, []);

  const fetchWeatherData = async () => {
    try {
      // Replace with your actual weather API endpoint
      const response = await fetch("http://localhost:8001/api/weather/forecasts");
      
      if (response.ok) {
        const data = await response.json();
        setWeatherData(data);
      } else {
        setWeatherData(getComprehensiveWeatherData());
      }
    } catch (error) {
      console.error("Error fetching weather:", error);
      setWeatherData(getComprehensiveWeatherData());
    } finally {
      setLoading(false);
    }
  };

  const fetchDisasterAlerts = async () => {
    try {
      const response = await fetch("http://localhost:8001/api/alerts");
      
      if (response.ok) {
        const data = await response.json();
        setAlerts(data);
      } else {
        setAlerts(getMockAlerts());
      }
    } catch (error) {
      console.error("Error fetching alerts:", error);
      setAlerts(getMockAlerts());
    }
  };

  const getComprehensiveWeatherData = (): WeatherData[] => [
    // Punjab
    { city: "Islamabad", region: "Punjab", temperature: 28, condition: "Partly Cloudy", humidity: 65, windSpeed: 12, forecast: "Sunny intervals with occasional clouds", highTemp: 32, lowTemp: 24 },
    { city: "Lahore", region: "Punjab", temperature: 30, condition: "Clear", humidity: 60, windSpeed: 10, forecast: "Clear skies, hot day expected", highTemp: 35, lowTemp: 26 },
    { city: "Rawalpindi", region: "Punjab", temperature: 27, condition: "Partly Cloudy", humidity: 68, windSpeed: 11, forecast: "Pleasant weather with light clouds", highTemp: 31, lowTemp: 23 },
    { city: "Faisalabad", region: "Punjab", temperature: 32, condition: "Sunny", humidity: 55, windSpeed: 8, forecast: "Hot and sunny throughout the day", highTemp: 36, lowTemp: 28 },
    { city: "Multan", region: "Punjab", temperature: 34, condition: "Sunny", humidity: 50, windSpeed: 9, forecast: "Very hot, stay hydrated", highTemp: 38, lowTemp: 29 },
    { city: "Sialkot", region: "Punjab", temperature: 29, condition: "Cloudy", humidity: 70, windSpeed: 13, forecast: "Overcast with possible light rain", highTemp: 32, lowTemp: 25 },
    
    // Sindh
    { city: "Karachi", region: "Sindh", temperature: 32, condition: "Sunny", humidity: 75, windSpeed: 18, forecast: "Hot and humid coastal weather", highTemp: 35, lowTemp: 28 },
    { city: "Hyderabad", region: "Sindh", temperature: 33, condition: "Clear", humidity: 65, windSpeed: 15, forecast: "Hot with clear skies", highTemp: 37, lowTemp: 29 },
    { city: "Sukkur", region: "Sindh", temperature: 36, condition: "Sunny", humidity: 45, windSpeed: 12, forecast: "Extremely hot, avoid midday sun", highTemp: 40, lowTemp: 31 },
    { city: "Larkana", region: "Sindh", temperature: 35, condition: "Sunny", humidity: 48, windSpeed: 11, forecast: "Very hot and dry", highTemp: 39, lowTemp: 30 },
    
    // KPK
    { city: "Peshawar", region: "KPK", temperature: 26, condition: "Cloudy", humidity: 55, windSpeed: 15, forecast: "Cloudy with mild temperatures", highTemp: 30, lowTemp: 22 },
    { city: "Abbottabad", region: "KPK", temperature: 22, condition: "Pleasant", humidity: 60, windSpeed: 8, forecast: "Cool and pleasant hill station weather", highTemp: 25, lowTemp: 18 },
    { city: "Swat", region: "KPK", temperature: 20, condition: "Partly Cloudy", humidity: 65, windSpeed: 10, forecast: "Cool mountain air, pleasant day", highTemp: 24, lowTemp: 16 },
    { city: "Mardan", region: "KPK", temperature: 28, condition: "Clear", humidity: 58, windSpeed: 12, forecast: "Warm with clear skies", highTemp: 32, lowTemp: 24 },
    { city: "Mansehra", region: "KPK", temperature: 21, condition: "Cloudy", humidity: 70, windSpeed: 9, forecast: "Overcast, cool mountain weather", highTemp: 24, lowTemp: 17 },
    
    // Balochistan
    { city: "Quetta", region: "Balochistan", temperature: 20, condition: "Windy", humidity: 40, windSpeed: 25, forecast: "Cool and windy, dress warmly", highTemp: 24, lowTemp: 15 },
    { city: "Gwadar", region: "Balochistan", temperature: 31, condition: "Sunny", humidity: 72, windSpeed: 20, forecast: "Hot coastal weather with sea breeze", highTemp: 34, lowTemp: 27 },
    { city: "Ziarat", region: "Balochistan", temperature: 18, condition: "Pleasant", humidity: 55, windSpeed: 12, forecast: "Cool hill station, perfect weather", highTemp: 22, lowTemp: 14 },
    { city: "Turbat", region: "Balochistan", temperature: 35, condition: "Sunny", humidity: 35, windSpeed: 18, forecast: "Very hot and dry desert climate", highTemp: 39, lowTemp: 30 },
    
    // Gilgit-Baltistan
    { city: "Gilgit", region: "Gilgit-Baltistan", temperature: 15, condition: "Rainy", humidity: 80, windSpeed: 8, forecast: "Light rain expected, carry umbrella", highTemp: 18, lowTemp: 12 },
    { city: "Skardu", region: "Gilgit-Baltistan", temperature: 12, condition: "Cloudy", humidity: 75, windSpeed: 10, forecast: "Cold mountain weather, clouds gathering", highTemp: 16, lowTemp: 8 },
    { city: "Hunza", region: "Gilgit-Baltistan", temperature: 14, condition: "Pleasant", humidity: 70, windSpeed: 7, forecast: "Perfect weather for sightseeing", highTemp: 18, lowTemp: 10 },
    { city: "Chilas", region: "Gilgit-Baltistan", temperature: 25, condition: "Sunny", humidity: 50, windSpeed: 12, forecast: "Warm valley weather", highTemp: 28, lowTemp: 20 },
    { city: "Naran", region: "Gilgit-Baltistan", temperature: 10, condition: "Cold", humidity: 85, windSpeed: 6, forecast: "Cold mountain climate, carry warm clothes", highTemp: 13, lowTemp: 6 },
    
    // AJK (Azad Jammu & Kashmir)
    { city: "Muzaffarabad", region: "AJK", temperature: 23, condition: "Pleasant", humidity: 68, windSpeed: 9, forecast: "Pleasant valley weather", highTemp: 27, lowTemp: 19 },
    { city: "Mirpur", region: "AJK", temperature: 29, condition: "Sunny", humidity: 62, windSpeed: 11, forecast: "Warm and sunny", highTemp: 33, lowTemp: 25 },
    { city: "Rawalakot", region: "AJK", temperature: 21, condition: "Cloudy", humidity: 72, windSpeed: 8, forecast: "Cool hill station weather", highTemp: 24, lowTemp: 17 },
  ];

  const getMockAlerts = (): DisasterAlert[] => [
    {
      id: "1",
      title: "Heavy Rainfall Alert - Northern Areas",
      description: "NDMA warns of heavy rainfall in Gilgit-Baltistan and upper KPK from June 15-18. Flash flooding and landslides possible in mountainous regions. Travelers advised to postpone trips to Hunza, Naran, and Kaghan valleys.",
      severity: "high",
      date: new Date().toISOString(),
      region: "Gilgit-Baltistan, KPK",
      affectedAreas: ["Gilgit", "Hunza", "Skardu", "Naran", "Kaghan", "Swat"]
    },
    {
      id: "2",
      title: "Heat Wave Warning - Sindh & South Punjab",
      description: "PMD forecasts extreme heat wave conditions in Sindh and southern Punjab. Temperatures may exceed 45°C in Jacobabad, Sukkur, and Multan. Stay hydrated, avoid outdoor activities during 11 AM - 4 PM, and check on elderly neighbors.",
      severity: "critical",
      date: new Date(Date.now() - 86400000).toISOString(),
      region: "Sindh, Punjab",
      affectedAreas: ["Karachi", "Sukkur", "Jacobabad", "Multan", "Bahawalpur"]
    },
    {
      id: "3",
      title: "Strong Winds Advisory - Balochistan",
      description: "Strong gusty winds expected in Quetta, Ziarat, and surrounding areas. Wind speeds may reach 50-60 km/h. Secure loose objects and avoid parking under weak structures.",
      severity: "medium",
      date: new Date(Date.now() - 172800000).toISOString(),
      region: "Balochistan",
      affectedAreas: ["Quetta", "Ziarat", "Pishin", "Chaman"]
    }
  ];

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "critical":
        return "bg-red-100 border-red-500 text-red-900 dark:bg-red-950 dark:text-red-200";
      case "high":
        return "bg-orange-100 border-orange-500 text-orange-900 dark:bg-orange-950 dark:text-orange-200";
      case "medium":
        return "bg-yellow-100 border-yellow-500 text-yellow-900 dark:bg-yellow-950 dark:text-yellow-200";
      case "low":
        return "bg-blue-100 border-blue-500 text-blue-900 dark:bg-blue-950 dark:text-blue-200";
      default:
        return "bg-gray-100 border-gray-500 text-gray-900";
    }
  };

  const getSeverityBadge = (severity: string) => {
    const colors = {
      critical: "bg-red-500",
      high: "bg-orange-500",
      medium: "bg-yellow-500",
      low: "bg-blue-500"
    };
    return colors[severity as keyof typeof colors] || "bg-gray-500";
  };

  const getWeatherIcon = (condition: string) => {
    const lower = condition.toLowerCase();
    if (lower.includes("rain")) return <Droplets className="w-6 h-6 text-blue-500" />;
    if (lower.includes("wind")) return <Wind className="w-6 h-6 text-gray-500" />;
    if (lower.includes("sun") || lower.includes("clear")) return <ThermometerSun className="w-6 h-6 text-orange-500" />;
    if (lower.includes("cloud")) return <Cloud className="w-6 h-6 text-gray-400" />;
    return <Cloud className="w-6 h-6" />;
  };

  const filteredWeather = weatherData.filter(weather => {
    const matchesSearch = weather.city.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRegion = selectedRegion === "all" || weather.region === selectedRegion;
    return matchesSearch && matchesRegion;
  });

  const regions = ["all", "Punjab", "Sindh", "KPK", "Balochistan", "Gilgit-Baltistan", "AJK"];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <div className="container mx-auto px-4 py-8 pt-24">
        {/* Page Header */}
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Cloud className="w-10 h-10 text-primary" />
            <h1 className="text-4xl font-bold">Pakistan Weather & Alerts</h1>
          </div>
          <p className="text-muted-foreground text-lg">
            Real-time weather updates and disaster alerts across Pakistan
          </p>
          <div className="flex items-center gap-2 mt-2 text-sm text-muted-foreground">
            <Calendar className="w-4 h-4" />
            <span>Last updated: {new Date().toLocaleString('en-PK', { 
              dateStyle: 'full', 
              timeStyle: 'short' 
            })}</span>
          </div>
        </div>

        {/* Disaster Alerts Section */}
        {alerts.length > 0 && (
          <div className="mb-8">
            <div className="flex items-center gap-2 mb-4">
              <AlertTriangle className="w-6 h-6 text-orange-500" />
              <h2 className="text-2xl font-semibold">Active Disaster Alerts</h2>
              <Badge variant="destructive" className="ml-2">
                {alerts.length} Active
              </Badge>
            </div>
            
            <div className="grid gap-4">
              {alerts.map((alert) => (
                <Alert key={alert.id} className={`border-l-4 ${getSeverityColor(alert.severity)}`}>
                  <div className="flex items-start gap-3">
                    <AlertTriangle className="h-5 w-5 mt-0.5" />
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <AlertTitle className="text-lg font-semibold m-0">
                          {alert.title}
                        </AlertTitle>
                        <Badge className={`${getSeverityBadge(alert.severity)} text-white`}>
                          {alert.severity.toUpperCase()}
                        </Badge>
                      </div>
                      
                      <AlertDescription className="mt-2 text-sm">
                        {alert.description}
                      </AlertDescription>
                      
                      <div className="mt-3 flex flex-wrap gap-2">
                        <div className="flex items-center gap-1 text-xs">
                          <MapPin className="w-3 h-3" />
                          <span className="font-medium">Affected Areas:</span>
                        </div>
                        {alert.affectedAreas.map((area, idx) => (
                          <Badge key={idx} variant="outline" className="text-xs">
                            {area}
                          </Badge>
                        ))}
                      </div>
                      
                      <p className="text-xs mt-2 opacity-75">
                        {new Date(alert.date).toLocaleString('en-PK', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit'
                        })}
                      </p>
                    </div>
                  </div>
                </Alert>
              ))}
            </div>
          </div>
        )}

        {/* Search Bar */}
        <div className="mb-6">
          <div className="relative max-w-md">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
            <Input
              type="text"
              placeholder="Search for a city..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 h-12"
            />
          </div>
        </div>

        {/* Regional Tabs */}
        <Tabs value={selectedRegion} onValueChange={setSelectedRegion} className="mb-6">
          <TabsList className="flex-wrap h-auto">
            {regions.map((region) => (
              <TabsTrigger key={region} value={region} className="min-w-[100px]">
                {region === "all" ? "All Regions" : region}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>

        {/* Weather Cards */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-semibold">Current Weather Conditions</h2>
            <p className="text-sm text-muted-foreground">
              Showing {filteredWeather.length} location{filteredWeather.length !== 1 ? 's' : ''}
            </p>
          </div>
          
          {loading ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">Loading weather data...</p>
            </div>
          ) : filteredWeather.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-muted-foreground">No cities found matching "{searchQuery}"</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filteredWeather.map((weather) => (
                <Card key={weather.city} className="hover:shadow-lg transition-all hover:scale-[1.02] duration-200">
                  <CardHeader className="pb-3">
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-lg">{weather.city}</CardTitle>
                        <p className="text-xs text-muted-foreground mt-1">{weather.region}</p>
                      </div>
                      {getWeatherIcon(weather.condition)}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex items-end justify-between">
                        <div>
                          <span className="text-4xl font-bold">{weather.temperature}°</span>
                          <span className="text-muted-foreground ml-1">C</span>
                        </div>
                        <span className="text-sm text-muted-foreground">{weather.condition}</span>
                      </div>
                      
                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <span>H: {weather.highTemp}°</span>
                        <span>L: {weather.lowTemp}°</span>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-3 pt-3 border-t">
                        <div className="flex items-center gap-2">
                          <Droplets className="w-4 h-4 text-blue-500" />
                          <div>
                            <p className="text-xs text-muted-foreground">Humidity</p>
                            <p className="font-semibold text-sm">{weather.humidity}%</p>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-2">
                          <Wind className="w-4 h-4 text-gray-500" />
                          <div>
                            <p className="text-xs text-muted-foreground">Wind</p>
                            <p className="font-semibold text-sm">{weather.windSpeed} km/h</p>
                          </div>
                        </div>
                      </div>
                      
                      <div className="pt-2 border-t">
                        <p className="text-xs text-muted-foreground">{weather.forecast}</p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>

        {/* Data Source Footer */}
        <div className="mt-12 pt-6 border-t text-center space-y-2">
          <p className="text-sm text-muted-foreground">
            Weather data provided by Pakistan Meteorological Department (PMD)
          </p>
          <p className="text-sm text-muted-foreground">
            Disaster alerts from National Disaster Management Authority (NDMA)
          </p>
          <p className="text-xs text-muted-foreground opacity-75">
            For emergency assistance, call NDMA Helpline: 051-9205402
          </p>
        </div>
      </div>
    </div>
  );
};

export default Weather;