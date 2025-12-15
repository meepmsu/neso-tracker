import React, { useState } from 'react';
import { Search, Loader2 } from 'lucide-react';

interface WalletInputProps {
  onSearch: (wallet: string) => void;
  isLoading: boolean;
}

const WalletInput: React.FC<WalletInputProps> = ({ onSearch, isLoading }) => {
  const [input, setInput] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim()) {
      onSearch(input.trim());
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[70vh] px-4 relative overflow-hidden">
      {/* Decorative background elements reminiscent of Maple maps */}
      <div className="absolute top-20 left-10 w-32 h-32 bg-orange-200 rounded-full blur-3xl opacity-30 animate-pulse"></div>
      <div className="absolute bottom-20 right-10 w-40 h-40 bg-yellow-200 rounded-full blur-3xl opacity-30 animate-pulse delay-700"></div>

      <div className="w-full max-w-lg text-center space-y-8 z-10">
        <div className="space-y-3">
          <div className="inline-block px-4 py-1 bg-orange-100 text-orange-600 rounded-full text-sm font-bold tracking-wide uppercase mb-2 border border-orange-200">
            MSU Builder Tools
          </div>
          <h1 className="text-6xl font-black text-transparent bg-clip-text bg-gradient-to-br from-orange-500 to-red-500 drop-shadow-sm">
            Neso Tracker
          </h1>
          <p className="text-gray-600 text-lg font-medium">
            Rastreie seus mints diários e semanais no universo MSU.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="relative group">
          <div className="absolute -inset-1 bg-gradient-to-r from-orange-400 to-yellow-400 rounded-2xl blur opacity-30 group-hover:opacity-60 transition duration-200"></div>
          <div className="relative flex items-center bg-white rounded-2xl border-2 border-orange-100 p-2 shadow-xl focus-within:border-orange-400 transition-colors">
            <Search className="text-orange-400 ml-3 w-6 h-6" />
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Digite o endereço da carteira (0x...)"
              className="w-full bg-transparent text-gray-800 text-lg px-4 py-3 focus:outline-none placeholder-gray-400 font-bold"
              disabled={isLoading}
            />
            <button
              type="submit"
              disabled={isLoading || !input}
              className="bg-gradient-to-b from-orange-400 to-orange-500 hover:from-orange-500 hover:to-orange-600 text-white px-6 py-3 rounded-xl font-bold transition-all shadow-md transform active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 border-b-4 border-orange-700 active:border-b-0 active:mt-1"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  ...
                </>
              ) : (
                'BUSCAR'
              )}
            </button>
          </div>
        </form>
        
        <div className="flex justify-center gap-6 text-sm font-semibold text-gray-400">
          <span className="flex items-center gap-1 hover:text-orange-500 transition-colors">🍁 Seguro</span>
          <span className="flex items-center gap-1 hover:text-orange-500 transition-colors">🍄 Rápido</span>
          <span className="flex items-center gap-1 hover:text-orange-500 transition-colors">⚔️ Tempo Real</span>
        </div>
      </div>
    </div>
  );
};

export default WalletInput;