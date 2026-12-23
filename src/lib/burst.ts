/** Points for a price-burst polygon in a 100 x 100 box. `jag` makes the spikes uneven, like a hand-cut one. */
export const burst = (spikes: number, inner = 38, jag = 0) =>
  Array.from({ length: spikes * 2 }, (_, i) => {
    const a = (i / (spikes * 2)) * Math.PI * 2, r = i % 2 ? inner : 50 - (jag * ((i * 7) % 5)) / 4;
    return `${(50 + r * Math.cos(a)).toFixed(1)},${(50 + r * Math.sin(a)).toFixed(1)}`;
  }).join(' ');
