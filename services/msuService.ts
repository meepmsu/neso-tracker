import { NesoTransaction } from '../types';

/**
 * SIMULAÇÃO DA API:
 * Como não tenho acesso em tempo real à documentação exata da URL (https://msu.io/builder/docs),
 * criei este mock que simula o retorno de dados.
 * 
 * PARA INTEGRAÇÃO REAL:
 * Substitua o conteúdo de `fetchNesoHistory` pela chamada `fetch` real.
 */

// Gera dados aleatórios para demonstração
const generateMockData = (wallet: string): NesoTransaction[] => {
  const data: NesoTransaction[] = [];
  const today = new Date();
  
  // Gera dados para os últimos 60 dias
  for (let i = 0; i < 60; i++) {
    const date = new Date(today);
    date.setDate(date.getDate() - i);
    
    // Aleatoriamente decide se houve transações neste dia (70% de chance)
    if (Math.random() > 0.3) {
      const dailyTxCount = Math.floor(Math.random() * 5) + 1;
      
      for (let j = 0; j < dailyTxCount; j++) {
        data.push({
          id: `tx-${i}-${j}`,
          timestamp: date.toISOString(),
          amount: Math.floor(Math.random() * 1000) + 50, // Entre 50 e 1050 NESOs
          walletAddress: wallet,
          txHash: `0x${Math.random().toString(16).slice(2)}...`
        });
      }
    }
  }
  
  return data.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
};

export const fetchNesoHistory = async (walletAddress: string): Promise<NesoTransaction[]> => {
  // Simula delay de rede
  await new Promise(resolve => setTimeout(resolve, 1500));

  // --- CÓDIGO DE API REAL (Exemplo) ---
  // const response = await fetch(`https://api.msu.io/v1/wallets/${walletAddress}/neso-mints`);
  // if (!response.ok) throw new Error('Falha ao buscar dados');
  // return await response.json();
  // ------------------------------------

  if (walletAddress.length < 5) {
      throw new Error("Endereço de carteira inválido.");
  }

  return generateMockData(walletAddress);
};