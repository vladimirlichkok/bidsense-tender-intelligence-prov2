'use client';

import { SettingsModal } from '@/components/SettingsModal';
import { useAppState } from '@/components/AppState';
import { ServiceCatalog } from '@/components/ServiceCatalog';
import { BundleCart } from '@/components/BundleCart';
import { GuardrailsEngine } from '@/components/GuardrailsEngine';
import { ProfitSimulator } from '@/components/ProfitSimulator';
import { CrewAiControlCenter } from '@/components/CrewAiControlCenter';
import { Shield, Zap, Briefcase, TrendingUp, Settings, Building2, Cpu } from 'lucide-react';

export default function HomePage() {
  const { setIsSettingsOpen } = useAppState();

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <SettingsModal />

      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/80 backdrop-blur-sm sticky top-0 z-40">
        <div className="max-w-full mx-auto px-4 py-3">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-amber-600 to-amber-800 rounded-xl shadow-lg shadow-amber-600/20">
                <Shield className="w-6 h-6 text-slate-950" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-slate-100 tracking-tight">BidSense</h1>
                <p className="text-xs text-slate-400">Unified Pricing & Bundle Builder v7.3</p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-3">
              <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 bg-slate-800 border border-slate-700 rounded-lg text-xs text-slate-400">
                <span className="font-medium text-amber-400 flex items-center gap-1">
                  <Cpu className="w-3.5 h-3.5" /> CrewAI Multi-Agent
                </span>
                <span className="text-slate-600">|</span>
                <span className="text-green-400">Zero-Capital</span>
                <span className="text-slate-600">|</span>
                <span className="text-blue-400">Client-Side First</span>
              </div>
              <button 
                onClick={() => setIsSettingsOpen(true)}
                className="btn-secondary text-sm flex items-center gap-1.5 hover:border-amber-500 transition-colors"
              >
                <Settings className="w-4 h-4 text-amber-400" />
                <span>Settings & Presets</span>
              </button>
            </div>
          </div>
        </div>
      </header>

        {/* Main Dashboard */}
        <main className="max-w-full mx-auto px-4 py-6 space-y-6">
          {/* Quick Stats Bar */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <StatCard 
              icon={Zap} 
              label="AI Services" 
              value="12" 
              subLabel="AI-Only" 
              color="text-green-400"
            />
            <StatCard 
              icon={Briefcase} 
              label="Human Services" 
              value="8" 
              subLabel="Human-in-Loop" 
              color="text-amber-400"
            />
            <StatCard 
              icon={Building2} 
              label="Partner Tiers" 
              value="5" 
              subLabel="A → C3" 
              color="text-blue-400"
            />
            <StatCard 
              icon={TrendingUp} 
              label="Margin Range" 
              value="21-99%" 
              subLabel="Per Service" 
              color="text-emerald-400"
            />
          </div>

          {/* Four-Zone Dashboard Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
            {/* Zone 1: Service Catalogue (Left) - 4 cols on lg */}
            <div className="lg:col-span-4 xl:col-span-4">
              <ServiceCatalog />
            </div>

            {/* Zone 2 & 3: Bundle Cart + Guardrails (Middle) - 4 cols on lg */}
            <div className="lg:col-span-4 xl:col-span-4 space-y-4">
              <BundleCart />
              <GuardrailsEngine />
            </div>

            {/* Zone 4: Profit Simulator (Right) - 4 cols on lg */}
            <div className="lg:col-span-4 xl:col-span-4">
              <ProfitSimulator />
            </div>
          </div>

          {/* CrewAI Managed Agents Control Center */}
          <CrewAiControlCenter />

          {/* Footer - Multi-Agent Status & Legal References */}
          <Footer />
        </main>
      </div>
  );
}

function StatCard({ icon: Icon, label, value, subLabel, color }: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  subLabel: string;
  color: string;
}) {
  return (
    <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-4">
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs text-slate-500 uppercase tracking-wider mb-1">{label}</p>
          <p className="text-2xl font-bold text-slate-100">{value}</p>
          <p className="text-xs text-slate-500 mt-0.5">{subLabel}</p>
        </div>
        <div className={`p-2 bg-slate-700/50 rounded-xl ${color}`}>
          <Icon className="w-6 h-6" />
        </div>
      </div>
    </div>
  );
}

function Footer() {
  const agentStatus = [
    { name: 'Competitor Price Monitor', status: 'ACTIVE', schedule: 'Daily 06:00 UTC' },
    { name: 'Market Rate Watcher', status: 'ACTIVE', schedule: 'Weekly Mon 06:00' },
    { name: 'Pricing Audit Agent', status: 'STABLE', schedule: 'On Commit' },
    { name: 'Bundle Optimizer', status: 'ACTIVE', schedule: 'Daily 02:00' },
    { name: 'Regulatory Change Radar', status: 'ACTIVE', schedule: 'Daily 04:00' },
    { name: 'Enterprise Programme Monitor', status: 'ACTIVE', schedule: 'Daily 08:00' },
  ];

  return (
    <footer className="mt-8 border-t border-slate-800 pt-6">
      {/* Multi-Agent Pipeline Status */}
      <div className="mb-6">
        <h3 className="font-semibold text-slate-100 mb-3 flex items-center gap-2">
          <span className="px-2 py-0.5 bg-slate-800 border border-slate-700 rounded text-xs text-slate-400">
            Decentralized Multi-Agent Pipeline
          </span>
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
          {agentStatus.map(agent => (
            <div key={agent.name} className="bg-slate-800/50 border border-slate-700 rounded-lg p-3">
              <div className="flex items-center justify-between mb-1">
                <span className="text-sm font-medium text-slate-300">{agent.name}</span>
                <span className={`px-2 py-0.5 text-xs rounded-full ${
                  agent.status === 'ACTIVE' 
                    ? 'bg-green-900/30 text-green-400 border border-green-700/50'
                    : 'bg-blue-900/30 text-blue-400 border border-blue-700/50'
                }`}>
                  {agent.status}
                </span>
              </div>
              <p className="text-xs text-slate-500">{agent.schedule}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Legal & Compliance Reference */}
      <details className="group">
        <summary className="flex items-center gap-3 cursor-pointer p-4 bg-slate-800/50 border border-slate-700 rounded-xl">
          <span className="text-slate-500">📋</span>
          <span className="font-medium text-slate-300">Legal & Compliance Reference</span>
          <span className="ml-auto text-slate-500">Click to expand</span>
        </summary>
        <div className="p-4 border-t border-slate-700 space-y-4 text-sm text-slate-400">
          <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-4">
            <h4 className="font-semibold text-amber-400 mb-2">GDPR Article 28(2) DPA Template</h4>
            <p>BidSense operates as a data processor under GDPR Art. 28(2). All subcontracting is disclosed in writing. The subcontractor floor invariant (professionals paid full market rate for actual hours) is a contractual guarantee enforceable under UK law. DPA template available on request.</p>
          </div>
          <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-4">
            <h4 className="font-semibold text-amber-400 mb-2">ICO SI 2018/480 — Registration Fee</h4>
            <p>BidSense qualifies for the micro-tier registration fee of £40/year under the Data Protection (Charges and Information) Regulations 2018 (SI 2018/480). Zero-capital compliance: no DPO required (fewer than 250 employees), no mandatory DPIA for client-side-only processing.</p>
          </div>
          <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-4">
            <h4 className="font-semibold text-amber-400 mb-2">UCTA 1977 — Liability Cap Clause</h4>
            <p>Standard clause: "BidSense's total aggregate liability shall not exceed 100% of fees paid by the client in the 12 months preceding the claim." Reasonable under UCTA 1977 s.11 and the reasonableness test (Schedule 2). Excludes liability for subcontractor professional negligence (separate professional indemnity applies).</p>
          </div>
          <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-4">
            <h4 className="font-semibold text-amber-400 mb-2">PA23 Standstill Interception s.51</h4>
            <p>Our Standstill Interception Brief (£499) identifies s.51 PA23 scoring breaches. If procedural breach found, Disqualification Defence Pack (£2,499) triggers automatic procurement suspension under s.51(3) PA23. The £499 brief fee is fully credited toward the defence pack. 10-day standstill period is statutory minimum; challenge must be filed within this window.</p>
          </div>
        </div>
      </details>

      {/* Bottom Attribution */}
      <div className="mt-8 pt-6 border-t border-slate-800 text-center text-xs text-slate-500">
        <p>BidSense v7.3 — Client-Side-First Pricing Architecture</p>
        <p className="mt-1">Built for UK Public Sector SMEs & PSLs | Zero-Capital | Client-Side Sovereignty | Subcontractor Floors Protected</p>
        <p className="mt-2">Founder: Nyasha Lionel Ramhewa (Harare, Zimbabwe) | Architecture: Hermes Agent (Nous Research)</p>
      </div>
    </footer>
  );
}