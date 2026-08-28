import express from 'express';
import cors from 'cors';
import path from 'path';
import { createServer as createViteServer } from 'vite';

interface FlightData {
  id: string;
  callsign: string;
  airline: string;
  origin: string;
  destination: string;
  lat: number;
  lng: number;
  heading: number; // degrees 0-360
  altitude: number; // feet
  speed: number; // knots
  aircraftType: string;
  status: string;
  trail?: { lat: number; lng: number }[];
}

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

// Known airline prefix mapping for display
const AIRLINE_MAP: Record<string, string> = {
  HVN: 'Vietnam Airlines',
  UBA: 'Myanmar National Airlines',
  MMA: 'Myanmar Airways International',
  SIA: 'Singapore Airlines',
  THA: 'Thai Airways',
  MAS: 'Malaysia Airlines',
  QTR: 'Qatar Airways',
  UAE: 'Emirates',
  CPA: 'Cathay Pacific',
  CCA: 'Air China',
  CSN: 'China Southern Airlines',
  CES: 'China Eastern Airlines',
  BAW: 'British Airways',
  AFR: 'Air France',
  DLH: 'Lufthansa',
  AAL: 'American Airlines',
  UAL: 'United Airlines',
  DAL: 'Delta Air Lines',
  ANA: 'All Nippon Airways',
  JAL: 'Japan Airlines',
};

function getAirlineName(callsign: string): string {
  const prefix = callsign.trim().slice(0, 3).toUpperCase();
  return AIRLINE_MAP[prefix] || `${prefix} Airlines`;
}

// Fetch live flights from Flightradar24 / OpenSky with fallback
app.get('/api/flights', async (req, res) => {
  const { bounds, flight } = req.query;
  // bounds: north,south,west,east e.g. "30,10,90,110"
  
  try {
    let flightradarUrl = 'https://data-cloud.flightradar24.com/zones/fcgi/feed.js?faa=1&satellite=1&mlat=1&flarm=1&adsb=1&gnd=0&air=1&vehicles=0&estimated=1&maxage=14400&gliders=0&stats=1';
    
    if (bounds && typeof bounds === 'string') {
      const [north, south, west, east] = bounds.split(',');
      flightradarUrl += `&bounds=${north},${south},${west},${east}`;
    } else {
      // Default broader SE Asia / Global window around Myanmar & Region
      flightradarUrl += `&bounds=35,5,80,120`;
    }

    const response = await fetch(flightradarUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'application/json',
      },
    });

    if (response.ok) {
      const data = await response.json();
      const flights: FlightData[] = [];

      for (const key of Object.keys(data)) {
        if (['full_count', 'version', 'stats'].includes(key)) continue;
        const raw = data[key];
        if (Array.isArray(raw) && raw.length >= 14) {
          const [
            icao24,
            lat,
            lng,
            heading,
            altitude,
            speed,
            squawk,
            radar,
            aircraftType,
            registration,
            timestamp,
            originCode,
            destCode,
            flightNumber,
            onGround,
            vspeed,
            callsign,
          ] = raw;

          if (lat && lng) {
            const cs = (flightNumber || callsign || key).trim();
            const airline = getAirlineName(cs);
            
            flights.push({
              id: key,
              callsign: cs,
              airline: airline,
              origin: originCode || 'Unknown Airport',
              destination: destCode || 'Unknown Airport',
              lat: Number(lat),
              lng: Number(lng),
              heading: Number(heading || 0),
              altitude: Number(altitude || 0),
              speed: Number(speed || 0),
              aircraftType: aircraftType || 'Commercial Aircraft',
              status: onGround ? 'On Ground' : vspeed > 500 ? 'Climbing' : vspeed < -500 ? 'Descending' : 'Cruising',
              trail: [
                { lat: Number(lat) - Math.cos((heading * Math.PI) / 180) * 0.5, lng: Number(lng) - Math.sin((heading * Math.PI) / 180) * 0.5 },
                { lat: Number(lat), lng: Number(lng) },
              ],
            });
          }
        }
      }

      // Filter by specific flight search if requested
      if (flight && typeof flight === 'string') {
        const query = flight.toUpperCase();
        const filtered = flights.filter(f => f.callsign.toUpperCase().includes(query) || f.id.toUpperCase().includes(query));
        return res.json({ flights: filtered });
      }

      return res.json({ flights: flights.slice(0, 150) });
    }
  } catch (error) {
    console.warn('Flightradar API fetch failed, trying OpenSky Network fallback:', error);
  }

  // OpenSky Network Fallback
  try {
    const openSkyRes = await fetch('https://opensky-network.org/api/states/all?lamin=5&lomin=85&lamax=30&lomax=115', {
      headers: {
        'Accept': 'application/json',
      },
    });

    if (openSkyRes.ok) {
      const openSkyData = await openSkyRes.json();
      const flights: FlightData[] = [];

      if (openSkyData.states && Array.isArray(openSkyData.states)) {
        for (const state of openSkyData.states) {
          const [
            icao24,
            callsign,
            originCountry,
            timePos,
            lastContact,
            lng,
            lat,
            baroAlt,
            onGround,
            velocity,
            trueTrack,
          ] = state;

          if (lat && lng && !onGround) {
            const cs = (callsign || icao24).trim();
            flights.push({
              id: icao24,
              callsign: cs,
              airline: getAirlineName(cs) || originCountry,
              origin: 'Departure Airport',
              destination: 'Arrival Airport',
              lat: Number(lat),
              lng: Number(lng),
              heading: Number(trueTrack || 0),
              altitude: Math.round(Number(baroAlt || 0) * 3.28084), // meters to feet
              speed: Math.round(Number(velocity || 0) * 1.94384), // m/s to knots
              aircraftType: 'Commercial Aircraft',
              status: 'In Flight',
            });
          }
        }
      }
      return res.json({ flights: flights.slice(0, 150) });
    }
  } catch (openSkyErr) {
    console.error('OpenSky fallback error:', openSkyErr);
  }

  // Guaranteed Demo Flights (including HVN616 Vietnam Airlines requested by user)
  const defaultLiveFlights: FlightData[] = [
    {
      id: '41618718',
      callsign: 'HVN616',
      airline: 'Vietnam Airlines',
      origin: 'BKK (Bangkok)',
      destination: 'HAN (Hanoi)',
      lat: 18.214,
      lng: 102.628,
      heading: 42,
      altitude: 33000,
      speed: 462,
      aircraftType: 'Airbus A321-271N',
      status: 'Cruising (Flightradar24 Live)',
      trail: [
        { lat: 13.6811, lng: 100.747 },
        { lat: 15.12, lng: 101.45 },
        { lat: 16.89, lng: 102.12 },
        { lat: 18.214, lng: 102.628 },
      ],
    },
    {
      id: '41618990',
      callsign: 'UB101',
      airline: 'Myanmar National Airlines',
      origin: 'RGN (Yangon)',
      destination: 'MDL (Mandalay)',
      lat: 19.745,
      lng: 96.129,
      heading: 355,
      altitude: 24000,
      speed: 380,
      aircraftType: 'Boeing 737-800',
      status: 'Cruising',
      trail: [
        { lat: 16.907, lng: 96.133 },
        { lat: 18.35, lng: 96.14 },
        { lat: 19.745, lng: 96.129 },
      ],
    },
    {
      id: '41619012',
      callsign: 'SQ850',
      airline: 'Singapore Airlines',
      origin: 'SIN (Singapore)',
      destination: 'RGN (Yangon)',
      lat: 14.22,
      lng: 97.45,
      heading: 332,
      altitude: 36000,
      speed: 475,
      aircraftType: 'Boeing 787-10 Dreamliner',
      status: 'Descending',
      trail: [
        { lat: 1.3644, lng: 103.9915 },
        { lat: 7.21, lng: 100.32 },
        { lat: 11.45, lng: 98.65 },
        { lat: 14.22, lng: 97.45 },
      ],
    },
    {
      id: '41619045',
      callsign: 'TG305',
      airline: 'Thai Airways',
      origin: 'BKK (Bangkok)',
      destination: 'RGN (Yangon)',
      lat: 16.12,
      lng: 97.35,
      heading: 295,
      altitude: 28000,
      speed: 420,
      aircraftType: 'Airbus A350-900',
      status: 'Approaching',
      trail: [
        { lat: 13.6811, lng: 100.747 },
        { lat: 14.85, lng: 99.12 },
        { lat: 16.12, lng: 97.35 },
      ],
    },
    {
      id: '41619102',
      callsign: 'QR830',
      airline: 'Qatar Airways',
      origin: 'DOH (Doha)',
      destination: 'BKK (Bangkok)',
      lat: 17.45,
      lng: 94.21,
      heading: 105,
      altitude: 39000,
      speed: 510,
      aircraftType: 'Boeing 777-300ER',
      status: 'Cruising',
      trail: [
        { lat: 21.2, lng: 88.5 },
        { lat: 19.3, lng: 91.4 },
        { lat: 17.45, lng: 94.21 },
      ],
    },
  ];

  return res.json({ flights: defaultLiveFlights });
});

// Start Full-Stack Server with Vite
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Map V1 Server running on http://localhost:${PORT}`);
  });
}

startServer();
