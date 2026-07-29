'use client';

import React, { useState, useEffect, createContext, useContext, ReactNode } from 'react';
import { Service } from '@/lib/services-catalog';
import { 
  calculateBundlePrice, 
  getServiceBreakdown, 
  calculateSimulator, 
  SimulatorInputs,
  SimulatorOutputs,
  SIMULATOR_PRESETS,
  applyPSLDiscount,
  PSLTier,
  invariantCheck
} from '@/lib/pricing-engine';
import {
  CheckSquare,
  Zap,
  Shield,
  Database,
  Calculator,
  AlertTriangle,
  Lightbulb,
  TrendingUp,
  Coins,
  Users,
  Briefcase,
  Clock,
  Plus,
  Minus,
  Target,
  ArrowUpRight,
  ShieldCheck,
  Info,
  X,
  ChevronDown,
  ChevronUp,
  Download,
  FileText,
  Settings,
  BarChart3,
  LineChart,
  PieChart,
} from 'lucide-react';

// Context for shared state
interface AppState {
  selectedServices: Set<string>;
  toggleService: (id: string) => void;
  selectServices: (ids: string[]) => void;
  clearSelection: () => void;
  simulatorInputs: SimulatorInputs;
  setSimulatorInputs: (inputs: Partial<SimulatorInputs>) => void;
  applyPreset: (preset: keyof typeof SIMULATOR_PRESETS) => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  pslTier: PSLTier;
  setPslTier: (tier: PSLTier) => void;
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  isSettingsOpen: boolean;
  setIsSettingsOpen: (open: boolean) => void;
  toastMessage: string | null;
  showToast: (msg: string) => void;
}

const AppStateContext = createContext<AppState | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [selectedServices, setSelectedServices] = useState<Set<string>>(new Set());
  const [simulatorInputs, setSimulatorInputsState] = useState<SimulatorInputs>(SIMULATOR_PRESETS.base);
  const [activeTab, setActiveTab] = useState('All');
  const [pslTier, setPslTierState] = useState<PSLTier>('A');
  const [searchQuery, setSearchQuery] = useState('');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage(prev => (prev === msg ? null : prev));
    }, 3000);
  };

  const toggleService = (id: string) => {
    setSelectedServices(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
        showToast(`Removed service from bundle cart`);
      } else {
        next.add(id);
        showToast(`Added service to bundle cart!`);
      }
      return next;
    });
  };

  const selectServices = (ids: string[]) => {
    setSelectedServices(new Set(ids));
    showToast(`Updated bundle with ${ids.length} selected services`);
  };

  const clearSelection = () => {
    setSelectedServices(new Set());
    showToast(`Cleared all items from bundle cart`);
  };

  const setSimulatorInputs = (inputs: Partial<SimulatorInputs>) => {
    setSimulatorInputsState(prev => ({ ...prev, ...inputs }));
  };

  const applyPreset = (preset: keyof typeof SIMULATOR_PRESETS) => {
    setSimulatorInputsState(SIMULATOR_PRESETS[preset]);
    showToast(`Applied ${preset.toUpperCase()} simulator preset!`);
  };

  const setPslTier = (tier: PSLTier) => {
    setPslTierState(tier);
    showToast(`Updated PSL Partner Tier to Tier ${tier}`);
  };

  return (
    <AppStateContext.Provider value={{
      selectedServices,
      toggleService,
      selectServices,
      clearSelection,
      simulatorInputs,
      setSimulatorInputs,
      applyPreset,
      activeTab,
      setActiveTab,
      pslTier,
      setPslTier,
      searchQuery,
      setSearchQuery,
      isSettingsOpen,
      setIsSettingsOpen,
      toastMessage,
      showToast,
    }}>
      {children}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-50 bg-amber-500 text-slate-950 px-4 py-2.5 rounded-lg shadow-xl font-bold text-xs flex items-center gap-2 animate-bounce">
          <Zap className="w-4 h-4" />
          <span>{toastMessage}</span>
        </div>
      )}
    </AppStateContext.Provider>
  );
}

export function useAppState() {
  const context = useContext(AppStateContext);
  if (!context) throw new Error('useAppState must be used within AppProvider');
  return context;
}