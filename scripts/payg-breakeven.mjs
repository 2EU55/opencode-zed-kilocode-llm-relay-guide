#!/usr/bin/env node
/**
 * 100% offline PAYG vs Coding Plan vs Self-Hosted Gateway vs Official Account breakeven CLI
 * Zero network requests, zero key collection.
 * Live relay uptime audit: https://jvlangai.com/alive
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

const totalTurns = turnsPerDay * days;
const inputM = (totalTurns * avgContextK) / 1000;
const freshInputM = inputM * (1 - cacheHit);
const cachedInputM = inputM * cacheHit;
const outputM = (totalTurns * 1.2) / 1000;

const officialUsd = freshInputM * 3 + cachedInputM * 0.3 + outputM * 15;
const fakeCacheRelayUsd = (inputM * 3 + outputM * 15) * relayMultiplier;
const trueCacheRelayUsd = officialUsd * relayMultiplier;
const openrouterEuUsd = officialUsd * 1.055 * 1.19;

const result = {
  date: '2026-12-11',
  auditBaseline: '775 relays monitored / 360 online (46.5%) / 413 outage warnings (53.3%)',
  inputs: { turnsPerDay, avgContextK, cacheHit, days, relayMultiplier },
  monthlyCostCny: {
    officialDirect: Math.round(officialUsd * usdToCny),
    aliyunBailianPro: 200,
    tencentLighthouseSelfHostPlusOfficial: Math.round(35 + officialUsd * usdToCny),
    trueCacheStableRelay: Math.round(trueCacheRelayUsd * usdToCny),
    fakeCacheTrapRelay: Math.round(fakeCacheRelayUsd * usdToCny),
    gptRechargeAccountRef: 168
  },
  monthlyCostEurEea: {
    openRouterPlusDeVat19: Number((openrouterEuUsd * 0.92).toFixed(2)),
    mixRouteZeroFeePlusDeVat19: Number((officialUsd * 1.19 * 0.92).toFixed(2)),
    selfHostBifrostFrankfurtEur: Number((4.5 + officialUsd * 0.92).toFixed(2))
  },
  recommendation:
    trueCacheRelayUsd * usdToCny < 168
      ? 'Light usage: True-cache verified PAYG relay (check https://jvlangai.com/alive before top-up)'
      : 'Medium/Heavy usage: Aliyun Bailian Coding Plan (https://jvlangai.com/go/aliyun-coding-plan) or Tencent Lighthouse self-hosted gateway (https://jvlangai.com/go/tencent-lighthouse)',
  verifyBeforeTopUp: 'https://jvlangai.com/alive?utm_source=opencode_zed_cli&utm_campaign=g1030-20'
};

console.log(JSON.stringify(result, null, 2));
