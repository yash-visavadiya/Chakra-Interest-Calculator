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
  calculateSimpleInterest,
  formatCurrency,
  formatPercentage,
  getCompoundingFrequencies,
  type CompoundingFrequency,
} from '@/lib/calculations';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
  BarChart,
  Bar,
} from 'recharts';

export function ComparisonCalculator() {
  const [principal, setPrincipal] = useState<string>('500000');
  const [rate, setRate] = useState<string>('7');
  const [years, setYears] = useState<string>('15');
  const [frequency, setFrequency] = useState<CompoundingFrequency>('annual');
  const [showComparison, setShowComparison] = useState(false);

  const handleCalculate = () => {
    const p = parseFloat(principal);
    const r = parseFloat(rate);
    const t = parseFloat(years);

    if (isNaN(p) || isNaN(r) || isNaN(t) || p <= 0 || r < 0 || t <= 0) {
      alert('Please enter valid positive numbers');
      return;
    }

    setShowComparison(true);
  };

  const compound = calculateCompoundInterest(parseFloat(principal), parseFloat(rate), parseFloat(years), frequency);
  const simple = calculateSimpleInterest(parseFloat(principal), parseFloat(rate), parseFloat(years));

  const frequencies = getCompoundingFrequencies();

  // Create comparison data for overlay chart
  const comparisonData = compound.yearlyData.map((item, index) => ({
    year: item.year,
    compound: item.amount,
    simple: simple.yearlyData[index]?.amount || 0,
  }));

  const difference = compound.totalAmount - simple.totalAmount;
  const percentageGain = ((difference / simple.totalAmount) * 100).toFixed(2);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Comparison Calculator</CardTitle>
          <CardDescription>Compare compound and simple interest side by side</CardDescription>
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
                  step="50000"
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
            <Button onClick={handleCalculate} className="w-full md:w-auto">
              Compare
            </Button>
          </div>
        </CardContent>
      </Card>

      {showComparison && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Compound Interest</CardTitle>
                <CardDescription>{compound.frequencyLabel} compounding</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="border-l-4 border-l-blue-500 pl-4">
                    <p className="text-sm text-gray-600 mb-1">Total Amount</p>
                    <p className="text-3xl font-bold text-blue-600">{formatCurrency(compound.totalAmount)}</p>
                  </div>
                  <div className="border-l-4 border-l-green-500 pl-4">
                    <p className="text-sm text-gray-600 mb-1">Interest Earned</p>
                    <p className="text-2xl font-bold text-green-600">{formatCurrency(compound.interestEarned)}</p>
                  </div>
                  <div className="p-3 bg-blue-50 rounded text-sm">
                    <p className="font-semibold mb-2">Formula:</p>
                    <p>A = P(1 + r/n)^(nt)</p>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Simple Interest</CardTitle>
                <CardDescription>No compounding</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="border-l-4 border-l-orange-500 pl-4">
                    <p className="text-sm text-gray-600 mb-1">Total Amount</p>
                    <p className="text-3xl font-bold text-orange-600">{formatCurrency(simple.totalAmount)}</p>
                  </div>
                  <div className="border-l-4 border-l-red-500 pl-4">
                    <p className="text-sm text-gray-600 mb-1">Interest Earned</p>
                    <p className="text-2xl font-bold text-red-600">{formatCurrency(simple.interestEarned)}</p>
                  </div>
                  <div className="p-3 bg-orange-50 rounded text-sm">
                    <p className="font-semibold mb-2">Formula:</p>
                    <p>A = P(1 + rt)</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>The Difference</CardTitle>
              <CardDescription>How much more you earn with compound interest</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="border-l-4 border-l-purple-500 pl-4">
                  <p className="text-sm text-gray-600 mb-1">Additional Earnings</p>
                  <p className="text-2xl font-bold text-purple-600">{formatCurrency(difference)}</p>
                </div>
                <div className="border-l-4 border-l-indigo-500 pl-4">
                  <p className="text-sm text-gray-600 mb-1">Percentage Gain</p>
                  <p className="text-2xl font-bold text-indigo-600">{percentageGain}%</p>
                </div>
                <div className="border-l-4 border-l-pink-500 pl-4">
                  <p className="text-sm text-gray-600 mb-1">Principal</p>
                  <p className="text-2xl font-bold">{formatCurrency(compound.principal)}</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Growth Comparison</CardTitle>
              <CardDescription>Side-by-side comparison of compound vs simple interest</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={comparisonData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis
                      dataKey="year"
                      label={{ value: 'Year', position: 'insideBottomRight', offset: -5 }}
                    />
                    <YAxis
                      label={{ value: 'Amount (₹)', angle: -90, position: 'insideLeft' }}
                      tickFormatter={(value) => `₹${(value / 100000).toFixed(0)}L`}
                    />
                    <Tooltip
                      formatter={(value) => formatCurrency(value as number)}
                      contentStyle={{ backgroundColor: '#fff', border: '1px solid #ccc' }}
                    />
                    <Legend />
                    <Line
                      type="monotone"
                      dataKey="compound"
                      stroke="#3b82f6"
                      name="Compound Interest"
                      strokeWidth={2}
                    />
                    <Line
                      type="monotone"
                      dataKey="simple"
                      stroke="#f97316"
                      name="Simple Interest"
                      strokeWidth={2}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Year-by-Year Comparison</CardTitle>
              <CardDescription>Interest earned each year</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={compound.yearlyData.map((item, index) => ({
                      year: item.year,
                      compound: item.interestEarned,
                      simple: simple.yearlyData[index]?.interestEarned || 0,
                    }))}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis
                      dataKey="year"
                      label={{ value: 'Year', position: 'insideBottomRight', offset: -5 }}
                    />
                    <YAxis
                      label={{ value: 'Interest Earned (₹)', angle: -90, position: 'insideLeft' }}
                      tickFormatter={(value) => `₹${(value / 100000).toFixed(0)}L`}
                    />
                    <Tooltip
                      formatter={(value) => formatCurrency(value as number)}
                      contentStyle={{ backgroundColor: '#fff', border: '1px solid #ccc' }}
                    />
                    <Legend />
                    <Bar dataKey="compound" fill="#3b82f6" name="Compound Interest" />
                    <Bar dataKey="simple" fill="#f97316" name="Simple Interest" />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
