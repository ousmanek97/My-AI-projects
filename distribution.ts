export type DistributionType = 'normal' | 'lognormal' | 'exponential' | 'poisson';

export interface DistributionParams {
  type: DistributionType;
  // Normal / Lognormal
  mu?: number;
  sigma?: number;
  // Exponential / Poisson
  lambda?: number; // rate for exponential, lambda for poisson
}
