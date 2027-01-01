export type When = string | Date | number;
export type Priority = 'standard' | 'high' | 'critical';

export interface Port {
  code: string;
  name: string;
  country?: string | null;
  lat?: number | null;
  lng?: number | null;
  congestion: number;
  eastCoast?: boolean | null;
}

export interface CapacityConfidence {
  status: 'confirmed' | 'estimated' | 'unknown';
  confirmedOn?: When | null;
  note?: string | null;
  stale?: boolean;
}

export interface Sailing {
  id: string;
  vessel: string;
  service?: string | null;
  from: string;
  to: string;
  departure: When;
  arrival: When;
  capacityTonnes: number;
  bookedTonnes: number;
  reservedTonnes?: number | null;
  freightPerTonne: number;
  delayDays?: number | null;
  status?: string | null;
  isCutOff?: boolean | null;
  capacityConfidence?: CapacityConfidence | null;
}

export interface ShipmentRow {
  id: string;
  bookingId?: string;
  sailingId: string;
  origin: string;
  destination: string;
  cargoTonnes: number;
  cargoType?: string | null;
  priority?: Priority | null;
  cutOff?: When | null;
  freightPerTonne: number;
  storagePerDay: number;
  demurragePerDay: number;
  contractPenaltyPerDay: number;
  slaGraceDays?: number | null;
  status?: string | null;
  rollCount?: number | null;
  lastRolledEvent?: string | null;
}

export type OptionType = 'next_direct' | 'via_hub' | 'split' | 'charter';

export interface Claim {
  sailingId: string;
  tonnes: number;
}

export interface Leg {
  sailingId: string;
  from: string;
  to: string;
  vessel: string;
  service?: string | null;
  departure: string;
  arrival: string;
}

export interface CostBreakdown {
  freightDelta: number;
  handling: number;
  waiting: number;
  slaPenalty: number;
  riskUplift: number;
}

export interface Option {
  id: string;
  shipmentId: string;
  type: OptionType;
  label: string;
  detail: string;
  departure: string;
  arrival: string;
  extraFreight: number;
  waitingDays: number;
  arrivalDeltaDays: number;
  slaBreachDays: number;
  cost: number;
  riskUplift?: number;
  breakdown?: CostBreakdown;
  claims: Claim[];
  legs: Leg[];
  meta?: {
    hub?: string;
    confidence?: string;
  };
}

export interface Card {
  tag: string;
  optionId: string;
  option: Option;
  reason: string;
  recommended?: boolean;
  cautious?: boolean;
  feasible: boolean;
}

export interface EngineConfig {
  congestionLoadPenalty: number;
  transshipmentDays: number;
  handlingFeePerTonne: number;
  splitHandlingPerTonne: number;
  minSplitShare: number;
  charterLeadDays: number;
  charterDelayDays: number;
  charterPremiumPerTonne: number;
  capacityConfidence: {
    unconfirmedPenalty: number;
    staleAfterDays: number;
    estimatedPenalty: number;
    unknownPenalty: number;
    stalePenalty: number;
  };
  uncertainty: {
    samples: number;
    disruptionProb: number;
    lostCapacityShare: number;
    delayProb: number;
    maxDelayDays: number;
    fragileAbove: number;
    seed: number;
  };
  features: { hub: boolean; split: boolean; charter: boolean };
  maxDirectCandidates: number;
  maxHubCandidates: number;
  maxSplitPool: number;
  maxSplitPairs: number;
  solverTimeLimitSec: number;
  solverNodeLimit: number;
}

export interface RollDetection {
  rolled: ShipmentRow[];
  loadable: number;
  confirmed: number;
  excess: number;
  rolledTonnes: number;
}