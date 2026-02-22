'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  calculateCompoundInterest,
  addInflationAdjustment,
  calculateInflationAdjusted,
  formatCurrency,
  formatPercentage,
  getCompoundingFrequencies,
  type CompoundingFrequency,
  type CompoundingResult,
  type InflationAdjustedResult,
} from '@/lib/calculations';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export function CompoundInterestCalculator() {
  const [principal, setPrincipal] = useState<string>('100000');
  const [rate, setRate] = useState<string>('8');
  const [years, setYears] = useState<string>('10');
  const [frequency, setFrequency] = useState<CompoundingFrequency>('annual');
  const [inflationRate, setInflationRate] = useState<string>('5');
  const [includeInflation, setIncludeInflation] = useState(false);
  const [result, setResult] = useState<CompoundingResult | null>(null);
  const [inflationResult, setInflationResult] = useState<InflationAdjustedResult | null>(null);

  const handleCalculate = () => {
    const p = parseFloat(principal);
    const r = parseFloat(rate);
    const t = parseFloat(years);

    if (isNaN(p) || isNaN(r) || isNaN(t) || p <= 0 || r < 0 || t <= 0) {
      alert('Please enter valid positive numbers');
      return;
    }

    const calculationResult = calculateCompoundInterest(p, r, t, frequency);
    setResult(calculationResult);

    if (includeInflation) {
      const inf = parseFloat(inflationRate);
      if (isNaN(inf) || inf < 0) {
        alert('Please enter a valid inflation rate');
        return;
      }
      const adjustedResult = addInflationAdjustment(calculationResult, inf);
      setInflationResult(adjustedResult);
    } else {
      setInflationResult(null);
    }
  };

  const frequencies = getCompoundingFrequencies();

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Compound Interest Calculator</CardTitle>
          <CardDescription>Calculate how your investment grows with compound interest</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Principal Amount (₹)</label>
                <Input
                  type="number"
                  placeholder="Enter principal amount"
                  value={principal}
                  onChange={(e) => setPrincipal(e.target.value)}
                  min="0"
                  step="10000"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Annual Interest Rate (%)</label>
                <Input
                  type="number"
                  placeholder="Enter interest rate"
                  value={rate}
                  onChange={(e) => setRate(e.target.value)}
                  min="0"
                  step="0.1"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Time Period (Years)</label>
                <Input
                  type="number"
                  placeholder="Enter years"
                  value={years}
                  onChange={(e) => setYears(e.target.value)}
                  min="0"
                  step="0.5"
                />
              </div>
              <div>
                <label className="block text-sm font-medium mb-2">Compounding Frequency</label>
                <Select value={frequency} onValueChange={(value) => setFrequency(value as CompoundingFrequency)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {frequencies.map((freq) => (
                      <SelectItem key={freq.value} value={freq.value}>
                        {freq.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="border-t pt-4 mt-4">
              <div className="flex items-center gap-4 mb-4">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={includeInflation}
                    onChange={(e) => setIncludeInflation(e.target.checked)}
                    className="w-4 h-4"
                  />
                  <span className="text-sm font-medium">Include Inflation Adjustment</span>
                </label>
              </div>
              {includeInflation && (
                <div>
                  <label className="block text-sm font-medium mb-2">Annual Inflation Rate (%)</label>
                  <Input
                    type="number"
                    placeholder="Enter inflation rate (e.g., 5)"
                    value={inflationRate}
                    onChange={(e) => setInflationRate(e.target.value)}
                    min="0"
                    step="0.1"
                  />
                  <p className="text-xs text-gray-500 mt-2">
                    This will show your real (inflation-adjusted) returns alongside nominal returns
                  </p>
                </div>
              )}
            </div>

            <Button onClick={handleCalculate} className="w-full md:w-auto">
              Calculate
            </Button>
          </div>
        </CardContent>
      </Card>

      {result && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Results</CardTitle>
              <CardDescription>Your compound interest calculation details</CardDescription>
            </CardHeader>
            <CardContent>
              {!inflationResult ? (
                <>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="border-l-4 border-l-blue-500 pl-4">
                      <p className="text-sm text-gray-600 mb-1">Principal Amount</p>
                      <p className="text-2xl font-bold">{formatCurrency(result.principal)}</p>
                    </div>
                    <div className="border-l-4 border-l-green-500 pl-4">
                      <p className="text-sm text-gray-600 mb-1">Interest Earned</p>
                      <p className="text-2xl font-bold text-green-600">{formatCurrency(result.interestEarned)}</p>
                    </div>
                    <div className="border-l-4 border-l-purple-500 pl-4">
                      <p className="text-sm text-gray-600 mb-1">Total Amount</p>
                      <p className="text-2xl font-bold text-purple-600">{formatCurrency(result.totalAmount)}</p>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className="space-y-6">
                    <div>
                      <h4 className="font-semibold text-lg mb-4 text-gray-900">Nominal Returns (Unadjusted)</h4>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="border-l-4 border-l-blue-500 pl-4">
                          <p className="text-sm text-gray-600 mb-1">Principal Amount</p>
                          <p className="text-xl font-bold">{formatCurrency(result.principal)}</p>
                        </div>
                        <div className="border-l-4 border-l-green-500 pl-4">
                          <p className="text-sm text-gray-600 mb-1">Interest Earned</p>
                          <p className="text-xl font-bold text-green-600">{formatCurrency(result.interestEarned)}</p>
                        </div>
                        <div className="border-l-4 border-l-purple-500 pl-4">
                          <p className="text-sm text-gray-600 mb-1">Total Amount</p>
                          <p className="text-xl font-bold text-purple-600">{formatCurrency(result.totalAmount)}</p>
                        </div>
                      </div>
                    </div>

                    <div className="border-t pt-6">
                      <h4 className="font-semibold text-lg mb-4 text-gray-900">Real Returns (Inflation-Adjusted @ {formatPercentage(inflationResult.inflationRate)})</h4>
                      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <div className="border-l-4 border-l-blue-500 pl-4 bg-blue-50 p-4 rounded">
                          <p className="text-sm text-gray-600 mb-1">Principal (in today's rupees)</p>
                          <p className="text-xl font-bold">{formatCurrency(calculateInflationAdjusted(result.principal, inflationResult.inflationRate, result.time))}</p>
                        </div>
                        <div className="border-l-4 border-l-green-500 pl-4 bg-green-50 p-4 rounded">
                          <p className="text-sm text-gray-600 mb-1">Real Interest Earned</p>
                          <p className="text-xl font-bold text-green-600">{formatCurrency(inflationResult.realInterestEarned)}</p>
                        </div>
                        <div className="border-l-4 border-l-purple-500 pl-4 bg-purple-50 p-4 rounded">
                          <p className="text-sm text-gray-600 mb-1">Real Total Amount</p>
                          <p className="text-xl font-bold text-purple-600">{formatCurrency(inflationResult.realTotalAmount)}</p>
                        </div>
                      </div>
                      <div className="mt-4 p-3 bg-orange-50 border border-orange-200 rounded-lg">
                        <p className="text-sm text-orange-900">
                          <strong>Inflation Impact:</strong> {formatCurrency(inflationResult.inflationImpact)} of your returns will be eroded by inflation
                        </p>
                      </div>
                    </div>
                  </div>
                </>
              )}

              <div className="mt-6 p-4 bg-gray-50 rounded-lg space-y-2 text-sm">
                <p>
                  <strong>Formula:</strong> A = P(1 + r/n)^(nt)
                </p>
                <p>
                  <strong>Where:</strong> P = {formatCurrency(result.principal)}, r = {formatPercentage(result.rate)}, n = {FREQUENCY_MAP[result.frequency]}, t = {result.time} years
                </p>
                <p>
                  <strong>Compounding:</strong> {result.frequencyLabel}
                </p>
                {inflationResult && (
                  <p>
                    <strong>Real Value Formula:</strong> Real Value = Nominal Value / (1 + inflation rate)^time
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Investment Growth Chart</CardTitle>
              <CardDescription>Visualization of your investment growth over time</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={result.yearlyData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis
                      dataKey="year"
                      label={{ value: 'Year', position: 'insideBottomRight', offset: -5 }}
                    />
                    <YAxis
                      label={{ value: 'Amount ($)', angle: -90, position: 'insideLeft' }}
                      tickFormatter={(value) => `$${(value / 1000).toFixed(0)}k`}
                    />
                    <Tooltip
                      formatter={(value) => formatCurrency(value as number)}
                      contentStyle={{ backgroundColor: '#fff', border: '1px solid #ccc' }}
                    />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="amount"
                      stroke="#3b82f6"
                      name="Total Amount"
                      strokeWidth={2}
                    />
                    <Line
                      type="monotone"
                      dataKey="interestEarned"
                      stroke="#10b981"
                      name="Interest Earned"
                      strokeWidth={2}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}

const FREQUENCY_MAP: Record<string, number> = {
  daily: 365,
  monthly: 12,
  quarterly: 4,
  annual: 1,
};
