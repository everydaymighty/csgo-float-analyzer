import { useState, useEffect } from 'react'
import { Check, AlertTriangle, Key, Eye, EyeOff, Trash2, ExternalLink } from 'lucide-react'
import { getApiKey, setApiKey, clearApiKey } from '../services/csfloat'

const ENV_CSFLOAT_KEY = import.meta.env.VITE_CSFLOAT_API_KEY as string | undefined
const ENV_STEAM_KEY = import.meta.env.VITE_STEAM_API_KEY as string | undefined

function KeyField({
  label,
  value,
  onChange,
  onSave,
  onClear,
  saved,
  envValue,
  link,
  linkLabel,
}: {
  label: string
  value: string
  onChange: (v: string) => void
  onSave: () => void
  onClear: () => void
  saved: boolean
  envValue?: string
  link: string
  linkLabel: string
}) {
  const [show, setShow] = useState(false)

  return (
    <div className="bg-cs-card border border-cs-border rounded-xl p-5 space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Key size={16} className="text-cs-orange" />
          <h2 className="font-semibold text-cs-text">{label}</h2>
        </div>
        <a
          href={link}
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center gap-1 text-xs text-cs-subtle hover:text-cs-orange transition-colors"
        >
          <ExternalLink size={12} />
          {linkLabel}
        </a>
      </div>

      {envValue && (
        <div className="flex items-center gap-2 px-3 py-2 bg-green-500/10 border border-green-500/30 rounded-lg text-green-400 text-xs">
          <Check size={12} />
          Loaded from <code className="font-mono">.env</code> file — active
        </div>
      )}

      {!envValue && (
        <div className="flex gap-2">
          <div className="relative flex-1">
            <input
              type={show ? 'text' : 'password'}
              value={value}
              onChange={(e) => onChange(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && onSave()}
              placeholder="Paste your API key here"
              className="w-full bg-cs-surface border border-cs-border rounded-lg px-3 py-2.5 pr-10 text-sm font-mono text-cs-text placeholder:text-cs-subtle focus:outline-none focus:border-cs-orange/60"
            />
            <button
              type="button"
              onClick={() => setShow((s) => !s)}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-cs-subtle hover:text-cs-text"
            >
              {show ? <EyeOff size={14} /> : <Eye size={14} />}
            </button>
          </div>
          <button
            onClick={onSave}
            disabled={!value.trim()}
            className="px-4 py-2.5 bg-cs-orange text-white rounded-lg text-sm font-semibold disabled:opacity-40 hover:bg-cs-orange/90 transition-colors"
          >
            Save
          </button>
          <button
            onClick={onClear}
            className="p-2.5 border border-cs-border rounded-lg text-cs-subtle hover:text-red-400 hover:border-red-400/40 transition-colors"
            title="Clear saved key"
          >
            <Trash2 size={16} />
          </button>
        </div>
      )}

      {saved && !envValue && (
        <div className="flex items-center gap-1.5 text-xs text-green-400">
          <Check size={12} />
          Key saved to browser storage
        </div>
      )}

      {!envValue && !value && (
        <div className="flex items-center gap-1.5 text-xs text-yellow-400">
          <AlertTriangle size={12} />
          No key configured — some features will be unavailable
        </div>
      )}
    </div>
  )
}

export default function Settings() {
  const [csFloatKey, setCsFloatKey] = useState('')
  const [csFloatSaved, setCsFloatSaved] = useState(false)

  useEffect(() => {
    const stored = localStorage.getItem('csfloat_api_key')
    if (stored) setCsFloatKey(stored)
  }, [])

  function saveCsFloatKey() {
    setApiKey(csFloatKey.trim())
    setCsFloatSaved(true)
    setTimeout(() => setCsFloatSaved(false), 2000)
  }

  function clearCsFloatKey() {
    clearApiKey()
    setCsFloatKey('')
  }

  const activeKey = ENV_CSFLOAT_KEY || getApiKey()

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div>
        <h1 className="text-xl font-bold text-cs-text">Settings</h1>
        <p className="text-cs-subtle text-sm mt-1">Configure API keys to enable market data and float lookups.</p>
      </div>

      {/* Status summary */}
      <div className="bg-cs-card border border-cs-border rounded-xl p-4 space-y-2">
        <h2 className="text-sm font-semibold text-cs-text mb-2">Connection Status</h2>
        <StatusRow label="CSFloat API" active={!!activeKey} />
        <StatusRow label="Steam Web API" active={!!ENV_STEAM_KEY} />
        <StatusRow label="Float Lookup (api.csgofloat.com)" active note="Public — no key required" />
        <StatusRow label="Skin Database (ByMykel API)" active note="Public — no key required" />
      </div>

      {/* CSFloat key */}
      <KeyField
        label="CSFloat API Key"
        value={csFloatKey}
        onChange={setCsFloatKey}
        onSave={saveCsFloatKey}
        onClear={clearCsFloatKey}
        saved={csFloatSaved}
        envValue={ENV_CSFLOAT_KEY}
        link="https://csfloat.com/developer"
        linkLabel="Get key at csfloat.com/developer"
      />

      {/* Steam key */}
      <div className="bg-cs-card border border-cs-border rounded-xl p-5 space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Key size={16} className="text-cs-blue" />
            <h2 className="font-semibold text-cs-text">Steam Web API Key</h2>
          </div>
          <a
            href="https://steamcommunity.com/dev/apikey"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 text-xs text-cs-subtle hover:text-cs-orange transition-colors"
          >
            <ExternalLink size={12} />
            steamcommunity.com/dev/apikey
          </a>
        </div>

        {ENV_STEAM_KEY ? (
          <div className="flex items-center gap-2 px-3 py-2 bg-green-500/10 border border-green-500/30 rounded-lg text-green-400 text-xs">
            <Check size={12} />
            Loaded from <code className="font-mono">.env</code> file — active
          </div>
        ) : (
          <div className="flex items-center gap-1.5 text-xs text-yellow-400">
            <AlertTriangle size={12} />
            Not configured — add <code className="font-mono">VITE_STEAM_API_KEY</code> to your .env file
          </div>
        )}
      </div>

      {/* Info */}
      <div className="bg-cs-card border border-cs-border rounded-xl p-4 space-y-2 text-xs text-cs-subtle">
        <p className="font-semibold text-cs-text">Security Notes</p>
        <p>API keys saved here are stored in your browser's localStorage — they never leave your device.</p>
        <p>For permanent setup, add keys to a <code className="font-mono text-cs-text">.env</code> file in the project root (already gitignored).</p>
        <div className="font-mono bg-cs-surface rounded-lg p-3 text-[11px] space-y-1 mt-2">
          <div>VITE_CSFLOAT_API_KEY=your_key_here</div>
          <div>VITE_STEAM_API_KEY=your_key_here</div>
        </div>
      </div>
    </div>
  )
}

function StatusRow({ label, active, note }: { label: string; active: boolean; note?: string }) {
  return (
    <div className="flex items-center justify-between py-1">
      <span className="text-sm text-cs-subtle">{label}</span>
      <div className="flex items-center gap-2">
        {note && <span className="text-[11px] text-cs-subtle">{note}</span>}
        <div className={`flex items-center gap-1 text-xs font-medium ${active ? 'text-green-400' : 'text-red-400'}`}>
          <div className={`w-1.5 h-1.5 rounded-full ${active ? 'bg-green-400' : 'bg-red-400'}`} />
          {active ? 'Connected' : 'Not configured'}
        </div>
      </div>
    </div>
  )
}
