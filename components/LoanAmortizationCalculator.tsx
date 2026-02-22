'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  calculateLoanAmortization,
  formatCurrency,
  formatPercentage,
  type AmortizationSchedule,
} from '@/lib/calculations';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

export function LoanAmortizationCalculator() {
  const [loanAmount, setLoanAmount] = useState<string>('1000000');
  const [rate, setRate] = useState<string>('7');
  const [years, setYears] = useState<string>('20');
  const [result, setResult] = useState<AmortizationSchedule | null>(null);
  const [showFullSchedule, setShowFullSchedule] = useState(false);

  const handleCalculate = () => {
    const loan = parseFloat(loanAmount);
    const r = parseFloat(rate);
    const y = parseFloat(years);

    if (isNaN(loan) || isNaN(r) || isNaN(y) || loan <= 0 || r < 0 || y <= 0) {
      alert('Please enter valid positive numbers');
      return;
    }

    const months = Math.round(y * 12);
    const schedule = calculateLoanAmortization(loan, r, months);
    setResult(schedule);
    setShowFullSchedule(false);
  };

  // Prepare chart data (yearly summary)
  const chartData = result
    ? Array.from({ length: Math.ceil(result.loanTermMonths / 12) }, (_, i) => {
        const yearPayments = result.payments.slice(i * 12, (i + 1) * 12);
        const yearlyPrincipal = yearPayments.reduce((sum, p) => sum + p.principalPayment, 0);
        const yearlyInterest = yearPayments.reduce((sum, p) => sum + p.interestPayment, 0);
        return {
          year: i + 1,
          principal: yearlyPrincipal,
          interest: yearlyInterest,
          balance: yearPayments[yearPayments.length - 1]?.remainingBalance || 0,
        };
      })
    : [];

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Loan Amortization Calculator</CardTitle>
          <CardDescription>Generate a detailed amortization schedule for your loan</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium mb-2">Loan Amount (₹)</label>
                <Input
                  type="number"
                  placeholder="Enter loan amount"
                  value={loanAmount}
                  onChange={(e) => setLoanAmount(e.target.value)}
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
                <label className="block text-sm font-medium mb-2">Loan Term (Years)</label>
                <Input
                  type="number"
                  placeholder="Enter years"
                  value={years}
                  onChange={(e) => setYears(e.target.value)}
                  min="0"
                  step="0.5"
                />
              </div>
            </div>
            <Button onClick={handleCalculate} className="w-full md:w-auto">
              Calculate Schedule
            </Button>
          </div>
        </CardContent>
      </Card>

      {result && (
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Loan Summary</CardTitle>
              <CardDescription>Overview of your loan details</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="border-l-4 border-l-blue-500 pl-4">
                  <p className="text-sm text-gray-600 mb-1">Loan Amount</p>
                  <p className="text-xl font-bold">{formatCurrency(result.loanAmount)}</p>
                </div>
                <div className="border-l-4 border-l-red-500 pl-4">
                  <p className="text-sm text-gray-600 mb-1">Monthly Payment</p>
                  <p className="text-xl font-bold">{formatCurrency(result.monthlyPayment)}</p>
                </div>
                <div className="border-l-4 border-l-orange-500 pl-4">
                  <p className="text-sm text-gray-600 mb-1">Total Interest</p>
                  <p className="text-xl font-bold text-orange-600">{formatCurrency(result.totalInterest)}</p>
                </div>
                <div className="border-l-4 border-l-purple-500 pl-4">
                  <p className="text-sm text-gray-600 mb-1">Total Amount Paid</p>
                  <p className="text-xl font-bold text-purple-600">{formatCurrency(result.totalAmountPaid)}</p>
                </div>
              </div>

              <div className="mt-6 p-4 bg-gray-50 rounded-lg">
                <p className="text-sm">
                  <strong>Loan Details:</strong> {formatCurrency(result.loanAmount)} at {formatPercentage(result.annualRate)} for {result.loanTermMonths / 12} years
                </p>
                <p className="text-sm mt-2">
                  <strong>Formula:</strong> M = P × [r(1+r)^n] / [(1+r)^n - 1]
                </p>
              </div>
            </CardContent>
          </Card>

          {chartData.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Yearly Payment Breakdown</CardTitle>
                <CardDescription>Principal vs Interest payments by year</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="h-80 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis
                        dataKey="year"
                        label={{ value: 'Year', position: 'insideBottomRight', offset: -5 }}
                      />
                      <YAxis
                        yAxisId="left"
                        label={{ value: 'Annual Payments (₹)', angle: -90, position: 'insideLeft' }}
                        tickFormatter={(value) => `₹${(value / 100000).toFixed(0)}L`}
                      />
                      <YAxis
                        yAxisId="right"
                        orientation="right"
                        label={{ value: 'Remaining Balance (₹)', angle: 90, position: 'insideRight' }}
                        tickFormatter={(value) => `₹${(value / 100000).toFixed(0)}L`}
                      />
                      <Tooltip
                        formatter={(value) => formatCurrency(value as number)}
                        contentStyle={{ backgroundColor: '#fff', border: '1px solid #ccc' }}
                      />
                      <Legend />
                      <Line
                        type="monotone"
                        dataKey="principal"
                        stroke="#10b981"
                        name="Principal Payment"
                        strokeWidth={2}
                        yAxisId="left"
                      />
                      <Line
                        type="monotone"
                        dataKey="interest"
                        stroke="#ef4444"
                        name="Interest Payment"
                        strokeWidth={2}
                        yAxisId="left"
                      />
                      <Line
                        type="monotone"
                        dataKey="balance"
                        stroke="#8b5cf6"
                        name="Remaining Balance"
                        strokeWidth={2}
                        yAxisId="right"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                  <CardTitle>Amortization Schedule</CardTitle>
                  <CardDescription>
                    Showing {showFullSchedule ? 'all' : 'first 12'} monthly payments
                  </CardDescription>
                </div>
                {result.payments.length > 12 && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowFullSchedule(!showFullSchedule)}
                  >
                    {showFullSchedule ? 'Show Less' : 'Show All'}
                  </Button>
                )}
              </div>
            </CardHeader>
            <CardContent>
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Payment #</TableHead>
                      <TableHead className="text-right">Payment Amount</TableHead>
                      <TableHead className="text-right">Principal</TableHead>
                      <TableHead className="text-right">Interest</TableHead>
                      <TableHead className="text-right">Balance</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {result.payments
                      .slice(0, showFullSchedule ? result.payments.length : 12)
                      .map((payment) => (
                        <TableRow key={payment.paymentNumber}>
                          <TableCell className="font-medium">{payment.paymentNumber}</TableCell>
                          <TableCell className="text-right">{formatCurrency(payment.paymentAmount)}</TableCell>
                          <TableCell className="text-right text-green-600">
                            {formatCurrency(payment.principalPayment)}
                          </TableCell>
                          <TableCell className="text-right text-red-600">
                            {formatCurrency(payment.interestPayment)}
                          </TableCell>
                          <TableCell className="text-right font-medium">
                            {formatCurrency(payment.remainingBalance)}
                          </TableCell>
                        </TableRow>
                      ))}
                  </TableBody>
                </Table>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
    </div>
  );
}
