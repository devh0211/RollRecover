const PORTS = [
  { code: 'MAA', name: 'Chennai', country: 'India', lat: 13.08, lng: 80.27, congestion: 0.55, eastCoast: true },
  { code: 'VTZ', name: 'Visakhapatnam', country: 'India', lat: 17.69, lng: 83.28, congestion: 0.45, eastCoast: true },
  { code: 'KPM', name: 'Krishnapatnam', country: 'India', lat: 14.25, lng: 80.12, congestion: 0.35, eastCoast: true },
  { code: 'PRT', name: 'Paradip', country: 'India', lat: 20.26, lng: 86.67, congestion: 0.4, eastCoast: true },
  { code: 'HLD', name: 'Haldia', country: 'India', lat: 22.03, lng: 88.06, congestion: 0.6, eastCoast: true },
  { code: 'CCU', name: 'Kolkata', country: 'India', lat: 22.57, lng: 88.36, congestion: 0.6, eastCoast: true },

  { code: 'SIN', name: 'Singapore', country: 'Singapore', lat: 1.29, lng: 103.85, congestion: 0.35 },
  { code: 'CMB', name: 'Colombo', country: 'Sri Lanka', lat: 6.93, lng: 79.84, congestion: 0.35 },
  { code: 'PKG', name: 'Port Klang', country: 'Malaysia', lat: 3.0, lng: 101.39, congestion: 0.3 },
  { code: 'SHA', name: 'Shanghai', country: 'China', lat: 31.23, lng: 121.47, congestion: 0.45 },
  { code: 'NGB', name: 'Ningbo', country: 'China', lat: 29.87, lng: 121.55, congestion: 0.4 },
  { code: 'PUS', name: 'Busan', country: 'South Korea', lat: 35.18, lng: 129.06, congestion: 0.3 },
  { code: 'JEA', name: 'Jebel Ali', country: 'UAE', lat: 25.01, lng: 55.06, congestion: 0.25 },
];

const PORT_MAP = Object.fromEntries(
  PORTS.map(port => [port.code, port])
);

module.exports = { PORTS, PORT_MAP };