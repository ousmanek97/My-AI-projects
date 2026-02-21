import React from 'react';
import DistributionCalculator from './components/DistributionCalculator';
import { Calculator, Table2, Info } from 'lucide-react';

function App() {
  return (
    <div className="min-h-screen bg-gray-50 font-sans text-gray-900 selection:bg-indigo-100 selection:text-indigo-900">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-indigo-600 p-2 rounded-lg">
              <Table2 className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-xl font-bold tracking-tight text-gray-900">
              Probability Distribution Calculator
            </h1>
          </div>
          <nav className="hidden md:flex gap-4">
            <a href="#" className="text-sm font-medium text-gray-500 hover:text-gray-900">About</a>
            <a href="#" className="text-sm font-medium text-gray-500 hover:text-gray-900">Formulas</a>
          </nav>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="text-center mb-12">
          <h2 className="text-3xl font-bold tracking-tight text-gray-900 sm:text-4xl mb-4">
            Explore Probability Distributions
          </h2>
          <p className="text-lg text-gray-600 max-w-2xl mx-auto">
            Calculate probabilities and critical values for Normal, Lognormal, Exponential, and Poisson distributions.
            Visualize the area under the curve instantly.
          </p>
        </div>

        <div className="bg-white rounded-2xl shadow-xl border border-gray-200 overflow-hidden p-6 sm:p-8">
          <DistributionCalculator />
        </div>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
            <div className="flex items-center gap-2 mb-3">
              <Info className="w-5 h-5 text-indigo-500" />
              <h3 className="font-semibold text-gray-900">About Distributions</h3>
            </div>
            <p className="text-gray-600 text-sm leading-relaxed">
              Probability distributions describe how the values of a random variable are distributed.
              The <strong>Normal</strong> distribution is symmetric and bell-shaped.
              The <strong>Lognormal</strong> is right-skewed and used for positive values.
              The <strong>Poisson</strong> models the number of events in a fixed interval.
            </p>
          </div>
          
          <div className="bg-white p-6 rounded-xl border border-gray-200 shadow-sm">
             <div className="flex items-center gap-2 mb-3">
              <Calculator className="w-5 h-5 text-indigo-500" />
              <h3 className="font-semibold text-gray-900">Common Formulas</h3>
            </div>
            <ul className="text-gray-600 text-sm space-y-2 list-disc list-inside">
              <li>Normal PDF: <span className="font-mono text-xs">f(x) = (1/σ√(2π)) * e^(-(x-μ)²/2σ²)</span></li>
              <li>Poisson PMF: <span className="font-mono text-xs">P(k) = (λ^k * e^(-λ)) / k!</span></li>
              <li>Exponential PDF: <span className="font-mono text-xs">f(x) = λe^(-λx)</span></li>
            </ul>
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
