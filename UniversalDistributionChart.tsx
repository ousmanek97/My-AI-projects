import React, { useMemo } from 'react';
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  Cell
} from 'recharts';
import { pdf, logNormalPDF, exponentialPDF, poissonPMF } from '../lib/math';
import { DistributionParams } from '../types/distribution';

interface UniversalDistributionChartProps {
  params: DistributionParams;
  highlightValue: number;
  highlightType?: 'left' | 'right';
}

const UniversalDistributionChart: React.FC<UniversalDistributionChartProps> = ({
  params,
  highlightValue,
  highlightType = 'left',
}) => {
  const { data, domain, isDiscrete } = useMemo(() => {
    let points: any[] = [];
    let start = 0;
    let end = 10;
    let isDiscrete = false;

    switch (params.type) {
      case 'normal': {
        const mu = params.mu ?? 0;
        const sigma = params.sigma ?? 1;
        start = mu - 4 * sigma;
        end = mu + 4 * sigma;
        const step = (end - start) / 100;
        for (let x = start; x <= end; x += step) {
          points.push({ x: Number(x.toFixed(2)), y: pdf((x - mu) / sigma) / sigma });
        }
        break;
      }
      case 'lognormal': {
        const mu = params.mu ?? 0;
        const sigma = params.sigma ?? 1;
        start = 0.01; // Avoid 0
        // Heuristic for upper bound: e^(mu + 3*sigma) covers ~99%
        end = Math.exp(mu + 3 * sigma);
        // Ensure we have enough resolution near the peak
        const step = (end - start) / 100;
        for (let x = start; x <= end; x += step) {
          points.push({ x: Number(x.toFixed(2)), y: logNormalPDF(x, mu, sigma) });
        }
        break;
      }
      case 'exponential': {
        const lambda = params.lambda ?? 1;
        start = 0;
        end = 5 / lambda; // 99.3% of mass
        const step = (end - start) / 100;
        for (let x = start; x <= end; x += step) {
          points.push({ x: Number(x.toFixed(2)), y: exponentialPDF(x, lambda) });
        }
        break;
      }
      case 'poisson': {
        isDiscrete = true;
        const lambda = params.lambda ?? 5;
        start = 0;
        // Approx 4 standard deviations (sqrt(lambda))
        end = Math.ceil(lambda + 4 * Math.sqrt(lambda));
        for (let k = start; k <= end; k++) {
          points.push({ x: k, y: poissonPMF(k, lambda) });
        }
        break;
      }
    }

    return { data: points, domain: [start, end], isDiscrete };
  }, [params]);

  // Calculate gradient offset for continuous distributions
  const gradientOffset = () => {
    if (isDiscrete) return 0;
    const min = domain[0];
    const max = domain[1];
    if (highlightValue <= min) return 0;
    if (highlightValue >= max) return 1;
    return (highlightValue - min) / (max - min);
  };

  const offset = gradientOffset();

  if (isDiscrete) {
    return (
      <div className="h-64 w-full sm:h-80">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
          >
            <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
            <XAxis
              dataKey="x"
              type="number"
              domain={domain}
              tickCount={Math.min(data.length, 10)}
              stroke="#6b7280"
              tick={{ fontSize: 12 }}
            />
            <YAxis hide />
            <Tooltip
              formatter={(value: number) => [value.toFixed(4), 'Probability']}
              labelFormatter={(label: number) => `k = ${label}`}
              cursor={{ fill: '#f3f4f6' }}
              contentStyle={{ borderRadius: '0.5rem', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
            />
            <Bar dataKey="y" fill="#9ca3af" radius={[4, 4, 0, 0]}>
              {data.map((entry, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={
                    (highlightType === 'left' && entry.x <= highlightValue) ||
                    (highlightType === 'right' && entry.x >= highlightValue)
                      ? '#6366f1'
                      : '#e5e7eb'
                  }
                />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    );
  }

  return (
    <div className="h-64 w-full sm:h-80">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart
          data={data}
          margin={{ top: 10, right: 10, left: 0, bottom: 0 }}
        >
          <defs>
            <linearGradient id="splitColor" x1="0" y1="0" x2="1" y2="0">
              <stop offset={offset} stopColor={highlightType === 'left' ? "#6366f1" : "#e5e7eb"} stopOpacity={highlightType === 'left' ? 0.6 : 1} />
              <stop offset={offset} stopColor={highlightType === 'left' ? "#e5e7eb" : "#6366f1"} stopOpacity={highlightType === 'left' ? 1 : 0.6} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
          <XAxis
            dataKey="x"
            type="number"
            domain={domain}
            tickCount={9}
            interval="preserveStartEnd"
            stroke="#6b7280"
            tick={{ fontSize: 12 }}
          />
          <YAxis hide />
          <Tooltip
            formatter={(value: number) => [value.toFixed(4), 'Density']}
            labelFormatter={(label: number) => `x = ${label}`}
            contentStyle={{ borderRadius: '0.5rem', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
          />
          <Area
            type="monotone"
            dataKey="y"
            stroke="#4b5563"
            strokeWidth={2}
            fill="url(#splitColor)"
            isAnimationActive={false}
          />
          <ReferenceLine x={highlightValue} stroke="#4f46e5" strokeDasharray="3 3" />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
};

export default UniversalDistributionChart;
