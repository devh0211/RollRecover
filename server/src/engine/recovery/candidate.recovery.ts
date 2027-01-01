import type {
  EngineConfig,
  Option,
  Port,
  Sailing,
  ShipmentRow,
} from '../types.engine.js';
import { DAY, clamp, round2, toMs } from '../shared/cost.shared.js';
import { fmtDay, legOf, remainingOf } from '../shared/capacity.shared.js';

export interface CandidateContext {
  sailings: Sailing[];
  ports: Port[];
  originalSailing?: Sailing | null;
  config: EngineConfig;
  now?: number;
}

function confidenceRate(sailing: Sailing, config: EngineConfig, now: number): number {
  const c = sailing.capacityConfidence;
  if (!c) return 0;

  let rate = 0;
  if (c.status === 'estimated') rate += config.capacityConfidence.estimatedPenalty;
  else if (c.status === 'unknown') rate += config.capacityConfidence.unknownPenalty;

  if (c.confirmedOn && now - toMs(c.confirmedOn) > config.capacityConfidence.staleAfterDays * DAY) {
    rate += config.capacityConfidence.stalePenalty;
  }

  return rate;
}

function confidenceLabel(sailing: Sailing, config: EngineConfig, now: number): string {
  const c = sailing.capacityConfidence;
  if (!c) return 'confirmed';

  if (c.confirmedOn && now - toMs(c.confirmedOn) > config.capacityConfidence.staleAfterDays * DAY) {
    return 'stale';
  }

  return c.status;
}

function portName(ports: Port[], code: string): string {
  return ports.find(p => p.code === code)?.name || code;
}

function sailingScore(
  sailing: Sailing,
  shipment: ShipmentRow,
  origDeparture: number,
  origArrival: number,
  config: EngineConfig
): number {
  const tonnes = shipment.cargoTonnes;
  const waitingDays = clamp((toMs(sailing.departure) - origDeparture) / DAY, 0, 365);
  const arrivalDelta = clamp((toMs(sailing.arrival) - origArrival) / DAY, 0, 365);
  const slaBreach = Math.max(0, arrivalDelta - (shipment.slaGraceDays ?? 0));
  const storageDemurrage = (shipment.storagePerDay || 0) + (shipment.demurragePerDay || 0);

  return (
    Math.max(0, sailing.freightPerTonne - shipment.freightPerTonne) * tonnes +
    config.handlingFeePerTonne * tonnes +
    storageDemurrage * waitingDays +
    (shipment.contractPenaltyPerDay || 0) * slaBreach
  );
}

function limit(value: number, fallback: number): number {
  const n = Number.isFinite(value) ? Math.floor(value) : fallback;
  return Math.max(0, n);
}

interface BuildArgs {
  shipment: ShipmentRow;
  type: Option['type'];
  label: string;
  detail: string;
  departure: number;
  arrival: number;
  origDeparture: number;
  origArrival: number;
  freightDelta: number;
  handling: number;
  riskRate: number;
  claims: Option['claims'];
  legs: Option['legs'];
  idSuffix: string;
  meta?: Option['meta'];
  config: EngineConfig;
}

function buildOption(a: BuildArgs): Option {
  const { shipment } = a;
  const waitingDays = round2(clamp((a.departure - a.origDeparture) / DAY, 0, 365));
  const arrivalDeltaDays = round2(clamp((a.arrival - a.origArrival) / DAY, 0, 365));
  const slaBreachDays = Math.max(0, round2(arrivalDeltaDays - (shipment.slaGraceDays ?? 0)));

  const storageDemurrage = (shipment.storagePerDay || 0) + (shipment.demurragePerDay || 0);
  const waitingCost = storageDemurrage * waitingDays;
  const slaPenalty = (shipment.contractPenaltyPerDay || 0) * slaBreachDays;
  const freightDelta = round2(a.freightDelta);
  const handling = round2(a.handling);
  const baseCost = freightDelta + handling + waitingCost + slaPenalty;
  const riskUplift = round2(baseCost * a.riskRate);

  return {
    id: `${shipment.id}:${a.type}:${a.idSuffix}`,
    shipmentId: shipment.id,
    type: a.type,
    label: a.label,
    detail: a.detail,
    departure: new Date(a.departure).toISOString(),
    arrival: new Date(a.arrival).toISOString(),
    extraFreight: round2(freightDelta + handling),
    waitingDays,
    arrivalDeltaDays,
    slaBreachDays,
    cost: round2(baseCost + riskUplift),
    riskUplift,
    breakdown: {
      freightDelta,
      handling,
      waiting: round2(waitingCost),
      slaPenalty: round2(slaPenalty),
      riskUplift,
    },
    claims: a.claims,
    legs: a.legs,
    meta: a.meta,
  };
}

export function generateCandidates(shipment: ShipmentRow, ctx: CandidateContext): Option[] {
  const { sailings, ports, config } = ctx;
  const now = ctx.now ?? Date.now();
  const original = ctx.originalSailing || null;
  const origDeparture = original ? toMs(original.departure) : now;
  const origArrival = original ? toMs(original.arrival) : now + 10 * DAY;
  const tonnes = shipment.cargoTonnes;
  const options: Option[] = [];

  const active = sailings
    .filter(s => s.status !== 'held')
    .filter(s => !original || s.id !== original.id)
    .filter(s => toMs(s.departure) > origDeparture)
    .sort((a, b) => toMs(a.departure) - toMs(b.departure) || a.id.localeCompare(b.id));

  const directPool = active.filter(
    s => s.from === shipment.origin && s.to === shipment.destination && remainingOf(s) >= tonnes
  );

  const maxDirect = limit(config.maxDirectCandidates, 3);
  const direct = [...directPool]
    .sort(
      (a, b) =>
        sailingScore(a, shipment, origDeparture, origArrival, config) -
          sailingScore(b, shipment, origDeparture, origArrival, config) ||
        toMs(a.departure) - toMs(b.departure) ||
        a.id.localeCompare(b.id)
    )
    .slice(0, maxDirect);

  for (const s of direct) {
    const freightDelta = Math.max(0, s.freightPerTonne - shipment.freightPerTonne) * tonnes;
    const handling = config.handlingFeePerTonne * tonnes;
    const risk = confidenceRate(s, config, now);

    options.push(
      buildOption({
        shipment,
        type: 'next_direct',
        label: `Next direct · ${s.vessel}`,
        detail: `${s.service ? s.service + ' · ' : ''}${fmtDay(toMs(s.departure))} → ${fmtDay(
          toMs(s.arrival)
        )} · ${Math.round(remainingOf(s))} t free · ${confidenceLabel(s, config, now)} capacity`,
        departure: toMs(s.departure),
        arrival: toMs(s.arrival),
        origDeparture,
        origArrival,
        freightDelta,
        handling,
        riskRate: risk,
        claims: [{ sailingId: s.id, tonnes }],
        legs: [legOf(s)],
        idSuffix: s.id,
        meta: { confidence: confidenceLabel(s, config, now) },
        config,
      })
    );
  }

  return options.sort((a, b) => a.cost - b.cost || a.id.localeCompare(b.id));
}