// src/data/mockData.js
// ─── Realistic mock transaction data ────────────────────────────────────────

const locations = [
  'New York, US', 'London, UK', 'Mumbai, IN', 'São Paulo, BR',
  'Singapore, SG', 'Dubai, UAE', 'Lagos, NG', 'Tokyo, JP',
  'Paris, FR', 'Sydney, AU', 'Toronto, CA', 'Berlin, DE',
  'Beijing, CN', 'Moscow, RU', 'Mexico City, MX',
];

const merchantCategories = [
  'Retail Purchase', 'ATM Withdrawal', 'Wire Transfer', 'Online Payment',
  'P2P Transfer', 'Crypto Exchange', 'Hotel Booking', 'Airline Ticket',
  'Recurring Bill', 'POS Terminal',
];

const flags = [
  ['Velocity anomaly detected', 'IP mismatch with registered address', 'New device fingerprint'],
  ['Unusual merchant category', 'Transaction amount 3σ above mean'],
  ['Multiple failed PIN attempts', 'Night-time transaction in foreign country', 'Card not present'],
  ['VPN/proxy detected', 'Device location mismatch'],
  ['Rapid card testing pattern', 'Micro-transaction before large withdrawal', 'Blacklisted BIN range'],
];

function randomBetween(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function generateTransaction(id, offsetMinutes = 0) {
  const risk = randomBetween(0, 100);
  const riskLevel = risk <= 30 ? 'safe' : risk <= 70 ? 'flagged' : 'blocked';
  const amount = riskLevel === 'blocked'
    ? randomBetween(2000, 95000)
    : riskLevel === 'flagged'
    ? randomBetween(300, 5000)
    : randomBetween(10, 800);

  const now = new Date();
  now.setMinutes(now.getMinutes() - offsetMinutes);
  const timeStr = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' });

  const flagSet = riskLevel === 'blocked'
    ? flags[randomBetween(0, flags.length - 1)]
    : riskLevel === 'flagged'
    ? flags[randomBetween(1, 2)]
    : [];

  const mlFeatures = {
    velocityScore: randomBetween(riskLevel === 'blocked' ? 70 : 10, 100),
    locationScore: randomBetween(riskLevel === 'blocked' ? 60 : 5, 95),
    behaviorScore: randomBetween(riskLevel === 'safe' ? 5 : 40, 90),
    deviceScore: randomBetween(riskLevel === 'blocked' ? 50 : 5, 85),
    amountScore: randomBetween(riskLevel === 'safe' ? 5 : 30, 90),
  };

  return {
    id: `TXN-${String(id).padStart(6, '0')}`,
    userId: `USR-${randomBetween(10000, 99999)}`,
    amount,
    currency: 'USD',
    location: locations[randomBetween(0, locations.length - 1)],
    merchant: merchantCategories[randomBetween(0, merchantCategories.length - 1)],
    riskScore: risk,
    riskLevel,
    time: timeStr,
    timestamp: now.toISOString(),
    flags: flagSet,
    mlFeatures,
    cardLast4: String(randomBetween(1000, 9999)),
    ipAddress: `${randomBetween(1,255)}.${randomBetween(0,255)}.${randomBetween(0,255)}.${randomBetween(1,254)}`,
    channel: ['Mobile App', 'Web Portal', 'ATM', 'POS Terminal', 'API'][randomBetween(0, 4)],
    status: riskLevel === 'blocked' ? 'BLOCKED' : riskLevel === 'flagged' ? 'UNDER_REVIEW' : 'APPROVED',
  };
}

export const initialTransactions = Array.from({ length: 22 }, (_, i) =>
  generateTransaction(100023 + i, i * randomBetween(1, 4))
);

export function generateNewTransaction() {
  return generateTransaction(randomBetween(200000, 999999), 0);
}

// ─── Sparkline data (7-day history) ─────────────────────────────────────────
export const sparklineData = {
  transactions: [12400, 15200, 13800, 17600, 16200, 18900, 21400],
  threats:      [42, 38, 55, 61, 48, 73, 89],
  phishing:     [8, 12, 7, 15, 11, 18, 14],
  health:       [98, 99, 97, 100, 98, 99, 100],
};

// ─── Chart data (24-hour transaction risk distribution) ─────────────────────
export const hourlyRiskData = Array.from({ length: 24 }, (_, h) => ({
  hour: `${String(h).padStart(2, '0')}:00`,
  safe: randomBetween(80, 300),
  flagged: randomBetween(5, 60),
  blocked: randomBetween(0, 20),
}));

// ─── Threat categories (pie/donut chart data) ────────────────────────────────
export const threatCategories = [
  { name: 'Card Not Present', value: 34, color: '#ef4444' },
  { name: 'Account Takeover', value: 22, color: '#f97316' },
  { name: 'Phishing', value: 18, color: '#f59e0b' },
  { name: 'Velocity Fraud', value: 15, color: '#8b5cf6' },
  { name: 'Synthetic ID', value: 11, color: '#3b82f6' },
];

// ─── System health metrics ───────────────────────────────────────────────────
export const systemHealth = {
  mlModelAccuracy: 97.3,
  apiLatency: 42,
  dbQueryTime: 18,
  uptime: '99.98%',
  lastModelRetrain: '2026-08-11 03:00 UTC',
  activeWorkers: 8,
  queueDepth: 127,
};
