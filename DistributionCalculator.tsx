import React, { useState, useEffect } from 'react';
import {
  pdf, cdf, inverseCdf,
  logNormalPDF, logNormalCDF,
  exponentialPDF, exponentialCDF,
  poissonPMF, poissonCDF
} from '../lib/math';
import UniversalDistributionChart from './UniversalDistributionChart';
import { DistributionType } from '../types/distribution';
import { Info, Settings2 } from 'lucide-react';
import { cn } from '../lib/utils';

const DistributionCalculator: React.FC = () => {
  const [distribution, setDistribution] = useState<DistributionType>('normal');
  const [mode, setMode] = useState<'prob' | 'value'>('prob'); // prob: find P(X<x), value: find x given P

  // Parameters
  const [mu, setMu] = useState<string>('0');
  const [sigma, setSigma] = useState<string>('1');
  const [lambda, setLambda] = useState<string>('1');

  // Inputs
  const [inputValue, setInputValue] = useState<string>('0'); // x or z
  const [inputProb, setInputProb] = useState<string>('0.5'); // p

  // Results
  const [result, setResult] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  // Calculate whenever inputs change
  useEffect(() => {
    setError(null);
    setResult(null);

    try {
      if (mode === 'prob') {
        const x = parseFloat(inputValue);
        if (isNaN(x)) return;

        switch (distribution) {
          case 'normal': {
            const m = parseFloat(mu);
            const s = parseFloat(sigma);
            if (isNaN(m) || isNaN(s) || s <= 0) {
                if (s <= 0) setError("Standard deviation must be positive.");
                return;
            }
            // Standardize
            const z = (x - m) / s;
            setResult(cdf(z));
            break;
          }
          case 'lognormal': {
            const m = parseFloat(mu);
            const s = parseFloat(sigma);
             if (isNaN(m) || isNaN(s) || s <= 0) {
                if (s <= 0) setError("Sigma must be positive.");
                return;
            }
            setResult(logNormalCDF(x, m, s));
            break;
          }
          case 'exponential': {
            const l = parseFloat(lambda);
             if (isNaN(l) || l <= 0) {
                setError("Rate (λ) must be positive.");
                return;
            }
            setResult(exponentialCDF(x, l));
            break;
          }
          case 'poisson': {
            const l = parseFloat(lambda);
             if (isNaN(l) || l <= 0) {
                setError("Lambda (λ) must be positive.");
                return;
            }
            setResult(poissonCDF(x, l));
            break;
          }
        }
      } else {
        // Inverse CDF (Find Value)
        const p = parseFloat(inputProb);
        if (isNaN(p) || p <= 0 || p >= 1) {
            setError("Probability must be between 0 and 1.");
            return;
        }

        switch (distribution) {
          case 'normal': {
            const m = parseFloat(mu);
            const s = parseFloat(sigma);
            if (isNaN(m) || isNaN(s) || s <= 0) return;
            const z = inverseCdf(p);
            setResult(z * s + m);
            break;
          }
          case 'lognormal': {
             const m = parseFloat(mu);
            const s = parseFloat(sigma);
            if (isNaN(m) || isNaN(s) || s <= 0) return;
            // Quantile function for lognormal: exp(mu + sigma * Z_p)
            const z = inverseCdf(p);
            setResult(Math.exp(m + s * z));
            break;
          }
          case 'exponential': {
             const l = parseFloat(lambda);
             if (isNaN(l) || l <= 0) return;
             // Quantile: -ln(1-p) / lambda
             setResult(-Math.log(1 - p) / l);
            break;
          }
          case 'poisson': {
             const l = parseFloat(lambda);
             if (isNaN(l) || l <= 0) return;
             // Numerical search for discrete inverse CDF
             // Find smallest k such that CDF(k) >= p
             let k = 0;
             let c = poissonPMF(0, l);
             while (c < p && k < 1000) { // Safety break
                 k++;
                 c += poissonPMF(k, l);
             }
             setResult(k);
            break;
          }
        }
      }
    } catch (e) {
      console.error(e);
      setError("Calculation error.");
    }
  }, [distribution, mode, inputValue, inputProb, mu, sigma, lambda]);

  const getChartParams = () => {
    return {
      type: distribution,
      mu: parseFloat(mu),
      sigma: parseFloat(sigma),
      lambda: parseFloat(lambda)
    };
  };

  const getHighlightValue = () => {
    if (mode === 'prob') return parseFloat(inputValue);
    return result ?? 0;
  };

  return (
    <div className="space-y-8">
      {/* Distribution Selector */}
      <div className="bg-white p-4 rounded-xl border border-gray-200 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-indigo-100 text-indigo-600 rounded-lg">
            <Settings2 className="w-5 h-5" />
          </div>
          <div>
            <label htmlFor="dist-select" className="block text-sm font-medium text-gray-700">
              Distribution
            </label>
            <select
              id="dist-select"
              value={distribution}
              onChange={(e) => setDistribution(e.target.value as DistributionType)}
              className="mt-1 block w-full pl-3 pr-10 py-2 text-base border-gray-300 focus:outline-none focus:ring-indigo-500 focus:border-indigo-500 sm:text-sm rounded-md"
            >
              <option value="normal">Normal (Gaussian)</option>
              <option value="lognormal">Lognormal</option>
              <option value="exponential">Exponential</option>
              <option value="poisson">Poisson</option>
            </select>
          </div>
        </div>

        {/* Dynamic Parameters */}
        <div className="flex flex-wrap gap-4">
          {(distribution === 'normal' || distribution === 'lognormal') && (
            <>
              <div>
                <label className="block text-xs font-medium text-gray-500 uppercase">Mean (μ)</label>
                <input
                  type="number"
                  value={mu}
                  onChange={(e) => setMu(e.target.value)}
                  className="mt-1 block w-24 rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-500 uppercase">Sigma (σ)</label>
                <input
                  type="number"
                  value={sigma}
                  onChange={(e) => setSigma(e.target.value)}
                  min="0.0001"
                  step="0.1"
                  className="mt-1 block w-24 rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
                />
              </div>
            </>
          )}
          {(distribution === 'exponential' || distribution === 'poisson') && (
            <div>
              <label className="block text-xs font-medium text-gray-500 uppercase">
                {distribution === 'exponential' ? 'Rate (λ)' : 'Lambda (λ)'}
              </label>
              <input
                type="number"
                value={lambda}
                onChange={(e) => setLambda(e.target.value)}
                min="0.0001"
                step="0.1"
                className="mt-1 block w-24 rounded-md border-gray-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 sm:text-sm"
              />
            </div>
          )}
        </div>
      </div>

      <div className="grid gap-8 md:grid-cols-2">
        <div className="space-y-6">
          {/* Mode Tabs */}
          <div className="border-b border-gray-200">
            <nav className="-mb-px flex space-x-8">
              <button
                onClick={() => setMode('prob')}
                className={cn(
                  "whitespace-nowrap pb-4 px-1 border-b-2 font-medium text-sm transition-colors",
                  mode === 'prob'
                    ? "border-indigo-500 text-indigo-600"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                )}
              >
                Find Probability (P &lt; X)
              </button>
              <button
                onClick={() => setMode('value')}
                className={cn(
                  "whitespace-nowrap pb-4 px-1 border-b-2 font-medium text-sm transition-colors",
                  mode === 'value'
                    ? "border-indigo-500 text-indigo-600"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
                )}
              >
                Find Value (Inverse CDF)
              </button>
            </nav>
          </div>

          {/* Input Area */}
          <div>
            {mode === 'prob' ? (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Value (X)
                </label>
                <input
                  type="number"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  className="block w-full rounded-md border-gray-300 pl-4 pr-12 py-3 text-lg focus:border-indigo-500 focus:ring-indigo-500 shadow-sm border"
                  placeholder="0.00"
                />
              </div>
            ) : (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Probability (0 to 1)
                </label>
                <input
                  type="number"
                  value={inputProb}
                  onChange={(e) => setInputProb(e.target.value)}
                  min="0"
                  max="1"
                  step="0.01"
                  className="block w-full rounded-md border-gray-300 pl-4 pr-12 py-3 text-lg focus:border-indigo-500 focus:ring-indigo-500 shadow-sm border"
                  placeholder="0.50"
                />
              </div>
            )}
            {error && <p className="mt-2 text-sm text-red-600">{error}</p>}
          </div>

          {/* Result Display */}
          <div className="bg-gray-50 rounded-xl p-6 border border-gray-200">
            <h3 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-2">
              {mode === 'prob' ? 'Probability' : 'Value (X)'}
            </h3>
            <div className="flex items-baseline">
              <span className="text-4xl font-bold text-gray-900">
                {result !== null ? result.toFixed(5) : '-'}
              </span>
              {mode === 'prob' && result !== null && (
                <span className="ml-2 text-sm text-gray-500">
                  ({(result * 100).toFixed(2)}%)
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Chart */}
        <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden p-4">
           <div className="mb-4 flex items-center justify-between">
              <h3 className="text-sm font-medium text-gray-900">Visualization</h3>
              <span className="inline-flex items-center rounded-full bg-indigo-50 px-2 py-1 text-xs font-medium text-indigo-700 ring-1 ring-inset ring-indigo-700/10 capitalize">
                {distribution}
              </span>
           </div>
           <UniversalDistributionChart
             params={getChartParams()}
             highlightValue={getHighlightValue()}
             highlightType="left"
           />
        </div>
      </div>
    </div>
  );
};

export default DistributionCalculator;
