'use client';

import React, { useState } from 'react';
import { services, Service } from '@/lib/services-catalog';
import { getServiceBreakdown } from '@/lib/pricing-engine';
import { useAppState } from './AppState';
import {
  CheckSquare,
  Zap,
  Shield,
  Database,
  Coins,
  ShieldCheck,
  Zap as ZapIcon,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';

const CATEGORY_COLORS: Record<string, string> = {
  'Advisory & Assessment': 'bg-blue-900/30 border-blue-700 text-blue-300',
  'Transactional AI & Bid': 'bg-green-900/30 border-green-700 text-green-300',
  'High-Stakes Human & Legal': 'bg-red-900/30 border-red-700 text-red-300',
  'SaaS & Partner': 'bg-purple-900/30 border-purple-700 text-purple-300',
};

const CATEGORY_ICONS: Record<string, React.ComponentType<{ className?: string }>> = {
  'Advisory & Assessment': CheckSquare,
  'Transactional AI & Bid': Zap,
  'High-Stakes Human & Legal': Shield,
  'SaaS & Partner': Database,
};

export function ServiceCatalog() {
  const { 
    selectedServices, 
    toggleService, 
    selectServices, 
    clearSelection, 
    activeTab, 
    setActiveTab,
    searchQuery,
    setSearchQuery,
    showToast,
  } = useAppState();

  const [expandedCards, setExpandedCards] = useState<Set<string>>(new Set());
  const [deliveryFilter, setDeliveryFilter] = useState<'All' | 'HIL' | 'AI'>('All');

  const categories = ['All', 'Advisory & Assessment', 'Transactional AI & Bid', 'High-Stakes Human & Legal', 'SaaS & Partner'] as const;

  const getCategoryCount = (catName: string) => {
    if (catName === 'All') return services.length;
    return services.filter((s: Service) => s.category === catName).length;
  };

  const handleCategoryClick = (e: React.MouseEvent, cat: string) => {
    e.preventDefault();
    e.stopPropagation();
    setActiveTab(cat);
    // Reset search query and delivery filter so the user always sees the category items
    if (searchQuery) setSearchQuery('');
    if (deliveryFilter !== 'All') setDeliveryFilter('All');
    const count = getCategoryCount(cat);
    showToast(`Showing ${cat} (${count} services)`);
  };

  const filteredServices = services.filter((s: Service) => {
    // Category filter
    if (activeTab !== 'All' && s.category !== activeTab) return false;
    // Delivery mode filter
    if (deliveryFilter === 'HIL' && !s.hil) return false;
    if (deliveryFilter === 'AI' && s.hil) return false;
    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      const matchName = s.name.toLowerCase().includes(q);
      const matchDesc = s.desc.toLowerCase().includes(q);
      const matchId = s.id.toLowerCase().includes(q);
      return matchName || matchDesc || matchId;
    }
    return true;
  });

  const toggleExpand = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setExpandedCards(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSelectAllFiltered = () => {
    const allFilteredIds = filteredServices.map(s => s.id);
    const combined = new Set([...Array.from(selectedServices), ...allFilteredIds]);
    selectServices(Array.from(combined));
  };

  return (
    <div className="bg-slate-800/50 border border-slate-700 rounded-xl p-4 h-full flex flex-col space-y-4">
      {/* Top Search & Filter Bar */}
      <div className="space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search services by name, description, or ID (e.g., SVC-001, Bid Draft)..."
              className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-3 pr-8 py-2 text-xs text-slate-100 placeholder-slate-500 focus:border-amber-500 focus:ring-1 focus:ring-amber-500"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-2.5 text-xs text-slate-500 hover:text-slate-300"
              >
                ✕
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 text-xs">
            <button
              onClick={handleSelectAllFiltered}
              className="px-2.5 py-1.5 bg-slate-700/80 hover:bg-slate-700 text-slate-200 rounded border border-slate-600 transition-colors font-medium flex items-center gap-1"
            >
              <CheckSquare className="w-3.5 h-3.5 text-amber-400" /> Select Visible ({filteredServices.length})
            </button>
            {selectedServices.size > 0 && (
              <button
                onClick={clearSelection}
                className="px-2.5 py-1.5 bg-red-900/30 hover:bg-red-900/50 text-red-300 rounded border border-red-800/50 transition-colors font-medium"
              >
                Clear Cart ({selectedServices.size})
              </button>
            )}
          </div>
        </div>

        {/* Category Tabs & Delivery Filters */}
        <div className="space-y-2 pt-1 border-t border-slate-700/60">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              Category Filter:
            </span>
            <span className="text-[10px] text-amber-400 font-medium">
              Showing {filteredServices.length} of {services.length} services
            </span>
          </div>
          <div className="flex flex-wrap gap-1.5">
            {categories.map(cat => {
              const isActive = activeTab === cat;
              const count = getCategoryCount(cat);
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={(e) => handleCategoryClick(e, cat)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer flex items-center gap-1.5 ${
                    isActive
                      ? 'bg-amber-500 text-slate-950 font-bold border-2 border-amber-400 shadow-lg shadow-amber-500/20 ring-1 ring-amber-400'
                      : 'bg-slate-800/90 text-slate-300 border border-slate-700 hover:bg-slate-700 hover:text-slate-100 hover:border-slate-500'
                  }`}
                >
                  <span>{cat}</span>
                  <span className={`px-1.5 py-0.2 text-[10px] rounded-full font-mono ${
                    isActive ? 'bg-slate-950 text-amber-400 font-bold' : 'bg-slate-900 text-slate-400'
                  }`}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1 bg-slate-900/80 p-1 rounded-lg border border-slate-800 text-xs">
            <span className="text-[10px] text-slate-500 px-1 font-semibold">DELIVERY MODE:</span>
            <button
              onClick={() => setDeliveryFilter('All')}
              className={`px-2 py-0.5 rounded text-[11px] font-medium transition-colors ${
                deliveryFilter === 'All' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              All Modes
            </button>
            <button
              onClick={() => setDeliveryFilter('HIL')}
              className={`px-2 py-0.5 rounded text-[11px] font-medium transition-colors ${
                deliveryFilter === 'HIL' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              Human-in-Loop
            </button>
            <button
              onClick={() => setDeliveryFilter('AI')}
              className={`px-2 py-0.5 rounded text-[11px] font-medium transition-colors ${
                deliveryFilter === 'AI' ? 'bg-amber-500 text-slate-950 font-bold' : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              AI-Only
            </button>
          </div>
        </div>
      </div>

      {/* Service Cards List */}
      <div className="space-y-3 flex-1 overflow-y-auto pr-1">
        {filteredServices.map((service: Service) => {
          const isSelected = selectedServices.has(service.id);
          const isExpanded = expandedCards.has(service.id);
          const breakdown = getServiceBreakdown(service);
          const CategoryIcon = CATEGORY_ICONS[service.category] || CheckSquare;
          const categoryStyle = CATEGORY_COLORS[service.category] || 'bg-slate-800 text-slate-300';

          return (
            <div
              key={service.id}
              onClick={() => toggleService(service.id)}
              className={`relative rounded-lg border cursor-pointer transition-all ${
                isSelected
                  ? 'border-amber-500 bg-amber-500/10 ring-1 ring-amber-500/30'
                  : 'border-slate-700 bg-slate-800/60 hover:border-slate-500 hover:bg-slate-800'
              }`}
            >
              {/* Selection indicator / Checkbox */}
              <div className="absolute top-3 right-3 z-10 flex items-center gap-2">
                <span className={`px-2 py-0.5 text-[10px] font-bold rounded ${
                  isSelected ? 'bg-amber-500 text-slate-950' : 'bg-slate-700 text-slate-400'
                }`}>
                  {isSelected ? 'SELECTED' : '+ ADD'}
                </span>
                <input
                  type="checkbox"
                  checked={isSelected}
                  onChange={() => {}} // Controlled via parent card click
                  className="w-4 h-4 accent-amber-500 rounded border-slate-600 bg-slate-800 cursor-pointer"
                />
              </div>

              <div className="p-4 pr-24">
                <div className="flex items-start gap-3">
                  <div className={`p-2 rounded-lg ${categoryStyle} flex-shrink-0`}>
                    <CategoryIcon className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h4 className="font-semibold text-slate-100">{service.name}</h4>
                      <span className={`px-2 py-0.5 text-[10px] rounded-full font-medium ${categoryStyle}`}>
                        {service.category}
                      </span>
                      <span className={`px-2 py-0.5 text-[10px] rounded-full font-medium ${
                        service.hil
                          ? 'bg-amber-900/50 text-amber-300 border border-amber-700'
                          : 'bg-green-900/50 text-green-300 border border-green-700'
                      }`}>
                        {service.hil ? 'Human-in-Loop' : 'AI-Only'}
                      </span>
                    </div>
                    <p className="mt-1.5 text-xs text-slate-300 leading-relaxed">{service.desc}</p>
                    <div className="mt-2.5 flex items-center gap-4 text-xs">
                      <span className="font-bold text-amber-400 text-sm">
                        {formatPrice(service.price, service.period)}
                      </span>
                      <span className="text-slate-500">ID: {service.id}</span>
                      <span className="text-slate-400">
                        Protected Floor: <strong className="text-slate-300">£{service.floor}</strong>
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={(e) => toggleExpand(e, service.id)}
                    className="p-1.5 bg-slate-700/50 hover:bg-slate-700 text-slate-400 hover:text-amber-400 rounded transition-colors flex-shrink-0"
                    aria-label={isExpanded ? 'Collapse details' : 'Expand details'}
                  >
                    {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>
                </div>

                {/* Expanded Value Chain Breakdown */}
                {isExpanded && (
                  <div 
                    onClick={(e) => e.stopPropagation()} 
                    className="mt-4 pt-4 border-t border-slate-700 animate-slide-down cursor-default"
                  >
                    <h5 className="text-[11px] font-semibold text-amber-400 uppercase tracking-wider mb-2.5">
                      Value Chain Breakdown & Margin Safety
                    </h5>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      <div className="bg-slate-900/80 border border-slate-800 rounded-lg p-2.5">
                        <div className="flex items-center gap-1.5 text-[11px] text-slate-400 mb-1">
                          <Coins className="w-3.5 h-3.5 text-amber-400" />
                          Owner EBITDA Margin
                        </div>
                        <div className="text-xl font-bold text-amber-400">£{breakdown.ownerPayout.toFixed(2)}</div>
                        <div className="text-[10px] text-amber-400/80">{breakdown.ownerMarginPercent.toFixed(1)}% margin</div>
                      </div>
                      <div className="bg-amber-950/30 border border-amber-800/60 rounded-lg p-2.5">
                        <div className="flex items-center gap-1.5 text-[11px] text-amber-300 mb-1">
                          <ShieldCheck className="w-3.5 h-3.5 text-amber-300" />
                          Subcontractor Floor
                        </div>
                        <div className="text-xl font-bold text-amber-300">£{breakdown.floor.toFixed(2)}</div>
                        <div className="text-[10px] text-amber-400/80">100% floor intact</div>
                      </div>
                      <div className="bg-slate-900/80 border border-slate-800 rounded-lg p-2.5">
                        <div className="flex items-center gap-1.5 text-[11px] text-slate-400 mb-1">
                          <Zap className="w-3.5 h-3.5 text-green-400" />
                          Client Savings vs Manual
                        </div>
                        <div className="text-lg font-bold text-green-400">
                          Save £{Math.max(0, service.manual_cost - service.price).toFixed(0)}
                        </div>
                        <div className="text-[10px] text-green-400/80">
                          {(service.manual_cost > 0 ? ((service.manual_cost - service.price) / service.manual_cost * 100) : 0).toFixed(0)}% SME discount
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {filteredServices.length === 0 && (
        <div className="text-center py-12 text-slate-500">
          <Database className="w-10 h-10 mx-auto mb-2 opacity-50 text-amber-400" />
          <p className="text-sm font-medium">No services match your filters or search query "{searchQuery}"</p>
          <button
            onClick={() => {
              setSearchQuery('');
              setActiveTab('All');
              setDeliveryFilter('All');
            }}
            className="mt-2 text-xs text-amber-400 hover:underline"
          >
            Reset all filters
          </button>
        </div>
      )}
    </div>
  );
}

const formatPrice = (price: number, period?: string) => {
  if (period === 'month') return `£${price}/mo`;
  if (period === 'year') return `£${price}/yr`;
  return `£${price}`;
};