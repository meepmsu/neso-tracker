import React, { useState, useMemo, useCallback } from 'react';
import { 
  ArrowLeft, 
  Wallet, 
  TrendingUp, 
  Calendar, 
  Filter,
  Coins
} from 'lucide-react';
import WalletInput from './components/WalletInput';
import StatsCard from './components/StatsCard';
import MintChart from './components/MintChart';
import { fetchNesoHistory } from './services/msuService';
import { NesoTransaction, AggregatedData, TimeFrame, WalletSummary } from './types';

function App() {
  const [wallet, setWallet] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [transactions, setTransactions] = useState<NesoTransaction[]>([]);
  const [error, setError] = useState<string | null>(null);
  
  // Filtros e View State
  const [timeFrame, setTimeFrame] = useState<TimeFrame>(TimeFrame.DAILY);
  const [daysFilter, setDaysFilter] = useState<number>(30); // Últimos 30 dias padrão

  const handleSearch = useCallback(async (address: string) => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchNesoHistory(address);
      setTransactions(data);
      setWallet(address);
    } catch (err: any) {
      setError(err.message || "Erro desconhecido ao buscar dados.");
    } finally {
      setLoading(false);
    }
  }, []);

  const handleReset = () => {
    setWallet(null);
    setTransactions([]);
    setError(null);
  };

  // Lógica de Processamento de Dados (Aggregation)
  const { chartData, summary, filteredTransactions } = useMemo(() => {
    if (!transactions.length) return { chartData: [], summary: null, filteredTransactions: [] };

    const now = new Date();
    const filterCutoff = new Date();
    filterCutoff.setDate(now.getDate() - daysFilter);

    // 1. Filtrar por data selecionada
    const relevantTx = transactions.filter(tx => new Date(tx.timestamp) >= filterCutoff);

    // 2. Calcular Sumário
    const totalMinted = relevantTx.reduce((acc, curr) => acc + curr.amount, 0);
    
    // Encontrar o melhor dia
    const dailyMap = new Map<string, number>();
    relevantTx.forEach(tx => {
      const day = tx.timestamp.split('T')[0];
      dailyMap.set(day, (dailyMap.get(day) || 0) + tx.amount);
    });

    let bestDay = null;
    let maxAmount = 0;
    dailyMap.forEach((amount, date) => {
      if (amount > maxAmount) {
        maxAmount = amount;
        bestDay = { date, amount };
      }
    });

    const summaryData: WalletSummary = {
      totalMinted,
      totalTransactions: relevantTx.length,
      bestDay
    };

    // 3. Agregar dados para o Gráfico e Tabela Agrupada
    let aggregated: AggregatedData[] = [];

    if (timeFrame === TimeFrame.DAILY) {
      // Ordenar chaves do mapa
      const sortedDays = Array.from(dailyMap.keys()).sort((a, b) => b.localeCompare(a));
      
      aggregated = sortedDays.map(date => {
        // Contar transações daquele dia
        const count = relevantTx.filter(tx => tx.timestamp.startsWith(date)).length;
        return {
          date,
          amount: dailyMap.get(date) || 0,
          count
        };
      });

    } else {
      // Agregação Semanal
      const weeklyMap = new Map<string, { amount: number, count: number }>();

      relevantTx.forEach(tx => {
        const d = new Date(tx.timestamp);
        // Ajustar para o primeiro dia da semana (Domingo)
        const day = d.getDay();
        const diff = d.getDate() - day;
        const startOfWeek = new Date(d.setDate(diff));
        const dateKey = startOfWeek.toISOString().split('T')[0]; // Data de início da semana

        const current = weeklyMap.get(dateKey) || { amount: 0, count: 0 };
        weeklyMap.set(dateKey, {
          amount: current.amount + tx.amount,
          count: current.count + 1
        });
      });

      const sortedWeeks = Array.from(weeklyMap.keys()).sort((a, b) => b.localeCompare(a));
      aggregated = sortedWeeks.map(weekStart => {
        const endOfWeek = new Date(weekStart);
        endOfWeek.setDate(endOfWeek.getDate() + 6);
        const label = `${weekStart}`;
        
        return {
          date: label,
          amount: weeklyMap.get(weekStart)!.amount,
          count: weeklyMap.get(weekStart)!.count
        };
      });
    }

    return { 
      chartData: aggregated, 
      summary: summaryData, 
      filteredTransactions: relevantTx 
    };
  }, [transactions, daysFilter, timeFrame]);

  if (!wallet) {
    return <WalletInput onSearch={handleSearch} isLoading={loading} />;
  }

  return (
    <div className="min-h-screen bg-orange-50 pb-20 font-sans">
      {/* Header */}
      <header className="bg-white/80 backdrop-blur-md border-b-2 border-orange-100 sticky top-0 z-50 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <button 
              onClick={handleReset}
              className="p-2 hover:bg-orange-50 rounded-xl transition-colors text-gray-500 hover:text-orange-500"
            >
              <ArrowLeft className="w-6 h-6" />
            </button>
            <div className="flex flex-col">
              <h2 className="text-xl font-black text-gray-800 flex items-center gap-2 tracking-tight">
                <Wallet className="w-6 h-6 text-orange-500" />
                Carteira
              </h2>
              <p className="text-xs text-gray-500 font-bold font-mono hidden sm:block bg-gray-100 px-2 rounded-md">{wallet}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 bg-green-100 text-green-700 border-2 border-green-200 rounded-full text-xs font-bold flex items-center gap-1 shadow-sm">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
              ONLINE
            </span>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {/* Error State */}
        {error && (
          <div className="bg-red-50 border-2 border-red-100 text-red-600 p-4 rounded-2xl shadow-sm font-medium">
            ⚠️ {error}
          </div>
        )}

        {/* Filters */}
        <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-2 rounded-3xl border border-orange-100 shadow-sm">
          <div className="flex items-center gap-3 px-4">
            <div className="flex items-center gap-2 text-gray-500 font-bold text-sm uppercase tracking-wide">
              <Filter className="w-4 h-4" />
              <span>Filtro:</span>
            </div>
            <select 
              value={daysFilter} 
              onChange={(e) => setDaysFilter(Number(e.target.value))}
              className="bg-orange-50 text-gray-800 border-none font-bold text-sm rounded-xl focus:ring-2 focus:ring-orange-300 block p-2 cursor-pointer hover:bg-orange-100 transition-colors"
            >
              <option value={7}>Últimos 7 dias</option>
              <option value={30}>Últimos 30 dias</option>
              <option value={90}>Últimos 90 dias</option>
            </select>
          </div>

          <div className="flex bg-orange-50 rounded-2xl p-1 gap-1">
            <button
              onClick={() => setTimeFrame(TimeFrame.DAILY)}
              className={`px-5 py-2 text-sm font-bold rounded-xl transition-all shadow-sm ${
                timeFrame === TimeFrame.DAILY 
                  ? 'bg-white text-orange-600 shadow-md ring-1 ring-orange-100' 
                  : 'text-gray-400 hover:text-gray-600 hover:bg-orange-100/50 shadow-none'
              }`}
            >
              Diário
            </button>
            <button
              onClick={() => setTimeFrame(TimeFrame.WEEKLY)}
              className={`px-5 py-2 text-sm font-bold rounded-xl transition-all shadow-sm ${
                timeFrame === TimeFrame.WEEKLY 
                  ? 'bg-white text-orange-600 shadow-md ring-1 ring-orange-100' 
                  : 'text-gray-400 hover:text-gray-600 hover:bg-orange-100/50 shadow-none'
              }`}
            >
              Semanal
            </button>
          </div>
        </div>

        {/* Stats Cards */}
        {summary && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <StatsCard 
              title="Total Mintado" 
              value={summary.totalMinted.toLocaleString('pt-BR')} 
              icon={Coins} 
              colorClass="text-orange-500"
            />
            <StatsCard 
              title="Transações" 
              value={summary.totalTransactions} 
              icon={TrendingUp} 
              colorClass="text-green-500"
            />
            <StatsCard 
              title="Melhor Dia" 
              value={summary.bestDay ? `${summary.bestDay.amount}` : '-'} 
              subtitle={summary.bestDay?.date}
              icon={Calendar} 
              colorClass="text-blue-500"
            />
          </div>
        )}

        {/* Chart Section */}
        <div className="bg-white border border-gray-100 rounded-3xl p-8 shadow-sm relative overflow-hidden">
          {/* Decorative circle */}
          <div className="absolute top-0 right-0 w-32 h-32 bg-orange-50 rounded-bl-full -mr-8 -mt-8 opacity-50 pointer-events-none"></div>
          
          <h3 className="text-xl font-black text-gray-800 mb-8 flex items-center gap-2">
            <span className="bg-orange-100 p-2 rounded-lg text-orange-500">
               <TrendingUp className="w-5 h-5" />
            </span>
            Histórico ({timeFrame === TimeFrame.DAILY ? 'Diário' : 'Semanal'})
          </h3>
          <MintChart data={chartData} timeFrame={timeFrame} />
        </div>

        {/* Detailed Table */}
        <div className="bg-white border border-gray-100 rounded-3xl overflow-hidden shadow-sm">
          <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
            <h3 className="text-lg font-black text-gray-800">Detalhamento</h3>
            <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">{chartData.length} Registros</span>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left text-gray-600">
              <thead className="text-xs text-gray-400 font-bold uppercase tracking-wider bg-white">
                <tr>
                  <th scope="col" className="px-8 py-5">Data</th>
                  <th scope="col" className="px-8 py-5">Quantidade</th>
                  <th scope="col" className="px-8 py-5 text-right">Transações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {chartData.map((row, index) => (
                  <tr key={index} className="hover:bg-orange-50/50 transition-colors group">
                    <td className="px-8 py-5 font-bold text-gray-700">
                      {row.date}
                    </td>
                    <td className="px-8 py-5 text-orange-600 font-black text-base group-hover:scale-105 transition-transform origin-left">
                      {row.amount.toLocaleString('pt-BR')} <span className="text-xs text-orange-300 font-bold ml-1">NESO</span>
                    </td>
                    <td className="px-8 py-5 text-right font-medium">
                      <span className="bg-gray-100 text-gray-600 px-3 py-1 rounded-full text-xs font-bold">
                        {row.count} tx
                      </span>
                    </td>
                  </tr>
                ))}
                {chartData.length === 0 && (
                  <tr>
                    <td colSpan={3} className="px-6 py-12 text-center text-gray-400 font-medium">
                      Nenhum dado encontrado para este período.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;