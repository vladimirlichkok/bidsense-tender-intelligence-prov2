'use client';

import React, { useMemo } from 'react';
import { useAppState } from './AppState';
import { 
  calculateSimulator, 
  SimulatorInputs,
  SimulatorOutputs,
  SIMULATOR_PRESETS,
} from '@/lib/pricing-engine';
import {
  TrendingUp,
  Coins,
  Users,
  Briefcase,
  Clock,
  Target,
  ArrowUpRight,
  Plus,
  Minus,
  ShieldCheck,
  Zap,
  BarChart3,
  DollarSign,
  Wallet,
  Building2,
  Rocket,
} from 'lucide-react';

const formatCurrency = (value: number) => {
  return new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency: 'GBP',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
};

const formatNumber = (value: number) => {
  return new Intl.NumberFormat('en-GB').format(value);
};

const PRESET_LABELS = {
  conservative: { label: 'Conservative Case', icon: ShieldCheck, color: 'text-blue-400', bg: 'bg-blue-900/20 border-blue-700/50' },
  base: { label: 'Base Case', icon: Target, color: 'text-amber-400', bg: 'bg-amber-900/20 border-amber-700/50' },
  upside: { label: 'Upside Case', icon: Rocket, color: 'text-green-400', bg: 'bg-green-900/20 border-green-700/50' },
};

interface SliderConfig {
  key: keyof SimulatorInputs;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  min: number;
  max: number;
  step: number;
  description: string;
}

const SLIDER_CONFIGS: SliderConfig[] = [
  {
    key: 'payingSMEs',
    label: 'Paying SMEs (Year 1)',
    icon: Users,
    min: 5,
    max: 200,
    step: 5,
    description: 'Each SME yields £800/yr avg. Sub-floor £75/yr, AI £12/yr',
  },
  {
    key: 'activeC2Partners',
    label: 'Active C2 Partners',
    icon: Building2,
    min: 0,
    max: 10,
    step: 1,
    description: 'Each pays £4,999/mo. Manager floor £1,500/mo, AI £200/mo',
  },
  {
    key: 'enterpriseTransformations',
    label: 'Enterprise Transformations',
    icon: Briefcase,
    min: 0,
    max: 15,
    step: 1,
    description: 'Sold at £12,999. Sub-floor £8,000, AI £500',
  },
  {
    key: 'smeAccelerators',
    label: 'SME Accelerators',
    icon: Zap,
    min: 0,
    max: 50,
    step: 1,
    description: 'Sold at £2,499. Sub-floor £1,000, AI £100',
  },
];

export function ProfitSimulator() {
  const { simulatorInputs, setSimulatorInputs, applyPreset } = useAppState();
  const outputs = useMemo(
    () => calculateSimulator(simulatorInputs),
    [simulatorInputs]
  );

  return (
    <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-4 h-full flex flex-col">
      <div className="flex items-center justify-between mb-4">
        <h2 className="font-semibold text-slate-100">Operational Profit Simulator</h2>
        <span className="px-2 py-0.5 text-xs rounded bg-slate-700 text-slate-400">
          Year 1 Projection
        </span>
      </div>

      {/* Preset Buttons */}
      <div className="flex gap-2 mb-4">
        {(Object.keys(SIMULATOR_PRESETS) as Array<keyof typeof SIMULATOR_PRESETS>).map(preset => {
          const { label, icon: Icon, color, bg } = PRESET_LABELS[preset];
          return (
            <button
              key={preset}
              onClick={() => applyPreset(preset)}
              className={`flex-1 flex items-center justify-center gap-2 px-3 py-2 rounded-lg border transition-all text-sm font-medium ${
                color
              } ${bg}`}
            >
              <Icon className="w-4 h-4" />
              {label}
            </button>
          );
        })}
      </div>

      {/* Interactive Sliders */}
      <div className="space-y-4 mb-4 flex-1 overflow-y-auto pr-2">
        {SLIDER_CONFIGS.map(({ key, label, icon: Icon, min, max, step, description }) => (
          <div key={key} className="bg-slate-800/50 border border-slate-700 rounded-lg p-4">
            <div className="flex items-center gap-3 mb-3">
              <div className="p-2 bg-slate-700/50 rounded-lg text-slate-400">
                <Icon className="w-5 h-5" />
              </div>
              <div className="flex-1">
                <label className="font-medium text-slate-100 text-sm">{label}</label>
                <p className="text-xs text-slate-500 mt-0.5">{description}</p>
              </div>
              <div className="w-16 text-right font-bold text-amber-400 text-sm">
                {formatNumber(simulatorInputs[key])}
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setSimulatorInputs({ [key]: Math.max(min, simulatorInputs[key] - step) })}
                disabled={simulatorInputs[key] <= min}
                className="p-2 rounded-lg bg-slate-700/50 text-slate-400 hover:bg-slate-600/50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                aria-label={`Decrease ${label}`}
              >
                <Minus className="w-5 h-5" />
              </button>
              <input
                type="range"
                min={min}
                max={max}
                step={step}
                value={simulatorInputs[key]}
                onChange={(e) => setSimulatorInputs({ [key]: parseInt(e.target.value) })}
                className="flex-1 h-2 bg-slate-700 rounded-lg appearance-none cursor-pointer accent-amber-500"
              />
              <button
                onClick={() => setSimulatorInputs({ [key]: Math.min(max, simulatorInputs[key] + step) })}
                disabled={simulatorInputs[key] >= max}
                className="p-2 rounded-lg bg-slate-700/50 text-slate-400 hover:bg-slate-600/50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                aria-label={`Increase ${label}`}
              >
                <Plus className="w-5 h-5" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* EBITDA Output Card */}
      <div className="bg-gradient-to-br from-emerald-900/30 to-emerald-900/10 border border-emerald-700/50 rounded-xl p-5 mt-auto">
        <div className="flex items-center gap-3 mb-4">
          <div className="p-3 bg-emerald-900/50 rounded-xl">
            <TrendingUp className="w-6 h-6 text-emerald-400" />
          </div>
          <div>
            <h3 className="font-semibold text-emerald-300">Year 1 EBITDA Net Cash Profit</h3>
            <p className="text-xs text-emerald-400/80">After subcontractor payouts, AI costs & OpEx</p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-4">
          <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-3">
            <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
              <Wallet className="w-3 h-3" />
              <span>Gross Revenue</span>
            </div>
            <div className="text-2xl font-bold text-amber-400">{formatCurrency(outputs.grossRevenue)}</div>
          </div>
          <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-3">
            <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
              <ShieldCheck className="w-3 h-3" />
              <span>Subcontractor Payouts</span>
            </div>
            <div className="text-2xl font-bold text-amber-300">{formatCurrency(outputs.subcontractorPayouts)}</div>
          </div>
          <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-3">
            <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
              <Zap className="w-3 h-3" />
              <span>AI Compute Costs</span>
            </div>
            <div className="text-2xl font-bold text-slate-400">{formatCurrency(outputs.aiComputeCosts)}</div>
          </div>
          <div className="bg-slate-800/50 border border-slate-700 rounded-lg p-3">
            <div className="flex items-center gap-2 text-xs text-slate-400 mb-1">
              <Building2 className="w-3 h-3" />
              <span>Operating Expenses</span>
            </div>
            <div className="text-2xl font-bold text-slate-400">{formatCurrency(outputs.operatingExpenses)}</div>
          </div>
        </div>

        <div className="bg-emerald-900/40 border border-emerald-600 rounded-xl p-5 mb-4">
          <div className="flex items-center justify-between mb-2">
            <div>
              <div className="text-xs text-emerald-300/80">EBITDA Net Cash Profit</div>
              <div className="text-4xl font-extrabold text-emerald-300">{formatCurrency(outputs.ebitdaNetCashProfit)}</div>
            </div>
            <div className="text-right">
              <div className="text-xs text-emerald-300/80">Retained Net Margin</div>
              <div className="text-3xl font-extrabold text-emerald-400">{outputs.retainedNetMarginPercent.toFixed(1)}%</div>
            </div>
          </div>
        </div>

        {/* Harare Baseline Multiplier */}
        <div className="bg-amber-900/30 border border-amber-700/50 rounded-xl p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Target className="w-6 h-6 text-amber-400" />
              <div>
                <div className="text-xs text-amber-300/80">Harare Baseline Multiplier</div>
                <div className="text-sm font-medium text-amber-400">{outputs.harareBaselineMultiplier.toFixed(1)}x Income Increase</div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-xs text-amber-300/80">vs £1,500/yr data-entry salary</div>
              <div className="text-xl font-bold text-amber-400">+{formatCurrency(Math.max(0, outputs.ebitdaNetCashProfit - 1500))}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}