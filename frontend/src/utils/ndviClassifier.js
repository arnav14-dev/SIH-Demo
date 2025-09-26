export function classifyNDVI(value) {
  if (value <= -0.1) return 'Water/Urban';
  if (value > -0.1 && value <= 0.1) return 'Bare Soil/Rock';
  if (value > 0.1 && value <= 0.3) return 'Sparse Vegetation';
  if (value > 0.3 && value <= 0.6) return 'Moderate Vegetation';
  if (value > 0.6) return 'Dense Vegetation';
  return 'Unknown';
}