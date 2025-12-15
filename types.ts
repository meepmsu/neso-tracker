export interface NesoTransaction {
  id: string;
  timestamp: string; // ISO Date string
  amount: number;
  walletAddress: string;
  txHash: string;
}

export interface AggregatedData {
  date: string; // "YYYY-MM-DD" or "Week of..."
  amount: number;
  count: number; // Number of transactions in this period
}

export enum TimeFrame {
  DAILY = 'DAILY',
  WEEKLY = 'WEEKLY'
}

export interface WalletSummary {
  totalMinted: number;
  totalTransactions: number;
  bestDay: { date: string; amount: number } | null;
}