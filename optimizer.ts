export interface PartInput {
  id: string;
  length: number;
  quantity: number;
}

export interface StockPiece {
  id: string;
  parts: number[];
  used: number;
  waste: number;
}

export function optimizeCutting(stockLength: number, bladeWidth: number, parts: PartInput[]): StockPiece[] {
  let flatParts: number[] = [];
  parts.forEach(p => {
    for (let i = 0; i < p.quantity; i++) {
      flatParts.push(p.length);
    }
  });

  // Filter out parts that are longer than stockLength
  flatParts = flatParts.filter(p => p <= stockLength && p > 0);

  if (flatParts.length === 0) return [];

  // Function to pack using First Fit Decreasing logic
  const pack = (items: number[]): StockPiece[] => {
    const bins: StockPiece[] = [];
    for (const item of items) {
      let bestBinIdx = -1;
      let minSpaceLeft = Infinity;

      for (let i = 0; i < bins.length; i++) {
        const bin = bins[i];
        const spaceNeeded = bin.parts.length === 0 ? item : bladeWidth + item;
        if (bin.used + spaceNeeded <= stockLength) {
          const spaceLeft = stockLength - (bin.used + spaceNeeded);
          if (spaceLeft < minSpaceLeft) {
            minSpaceLeft = spaceLeft;
            bestBinIdx = i;
          }
        }
      }

      if (bestBinIdx !== -1) {
        const bin = bins[bestBinIdx];
        const spaceNeeded = bin.parts.length === 0 ? item : bladeWidth + item;
        bin.parts.push(item);
        bin.used += spaceNeeded;
        bin.waste = stockLength - bin.used;
      } else {
        bins.push({
          id: Math.random().toString(36).substring(7),
          parts: [item],
          used: item,
          waste: stockLength - item
        });
      }
    }
    return bins;
  };

  // 1. Best Fit Decreasing (usually very good)
  const bfdItems = [...flatParts].sort((a, b) => b - a);
  let currentBest = pack(bfdItems);
  
  // 2. Try some random shuffles to see if we can beat BFD
  // We limit iterations to keep it fast
  const iterations = flatParts.length < 100 ? 500 : 100;
  
  for (let i = 0; i < iterations; i++) {
    const shuffled = [...flatParts].sort(() => Math.random() - 0.5);
    const candidate = pack(shuffled);
    
    if (candidate.length < currentBest.length) {
      currentBest = candidate;
    } else if (candidate.length === currentBest.length) {
      // If same number of bins, prefer the one with the maximum single waste piece (more useful offcut)
      const maxWasteCurrent = Math.max(...currentBest.map(b => b.waste));
      const maxWasteCandidate = Math.max(...candidate.map(b => b.waste));
      if (maxWasteCandidate > maxWasteCurrent) {
        currentBest = candidate;
      }
    }
  }

  // Sort bins by waste descending (most useful offcuts first)
  return currentBest.sort((a, b) => b.waste - a.waste);
}
