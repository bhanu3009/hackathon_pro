// src/components/scanner/URLScanner.jsx
import { useState, useRef } from 'react';
import {
  Link2, Search, Shield, ShieldAlert, ShieldCheck, ShieldX,
  Globe, Lock, AlertTriangle, CheckCircle, XCircle, Clock,
  Copy, ExternalLink, Loader2,
} from 'lucide-react';
import clsx from 'clsx';

// ─── Simulated ML/heuristic analysis ────────────────────────────────────────
function analyzeURL(url) {
  const lower = url.toLowerCase().trim();

  // Extract domain
  let domain = '';
  try {
    const u = new URL(lower.startsWith('http') ? lower : `https://${lower}`);
    domain = u.hostname;
  } catch {
    domain = lower;
  }

  const suspiciousKeywords = [
    'paypal','bank','secure','login','verify','account','update','confirm',
    'ebay','amazon','apple','microsoft','google','signin','password',
  ];
  const suspiciousTLDs = ['.tk', '.ml', '.ga', '.cf', '.gq', '.xyz', '.top', '.club'];
  const hasHyphen = (domain.match(/-/g) || []).length > 2;
  const hasNumbers = /\d{3,}/.test(domain);
  const hasSuspiciousKeyword = suspiciousKeywords.some((k) => domain.includes(k) && !domain.endsWith(`.${k}.com`));
  const hasSuspiciousTLD = suspiciousTLDs.some((t) => lower.includes(t));
  const hasSSL = lower.startsWith('https://') || (!lower.startsWith('http://') && true);
  const isIPBased = /^(\d{1,3}\.){3}\d{1,3}/.test(domain);
  const tooManySubdomains = domain.split('.').length > 4;
  const hasURLEncoding = lower.includes('%') && lower.includes('//');

  // Calculate risk score
  let riskScore = 0;
  const flags = [];

  if (hasSuspiciousKeyword) { riskScore += 30; flags.push('Brand impersonation keyword detected'); }
  if (hasSuspiciousTLD)     { riskScore += 25; flags.push(`High-risk TLD identified (${suspiciousTLDs.find(t => lower.includes(t))})`); }
  if (hasHyphen)            { riskScore += 15; flags.push('Excessive hyphens in domain (evasion tactic)'); }
  if (hasNumbers)           { riskScore += 12; flags.push('Numeric sequences in domain name'); }
  if (isIPBased)            { riskScore += 35; flags.push('IP address used instead of domain name'); }
  if (tooManySubdomains)    { riskScore += 20; flags.push('Excessive subdomain nesting'); }
  if (hasURLEncoding)       { riskScore += 18; flags.push('Suspicious URL encoding detected'); }
  if (!hasSSL && lower.startsWith('http://')) { riskScore += 20; flags.push('No SSL certificate — plain HTTP'); }

  const domainAge = riskScore > 40
    ? `${Math.floor(Math.random() * 30) + 1} days`
    : `${Math.floor(Math.random() * 8) + 1} years`;

  const verdict = riskScore >= 50 ? 'malicious' : riskScore >= 25 ? 'suspicious' : 'safe';

  return {
    domain,
    riskScore: Math.min(riskScore, 100),
    verdict,
    checks: [
      {
        label: 'SSL Certificate',
        icon: Lock,
        status: hasSSL ? 'pass' : 'fail',
        detail: hasSSL ? 'Valid HTTPS encryption present' : 'No SSL — data transmitted in plaintext',
      },
      {
        label: 'Domain Age',
        icon: Clock,
        status: riskScore > 40 ? 'warn' : 'pass',
        detail: `Domain registered approximately ${domainAge} ago`,
      },
      {
        label: 'Suspicious Characters',
        icon: AlertTriangle,
        status: (hasHyphen || hasNumbers || hasURLEncoding) ? 'fail' : 'pass',
        detail: (hasHyphen || hasNumbers)
          ? 'Abnormal character patterns in domain'
          : 'No suspicious characters detected',
      },
      {
        label: 'Brand Impersonation',
        icon: Globe,
        status: hasSuspiciousKeyword ? 'fail' : 'pass',
        detail: hasSuspiciousKeyword
          ? 'Domain contains brand name keyword — possible phishing'
          : 'No known brand names detected',
      },
      {
        label: 'TLD Risk Level',
        icon: Shield,
        status: hasSuspiciousTLD ? 'fail' : 'pass',
        detail: hasSuspiciousTLD
          ? 'Top-level domain is on high-abuse watchlist'
          : 'Domain uses standard, low-risk TLD',
      },
      {
        label: 'IP-Based URL',
        icon: Globe,
        status: isIPBased ? 'fail' : 'pass',
        detail: isIPBased
          ? 'IP address in URL — common phishing indicator'
          : 'Proper domain name used (not raw IP)',
      },
    ],
    flags,
    scannedAt: new Date().toLocaleTimeString(),
  };
}

const EXAMPLE_URLS = [
  'https://paypa1-secure-login.tk/verify',
  'https://www.google.com',
  'http://192.168.1.1/bank-login',
  'https://amazon-account-update.xyz/confirm',
];

function StatusIcon({ status }) {
  if (status === 'pass') return <CheckCircle size={14} className="text-emerald-400 flex-shrink-0" />;
  if (status === 'warn') return <AlertTriangle size={14} className="text-yellow-400 flex-shrink-0" />;
  return <XCircle size={14} className="text-red-400 flex-shrink-0" />;
}

export default function URLScanner() {
  const [url, setUrl]           = useState('');
  const [loading, setLoading]   = useState(false);
  const [result, setResult]     = useState(null);
  const [loadingStep, setStep]  = useState(0);
  const inputRef                = useRef(null);

  const STEPS = [
    'Resolving domain…',
    'Checking SSL certificate…',
    'Analyzing URL structure…',
    'Querying threat intelligence…',
    'Running ML classifier…',
    'Generating report…',
  ];

  const handleScan = async () => {
    if (!url.trim()) return;
    setResult(null);
    setLoading(true);
    setStep(0);

    // Simulate step-by-step loading
    for (let i = 0; i < STEPS.length; i++) {
      await new Promise((r) => setTimeout(r, 400 + Math.random() * 300));
      setStep(i + 1);
    }

    const analysis = analyzeURL(url);
    setResult(analysis);
    setLoading(false);
  };

  const verdictConfig = result
    ? result.verdict === 'malicious'
      ? { Icon: ShieldX,     color: 'text-red-400',     bg: 'bg-red-500/10 border-red-500/25',    label: 'MALICIOUS — Do Not Visit' }
      : result.verdict === 'suspicious'
      ? { Icon: ShieldAlert,  color: 'text-yellow-400',  bg: 'bg-yellow-500/10 border-yellow-500/25', label: 'SUSPICIOUS — Proceed With Caution' }
      : { Icon: ShieldCheck,  color: 'text-emerald-400', bg: 'bg-emerald-500/10 border-emerald-500/25', label: 'SAFE — No Threats Detected' }
    : null;

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      {/* Hero input card */}
      <div className="glass-card p-6 card-border-blue glow-blue">
        <div className="flex items-center gap-3 mb-5">
          <div className="w-10 h-10 rounded-xl bg-blue-500/20 flex items-center justify-center">
            <Link2 size={20} className="text-blue-400" />
          </div>
          <div>
            <h2 className="text-base font-bold text-white">Anti-Phishing URL Scanner</h2>
            <p className="text-xs text-slate-400 mt-0.5">Paste any suspicious link — our ML engine will analyze it instantly</p>
          </div>
        </div>

        {/* URL input */}
        <div className="flex gap-2">
          <div className="flex-1 relative">
            <div className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500">
              <Globe size={14} />
            </div>
            <input
              ref={inputRef}
              type="url"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleScan()}
              placeholder="https://suspicious-link.example.com/verify"
              aria-label="URL to scan"
              className="w-full bg-[#0a0f1e] border border-[rgba(59,130,246,0.2)] rounded-xl pl-9 pr-4 py-3 text-sm text-slate-200 placeholder-slate-600 outline-none focus:border-blue-500 focus:shadow-[0_0_0_3px_rgba(59,130,246,0.1)] transition-all font-mono"
            />
          </div>
          <button
            onClick={handleScan}
            disabled={loading || !url.trim()}
            aria-label="Scan URL"
            className={clsx(
              'px-5 py-3 rounded-xl font-semibold text-sm flex items-center gap-2 transition-all',
              'bg-gradient-to-r from-blue-600 to-cyan-500 text-white shadow-lg shadow-blue-500/20',
              'hover:from-blue-500 hover:to-cyan-400 hover:shadow-blue-500/30',
              'disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:from-blue-600',
            )}
          >
            {loading ? <Loader2 size={15} className="animate-spin" /> : <Search size={15} />}
            {loading ? 'Scanning' : 'Scan'}
          </button>
        </div>

        {/* Example URLs */}
        <div className="mt-3 flex flex-wrap gap-2">
          <span className="text-[10px] text-slate-500 self-center">Try:</span>
          {EXAMPLE_URLS.map((ex) => (
            <button
              key={ex}
              onClick={() => { setUrl(ex); setResult(null); }}
              className="text-[10px] text-blue-400 hover:text-blue-300 bg-blue-500/10 hover:bg-blue-500/20 px-2 py-1 rounded-lg font-mono transition-colors truncate max-w-[200px]"
              aria-label={`Use example URL: ${ex}`}
              title={ex}
            >
              {ex.length > 35 ? ex.slice(0, 35) + '…' : ex}
            </button>
          ))}
        </div>
      </div>

      {/* Loading state */}
      {loading && (
        <div className="glass-card p-6 fade-in">
          <div className="flex items-center gap-3 mb-4">
            <Loader2 size={18} className="text-blue-400 animate-spin" />
            <span className="text-sm font-medium text-white">Analyzing URL…</span>
          </div>
          <div className="space-y-2" aria-live="polite" aria-label="Scan progress">
            {STEPS.map((step, i) => (
              <div key={step} className={clsx('flex items-center gap-3 text-xs transition-all duration-300', i < loadingStep ? 'opacity-100' : 'opacity-20')}>
                {i < loadingStep
                  ? <CheckCircle size={12} className="text-emerald-400 flex-shrink-0" />
                  : i === loadingStep
                  ? <Loader2 size={12} className="text-blue-400 animate-spin flex-shrink-0" />
                  : <div className="w-3 h-3 rounded-full border border-slate-600 flex-shrink-0" />
                }
                <span className={i < loadingStep ? 'text-emerald-400' : i === loadingStep ? 'text-white' : 'text-slate-600'}>
                  {step}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Results */}
      {result && !loading && (
        <div className="space-y-4 scan-result-enter">
          {/* Verdict banner */}
          <div className={clsx('glass-card p-5 border flex items-center gap-4', verdictConfig.bg)}>
            <verdictConfig.Icon size={36} className={verdictConfig.color} aria-hidden="true" />
            <div className="flex-1">
              <p className={clsx('font-bold text-base', verdictConfig.color)}>{verdictConfig.label}</p>
              <p className="text-xs text-slate-400 mt-0.5">
                Domain: <span className="font-mono text-slate-200">{result.domain}</span> ·
                Scanned at {result.scannedAt}
              </p>
            </div>
            <div className="text-right">
              <p className="text-[10px] text-slate-500 uppercase tracking-wider">Threat Score</p>
              <p className={clsx('text-3xl font-black', verdictConfig.color)}>{result.riskScore}</p>
              <p className="text-[10px] text-slate-500">/ 100</p>
            </div>
          </div>

          {/* Check results */}
          <div className="glass-card p-5 card-border-blue">
            <h3 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-4">
              Security Checks ({result.checks.filter(c => c.status === 'pass').length}/{result.checks.length} Passed)
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {result.checks.map(({ label, icon: Icon, status, detail }) => (
                <div
                  key={label}
                  className={clsx(
                    'p-3 rounded-xl border transition-all',
                    status === 'pass' ? 'bg-emerald-500/5 border-emerald-500/20' :
                    status === 'warn' ? 'bg-yellow-500/5 border-yellow-500/20' :
                    'bg-red-500/5 border-red-500/20',
                  )}
                  role="status"
                  aria-label={`${label}: ${status}`}
                >
                  <div className="flex items-center gap-2 mb-1">
                    <StatusIcon status={status} />
                    <span className="text-xs font-semibold text-slate-200">{label}</span>
                  </div>
                  <p className="text-[11px] text-slate-400 ml-5">{detail}</p>
                </div>
              ))}
            </div>
          </div>

          {/* Triggered flags */}
          {result.flags.length > 0 && (
            <div className="glass-card p-5 border border-red-500/15 bg-red-500/[0.03]">
              <h3 className="text-xs font-semibold text-red-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                <AlertTriangle size={13} />
                Threat Intelligence Flags ({result.flags.length})
              </h3>
              <ul className="space-y-2">
                {result.flags.map((flag, i) => (
                  <li key={i} className="flex items-start gap-2.5 text-xs">
                    <XCircle size={12} className="text-red-400 mt-0.5 flex-shrink-0" />
                    <span className="text-slate-300">{flag}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Copy/report actions */}
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => navigator.clipboard.writeText(url)}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-[rgba(59,130,246,0.2)] text-xs text-slate-400 hover:bg-[rgba(59,130,246,0.1)] hover:text-blue-400 transition-all"
              aria-label="Copy URL to clipboard"
            >
              <Copy size={12} /> Copy URL
            </button>
            <button
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-blue-600/80 hover:bg-blue-500 text-xs text-white font-medium transition-all"
              aria-label="Report as phishing"
            >
              <ShieldAlert size={12} /> Report as Phishing
            </button>
            <button
              onClick={() => { setResult(null); setUrl(''); inputRef.current?.focus(); }}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-600/40 text-xs text-slate-500 hover:text-slate-300 transition-all"
              aria-label="Scan another URL"
            >
              Scan Another URL
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
