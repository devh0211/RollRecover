export type User = {
  id: string;
  email: string;
  name: string;
  orgId: string;
  role: string;
};

export type Session = {
  token: string;
  refreshToken?: string;
  expiresIn?: number;
  user: User;
};

export type Sailing = {
  id: string;
  vessel: string;
  from: string;
  to: string;
  departure: string;
  arrival: string;
};

export type Shipment = {
  id: string;
  bookingId: string;
  sailingId: string;
  origin: string;
  destination: string;
  cargoTonnes: number;
  cargoType: string;
  priority: 'critical' | 'high' | 'standard';
  status: string;
  cutOff: string;
  freightPerTonne?: number;
  storagePerDay?: number;
  demurragePerDay?: number;
  contractPenaltyPerDay?: number;
  slaGraceDays?: number;
  rollCount: number;
  delayCostPerDay: number;
  sailing: Sailing | null;
};

export type Vessel = {
  id: string;
  vessel: string;
  service: string;
  from: string;
  to: string;
  departure: string;
  arrival: string;
  capacityTonnes: number;
  bookedTonnes: number;
  reservedTonnes: number;
  freightPerTonne: number;
  delayDays: number;
  status: string;
  freeTonnes: number;
  utilizationPct: number;
};

export type Board = {
  now: number;
  org: { orgId: string; name: string };
  ports: unknown[];
  vessels: Vessel[];
  shipments: Shipment[];
  requests: unknown[];
  state: unknown;
};

export type Me = {
  user: User | null;
  mode: 'demo' | 'account';
  orgId?: string;
  org?: {
    orgID: string;
    name: string;
    settings: Record<string, unknown>;
  } | null;
};