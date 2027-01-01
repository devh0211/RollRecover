import type { CapacityConfidence, Port, Sailing, ShipmentRow } from '../engine/types.engine.js';

const DAY = 24 * 60 * 60 * 1000;

export const PORTS: Port[] = [
  { code: 'MAA', name: 'Chennai', country: 'India', lat: 13.08, lng: 80.27, congestion: 0.55, eastCoast: true },
  { code: 'VTZ', name: 'Visakhapatnam', country: 'India', lat: 17.69, lng: 83.28, congestion: 0.45, eastCoast: true },
  { code: 'KPM', name: 'Krishnapatnam', country: 'India', lat: 14.25, lng: 80.12, congestion: 0.35, eastCoast: true },
  { code: 'PRT', name: 'Paradip', country: 'India', lat: 20.26, lng: 86.67, congestion: 0.4, eastCoast: true },
  { code: 'HLD', name: 'Haldia', country: 'India', lat: 22.03, lng: 88.06, congestion: 0.6, eastCoast: true },
  { code: 'CCU', name: 'Kolkata', country: 'India', lat: 22.57, lng: 88.36, congestion: 0.6, eastCoast: true },
  { code: 'SIN', name: 'Singapore', country: 'Singapore', lat: 1.29, lng: 103.85, congestion: 0.35 },
  { code: 'CMB', name: 'Colombo', country: 'Sri Lanka', lat: 6.93, lng: 79.84, congestion: 0.4 },
  { code: 'PKG', name: 'Port Klang', country: 'Malaysia', lat: 3.0, lng: 101.39, congestion: 0.3 },
  { code: 'SHA', name: 'Shanghai', country: 'China', lat: 31.23, lng: 121.47, congestion: 0.5 },
  { code: 'NGB', name: 'Ningbo', country: 'China', lat: 29.87, lng: 121.55, congestion: 0.4 },
  { code: 'PUS', name: 'Busan', country: 'South Korea', lat: 35.18, lng: 129.07, congestion: 0.3 },
  { code: 'JEA', name: 'Jebel Ali', country: 'UAE', lat: 25.01, lng: 55.06, congestion: 0.25 },
];

const CONFIDENCE: Record<string, { status: CapacityConfidence['status']; confirmedOn?: number }> = {
  'S-MAA-1': { status: 'confirmed', confirmedOn: 2 },
  'S-MAA-2': { status: 'confirmed', confirmedOn: 1 },
  'S-MAA-3': { status: 'estimated' },
  'S-MAA-4': { status: 'unknown' },
  'S-CMB-A': { status: 'estimated' },
  'S-CMB-B': { status: 'estimated' },
  'S-VTZ-1': { status: 'confirmed', confirmedOn: 1 },
  'S-VTZ-2': { status: 'estimated' },
  'S-KPM-1': { status: 'confirmed', confirmedOn: 3 },
  'S-KPM-2': { status: 'unknown' },
};

const CONFIDENCE_NOTE: Record<string, string> = {
  confirmed: 'Demo: confirmed with carrier',
  estimated: 'Demo: estimated from schedule',
  unknown: 'Demo: capacity not yet confirmed',
};

export function getVessels(orgId: string, now = Date.now()): Sailing[] {
  const d = (days: number) => new Date(now + days * DAY);

  const vessels: Array<Omit<Sailing, 'reservedTonnes' | 'status' | 'isCutOff' | 'capacityConfidence'> & { isCutOff?: boolean }> = [
    { id: 'S-MAA-1', vessel: 'MV Kaveri Express', service: 'CIX-1', from: 'SHA', to: 'MAA', departure: d(1), arrival: d(13), capacityTonnes: 1800, bookedTonnes: 1765, freightPerTonne: 14500, delayDays: 2, isCutOff: true },
    { id: 'S-MAA-2', vessel: 'MV Coromandel Star', service: 'CIX-1', from: 'SHA', to: 'MAA', departure: d(4), arrival: d(16), capacityTonnes: 1800, bookedTonnes: 1150, freightPerTonne: 15200, delayDays: 1 },
    { id: 'S-MAA-3', vessel: 'MV Bay of Bengal', service: 'CIX-1', from: 'SHA', to: 'MAA', departure: d(8), arrival: d(20), capacityTonnes: 1800, bookedTonnes: 1480, freightPerTonne: 14900, delayDays: 3 },
    { id: 'S-MAA-4', vessel: 'MV Eastern Horizon', service: 'CIX-1', from: 'SHA', to: 'MAA', departure: d(13), arrival: d(25), capacityTonnes: 1800, bookedTonnes: 900, freightPerTonne: 15600, delayDays: 0 },
    { id: 'S-CMB-A', vessel: 'MV Deccan Voyager', service: 'SHA-CMB', from: 'SHA', to: 'CMB', departure: d(2), arrival: d(9), capacityTonnes: 1500, bookedTonnes: 720, freightPerTonne: 10200, delayDays: 2 },
    { id: 'S-CMB-B', vessel: 'MV Chennai Trader', service: 'CMB-MAA', from: 'CMB', to: 'MAA', departure: d(11), arrival: d(14), capacityTonnes: 1200, bookedTonnes: 640, freightPerTonne: 6800, delayDays: 1 },
    { id: 'S-VTZ-1', vessel: 'MV Vizag Pioneer', service: 'ECX-2', from: 'NGB', to: 'VTZ', departure: d(2), arrival: d(15), capacityTonnes: 2200, bookedTonnes: 1300, freightPerTonne: 15200, delayDays: 1 },
    { id: 'S-VTZ-2', vessel: 'MV Monsoon Spirit', service: 'ECX-2', from: 'NGB', to: 'VTZ', departure: d(7), arrival: d(20), capacityTonnes: 2200, bookedTonnes: 1500, freightPerTonne: 15600, delayDays: 2 },
    { id: 'S-KPM-1', vessel: 'MV Sagarmala One', service: 'SEA-3', from: 'SIN', to: 'KPM', departure: d(3), arrival: d(9), capacityTonnes: 1600, bookedTonnes: 900, freightPerTonne: 9600, delayDays: 0 },
    { id: 'S-KPM-2', vessel: 'MV Bharat Shakti', service: 'SEA-3', from: 'SIN', to: 'KPM', departure: d(7), arrival: d(13), capacityTonnes: 1600, bookedTonnes: 1050, freightPerTonne: 9800, delayDays: 1 },
  ];

  return vessels.map((v) => {
    const confidence = CONFIDENCE[v.id] || { status: 'confirmed' as const };
    return {
      ...v,
      reservedTonnes: 0,
      status: 'scheduled',
      isCutOff: v.isCutOff ?? false,
      capacityConfidence: {
        status: confidence.status,
        confirmedOn: confidence.confirmedOn == null ? null : new Date(now - confidence.confirmedOn * DAY),
        note: CONFIDENCE_NOTE[confidence.status],
      },
    };
  });
}

export function getShipments(orgId: string, now = Date.now()): Array<ShipmentRow & { bookingId: string; cutOff: Date }> {
  const d = (days: number) => new Date(now + days * DAY);
  const base = {
    sailingId: 'S-MAA-1',
    origin: 'SHA',
    destination: 'MAA',
    cutOff: d(0.6),
    freightPerTonne: 14500,
  };

  const list: Array<{
    id: string;
    sailingId: string;
    origin: string;
    destination: string;
    cutOff: Date;
    freightPerTonne: number;
    cargoTonnes: number;
    cargoType: string;
    priority: ShipmentRow['priority'];
    storagePerDay: number;
    demurragePerDay: number;
    contractPenaltyPerDay: number;
    slaGraceDays: number;
  }> = [
    { ...base, id: 'BK-2401', cargoTonnes: 230, cargoType: 'Textiles', priority: 'critical', storagePerDay: 7200, demurragePerDay: 11500, contractPenaltyPerDay: 68000, slaGraceDays: 1 },
    { ...base, id: 'BK-2402', cargoTonnes: 110, cargoType: 'Auto parts', priority: 'high', storagePerDay: 5200, demurragePerDay: 8400, contractPenaltyPerDay: 32000, slaGraceDays: 2 },
    { ...base, id: 'BK-2403', cargoTonnes: 160, cargoType: 'Steel coils', priority: 'standard', storagePerDay: 4200, demurragePerDay: 7000, contractPenaltyPerDay: 16000, slaGraceDays: 3 },
    { ...base, id: 'BK-2404', cargoTonnes: 95, cargoType: 'Chemicals', priority: 'high', storagePerDay: 6200, demurragePerDay: 9800, contractPenaltyPerDay: 38000, slaGraceDays: 2 },
    { ...base, id: 'BK-2405', cargoTonnes: 175, cargoType: 'Electronics', priority: 'critical', storagePerDay: 8200, demurragePerDay: 13000, contractPenaltyPerDay: 72000, slaGraceDays: 1 },
    { ...base, id: 'BK-2406', cargoTonnes: 130, cargoType: 'Palm oil', priority: 'standard', storagePerDay: 3800, demurragePerDay: 6500, contractPenaltyPerDay: 14000, slaGraceDays: 3 },
    { ...base, id: 'BK-2407', cargoTonnes: 170, cargoType: 'Timber', priority: 'standard', storagePerDay: 4500, demurragePerDay: 7200, contractPenaltyPerDay: 18000, slaGraceDays: 2 },
    { ...base, id: 'BK-2408', cargoTonnes: 125, cargoType: 'Fertiliser', priority: 'standard', storagePerDay: 3500, demurragePerDay: 6000, contractPenaltyPerDay: 12000, slaGraceDays: 3 },
    { ...base, id: 'BK-2409', cargoTonnes: 150, cargoType: 'Textiles', priority: 'high', storagePerDay: 6600, demurragePerDay: 10200, contractPenaltyPerDay: 40000, slaGraceDays: 2 },
    { ...base, id: 'BK-2410', cargoTonnes: 190, cargoType: 'Auto parts', priority: 'critical', storagePerDay: 8600, demurragePerDay: 13200, contractPenaltyPerDay: 70000, slaGraceDays: 1 },
    { ...base, id: 'BK-2411', cargoTonnes: 100, cargoType: 'Chemicals', priority: 'standard', storagePerDay: 4800, demurragePerDay: 7600, contractPenaltyPerDay: 22000, slaGraceDays: 2 },
    { ...base, id: 'BK-2412', cargoTonnes: 130, cargoType: 'Electronics', priority: 'high', storagePerDay: 6800, demurragePerDay: 10400, contractPenaltyPerDay: 42000, slaGraceDays: 2 },
    { id: 'BK-2501', sailingId: 'S-VTZ-1', origin: 'NGB', destination: 'VTZ', cutOff: d(1.4), freightPerTonne: 15200, cargoTonnes: 150, cargoType: 'Auto parts', priority: 'high', storagePerDay: 6500, demurragePerDay: 10000, contractPenaltyPerDay: 36000, slaGraceDays: 2 },
    { id: 'BK-2502', sailingId: 'S-VTZ-1', origin: 'NGB', destination: 'VTZ', cutOff: d(1.4), freightPerTonne: 15200, cargoTonnes: 110, cargoType: 'Fertiliser', priority: 'standard', storagePerDay: 4200, demurragePerDay: 7000, contractPenaltyPerDay: 15000, slaGraceDays: 3 },
    { id: 'BK-2503', sailingId: 'S-KPM-1', origin: 'SIN', destination: 'KPM', cutOff: d(2.2), freightPerTonne: 9600, cargoTonnes: 120, cargoType: 'Palm oil', priority: 'standard', storagePerDay: 6500, demurragePerDay: 10000, contractPenaltyPerDay: 18000, slaGraceDays: 2 },
    { id: 'BK-2504', sailingId: 'S-KPM-1', origin: 'SIN', destination: 'KPM', cutOff: d(2.2), freightPerTonne: 9600, cargoTonnes: 90, cargoType: 'Electronics', priority: 'critical', storagePerDay: 8000, demurragePerDay: 12500, contractPenaltyPerDay: 60000, slaGraceDays: 1 },
  ];

  void orgId;
  return list.map((s) => ({
    ...s,
    bookingId: s.id,
    status: 'booked',
    rollCount: 0,
    lastRolledEvent: null,
  }));
}

export function getRequests(orgId: string) {
  void orgId;
  const requests = [
    {
      id: 'REQ-SL-1',
      type: 'shared_load',
      title: 'Shared load offer · MV Coromandel Star',
      detail: '180 t free on SHA → MAA, sailing in 4 days. Co-loader pays ₹15,200 per tonne.',
      tonnes: 180,
      sailingId: 'S-MAA-2',
      cost: 180 * 15200,
    },
    {
      id: 'REQ-SL-2',
      type: 'shared_load',
      title: 'Shared load request · MV Vizag Pioneer',
      detail: '140 t auto parts from NGB → VTZ needs space on the next direct sailing.',
      tonnes: 140,
      sailingId: 'S-VTZ-1',
      cost: 140 * 15200,
    },
  ];
  return requests.map((r) => ({
    ...r,
    status: 'pending',
    seed: true,
  }));
}