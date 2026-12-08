const CENTERS: [number, number][] = [
  [-122.42, 37.78],
  [-122.38, 37.79],
  [-122.45, 37.77],
  [-122.4, 37.8],
  [-122.36, 37.76],
];

/** Random points around five fixed centers, for the aggregation examples. */
export function clusteredPoints(): { position: [number, number] }[] {
  const data: { position: [number, number] }[] = [];

  for (const center of CENTERS) {
    const count = Math.floor(Math.random() * 300) + 100;
    for (let i = 0; i < count; i++) {
      data.push({
        position: [
          center[0] + (Math.random() - 0.5) * 0.04,
          center[1] + (Math.random() - 0.5) * 0.03,
        ],
      });
    }
  }
  return data;
}
