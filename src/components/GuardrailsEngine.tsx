'use client';

import React from 'react';
import { useAppState } from './AppState';
import { services } from '@/lib/services-catalog';
import {
  AlertTriangle,
  Lightbulb,
  CheckCircle,
  X,
  Info,
} from 'lucide-react';

interface GuardrailBannerProps {
  type: 'warning' | 'recommendation';
  id: string;
  title: string;
  message: string;
  actionLabel?: string;
  actionId?: string;
  dismissKey: string;
}

function GuardrailBanner({ type, id, title, message, actionLabel, actionId, dismissKey }: GuardrailBannerProps) {
  const { selectedServices, toggleService } = useAppState();
  const [dismissed, setDismissed] = React.useState(false);

  React.useEffect(() => {
    const stored = localStorage.getItem(`guardrail-dismissed-${dismissKey}`);
    if (stored) setDismissed(true);
  }, [dismissKey]);

  const handleDismiss = () => {
    setDismissed(true);
    localStorage.setItem(`guardrail-dismissed-${dismissKey}`, 'true');
  };

  const handleAction = () => {
    if (actionId) toggleService(actionId);
  };

  if (dismissed) return null;

  const isWarning = type === 'warning';
  const Icon = isWarning ? AlertTriangle : Lightbulb;
  const bgClass = isWarning 
    ? 'bg-amber-900/30 border-amber-700/50' 
    : 'bg-blue-900/30 border-blue-700/50';
  const iconColor = isWarning ? 'text-amber-400' : 'text-blue-400';
  const titleColor = isWarning ? 'text-amber-300' : 'text-blue-300';

  return (
    <div className={`flex items-start gap-3 p-4 rounded-lg border ${bgClass} animate-fade-in`}>
      <Icon className={`w-5 h-5 mt-0.5 flex-shrink-0 ${iconColor}`} />
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span className={`text-sm font-semibold ${titleColor}`}>
            {isWarning ? 'Warning' : 'AI Recommendation'}
          </span>
          <span className="text-xs text-slate-500 uppercase tracking-wide">{id}</span>
        </div>
        <h4 className="font-medium text-slate-100 mb-1">{title}</h4>
        <p className="text-sm text-slate-300">{message}</p>
        {(actionLabel && actionId) && (
          <button
            onClick={handleAction}
            className={`mt-2 px-3 py-1.5 text-xs font-medium rounded transition-colors ${
              isWarning
                ? 'bg-amber-600/20 text-amber-300 hover:bg-amber-600/40 border border-amber-700/50'
                : 'bg-blue-600/20 text-blue-300 hover:bg-blue-600/40 border border-blue-700/50'
            }`}
          >
            {actionLabel}
          </button>
        )}
      </div>
      <button
        onClick={handleDismiss}
        className="text-slate-500 hover:text-slate-300 flex-shrink-0 mt-0.5"
        aria-label="Dismiss"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
}

export function GuardrailsEngine() {
  const { selectedServices, toggleService, selectServices, showToast } = useAppState();

  const handleApplyAllRecommendations = () => {
    const recommendedIds = ['ai-bid-draft', 'disqualification-defence', 'evidence-vault', 'ai-win-theme', 'social-value-narrative'];
    const current = Array.from(selectedServices);
    const combined = Array.from(new Set([...current, ...recommendedIds]));
    selectServices(combined);
    showToast("Applied all recommended compliance guardrail services!");
  };

  const guardrails = React.useMemo(() => {
    const items: Array<{
      type: 'warning' | 'recommendation';
      id: string;
      title: string;
      message: string;
      actionLabel?: string;
      actionId?: string;
      dismissKey: string;
      condition: boolean;
    }> = [];

    // Warning W-01: Premium Red Team without AI Bid Draft
    const hasRedTeam = selectedServices.has('premium-red-team');
    const hasAIBidDraft = selectedServices.has('ai-bid-draft');
    if (hasRedTeam && !hasAIBidDraft) {
      items.push({
        type: 'warning',
        id: 'W-01',
        title: 'Premium Red Team Review without AI Bid Draft',
        message: 'Warning: Premium Red Team Review selected without AI Bid Draft. Ensure you have your own high-fidelity draft to upload, otherwise the £812.50 specialist fee is wasted.',
        actionLabel: 'Add AI Bid Draft (+£199)',
        actionId: 'ai-bid-draft',
        dismissKey: 'W-01',
        condition: true,
      });
    }

    // Warning W-02: Standstill Brief without Disqualification Defence
    const hasStandstill = selectedServices.has('standstill-interception-brief');
    const hasDQDefence = selectedServices.has('disqualification-defence');
    if (hasStandstill && !hasDQDefence) {
      items.push({
        type: 'warning',
        id: 'W-02',
        title: 'Standstill Brief without Disqualification Defence',
        message: 'Notice: Standstill Interception Brief is AI-only. To challenge and suspend the procurement, add Disqualification Defence Pack (£2,499) — your £499 brief fee is fully credited.',
        actionLabel: 'Add Disqualification Defence (+£2,499)',
        actionId: 'disqualification-defence',
        dismissKey: 'W-02',
        condition: true,
      });
    }

    // Warning W-03: Compliance Score without Evidence Vault
    const hasScore = selectedServices.has('compliance-currency-score');
    const hasVault = selectedServices.has('evidence-vault');
    if (hasScore && !hasVault) {
      items.push({
        type: 'warning',
        id: 'W-03',
        title: 'Compliance Currency Score without Evidence Vault',
        message: 'Warning: Score is AI-only. Storing policies browser-side is a prerequisite — add Evidence Vault (£29/month).',
        actionLabel: 'Add Evidence Vault (+£29/mo)',
        actionId: 'evidence-vault',
        dismissKey: 'W-03',
        condition: true,
      });
    }

    // Recommendation R-01: Evidence Mapping without Win-Theme
    const hasEvidenceMapping = selectedServices.has('evidence-mapping');
    const hasWinTheme = selectedServices.has('ai-win-theme');
    if (hasEvidenceMapping && !hasWinTheme) {
      items.push({
        type: 'recommendation',
        id: 'R-01',
        title: 'Add AI Win-Theme Generator',
        message: 'AI Recommendation: Add AI Win-Theme Generator (+£99). Mapping reveals your gaps; Win-Themes turn them into persuasive bid angles.',
        actionLabel: 'Add AI Win-Theme (+£99)',
        actionId: 'ai-win-theme',
        dismissKey: 'R-01',
        condition: true,
      });
    }

    // Recommendation R-02: Win-Theme without AI Bid Draft
    if (hasWinTheme && !hasAIBidDraft) {
      items.push({
        type: 'recommendation',
        id: 'R-02',
        title: 'Add AI Bid Draft',
        message: 'AI Recommendation: Add AI Bid Draft (+£199). Win-Themes are only useful if they structure your complete bid.',
        actionLabel: 'Add AI Bid Draft (+£199)',
        actionId: 'ai-bid-draft',
        dismissKey: 'R-02',
        condition: true,
      });
    }

    // Recommendation R-05: CRP without Social Value
    const hasCRP = selectedServices.has('crp-generator');
    const hasSocialValue = selectedServices.has('social-value-narrative');
    if (hasCRP && !hasSocialValue) {
      items.push({
        type: 'recommendation',
        id: 'R-05',
        title: 'Add Social Value Narrative',
        message: 'AI Recommendation: Add Social Value Narrative (+£99). Carbon Reduction (PPN 06/21) and Social Value (PPN 06/20) are mandatory together on major central gov bids.',
        actionLabel: 'Add Social Value (+£99)',
        actionId: 'social-value-narrative',
        dismissKey: 'R-05',
        condition: true,
      });
    }

    return items.filter(item => item.condition);
  }, [selectedServices]);

  if (guardrails.length === 0) {
    return (
      <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-8 h-full flex flex-col items-center justify-center">
        <CheckCircle className="w-12 h-12 text-green-500/50 mb-4" />
        <h3 className="text-lg font-semibold text-slate-300 mb-2">All Clear</h3>
        <p className="text-slate-500 text-center max-w-xs">
          No guardrail warnings or recommendations for your current selection.
          Add services to see contextual guidance.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-4 h-full overflow-y-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4 border-b border-slate-700 pb-3">
        <div>
          <h2 className="font-semibold text-slate-100 flex items-center gap-2">
            Guardrails Engine
            <span className="px-2 py-0.5 text-xs rounded bg-slate-700 text-slate-300 font-mono">
              {guardrails.filter(g => g.type === 'warning').length} Warnings, {guardrails.filter(g => g.type === 'recommendation').length} Recs
            </span>
          </h2>
        </div>
        <button
          onClick={handleApplyAllRecommendations}
          className="px-3 py-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold rounded text-xs transition-colors flex items-center gap-1.5 shadow"
        >
          <Lightbulb className="w-3.5 h-3.5 fill-slate-950" />
          <span>Auto-Resolve All Suggestions</span>
        </button>
      </div>
      <div className="space-y-3">
        {guardrails.map(guardrail => (
          <GuardrailBanner
            key={guardrail.id}
            type={guardrail.type}
            id={guardrail.id}
            title={guardrail.title}
            message={guardrail.message}
            actionLabel={guardrail.actionLabel}
            actionId={guardrail.actionId}
            dismissKey={guardrail.dismissKey}
          />
        ))}
      </div>
    </div>
  );
}