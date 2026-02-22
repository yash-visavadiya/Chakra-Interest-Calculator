'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  calculateCompoundInterest,
  formatCurrency,
  getCompoundingFrequencies,
  type CompoundingFrequency,
  type CompoundingResult,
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
  ScatterChart,
  Scatter,
} from 'recharts';

export function WhatIfAnalyzer() {
  const [basePrincipal, setBasePrincipal] = useState<number>(500000);
  const [baseRate, setBaseRate] = useState<number>(7);
  const [baseYears, setBaseYears] = useState<number>(10);
  const [frequency, setFrequency] = useState<CompoundingFrequency>('annual');
  const [scenarioType, setScenarioType] = useState<'rate' | 'time' | 'principal'>('rate');
  const [minValue, setMinValue] = useState<string>('3');
  const [maxValue, setMaxValue] = useState<string>('12');

  const frequencies = getCompoundingFrequencies();

  // Generate scenarios based on selected type
  const scenarios: Array<{ label: string; result: CompoundingResult }> = [];

  if (scenarioType === 'rate') {
    const min = Math.max(0, parseFloat(minValue) || 0);
    const max = Math.max(min, parseFloat(maxValue) || 10);
    for (let rate = min; rate <= max; rate += (max - min) / 10) {
      const result = calculateCompoundInterest(basePrincipal, rate, baseYears, frequency);
      scenarios.push({
        label: `${rate.toFixed(1)}%`,
        result,
      });
    }
  } else if (scenarioType === 'time') {
    const min = Math.max(0.1, parseFloat(minValue) || 1);
    const max = Math.max(min, parseFloat(maxValue) || 20);
    for (let years = min; years <= max; years += (max - min) / 10) {
      const result = calculateCompoundInterest(basePrincipal, baseRate, years, frequency);
      scenarios.push({
        label: `${years.toFixed(1)} yrs`,
        result,
      });
    }
  } else if (scenarioType === 'principal') {
    const min = Math.max(0, parseFloat(minValue) || 1000);
    const max = Math.max(min, parseFloat(maxValue) || 50000);
    for (let principal = min; principal <= max; principal += (max - min) / 10) {
      const result = calculateCompoundInterest(principal, baseRate, baseYears, frequency);
      scenarios.push({
        label: formatCurrency(principal),
        result,
      });
    }
  }

  // Data for scatter plot showing final amounts
  const scatterData = scenarios.map((scenario) => ({
    name: scenario.label,
    finalAmount: scenario.result.totalAmount,
    interest: scenario.result.interestEarned,
  }));

  // Data for line chart showing time progression for selected scenarios
  const timelineData = baseYears > 0 ? Array.from({ length: Math.ceil(baseYears) + 1 }, (_, i) => {
    const dataPoint: Record<string, number> = { year: i };
    scenarios.slice(0, 5).forEach((scenario, index) => {
      const yearData = scenario.result.yearlyData.find((yd) => yd.year === i);
      dataPoint[`scenario_${index}`] = yearData?.amount || 0;
    });
    return dataPoint;
  }) : [];

  const getScenarioColor = (index: number) => {
    const colors = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6'];
    return colors[index % colors.length];
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>What-If Scenario Analysis</CardTitle>
          <CardDescription>Experiment with different variables and see their impact</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-6">
            {/* Base Parameters */}
            <div>
              <h3 className="text-lg font-semibold mb-4">Base Parameters</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="block text-sm font-medium">Principal Amount (₹): {formatCurrency(basePrincipal)}</label>
                  <input
                    type="range"
                    min="10000"
                    max="10000000"
                    step="10000"
                    value={basePrincipal}
                    onChange={(e) => setBasePrincipal(Number(e.target.value))}
                    className="w-full"
                  />
                  <input
                    type="number"
                    min="0"
                    step="10000"
                    value={basePrincipal}
                    onChange={(e) => setBasePrincipal(Math.max(0, Number(e.target.value)))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                    placeholder="Enter principal amount"
                  />
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-medium">Interest Rate (%): {baseRate.toFixed(2)}%</label>
                  <input
                    type="range"
                    min="0"
                    max="20"
                    step="0.1"
                    value={baseRate}
                    onChange={(e) => setBaseRate(Number(e.target.value))}
                    className="w-full"
                  />
                  <input
                    type="number"
                    min="0"
                    max="100"
                    step="0.1"
                    value={baseRate}
                    onChange={(e) => setBaseRate(Math.max(0, Math.min(100, Number(e.target.value))))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                    placeholder="Enter interest rate"
                  />
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-medium">Time Period (Years): {baseYears.toFixed(1)} years</label>
                  <input
                    type="range"
                    min="0.5"
                    max="40"
                    step="0.5"
                    value={baseYears}
                    onChange={(e) => setBaseYears(Number(e.target.value))}
                    className="w-full"
                  />
                  <input
                    type="number"
                    min="0.5"
                    max="100"
                    step="0.5"
                    value={baseYears}
                    onChange={(e) => setBaseYears(Math.max(0.5, Number(e.target.value)))}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm"
                    placeholder="Enter years"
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
            </div>

            {/* Scenario Selection */}
            <div>
              <h3 className="text-lg font-semibold mb-4">Scenario Type</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <button
                  onClick={() => setScenarioType('rate')}
                  className={`p-4 border rounded-lg transition-colors ${
                    scenarioType === 'rate'
                      ? 'bg-blue-50 border-blue-500 text-blue-900'
                      : 'bg-gray-50 border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <p className="font-semibold">Vary Interest Rate</p>
                  <p className="text-sm text-gray-600">Keep principal and time fixed</p>
                </button>
                <button
                  onClick={() => setScenarioType('time')}
                  className={`p-4 border rounded-lg transition-colors ${
                    scenarioType === 'time'
                      ? 'bg-blue-50 border-blue-500 text-blue-900'
                      : 'bg-gray-50 border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <p className="font-semibold">Vary Time Period</p>
                  <p className="text-sm text-gray-600">Keep principal and rate fixed</p>
                </button>
                <button
                  onClick={() => setScenarioType('principal')}
                  className={`p-4 border rounded-lg transition-colors ${
                    scenarioType === 'principal'
                      ? 'bg-blue-50 border-blue-500 text-blue-900'
                      : 'bg-gray-50 border-gray-200 hover:border-gray-300'
                  }`}
                >
                  <p className="font-semibold">Vary Principal</p>
                  <p className="text-sm text-gray-600">Keep rate and time fixed</p>
                </button>
              </div>
            </div>

            {/* Range Selection */}
            <div>
              <h3 className="text-lg font-semibold mb-4">Scenario Range</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Min {scenarioType === 'rate' ? '(%)' : scenarioType === 'time' ? '(years)' : '($)'}
                  </label>
                  <input
                    type="number"
                    value={minValue}
                    onChange={(e) => setMinValue(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Max {scenarioType === 'rate' ? '(%)' : scenarioType === 'time' ? '(years)' : '($)'}
                  </label>
                  <input
                    type="number"
                    value={maxValue}
                    onChange={(e) => setMaxValue(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg"
                  />
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {scenarios.length > 0 && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Final Amount Comparison</CardTitle>
              <CardDescription>How final amount changes across scenarios</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-80 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={scenarios.map((s) => ({
                      name: s.label,
                      finalAmount: s.result.totalAmount,
                    }))}
                  >
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis
                      dataKey="name"
                      angle={-45}
                      textAnchor="end"
                      height={100}
                    />
                    <YAxis
                      label={{ value: 'Amount (₹)', angle: -90, position: 'insideLeft' }}
                      tickFormatter={(value) => `₹${(value / 100000).toFixed(0)}L`}
                    />
                    <Tooltip
                      formatter={(value) => formatCurrency(value as number)}
                      contentStyle={{ backgroundColor: '#fff', border: '1px solid #ccc' }}
                    />
                    <Line
                      type="monotone"
                      dataKey="finalAmount"
                      stroke="#3b82f6"
                      strokeWidth={2}
                      dot
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {timelineData.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Growth Timeline (Top 5 Scenarios)</CardTitle>
                <CardDescription>Investment growth over time for selected scenarios</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-80 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={timelineData}>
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
                        formatter={(value) => (typeof value === 'number' ? formatCurrency(value) : value)}
                        contentStyle={{ backgroundColor: '#fff', border: '1px solid #ccc' }}
                      />
                      <Legend />
                      {scenarios.slice(0, 5).map((_, index) => (
                        <Line
                          key={index}
                          type="monotone"
                          dataKey={`scenario_${index}`}
                          stroke={getScenarioColor(index)}
                          name={scenarios[index].label}
                          strokeWidth={2}
                        />
                      ))}
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle>Scenario Summary</CardTitle>
              <CardDescription>Final amounts for all scenarios</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {scenarios.map((scenario, index) => (
                  <div
                    key={index}
                    className="p-4 border rounded-lg"
                    style={{ borderLeftColor: getScenarioColor(index), borderLeftWidth: '4px' }}
                  >
                    <p className="text-sm text-gray-600 mb-1">{scenario.label}</p>
                    <p className="text-2xl font-bold mb-2">{formatCurrency(scenario.result.totalAmount)}</p>
                    <p className="text-sm">
                      Interest: <span className="font-semibold">{formatCurrency(scenario.result.interestEarned)}</span>
                    </p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
