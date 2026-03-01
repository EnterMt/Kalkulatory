import React, { useState, useMemo } from 'react';
import { Plus, Trash2, Scissors, BarChart2, Settings, ArrowRight, Save, Download, Moon, Sun } from 'lucide-react';
import { optimizeCutting, PartInput, StockPiece } from './utils/optimizer';

export default function App() {
  const [isDark, setIsDark] = useState(false);
  const [stockLength, setStockLength] = useState<number>(6000);
  const [bladeWidth, setBladeWidth] = useState<number>(3);
  const [parts, setParts] = useState<PartInput[]>([
    { id: '1', length: 1500, quantity: 4 },
    { id: '2', length: 800, quantity: 6 },
    { id: '3', length: 2100, quantity: 2 },
  ]);

  const [results, setResults] = useState<StockPiece[] | null>(null);

  const handleAddPart = () => {
    setParts([...parts, { id: Math.random().toString(36).substring(7), length: 1000, quantity: 1 }]);
  };

  const handleRemovePart = (id: string) => {
    setParts(parts.filter(p => p.id !== id));
  };

  const handleUpdatePart = (id: string, field: keyof PartInput, value: number) => {
    setParts(parts.map(p => p.id === id ? { ...p, [field]: value } : p));
  };

  const handleOptimize = () => {
    const res = optimizeCutting(stockLength, bladeWidth, parts);
    setResults(res);
  };

  const totalParts = parts.reduce((acc, p) => acc + p.quantity, 0);
  const totalLengthNeeded = parts.reduce((acc, p) => acc + (p.length * p.quantity), 0);
  
  const totalWaste = results ? results.reduce((acc, r) => acc + r.waste, 0) : 0;
  const totalStockNeeded = results ? results.length : 0;
  const totalStockLength = totalStockNeeded * stockLength;
  const yieldPercentage = totalStockLength > 0 ? ((totalLengthNeeded / totalStockLength) * 100).toFixed(1) : '0.0';

  return (
    <div className={isDark ? 'dark' : ''}>
      <div className="min-h-screen bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-sans pb-12 transition-colors duration-200">
        {/* Header */}
        <header className="bg-white dark:bg-slate-800 border-b border-slate-200 dark:border-slate-700 px-6 py-4 sticky top-0 z-10 shadow-sm transition-colors duration-200">
          <div className="max-w-7xl mx-auto flex items-center justify-between">
            <h1 className="text-xl font-semibold flex items-center gap-2 text-slate-800 dark:text-slate-100">
              <div className="bg-blue-600 p-2 rounded-lg text-white">
                <Scissors className="w-5 h-5" />
              </div>
              Optymalizator Cięcia
            </h1>
            <div className="flex items-center gap-4">
              <button
                onClick={() => setIsDark(!isDark)}
                className="p-2 text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 bg-slate-100 dark:bg-slate-700 rounded-lg transition-colors"
                title="Zmień motyw"
              >
                {isDark ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </button>
              <button 
                onClick={handleOptimize}
                className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg font-medium transition-colors flex items-center gap-2 shadow-sm"
              >
                <BarChart2 className="w-4 h-4" />
                Optymalizuj
              </button>
            </div>
          </div>
        </header>
        
        <main className="max-w-7xl mx-auto p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
          
          {/* Left Column: Inputs */}
          <div className="lg:col-span-4 space-y-6">
            
            {/* Settings Card */}
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden transition-colors duration-200">
              <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-700 flex items-center gap-2 bg-slate-50/50 dark:bg-slate-800/50">
                <Settings className="w-4 h-4 text-slate-500 dark:text-slate-400" />
                <h2 className="font-semibold text-slate-700 dark:text-slate-200">Parametry Materiału</h2>
              </div>
              <div className="p-5 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">
                    Długość handlowa (mm)
                  </label>
                  <input 
                    type="number" 
                    value={stockLength || ''} 
                    onChange={(e) => setStockLength(Number(e.target.value))}
                    className="w-full border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                    min="1"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-slate-600 dark:text-slate-300 mb-1">
                    Naddatek na cięcie (mm)
                  </label>
                  <input 
                    type="number" 
                    value={bladeWidth || ''} 
                    onChange={(e) => setBladeWidth(Number(e.target.value))}
                    className="w-full border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                    min="0"
                    step="0.1"
                  />
                </div>
              </div>
            </div>

            {/* Parts List Card */}
            <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden flex flex-col transition-colors duration-200" style={{ maxHeight: 'calc(100vh - 280px)' }}>
              <div className="px-5 py-4 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between bg-slate-50/50 dark:bg-slate-800/50">
                <h2 className="font-semibold text-slate-700 dark:text-slate-200">Elementy do ucięcia</h2>
                <span className="text-xs font-medium bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 px-2 py-1 rounded-full">
                  {totalParts} szt.
                </span>
              </div>
              
              <div className="p-5 overflow-y-auto flex-1 space-y-3">
                {parts.length === 0 ? (
                  <div className="text-center py-8 text-slate-500 dark:text-slate-400 text-sm">
                    Brak elementów. Dodaj pierwszy element do cięcia.
                  </div>
                ) : (
                  parts.map((part, index) => (
                    <div key={part.id} className="flex items-center gap-3 group">
                      <div className="w-6 text-center text-xs font-medium text-slate-400 dark:text-slate-500">
                        {index + 1}.
                      </div>
                      <div className="flex-1">
                        <div className="relative">
                          <input 
                            type="number" 
                            value={part.length || ''} 
                            onChange={(e) => handleUpdatePart(part.id, 'length', Number(e.target.value))}
                            className="w-full border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white rounded-lg pl-3 pr-8 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                            placeholder="Długość"
                            min="1"
                          />
                          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 dark:text-slate-500 pointer-events-none">mm</span>
                        </div>
                      </div>
                      <div className="w-24">
                        <div className="relative">
                          <input 
                            type="number" 
                            value={part.quantity || ''} 
                            onChange={(e) => handleUpdatePart(part.id, 'quantity', Number(e.target.value))}
                            className="w-full border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-700 text-slate-900 dark:text-white rounded-lg pl-3 pr-8 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-all"
                            placeholder="Ilość"
                            min="1"
                          />
                          <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-slate-400 dark:text-slate-500 pointer-events-none">szt</span>
                        </div>
                      </div>
                      <button 
                        onClick={() => handleRemovePart(part.id)}
                        className="p-2 text-slate-400 dark:text-slate-500 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors opacity-0 group-hover:opacity-100 focus:opacity-100"
                        title="Usuń"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  ))
                )}
              </div>
              
              <div className="p-4 border-t border-slate-100 dark:border-slate-700 bg-slate-50/50 dark:bg-slate-800/50">
                <button 
                  onClick={handleAddPart}
                  className="w-full py-2 border-2 border-dashed border-slate-300 dark:border-slate-600 text-slate-600 dark:text-slate-300 rounded-lg hover:border-blue-500 dark:hover:border-blue-500 hover:text-blue-600 dark:hover:text-blue-400 transition-colors flex items-center justify-center gap-2 text-sm font-medium"
                >
                  <Plus className="w-4 h-4" />
                  Dodaj element
                </button>
              </div>
            </div>
            
          </div>

          {/* Right Column: Results */}
          <div className="lg:col-span-8">
            {!results ? (
              <div className="h-full min-h-[400px] bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 flex flex-col items-center justify-center text-slate-400 dark:text-slate-500 p-8 text-center transition-colors duration-200">
                <div className="w-16 h-16 bg-slate-100 dark:bg-slate-700 rounded-full flex items-center justify-center mb-4">
                  <BarChart2 className="w-8 h-8 text-slate-300 dark:text-slate-500" />
                </div>
                <h3 className="text-lg font-medium text-slate-600 dark:text-slate-300 mb-2">Brak wyników</h3>
                <p className="max-w-sm text-sm">
                  Wprowadź parametry materiału oraz listę elementów, a następnie kliknij "Optymalizuj", aby wygenerować plan cięcia.
                </p>
              </div>
            ) : (
              <div className="space-y-6">
                
                {/* Summary Stats */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="bg-white dark:bg-slate-800 p-5 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 transition-colors duration-200">
                    <div className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">Potrzebne sztuki handlowe</div>
                    <div className="text-3xl font-light text-slate-800 dark:text-slate-100">
                      {totalStockNeeded} <span className="text-base font-normal text-slate-400 dark:text-slate-500">szt.</span>
                    </div>
                  </div>
                  <div className="bg-white dark:bg-slate-800 p-5 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 transition-colors duration-200">
                    <div className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">Całkowity odpad</div>
                    <div className="text-3xl font-light text-slate-800 dark:text-slate-100">
                      {totalWaste} <span className="text-base font-normal text-slate-400 dark:text-slate-500">mm</span>
                    </div>
                  </div>
                  <div className="bg-white dark:bg-slate-800 p-5 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 transition-colors duration-200">
                    <div className="text-sm font-medium text-slate-500 dark:text-slate-400 mb-1">Wydajność materiału</div>
                    <div className="text-3xl font-light text-slate-800 dark:text-slate-100">
                      {yieldPercentage}%
                    </div>
                  </div>
                </div>

                {/* Visualizations */}
                <div className="bg-white dark:bg-slate-800 rounded-xl shadow-sm border border-slate-200 dark:border-slate-700 overflow-hidden transition-colors duration-200">
                  <div className="px-6 py-5 border-b border-slate-100 dark:border-slate-700 flex items-center justify-between">
                    <h2 className="font-semibold text-slate-800 dark:text-slate-100 text-lg">Plan cięcia</h2>
                    <div className="flex items-center gap-4 text-sm">
                      <div className="flex items-center gap-1.5">
                        <div className="w-3 h-3 bg-blue-500 rounded-sm"></div>
                        <span className="text-slate-600 dark:text-slate-300">Element</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <div className="w-3 h-3 bg-slate-200 dark:bg-slate-600 rounded-sm"></div>
                        <span className="text-slate-600 dark:text-slate-300">Odpad</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="p-6 space-y-8">
                    {results.map((piece, index) => (
                      <div key={piece.id} className="space-y-2">
                        <div className="flex items-end justify-between">
                          <h3 className="font-medium text-slate-700 dark:text-slate-200 flex items-center gap-2">
                            <span className="bg-slate-100 dark:bg-slate-700 text-slate-600 dark:text-slate-300 px-2 py-0.5 rounded text-sm font-semibold">
                              Sztuka {index + 1}
                            </span>
                          </h3>
                          <div className="text-sm text-slate-500 dark:text-slate-400 flex gap-4">
                            <span>Wykorzystano: <strong className="text-slate-700 dark:text-slate-200">{piece.used} mm</strong></span>
                            <span>Odpad: <strong className="text-slate-700 dark:text-slate-200">{piece.waste} mm</strong></span>
                          </div>
                        </div>
                        
                        {/* Bar Visualization */}
                        <div className="h-14 bg-slate-100 dark:bg-slate-700 rounded-lg overflow-hidden flex relative w-full border border-slate-200 dark:border-slate-600 shadow-inner">
                          {piece.parts.map((part, pIdx) => {
                            const widthPct = (part / stockLength) * 100;
                            const bladePct = (bladeWidth / stockLength) * 100;
                            const isLast = pIdx === piece.parts.length - 1;
                            
                            return (
                              <React.Fragment key={pIdx}>
                                <div 
                                  className="h-full bg-blue-500 border-r border-blue-600/30 flex flex-col items-center justify-center text-white relative group hover:bg-blue-400 transition-colors cursor-default"
                                  style={{ width: `${widthPct}%` }}
                                >
                                  {widthPct > 4 && (
                                    <span className="text-xs font-semibold tracking-wide">{part}</span>
                                  )}
                                  {/* Tooltip */}
                                  <div className="absolute bottom-full mb-2 hidden group-hover:block z-10 bg-slate-800 dark:bg-slate-900 text-white text-xs px-2 py-1 rounded shadow-lg whitespace-nowrap">
                                    Długość: {part} mm
                                  </div>
                                </div>
                                
                                {!isLast && bladeWidth > 0 && (
                                  <div 
                                    className="h-full bg-red-400/80 relative group"
                                    style={{ width: `${bladePct}%`, minWidth: bladePct > 0 ? '1px' : '0' }}
                                  >
                                    {/* Blade Tooltip */}
                                    <div className="absolute bottom-full mb-2 hidden group-hover:block z-10 bg-red-800 dark:bg-red-900 text-white text-xs px-2 py-1 rounded shadow-lg whitespace-nowrap -translate-x-1/2 left-1/2">
                                      Cięcie: {bladeWidth} mm
                                    </div>
                                  </div>
                                )}
                              </React.Fragment>
                            );
                          })}
                          
                          {/* Waste section is implicit by the remaining background, but let's add a tooltip to it */}
                          {piece.waste > 0 && (
                            <div 
                              className="h-full flex-1 relative group cursor-default"
                            >
                              <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
                                <span className="text-xs font-medium text-slate-400 dark:text-slate-400">{piece.waste}</span>
                              </div>
                              <div className="absolute bottom-full mb-2 hidden group-hover:block z-10 bg-slate-800 dark:bg-slate-900 text-white text-xs px-2 py-1 rounded shadow-lg whitespace-nowrap -translate-x-1/2 left-1/2">
                                Odpad: {piece.waste} mm
                              </div>
                            </div>
                          )}
                        </div>
                        
                        {/* Parts list for this piece */}
                        <div className="flex flex-wrap gap-2 pt-1">
                          {piece.parts.map((part, pIdx) => (
                            <div key={pIdx} className="text-xs bg-slate-50 dark:bg-slate-700/50 border border-slate-200 dark:border-slate-600 text-slate-600 dark:text-slate-300 px-2 py-1 rounded">
                              {part} mm
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
                
              </div>
            )}
          </div>

        </main>
      </div>
    </div>
  );
}
