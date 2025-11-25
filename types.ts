
export interface Source {
    title: string;
    uri: string;
}

export enum ProcessingMode {
    STANDARD = 'STANDARD', // Gemini 2.5 Flash
    THINKING = 'THINKING', // Gemini 3 Pro (High reasoning)
    SEARCH = 'SEARCH',     // Gemini 2.5 Flash + Google Search
}

export interface ChatMessage {
    id: string;
    role: 'user' | 'model' | 'system';
    text: string;
    timestamp: number;
    mode?: ProcessingMode;
    audioBase64?: string; // If message has associated audio
    sources?: Source[];   // Structured search grounding sources
}

export enum AppStep {
    INTRO = 'INTRO',
    SECURITY = 'SECURITY',
    INPUT = 'INPUT',
    GRAPHS = 'GRAPHS',
    MONTE_CARLO = 'MONTE_CARLO',
    DOSSIER = 'DOSSIER',
    REPORT = 'REPORT',
    AUTO_IMPROVEMENT = 'AUTO_IMPROVEMENT'
}

export interface FinancialMetrics {
    runwayDays: number | null;
    altmanZScore: number | null;
    irr: number | null;
    netFlow: number;
    cash: number;
    debt: number;
    revenue: number;
    expenses: number;
    totalAssets: number;
    totalLiabilities: number;
    ebit: number;
    marketValueEquity: number;
    retainedEarnings: number;
    workingCapital: number;
    // Audit Specifics
    auditState: 'CRÍTICO' | 'PRECAUCIÓN' | 'ÓPTIMO';
    surgicalCut: number;
    surgicalInject: number;
    forensicDiagnosis: string;
}

// Auto-Improvement Types
export interface ImprovementProposal {
    id: string;
    functionName: string;
    problem: string;
    solution: string;
    expectedImprovement: number;
    riskLevel: 'BAJO' | 'MEDIO' | 'ALTO' | 'CRÍTICO';
    authorization: 'AUTO-APLICABLE' | 'REQUIERE AUTORIZACIÓN';
    roadmapPhase: string;
}

export interface AnalysisResult {
    analyzedFunctions: number;
    slowFunctions: number;
    proposalsGenerated: number;
    averageImprovement: number;
    integrityHash: string;
    timestamp: string;
    proposals: ImprovementProposal[];
    consoleOutput: string[]; // For terminal effect
}