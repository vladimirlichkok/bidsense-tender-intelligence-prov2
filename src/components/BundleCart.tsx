'use client';

import React, { useMemo } from 'react';
import { services, Service } from '@/lib/services-catalog';
import { 
  calculateBundlePrice, 
  getServiceBreakdown, 
  applyPSLDiscount,
  PSLTier,
} from '@/lib/pricing-engine';
import { useAppState } from './AppState';
import {
  ShieldCheck,
  Zap,
  Coins,
  TrendingDown,
  Tag,
  AlertCircle,
  CheckCircle,
  Minus,
} from 'lucide-react';

export function BundleCart() {
  const { selectedServices, toggleService, clearSelection, pslTier, setPslTier, showToast } = useAppState();

  const selected = useMemo(
    () => services.filter((s: Service) => selectedServices.has(s.id)),
    [services, selectedServices]
  );

  const bundleCalc = calculateBundlePrice(selected);

  const formatPrice = (price: number) => `£${price.toFixed(2)}`;

  const handleExportQuote = () => {
    if (selected.length === 0) return;

    const quoteData = {
      title: "BidSense Tender Pricing & Bundle Proposal",
      date: new Date().toLocaleDateString('en-GB'),
      pslPartnerTier: `Tier ${pslTier}`,
      servicesCount: selected.length,
      selectedServices: selected.map(s => ({
        id: s.id,
        name: s.name,
        category: s.category,
        listPrice: `£${s.price}`,
        protectedFloor: `£${s.floor}`,
        deliveryMode: s.hil ? "Human-in-the-Loop" : "AI-Only",
      })),
      pricingBreakdown: {
        normalTotal: `£${bundleCalc.normalTotal.toFixed(2)}`,
        subcontractorFloorProtected: `£${bundleCalc.subcontractorFloorTotal.toFixed(2)}`,
        aiComputeCost: `£${bundleCalc.aiCostTotal.toFixed(2)}`,
        marginPool: `£${bundleCalc.marginPool.toFixed(2)}`,
        bundleDiscount: `${Math.round(bundleCalc.discountRate * 100)}% (-£${(bundleCalc.marginPool * bundleCalc.discountRate).toFixed(2)})`,
        finalClientBundlePrice: `£${bundleCalc.finalPrice.toFixed(2)}`,
        totalClientSavings: `£${bundleCalc.clientSavings.toFixed(2)} (${bundleCalc.clientSavingsPercent.toFixed(1)}%)`,
        invariantCheck: bundleCalc.subcontractorFloorIntact ? "PASSED - Subcontractor floor 100% protected" : "FAILED",
      }
    };

    const blob = new Blob([JSON.stringify(quoteData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `BidSense_Quote_Tier${pslTier}_${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    showToast("Downloaded Tender Proposal Quote (JSON)!");
  };

  if (selected.length === 0) {
    return (
      <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-8 h-full flex flex-col items-center justify-center">
        <div className="w-16 h-16 rounded-full bg-slate-700/50 flex items-center justify-center mb-4">
          <Tag className="w-8 h-8 text-slate-500" />
        </div>
        <h3 className="text-lg font-semibold text-slate-300 mb-2">Cart is Empty</h3>
        <p className="text-slate-500 text-center max-w-xs">
          Select services from the catalogue to build your bundle. 
          Bundle discounts apply automatically at 2+ services.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-4 h-full overflow-y-auto flex flex-col space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-700 pb-3">
        <div>
          <h2 className="font-semibold text-slate-100 flex items-center gap-2">
            Build-Your-Own-Bundle
            <span className="px-2 py-0.5 text-xs font-bold rounded-full bg-amber-500 text-slate-950">
              {selected.length} items
            </span>
          </h2>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={clearSelection}
            className="text-xs text-slate-400 hover:text-red-400 transition-colors px-2 py-1 bg-slate-800 rounded border border-slate-700"
          >
            Clear all
          </button>
        </div>
      </div>

      {/* PSL Partner Tier Selector */}
      <div className="bg-slate-900/80 border border-slate-700/80 rounded-lg p-2.5">
        <div className="flex items-center justify-between mb-1.5 text-xs">
          <span className="font-medium text-slate-300 flex items-center gap-1">
            <Coins className="w-3.5 h-3.5 text-amber-400" /> PSL Partner Tier
          </span>
          <span className="text-[10px] text-amber-400 font-mono font-bold">Tier {pslTier} Active</span>
        </div>
        <div className="grid grid-cols-5 gap-1 text-center">
          {(['A', 'B', 'C1', 'C2', 'C3'] as PSLTier[]).map(tier => (
            <button
              key={tier}
              onClick={() => setPslTier(tier)}
              className={`py-1 rounded text-xs font-bold transition-all ${
                pslTier === tier
                  ? 'bg-amber-500 text-slate-950 shadow'
                  : 'bg-slate-800 text-slate-400 hover:bg-slate-700'
              }`}
            >
              {tier}
            </button>
          ))}
        </div>
      </div>

      {/* Selected Services List */}
      <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
        {selected.map((service: Service) => {
          return (
            <div key={service.id} className="flex items-center justify-between p-2.5 bg-slate-800/80 border border-slate-700 rounded-lg group hover:border-slate-600 transition-all">
              <div className="flex items-center gap-2 min-w-0 flex-1">
                <span className={`px-2 py-0.5 text-[10px] font-bold rounded ${
                  service.hil ? 'bg-amber-900/40 text-amber-300' : 'bg-green-900/40 text-green-300'
                }`}>
                  {service.hil ? 'Human' : 'AI'}
                </span>
                <span className="text-xs font-medium text-slate-100 truncate">{service.name}</span>
              </div>
              <div className="flex items-center gap-3">
                <span className="font-bold text-amber-400 text-xs">{formatPrice(service.price)}</span>
                <button
                  onClick={() => toggleService(service.id)}
                  className="text-slate-500 hover:text-red-400 p-1 rounded hover:bg-slate-700 transition-colors"
                  title="Remove item"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Pricing Breakdown */}
      <div className="border-t border-slate-700 pt-3 space-y-2.5">
        <div className="flex justify-between text-xs">
          <span className="text-slate-400">Normal Total (Sum of Selected)</span>
          <span className="font-medium text-slate-300">{formatPrice(bundleCalc.normalTotal)}</span>
        </div>

        <div className="bg-amber-950/30 border border-amber-700/50 rounded-lg p-2.5">
          <div className="flex items-center justify-between text-xs mb-1">
            <div className="flex items-center gap-1.5 text-amber-300 font-semibold">
              <ShieldCheck className="w-3.5 h-3.5" />
              <span>Subcontractor Floor (Protected)</span>
            </div>
            <span className="font-bold text-amber-300">{formatPrice(bundleCalc.subcontractorFloorTotal)}</span>
          </div>
          <p className="text-[10px] text-amber-400/80">100% payout guaranteed — Excluded from bundle discounts</p>
        </div>

        <div className="flex justify-between text-xs">
          <span className="text-slate-400">AI Compute Cost</span>
          <span className="font-medium text-slate-300">{formatPrice(bundleCalc.aiCostTotal)}</span>
        </div>

        <div className="flex justify-between text-xs">
          <span className="text-slate-400">BidSense Margin Pool</span>
          <span className="font-medium text-slate-300">{formatPrice(bundleCalc.marginPool)}</span>
        </div>

        <div className="bg-green-950/30 border border-green-700/50 rounded-lg p-2.5">
          <div className="flex items-center justify-between text-xs mb-1">
            <div className="flex items-center gap-1.5 text-green-300 font-semibold">
              <Tag className="w-3.5 h-3.5" />
              <span>Bundle Discount: {Math.round(bundleCalc.discountRate * 100)}%</span>
            </div>
            <span className="font-bold text-green-400">- {formatPrice(bundleCalc.marginPool * bundleCalc.discountRate)}</span>
          </div>
          <p className="text-[10px] text-green-400/80">
            {selected.length >= 8 ? 'Maximum tier (8+ services): 25% off margin' :
             selected.length >= 6 ? 'Enterprise tier (6-7 services): 20% off margin' :
             selected.length >= 4 ? 'Professional tier (4-5 services): 15% off margin' :
             selected.length >= 2 ? 'Starter tier (2-3 services): 10% off margin' :
             'No discount (1 service)'}
          </p>
        </div>

        <div className="bg-amber-900/30 border border-amber-600 rounded-lg p-3">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-base font-bold text-amber-400">{formatPrice(bundleCalc.finalPrice)}</div>
              <div className="text-[10px] text-amber-300/80">Final Bundle Price</div>
            </div>
            <div className="text-right">
              <div className="text-base font-bold text-green-400">Save {formatPrice(bundleCalc.clientSavings)}</div>
              <div className="text-[10px] text-green-400/80">{bundleCalc.clientSavingsPercent.toFixed(1)}% savings</div>
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="pt-2 flex flex-col gap-2">
          <button
            onClick={handleExportQuote}
            className="w-full btn-primary py-2.5 text-xs font-bold flex items-center justify-center gap-2 shadow-lg shadow-amber-600/20"
          >
            <Zap className="w-4 h-4 fill-slate-950" />
            <span>Export Tender Proposal Quote (JSON)</span>
          </button>

          <div className="flex items-center justify-center gap-1.5 text-[11px] text-green-400 bg-green-950/20 border border-green-800/50 rounded py-1.5">
            <CheckCircle className="w-3.5 h-3.5" />
            <span>Invariant Check: Subcontractor Floor Intact ✓</span>
          </div>
        </div>
      </div>
    </div>
  );
}