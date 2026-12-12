#!/usr/bin/env node
/**
 * OpenCode / Zed IDE / Kilo Code PAYG vs Monthly Plan Breakeven Estimator (2026-12-12)
 * Zero dependencies, zero network calls, zero API key collection.
 * Hypothetical parameter calculator only — not a live quote guarantee.
 * Live relay uptime board: https://jvlangai.com/alive?utm_source=github&utm_medium=cli&utm_campaign=g1030-18
 */
const args = process.argv.slice(2);
const getArg = (name, def) => {
  const idx = args.indexOf('--' + name);
  return idx >= 0 && args[idx + 1] ? Number(args[idx + 1]) : def;
};

const turnsPerDay = getArg('turns', 25);
const avgContextK = getArg('context-k', 80);
const cacheHit = Math.min(0.95, Math.max(0, getArg('cache-hit', 0.8)));
const days = getArg('days', 22);
const usdToCny = getArg('fx', 7.25);
const relayMultiplier = getArg('relay-mult', 0.55);
const inputRateUsdPerM = getArg('in-usd', 3);
const cachedRateUsdPerM = getArg('cache-usd', 0.3);
const outputRateUsdPerM = getArg('out-usd', 15);

const totalTurns = turnsPerDay * days;
const inputM = (totalTurns * avgContextK) / 1000;
const freshInputM = inputM * (1 - cacheHit);
const cachedInputM = inputM * cacheHit;
const outputM = (totalTurns * 1.2) / 1000;

const officialUsd = freshInputM * inputRateUsdPerM + cachedInputM * cachedRateUsdPerM + outputM * outputRateUsdPerM;
const noCacheRelayUsd = (inputM * inputRateUsdPerM + outputM * outputRateUsdPerM) * relayMultiplier;
const withCacheRelayUsd = officialUsd * relayMultiplier;

const result = {
  scenarioType: 'hypothetical_example_only',
  snapshotDate: '2026-12-12',
  aliveBaseline: {
    total: 776,
    stable: 356,
    recentDown: 7,
    consecutiveDownAlert: 410,
    insufficientEvidence: 3
  },
  boundaryNote: 'Website reachability does not guarantee API call success, billing consistency, or fund safety. Verify live status and test with small amounts before top-up.',
  inputs: {
    turnsPerDay,
    avgContextK,
    cacheHit,
    days,
    usdToCny,
    relayMultiplier,
    assumedRatesUsdPerM: {
      input: inputRateUsdPerM,
      cachedInput: cachedRateUsdPerM,
      output: outputRateUsdPerM
    }
  },
  estimatedMonthlyCostCny: {
    baselineAtAssumedRates: Math.round(officialUsd * usdToCny),
    relayWithCacheDiscount: Math.round(withCacheRelayUsd * usdToCny),
    relayWithoutCacheDiscount: Math.round(noCacheRelayUsd * usdToCny)
  },
  nextSteps: {
    balanceCalculator: 'https://jvlangai.com/guides/api-cost?utm_source=github&utm_medium=cli&utm_campaign=g1030-18#calculator',
    rateAuditor: 'https://jvlangai.com/tools/relay-rate-auditor?utm_source=github&utm_medium=cli&utm_campaign=g1030-18',
    workflowConfigFixer: 'https://jvlangai.com/tools/workflow-relay-config?utm_source=github&utm_medium=cli&utm_campaign=g1030-18',
    aliveBoard: 'https://jvlangai.com/alive?utm_source=github&utm_medium=cli&utm_campaign=g1030-18'
  }
};

console.log(JSON.stringify(result, null, 2));
