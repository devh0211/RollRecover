import type { Card, Option } from '../types.engine.js';
import { toMs } from '../shared/cost.shared.js';

const inr = (n: number) => '₹' + new Intl.NumberFormat('en-IN').format(Math.round(n || 0));

function baselineOf(options: Option[]): number {
  const direct = options.filter(o => o.type === 'next_direct');

  if (direct.length > 0) return Math.min(...direct.map(o => o.cost));
  return options.length ? Math.max(...options.map(o => o.cost)) : 0;
}

export function buildCards(
  shipmentId: string,
  options: Option[],
  recommendedOptionId: string | null | undefined
): Card[] {
  if (options.length === 0) return [];

  const baseline = baselineOf(options);
  const byId = new Map(options.map(o => [o.id, o]));
  const cards: Card[] = [];
  const used = new Set<string>();

  const push = (
    option: Option | undefined,
    tag: string,
    reason: string,
    extra: Partial<Card> = {}
  ) => {
    if (!option || used.has(option.id)) return;

    used.add(option.id);
    cards.push({
      tag,
      optionId: option.id,
      option,
      reason,
      feasible: true,
      cautious: option.meta?.confidence === 'unknown' || option.meta?.confidence === 'stale',
      ...extra,
    });
  };

  const recommended = recommendedOptionId ? byId.get(recommendedOptionId) : undefined;

  if (recommended) {
    const recommendedReason = (() => {
      const saving = baseline - recommended.cost;
      const sla =
        recommended.slaBreachDays > 0
          ? ` Includes a ${recommended.slaBreachDays}-day SLA breach.`
          : ' Meets the SLA window.';

      const savingText =
        saving > 0
          ? ` Saves ${inr(saving)} vs the next direct sailing.`
          : saving < 0
          ? ` Costs ${inr(Math.abs(saving))} more than the next direct sailing.`
          : ' Matches the next direct sailing on cost.';

      return `${recommended.label}.${savingText}${sla}`;
    })();

    push(recommended, 'Recommended', recommendedReason, { recommended: true });
  }

  const cheapest = [...options].sort(
    (a, b) => a.cost - b.cost || a.id.localeCompare(b.id)
  )[0];

  push(
    cheapest,
    'Lowest cost',
    `${inr(cheapest.cost)} total · arrives ${new Date(toMs(cheapest.arrival)).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      timeZone: 'UTC',
    })} (${cheapest.arrivalDeltaDays >= 0 ? '+' : ''}${cheapest.arrivalDeltaDays} d vs booked).`
  );

  const fastest = [...options].sort(
    (a, b) => toMs(a.arrival) - toMs(b.arrival) || a.cost - b.cost || a.id.localeCompare(b.id)
  )[0];

  push(
    fastest,
    'Fastest arrival',
    `Arrives earliest · +${fastest.arrivalDeltaDays} d vs booked · ${inr(fastest.cost)} total.`
  );

  const safe = [...options].sort(
    (a, b) => a.slaBreachDays - b.slaBreachDays || a.cost - b.cost || a.id.localeCompare(b.id)
  )[0];

  push(
    safe,
    'Best for SLA',
    safe.slaBreachDays === 0
      ? `No SLA breach · ${inr(safe.cost)} total.`
      : `Smallest breach (${safe.slaBreachDays} d) · ${inr(safe.cost)} total.`
  );

  void shipmentId;
  return cards.slice(0, 4);
}