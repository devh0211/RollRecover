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

    // 2. Two-leg option via a transshipment hub.
  if (config.features.hub) {
    const firstLegs = active.filter(
      s =>
        s.from === shipment.origin &&
        s.to !== shipment.origin &&
        s.to !== shipment.destination &&
        remainingOf(s) >= tonnes
    );

    const hubs = new Map<string, { legA: Sailing; legB: Sailing; arrival: number }>();

    for (const legA of firstLegs) {
      const earliestOnward = toMs(legA.arrival) + config.transshipmentDays * DAY;
      const legB = active
        .filter(
          s =>
            s.from === legA.to &&
            s.to === shipment.destination &&
            remainingOf(s) >= tonnes &&
            toMs(s.departure) >= earliestOnward
        )
        .sort((a, b) => toMs(a.arrival) - toMs(b.arrival) || a.id.localeCompare(b.id))[0];

      if (!legB) continue;

      const candidate = { legA, legB, arrival: toMs(legB.arrival) };
      const existing = hubs.get(legA.to);

      if (!existing || candidate.arrival < existing.arrival) {
        hubs.set(legA.to, candidate);
      }
    }

    const sortedHubs = [...hubs.entries()].sort(
      (a, b) => a[1].arrival - b[1].arrival || a[0].localeCompare(b[0])
    );

    const maxHubs = limit(config.maxHubCandidates, 2);

    for (const [hub, { legA, legB }] of sortedHubs.slice(0, maxHubs)) {
      const freightDelta = Math.max(
        0,
        (legA.freightPerTonne + legB.freightPerTonne - shipment.freightPerTonne) * tonnes
      );

      const handling = config.handlingFeePerTonne * tonnes;
      const risk = Math.max(confidenceRate(legA, config, now), confidenceRate(legB, config, now));
      const worstConfidence =
        confidenceRate(legA, config, now) >= confidenceRate(legB, config, now)
          ? confidenceLabel(legA, config, now)
          : confidenceLabel(legB, config, now);

      options.push(
        buildOption({
          shipment,
          type: 'via_hub',
          label: `Via ${portName(ports, hub)} · ${legA.vessel} + ${legB.vessel}`,
          detail: `${legA.vessel} ${legA.from}→${legA.to} (${fmtDay(toMs(legA.departure))}), then ${
            legB.vessel
          } ${legB.from}→${legB.to} (${fmtDay(toMs(legB.departure))}) · transshipment ${config.transshipmentDays} d`,
          departure: toMs(legA.departure),
          arrival: toMs(legB.arrival),
          origDeparture,
          origArrival,
          freightDelta,
          handling,
          riskRate: risk,
          claims: [
            { sailingId: legA.id, tonnes },
            { sailingId: legB.id, tonnes },
          ],
          legs: [legOf(legA), legOf(legB)],
          idSuffix: `${hub}:${legA.id}:${legB.id}`,
          meta: { hub, confidence: worstConfidence },
          config,
        })
      );
    }
  }

    // 3. Split the shipment across two direct sailings.
  if (config.features.split) {
    const minShare = Math.max(1, tonnes * config.minSplitShare);
    const maxSplitPool = limit(config.maxSplitPool, 8);
    const maxSplitPairs = limit(config.maxSplitPairs, 28);

    const splitPool = active
      .filter(
        s =>
          s.from === shipment.origin &&
          s.to === shipment.destination &&
          remainingOf(s) >= minShare
      )
      .sort(
        (a, b) =>
          sailingScore(a, shipment, origDeparture, origArrival, config) -
            sailingScore(b, shipment, origDeparture, origArrival, config) ||
          toMs(a.departure) - toMs(b.departure) ||
          a.id.localeCompare(b.id)
      )
      .slice(0, maxSplitPool);

    const pairs: Array<[Sailing, Sailing]> = [];

    for (let i = 0; i < splitPool.length; i++) {
      for (let j = i + 1; j < splitPool.length; j++) {
        pairs.push([splitPool[i], splitPool[j]]);
      }
    }

    const rankedPairs = pairs
      .sort((x, y) => {
        const sx =
          sailingScore(x[0], shipment, origDeparture, origArrival, config) +
          sailingScore(x[1], shipment, origDeparture, origArrival, config);

        const sy =
          sailingScore(y[0], shipment, origDeparture, origArrival, config) +
          sailingScore(y[1], shipment, origDeparture, origArrival, config);

        return sx - sy || x[0].id.localeCompare(y[0].id) || x[1].id.localeCompare(y[1].id);
      })
      .slice(0, maxSplitPairs);

    const EPS = 1e-6;

    for (const [A, B] of rankedPairs) {
      const capA = remainingOf(A);
      const capB = remainingOf(B);

      if (capA + capB + EPS < tonnes) continue;

      const lower = Math.max(minShare, tonnes - capB);
      const upper = Math.min(capA, tonnes - minShare);

      if (lower > upper + EPS) continue;

      const a = round2(clamp(tonnes / 2, lower, upper));
      const b = round2(tonnes - a);

      if (a < minShare - EPS || b < minShare - EPS || a > capA + EPS || b > capB + EPS) {
        continue;
      }

      const depA = toMs(A.departure);
      const depB = toMs(B.departure);
      const arrA = toMs(A.arrival);
      const arrB = toMs(B.arrival);

      const freightDelta =
        Math.max(0, A.freightPerTonne - shipment.freightPerTonne) * a +
        Math.max(0, B.freightPerTonne - shipment.freightPerTonne) * b;

      const handling = config.splitHandlingPerTonne * tonnes;
      const risk =
        (confidenceRate(A, config, now) * a + confidenceRate(B, config, now) * b) / tonnes;

      const worstConfidence =
        confidenceRate(A, config, now) >= confidenceRate(B, config, now)
          ? confidenceLabel(A, config, now)
          : confidenceLabel(B, config, now);

      const option = buildOption({
        shipment,
        type: 'split',
        label: `Split load · ${A.vessel} + ${B.vessel}`,
        detail: `${a} t on ${A.vessel} (${fmtDay(depA)}) + ${b} t on ${B.vessel} (${fmtDay(depB)})`,
        departure: Math.min(depA, depB),
        arrival: Math.max(arrA, arrB),
        origDeparture,
        origArrival,
        freightDelta,
        handling,
        riskRate: risk,
        claims: [
          { sailingId: A.id, tonnes: a },
          { sailingId: B.id, tonnes: b },
        ],
        legs: [legOf(A), legOf(B)],
        idSuffix: `${A.id}:${B.id}`,
        meta: { confidence: worstConfidence },
        config,
      });

      const waitA = Math.max(0, (depA - origDeparture) / DAY);
      const waitB = Math.max(0, (depB - origDeparture) / DAY);
      const weightedWait = round2((waitA * a + waitB * b) / tonnes);
      const storageDemurrage =
        (shipment.storagePerDay || 0) + (shipment.demurragePerDay || 0);
      const waitingCost = round2(storageDemurrage * weightedWait);

      if (option.breakdown) {
        option.waitingDays = weightedWait;
        option.breakdown.waiting = waitingCost;

        const base =
          option.breakdown.freightDelta +
          option.breakdown.handling +
          waitingCost +
          option.breakdown.slaPenalty;

        option.riskUplift = round2(base * risk);
        option.breakdown.riskUplift = option.riskUplift;
        option.cost = round2(base + option.riskUplift);
      }

      options.push(option);
    }
  }

    // 4. Dedicated charter as a capacity-independent fallback.
  if (config.features.charter) {
    const departure = Math.max(now, origDeparture) + config.charterLeadDays * DAY;
    const transit = Math.max(DAY, origArrival - origDeparture);
    const arrival = departure + transit + config.charterDelayDays * DAY;
    const freightDelta = config.charterPremiumPerTonne * tonnes;

    options.push(
      buildOption({
        shipment,
        type: 'charter',
        label: 'Charter a vessel',
        detail: `Dedicated vessel, ready in ${config.charterLeadDays} days · +${config.charterDelayDays} days transit · no shared capacity`,
        departure,
        arrival,
        origDeparture,
        origArrival,
        freightDelta,
        handling: 0,
        riskRate: 0,
        claims: [],
        legs: [],
        idSuffix: 'charter',
        meta: { confidence: 'confirmed' },
        config,
      })
    );
  }
  
  return options.sort((a, b) => a.cost - b.cost || a.id.localeCompare(b.id));
}