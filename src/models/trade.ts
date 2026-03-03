export interface Trade {
  id: number;
  date: string; // YYYY-MM-DD
  instrument: string;
  pnl: number;
  notes: string | null;
  created_at: string;
}

export interface TradeInput {
  date: string;
  instrument: string;
  pnl: number;
  notes?: string;
}

export interface TradeSummary {
  trades: Trade[];
  total: number;
}

export interface DaySummary {
  date: string;
  total: number;
}
