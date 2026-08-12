// src/components/settings/SystemSettings.jsx
import { useState } from 'react';
import { Database, Cpu, Bell, Shield, Save, RefreshCw } from 'lucide-react';
import clsx from 'clsx';

function Toggle({ checked, onChange, id, label }) {
  return (
    <label htmlFor={id} className="flex items-center gap-3 cursor-pointer group">
      <button
        id={id}
        role="switch"
        aria-checked={checked}
        aria-label={label}
        onClick={() => onChange(!checked)}
        className={clsx(
          'relative w-10 h-5 rounded-full transition-all duration-300 flex-shrink-0 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:ring-offset-[#0d1530]',
          checked ? 'toggle-on' : 'toggle-off',
        )}
      >
        <span
          className={clsx(
            'absolute top-0.5 w-4 h-4 rounded-full bg-white shadow transition-transform duration-300',
            checked ? 'translate-x-5' : 'translate-x-0.5',
          )}
        />
      </button>
    </label>
  );
}

function SettingsRow({ label, desc, checked, onChange, id }) {
  return (
    <div className="flex items-center justify-between py-3.5 border-b border-[rgba(59,130,246,0.06)] last:border-0">
      <div>
        <p className="text-sm font-medium text-slate-200">{label}</p>
        {desc && <p className="text-[11px] text-slate-500 mt-0.5">{desc}</p>}
      </div>
      <Toggle id={id} checked={checked} onChange={onChange} label={label} />
    </div>
  );
}

export default function SystemSettings() {
  const [settings, setSettings] = useState({
    realtimeML: true,
    autoBlock: true,
    phishingScanner: true,
    emailAlerts: true,
    slackInteg: false,
    velocityCheck: true,
    geoBlocking: false,
    adaptiveLearning: true,
    darkPoolIntel: false,
    auditLogs: true,
  });

  const toggle = (key) => setSettings((s) => ({ ...s, [key]: !s[key] }));

  const [threshold, setThreshold] = useState(70);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="max-w-2xl mx-auto space-y-5">
      {/* ML Model Settings */}
      <div className="glass-card p-5 card-border-purple">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-8 h-8 rounded-lg bg-purple-500/20 flex items-center justify-center">
            <Cpu size={16} className="text-purple-400" />
          </div>
          <h3 className="text-sm font-semibold text-white">ML Model Configuration</h3>
        </div>
        <SettingsRow id="realtimeML"     label="Real-time Inference"       desc="Score every transaction as it arrives (< 50ms)" checked={settings.realtimeML}     onChange={() => toggle('realtimeML')} />
        <SettingsRow id="autoBlock"      label="Auto-Block High-Risk"       desc="Automatically block transactions scoring > threshold" checked={settings.autoBlock}      onChange={() => toggle('autoBlock')} />
        <SettingsRow id="adaptiveLearning" label="Adaptive Learning Mode"   desc="Continuously retrain on analyst feedback"   checked={settings.adaptiveLearning} onChange={() => toggle('adaptiveLearning')} />

        {/* Threshold slider */}
        <div className="mt-4 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <label htmlFor="threshold" className="text-slate-400 font-medium">Auto-Block Threshold</label>
            <span className="font-bold text-red-400">{threshold}% risk score</span>
          </div>
          <input
            id="threshold"
            type="range"
            min={50}
            max={95}
            value={threshold}
            onChange={(e) => setThreshold(Number(e.target.value))}
            aria-label="Auto-block risk threshold"
            className="w-full h-1.5 rounded-full bg-slate-700 appearance-none cursor-pointer accent-blue-500"
          />
          <div className="flex justify-between text-[10px] text-slate-600">
            <span>50% (Aggressive)</span>
            <span>95% (Conservative)</span>
          </div>
        </div>
      </div>

      {/* Security settings */}
      <div className="glass-card p-5 card-border-green">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-8 h-8 rounded-lg bg-emerald-500/20 flex items-center justify-center">
            <Shield size={16} className="text-emerald-400" />
          </div>
          <h3 className="text-sm font-semibold text-white">Security Policies</h3>
        </div>
        <SettingsRow id="phishingScanner"  label="URL Phishing Scanner"     desc="Scan all incoming URLs against threat database"  checked={settings.phishingScanner}  onChange={() => toggle('phishingScanner')} />
        <SettingsRow id="velocityCheck"    label="Velocity Anomaly Engine"   desc="Flag rapid successive transactions from one user" checked={settings.velocityCheck}    onChange={() => toggle('velocityCheck')} />
        <SettingsRow id="geoBlocking"      label="Geo-Blocking"              desc="Block transactions from high-risk jurisdictions"   checked={settings.geoBlocking}      onChange={() => toggle('geoBlocking')} />
        <SettingsRow id="darkPoolIntel"    label="Dark Web Intelligence"     desc="Match credentials against known breach databases"  checked={settings.darkPoolIntel}    onChange={() => toggle('darkPoolIntel')} />
      </div>

      {/* Notifications */}
      <div className="glass-card p-5 card-border-yellow">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-8 h-8 rounded-lg bg-yellow-500/20 flex items-center justify-center">
            <Bell size={16} className="text-yellow-400" />
          </div>
          <h3 className="text-sm font-semibold text-white">Notifications & Integrations</h3>
        </div>
        <SettingsRow id="emailAlerts"  label="Email Alerts"        desc="Send critical alerts to security@company.com" checked={settings.emailAlerts}  onChange={() => toggle('emailAlerts')} />
        <SettingsRow id="slackInteg"   label="Slack Integration"   desc="Post blocked transactions to #fraud-alerts channel" checked={settings.slackInteg}   onChange={() => toggle('slackInteg')} />
        <SettingsRow id="auditLogs"    label="Full Audit Logging"  desc="Log all analyst actions to immutable audit trail"   checked={settings.auditLogs}    onChange={() => toggle('auditLogs')} />
      </div>

      {/* Database info */}
      <div className="glass-card p-5 card-border-blue">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-8 h-8 rounded-lg bg-blue-500/20 flex items-center justify-center">
            <Database size={16} className="text-blue-400" />
          </div>
          <h3 className="text-sm font-semibold text-white">Database Connection</h3>
        </div>
        <div className="grid grid-cols-2 gap-3 text-xs">
          {[
            { label: 'Type',        value: 'MySQL 8.0' },
            { label: 'Host',        value: 'db.internal.bank.com' },
            { label: 'Database',    value: 'fraud_detection_db' },
            { label: 'Status',      value: '● Connected', color: 'text-emerald-400' },
            { label: 'Pool Size',   value: '10 connections' },
            { label: 'ORM',         value: 'SQLAlchemy 2.0' },
          ].map(({ label, value, color }) => (
            <div key={label} className="bg-[#0a0f1e] rounded-lg px-3 py-2.5">
              <p className="text-slate-500 text-[10px] uppercase tracking-wider">{label}</p>
              <p className={clsx('font-medium mt-0.5 font-mono', color || 'text-slate-200')}>{value}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Save button */}
      <div className="flex gap-2 justify-end">
        <button
          className="flex items-center gap-2 px-4 py-2.5 rounded-lg border border-slate-600/40 text-xs text-slate-400 hover:text-slate-200 transition-all"
          aria-label="Reset settings to defaults"
        >
          <RefreshCw size={13} /> Reset Defaults
        </button>
        <button
          onClick={handleSave}
          className={clsx(
            'flex items-center gap-2 px-5 py-2.5 rounded-lg text-xs font-semibold transition-all',
            saved
              ? 'bg-emerald-600 text-white'
              : 'bg-blue-600 hover:bg-blue-500 text-white',
          )}
          aria-label="Save settings"
        >
          <Save size={13} />
          {saved ? '✓ Saved!' : 'Save Settings'}
        </button>
      </div>
    </div>
  );
}
