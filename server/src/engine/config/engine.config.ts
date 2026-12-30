const DEFAULT_ORG_SETTINGS = {
  storagePerDay: 45,
  demurragePerDay: 80,
  contractPenaltyPerDay: 150,
  freightPerTonne: 14000,
  charterPremiumPerTonne: 12000,
  handlingFeePerTonne: 1500,
  splitHandlingPerTonne: 800,
};

const DEFAULT_CONFIG = {
  congestionLoadPenalty: 0.35,
  transshipmentDays: 1,
  handlingFeePerTonne: 1500,
  splitHandlingPerTonne: 800,
  minSplitShare: 0.25,
  charterLeadDays: 2,
  charterDelayDays: 3,
  charterPremiumPerTonne: 12000,
  capacityConfidence: { unconfirmedPenalty: 0.15, staleAfterDays: 7 },
  uncertainty: {
    samples: 24,
    disruptionProb: 0.15,
    lostCapacityShare: 0.35,
    delayProb: 0.2,
    maxDelayDays: 3,
    fragileBelow: 0.8,
  },
  features: { hub: true, split: true, charter: true },
  preferences: { delayWeight: 0 },
  solverTimeLimitSec: 5,
};

function mergeConfig(overrides: any = {}): any {
  return {
    ...DEFAULT_CONFIG,
    ...overrides,
    capacityConfidence: { ...DEFAULT_CONFIG.capacityConfidence, ...(overrides.capacityConfidence || {}) },
    uncertainty: { ...DEFAULT_CONFIG.uncertainty, ...(overrides.uncertainty || {}) },
    features: { ...DEFAULT_CONFIG.features, ...(overrides.features || {}) },
    preferences: { ...DEFAULT_CONFIG.preferences, ...(overrides.preferences || {}) },
  };
}

function configFromOrg(org: any, overrides: any = {}): any {
  const settings = { ...DEFAULT_ORG_SETTINGS, ...((org && org.settings) || {}) };

  return mergeConfig({
    ...overrides,
    charterPremiumPerTonne: settings.charterPremiumPerTonne,
    handlingFeePerTonne: settings.handlingFeePerTonne,
    splitHandlingPerTonne: settings.splitHandlingPerTonne,
    preferences: { ...DEFAULT_CONFIG.preferences, ...(overrides.preferences || {}) },
  });
}

export { DEFAULT_CONFIG, DEFAULT_ORG_SETTINGS, mergeConfig, configFromOrg };
