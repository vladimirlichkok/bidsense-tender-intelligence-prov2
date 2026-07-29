'use client';

import React, { useRef } from 'react';
import { useAppState } from './AppState';
import { PSLTier } from '@/lib/pricing-engine';
import {
  Settings,
  X,
  Coins,
  Download,
  Upload,
  CheckCircle2,
  Sparkles,
  Zap,
  RotateCcw,
  Sliders,
  ShieldAlert,
} from 'lucide-react';

export function SettingsModal() {
  const { 
    isSettingsOpen, 
    setIsSettingsOpen, 
    pslTier, 
    setPslTier, 
    selectedServices, 
    selectServices, 
    clearSelection,
    simulatorInputs,
    setSimulatorInputs,
    showToast,
  } = useAppState();

  const fileInputRef = useRef<HTMLInputElement>(null);

  if (!isSettingsOpen) return null;

  const handleLoadRecommendedBundle = (presetName: 'nhs' | 'compliance' | 'defence') => {
    if (presetName === 'nhs') {
      selectServices(['ai-win-theme', 'ai-bid-draft', 'premium-red-team', 'crp-generator', 'social-value-narrative']);
      setPslTier('B');
      showToast("Loaded NHS Outcome Tender Bundle!");
    } else if (presetName === 'compliance') {
      selectServices(['compliance-baseline', 'compliance-currency-score', 'evidence-vault', 'evidence-mapping']);
      setPslTier('A');
      showToast("Loaded Compliance & Audit Baseline Bundle!");
    } else if (presetName === 'defence') {
      selectServices(['standstill-interception-brief', 'disqualification-defence', 'tupe-pension-audit']);
      setPslTier('C2');
      showToast("Loaded High-Stakes Disqualification Defence Bundle!");
    }
  };

  const handleExportWorkspace = () => {
    const backup = {
      version: '1.0.0',
      timestamp: new Date().toISOString(),
      pslTier,
      selectedServices: Array.from(selectedServices),
      simulatorInputs,
    };

    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `BidSense_Workspace_Backup_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    showToast("Workspace backup exported successfully!");
  };

  const handleImportWorkspace = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string);
        if (data.selectedServices && Array.isArray(data.selectedServices)) {
          selectServices(data.selectedServices);
        }
        if (data.pslTier) {
          setPslTier(data.pslTier);
        }
        if (data.simulatorInputs) {
          setSimulatorInputs(data.simulatorInputs);
        }
        showToast("Workspace configuration imported successfully!");
      } catch (err) {
        showToast("Failed to parse configuration file.");
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-700 rounded-xl w-full max-w-xl overflow-hidden shadow-2xl flex flex-col">
        {/* Header */}
        <div className="bg-slate-800 px-5 py-4 border-b border-slate-700 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Settings className="w-5 h-5 text-amber-400" />
            <h3 className="font-bold text-slate-100 text-base">Platform Workspace Settings & Presets</h3>
          </div>
          <button
            onClick={() => setIsSettingsOpen(false)}
            className="text-slate-400 hover:text-slate-100 transition-colors p-1 rounded-lg hover:bg-slate-700"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 space-y-5 overflow-y-auto max-h-[75vh]">
          {/* PSL Tier Selector */}
          <div className="bg-slate-800/60 border border-slate-700 rounded-lg p-4 space-y-3">
            <div className="flex items-center justify-between">
              <label className="text-xs font-bold text-slate-200 uppercase tracking-wide flex items-center gap-1.5">
                <Coins className="w-4 h-4 text-amber-400" /> PSL Preferred Supplier Tier
              </label>
              <span className="text-xs font-semibold text-amber-400 bg-amber-950/60 px-2 py-0.5 rounded border border-amber-800/50">
                Tier {pslTier} Selected
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Configures preferred supplier pricing tier rules across all AI managed agents and bundle calculators.
            </p>
            <div className="grid grid-cols-5 gap-2">
              {(['A', 'B', 'C1', 'C2', 'C3'] as PSLTier[]).map(tier => (
                <button
                  key={tier}
                  onClick={() => setPslTier(tier)}
                  className={`py-2 px-1 rounded-lg border text-xs font-bold transition-all ${
                    pslTier === tier
                      ? 'bg-amber-500 border-amber-400 text-slate-950 shadow-lg shadow-amber-500/20'
                      : 'bg-slate-900 border-slate-700 text-slate-300 hover:border-slate-500 hover:bg-slate-800'
                  }`}
                >
                  Tier {tier}
                </button>
              ))}
            </div>
          </div>

          {/* Quick Preset Bundle Loaders */}
          <div className="bg-slate-800/60 border border-slate-700 rounded-lg p-4 space-y-3">
            <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wide flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-400" /> Load Industry Preset Bundles
            </h4>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <button
                onClick={() => handleLoadRecommendedBundle('nhs')}
                className="p-3 bg-slate-900 border border-slate-700 hover:border-amber-500/80 hover:bg-amber-950/20 rounded-lg text-left transition-all"
              >
                <div className="font-bold text-xs text-amber-300 mb-1">NHS Tender Bundle</div>
                <div className="text-[10px] text-slate-400 leading-tight">5 Services (Win-Theme, Red Team, CRP)</div>
              </button>

              <button
                onClick={() => handleLoadRecommendedBundle('compliance')}
                className="p-3 bg-slate-900 border border-slate-700 hover:border-amber-500/80 hover:bg-amber-950/20 rounded-lg text-left transition-all"
              >
                <div className="font-bold text-xs text-blue-300 mb-1">Compliance Audit</div>
                <div className="text-[10px] text-slate-400 leading-tight">4 Services (Currency, Vault, Mapping)</div>
              </button>

              <button
                onClick={() => handleLoadRecommendedBundle('defence')}
                className="p-3 bg-slate-900 border border-slate-700 hover:border-amber-500/80 hover:bg-amber-950/20 rounded-lg text-left transition-all"
              >
                <div className="font-bold text-xs text-red-300 mb-1">Disqualification Defence</div>
                <div className="text-[10px] text-slate-400 leading-tight">3 Services (Standstill, TUPE, Legal)</div>
              </button>
            </div>
          </div>

          {/* Import / Export State */}
          <div className="bg-slate-800/60 border border-slate-700 rounded-lg p-4 space-y-3">
            <h4 className="text-xs font-bold text-slate-200 uppercase tracking-wide flex items-center gap-1.5">
              <Sliders className="w-4 h-4 text-blue-400" /> Backup & Workspace Management
            </h4>
            <div className="flex flex-col sm:flex-row gap-2">
              <button
                onClick={handleExportWorkspace}
                className="flex-1 py-2 px-3 bg-slate-900 border border-slate-700 hover:bg-slate-800 text-slate-200 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
              >
                <Download className="w-4 h-4 text-amber-400" /> Export Config JSON
              </button>

              <button
                onClick={() => fileInputRef.current?.click()}
                className="flex-1 py-2 px-3 bg-slate-900 border border-slate-700 hover:bg-slate-800 text-slate-200 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition-colors"
              >
                <Upload className="w-4 h-4 text-blue-400" /> Import Config JSON
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept=".json"
                onChange={handleImportWorkspace}
                className="hidden"
              />

              <button
                onClick={() => {
                  clearSelection();
                  showToast("Reset all workspace selections.");
                }}
                className="py-2 px-3 bg-red-950/40 border border-red-800 text-red-300 hover:bg-red-900/60 rounded-lg text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset
              </button>
            </div>
          </div>

          {/* AI Framework Connection Status */}
          <div className="bg-slate-900 p-3.5 rounded-lg border border-slate-800 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" />
              <div>
                <div className="text-xs font-bold text-slate-200">Gemini 3.6 Flash & CrewAI Engine</div>
                <div className="text-[10px] text-slate-500">Autonomous Server-Side Proxy Connected</div>
              </div>
            </div>
            <span className="px-2 py-0.5 text-[10px] font-bold bg-emerald-950 text-emerald-300 rounded border border-emerald-800/60">
              OPERATIONAL
            </span>
          </div>
        </div>

        {/* Footer */}
        <div className="bg-slate-800/80 px-5 py-3 border-t border-slate-700 flex justify-end">
          <button
            onClick={() => setIsSettingsOpen(false)}
            className="btn-primary text-xs px-5 py-2 font-bold"
          >
            Done & Save Settings
          </button>
        </div>
      </div>
    </div>
  );
}
