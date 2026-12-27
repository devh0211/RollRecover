export type Area = 'bookings' | 'recovery' | 'fleet' | 'insights';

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

export type Port = {
  code: string;
  name: string;
  country?: string;
  lat: number;
  lng: number;
  congestion: number;
  eastCoast?: boolean;
};

export type CapacityConfidence = {
  status: 'confirmed' | 'estimated' | 'unknown';
  confirmedOn?: string | null;
  note?: string;
  stale?: boolean;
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
  isCutOff?: boolean;
  capacityConfidence?: CapacityConfidence;
  freeTonnes: number;
  utilizationPct: number;
};

export type Claim = {
  sailingId: string;
  tonnes: number;
};

export type Leg = {
  sailingId?: string;
  from: string;
  to: string;
  vessel: string;
  service?: string;
  departure: string;
  arrival: string;
};

export type Option = {
  id: string;
  shipmentId: string;
  type: 'next_direct' | 'via_hub' | 'split' | 'charter';
  label: string;
  detail: string;
  departure: string;
  arrival: string;
  extraFreight: number;
  waitingDays: number;
  arrivalDeltaDays: number;
  slaBreachDays: number;
  cost: number;
  claims: Claim[];
  legs: Leg[];
};

export type Card = {
  tag: string;
  optionId: string;
  option: Option;
  reason: string;
  recommended?: boolean;
  cautious?: boolean;
  feasible: boolean;
};

export type SailingInfo = {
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
  origin: string;
  destination: string;
  cargoTonnes: number;
  cargoType: string;
  sailingId: string;
  cutOff: string;
  priority: 'standard' | 'high' | 'critical';
  storagePerDay: number;
  demurragePerDay: number;
  contractPenaltyPerDay: number;
  delayCostPerDay: number;
  slaGraceDays: number;
  freightPerTonne: number;
  status: string;
  rollCount: number;
  lastRolledEvent: string | null;
  recoveryOptions: Option[];
  cards: Card[];
  recommendedOptionId?: string | null;
  plan?: Option | null;
  source?: string;
  sailing: SailingInfo | null;
};

export type TransportRequest = {
  id: string;
  type: 'recovery' | 'shared_load';
  shipmentId: string | null;
  bookingId: string | null;
  title: string;
  detail: string;
  tonnes: number;
  sailingId: string | null;
  vessel: string | null;
  cost: number;
  status: string;
  note?: string;
  reason?: string;
  handoverBy?: string | null;
  resolvedBy?: string | null;
  createdAt: string;
};

export type LastRoll = {
  eventId: string;
  sailingId: string;
  confirmed: number;
  loadable: number;
  excess: number;
  rolledIds: string[];
  rolledTonnes: number;
};

export type BoardState = {
  eventSeq: number;
  lastEventId: string | null;
  activeEventId?: string | null;
  cutoffSailingId: string | null;
  cutoffDone: boolean;
  holds: Record<string, string>;
  cascadeCount: number;
  lastRoll?: LastRoll | null;
};

export type Board = {
  now: number;
  org: { orgId: string; name: string };
  ports: Port[];
  vessels: Vessel[];
  shipments: Shipment[];
  requests: TransportRequest[];
  state: BoardState | null;
};
