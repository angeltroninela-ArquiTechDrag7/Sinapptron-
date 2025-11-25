import React, { useState, useEffect } from 'react';
import { 
    QRKeyEntry, DataInputView, DetailedGraphView, 
    MonteCarloPanel, DossierView, FinalReportView, SelfImprovementView 
} from './components/FinancialVisuals';
import FloatingChatWidget from './components/FloatingChatWidget';
import { FinancialMetrics, AppStep } from './types';
import { calculateRunway, calculateAltmanZ, calculateIRR, generateMetricsHash, calculateProjections, calculateSurgicalPlan, ScenarioData } from './services/mathEngine';

const INITIAL_DATA: FinancialMetrics = {
    runwayDays: null, 
    altmanZScore: null,
    irr: null,
    netFlow: 0,
    cash: 0,
    debt: 0,
    revenue: 0,
    expenses: 0,
    totalAssets: 0,
    totalLiabilities: 0,
    ebit: 0,
    marketValueEquity: 0,
    retainedEarnings: 0,
    workingCapital: 0,
    auditState: 'ÓPTIMO',
    surgicalCut: 0,
    surgicalInject: 0,
    forensicDiagnosis: 'PENDIENTE DE ANÁLISIS...'
};

const FLOW_ORDER = [
    AppStep.INTRO, 
    AppStep.INPUT, 
    AppStep.GRAPHS, 
    AppStep.MONTE_CARLO, 
    AppStep.DOSSIER, 
    AppStep.REPORT, 
    AppStep.AUTO_IMPROVEMENT
];

const App: React.FC = () => {
    // --- STATE ---
    const [currentStepIndex, setCurrentStepIndex] = useState(0);
    const [metrics, setMetrics] = useState<FinancialMetrics>(INITIAL_DATA);
    const [hash, setHash] = useState<string>('---');
    const [projections, setProjections] = useState<ScenarioData[]>([]);

    // --- LOGIC ENGINE ---
    useEffect(() => {
        // Recalculate everything whenever inputs change
        const netFlow = metrics.revenue - metrics.expenses;
        
        const runway = calculateRunway(metrics.cash, netFlow);
        const altman = calculateAltmanZ(
            metrics.workingCapital, metrics.totalAssets, metrics.retainedEarnings, 
            metrics.ebit, metrics.marketValueEquity, metrics.totalLiabilities, metrics.revenue
        );
        const flows = [-1000, 200, 300, 400, 500];
        const irr = calculateIRR(flows);
        const proj = calculateProjections(metrics.cash, netFlow);
        const surgical = calculateSurgicalPlan(netFlow, metrics.cash, runway);

        // Update derived state
        setMetrics(prev => ({ 
            ...prev, 
            netFlow,
            runwayDays: runway, 
            altmanZScore: altman, 
            irr: irr,
            auditState: surgical.state,
            surgicalCut: surgical.cut,
            surgicalInject: surgical.inject,
            forensicDiagnosis: surgical.diagnosis
        }));
        setProjections(proj);
        setHash(generateMetricsHash({ ...metrics, netFlow, runwayDays: runway }));

    }, [metrics.revenue, metrics.expenses, metrics.debt, metrics.cash, metrics.totalAssets, metrics.workingCapital, metrics.retainedEarnings, metrics.totalLiabilities]);

    // --- NAVIGATION HELPERS ---
    const nextStep = () => {
        if (currentStepIndex < FLOW_ORDER.length - 1) {
            setCurrentStepIndex(prev => prev + 1);
        }
    };

    const prevStep = () => {
        if (currentStepIndex > 1) { // Stop at INPUT, don't go back to QR
            setCurrentStepIndex(prev => prev - 1);
        }
    };

    const currentStep = FLOW_ORDER[currentStepIndex];

    // --- RENDER CONTENT ---
    const renderContent = () => {
        switch (currentStep) {
            case AppStep.INTRO:
                return <QRKeyEntry onScanComplete={() => setCurrentStepIndex(1)} />;
            case AppStep.INPUT:
                return <DataInputView metrics={metrics} setMetrics={setMetrics} />;
            case AppStep.GRAPHS:
                return <DetailedGraphView metrics={metrics} />;
            case AppStep.MONTE_CARLO:
                return <MonteCarloPanel projections={projections} />;
            case AppStep.DOSSIER:
                return <DossierView metrics={metrics} hash={hash} />;
            case AppStep.REPORT:
                return <FinalReportView metrics={metrics} />;
            case AppStep.AUTO_IMPROVEMENT:
                return <SelfImprovementView />;
            default:
                return <div>UNKNOWN STATE</div>;
        }
    };

    const isBookMode = currentStepIndex > 0;

    return (
        // Main Container - Allows CSS background to show
        <div className="w-full h-[100dvh] overflow-hidden flex flex-col relative font-sans text-gray-800">
            
            {/* FLOATING CHAT WIDGET */}
            <FloatingChatWidget />

            {/* HEADER */}
            <header className="relative z-50 flex justify-between items-center p-4 border-b border-[#D4AF37]/20 bg-white/70 backdrop-blur-md h-16 flex-shrink-0">
                <div className="flex items-center gap-3">
                    {/* Animated Logo */}
                    <div className="relative w-8 h-8 flex items-center justify-center">
                        <div className="absolute inset-0 border-2 border-[#D4AF37] rotate-45 rounded-sm"></div>
                        <div className="absolute inset-1 border border-[#00B4D8] rotate-0 rounded-sm"></div>
                    </div>
                    <div>
                        <span className="font-sacred text-xl text-[#8A6E0A] tracking-widest font-black block leading-none">SINAPPTRON</span>
                        <span className="font-mono-tech text-[9px] text-[#00B4D8] tracking-[0.3em] block leading-none mt-1 font-bold">PRIME SYSTEM</span>
                    </div>
                </div>
                {isBookMode && (
                     <div className="font-mono-tech text-xs text-gray-500 font-bold">
                         PÁGINA {currentStepIndex} / {FLOW_ORDER.length - 1}
                     </div>
                )}
            </header>

            {/* MAIN CONTENT (The Digital Book) */}
            <main className="relative z-10 flex-grow p-0 overflow-hidden w-full h-full flex items-center justify-center">
                
                {/* Book Container */}
                <div className="w-full h-full md:max-w-5xl md:h-[95%] relative transition-all duration-500">
                    
                    {/* Page Content */}
                    <div className="w-full h-full relative overflow-hidden bg-transparent md:bg-white/40 md:backdrop-blur-xl md:border-x md:border-[#D4AF37]/20 shadow-2xl">
                         {renderContent()}
                    </div>

                    {/* Book Navigation Arrows (Desktop) */}
                    {isBookMode && (
                        <>
                            <button 
                                onClick={prevStep}
                                disabled={currentStepIndex <= 1}
                                className="hidden md:flex absolute -left-20 top-1/2 transform -translate-y-1/2 w-16 h-32 items-center justify-center text-[#D4AF37] opacity-60 hover:opacity-100 disabled:opacity-0 transition-opacity"
                            >
                                <span className="material-icons text-6xl drop-shadow-lg">chevron_left</span>
                            </button>
                            <button 
                                onClick={nextStep}
                                disabled={currentStepIndex >= FLOW_ORDER.length - 1}
                                className="hidden md:flex absolute -right-20 top-1/2 transform -translate-y-1/2 w-16 h-32 items-center justify-center text-[#D4AF37] opacity-60 hover:opacity-100 disabled:opacity-0 transition-opacity"
                            >
                                <span className="material-icons text-6xl drop-shadow-lg">chevron_right</span>
                            </button>
                        </>
                    )}

                    {/* Mobile Tap Zones for Navigation */}
                    {isBookMode && (
                        <div className="md:hidden absolute inset-0 pointer-events-none flex z-0">
                            <div className="w-1/6 h-full pointer-events-auto" onClick={prevStep}></div>
                            <div className="w-4/6 h-full"></div>
                            <div className="w-1/6 h-full pointer-events-auto" onClick={nextStep}></div>
                        </div>
                    )}
                </div>
            </main>

            {/* Footer Status Line */}
            <div className="h-6 bg-white/80 border-t border-[#D4AF37]/10 flex items-center justify-between px-4 text-[9px] font-mono-tech text-gray-500 z-50 font-bold backdrop-blur">
                <span>ARCHITECT: RICHARD FELIPE URBINA</span>
                <span className="text-[#00B4D8]">SECURE CONNECTION: ENCRYPTED</span>
            </div>

        </div>
    );
};

export default App;