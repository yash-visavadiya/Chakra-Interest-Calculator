'use client';

import { useState } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { CompoundInterestCalculator } from '@/components/CompoundInterestCalculator';
import { SimpleInterestCalculator } from '@/components/SimpleInterestCalculator';
import { ComparisonCalculator } from '@/components/ComparisonCalculator';
import { WhatIfAnalyzer } from '@/components/WhatIfAnalyzer';
import { LoanAmortizationCalculator } from '@/components/LoanAmortizationCalculator';

export default function Home() {
  const [activeTab, setActiveTab] = useState('compound');

  return (
    <main className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 py-12 px-4 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-6xl">
        {/* Header */}
        <div className="mb-12 text-center">
          <h1 className="text-5xl font-bold tracking-tight text-gray-900 mb-4">
            Chakra Interest Calculator
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Calculate compound interest, simple interest, loan amortization, compare them side by side, and run what-if scenarios. All prices in Indian Rupees with inflation adjustment support.
          </p>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-xl shadow-lg p-8">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
            <TabsList className="grid w-full grid-cols-2 lg:grid-cols-6 mb-8">
              <TabsTrigger value="compound" className="text-sm md:text-base">
                Compound
              </TabsTrigger>
              <TabsTrigger value="simple" className="text-sm md:text-base">
                Simple
              </TabsTrigger>
              <TabsTrigger value="loan" className="text-sm md:text-base">
                Loan
              </TabsTrigger>
              <TabsTrigger value="comparison" className="text-sm md:text-base">
                Comparison
              </TabsTrigger>
              <TabsTrigger value="whatif" className="text-sm md:text-base">
                What-If
              </TabsTrigger>
            </TabsList>

            {/* Compound Interest Tab */}
            <TabsContent value="compound" className="space-y-6">
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
                <p className="text-sm text-blue-900">
                  <strong>Compound Interest:</strong> Interest is calculated on the principal amount plus all previously earned interest. Your money grows exponentially over time, making this the most powerful way to build wealth. Add inflation adjustment to see real (inflation-adjusted) returns.
                </p>
              </div>
              <CompoundInterestCalculator />
            </TabsContent>

            {/* Simple Interest Tab */}
            <TabsContent value="simple" className="space-y-6">
              <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6">
                <p className="text-sm text-amber-900">
                  <strong>Simple Interest:</strong> Interest is calculated only on the original principal amount, not on accumulated interest. This is straightforward but grows slower than compound interest. Add inflation adjustment to see real returns.
                </p>
              </div>
              <SimpleInterestCalculator />
            </TabsContent>

            {/* Loan Amortization Tab */}
            <TabsContent value="loan" className="space-y-6">
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
                <p className="text-sm text-red-900">
                  <strong>Loan Amortization:</strong> Generate a detailed amortization schedule showing each monthly payment, how much goes to principal vs interest, and the remaining balance over the life of the loan. Perfect for mortgages, car loans, and personal loans.
                </p>
              </div>
              <LoanAmortizationCalculator />
            </TabsContent>

            {/* Comparison Tab */}
            <TabsContent value="comparison" className="space-y-6">
              <div className="bg-purple-50 border border-purple-200 rounded-lg p-4 mb-6">
                <p className="text-sm text-purple-900">
                  <strong>Comparison:</strong> See exactly how much more you can earn with compound interest compared to simple interest. The difference grows dramatically over time and with higher interest rates.
                </p>
              </div>
              <ComparisonCalculator />
            </TabsContent>

            {/* What-If Analysis Tab */}
            <TabsContent value="whatif" className="space-y-6">
              <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-6">
                <p className="text-sm text-green-900">
                  <strong>What-If Scenarios:</strong> Use sliders to explore how changes in principal, interest rate, or time period affect your investment growth. Discover the optimal conditions for wealth building.
                </p>
              </div>
              <WhatIfAnalyzer />
            </TabsContent>
          </Tabs>
        </div>

        {/* Footer Information */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Time is Money</h3>
            <p className="text-gray-600 text-sm">
              The longer your money compounds, the more powerful the effect. Even small interest rates generate significant returns over decades.
            </p>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Inflation Matters</h3>
            <p className="text-gray-600 text-sm">
              Don't ignore inflation. Your nominal returns might look great, but inflation erodes their real value. Use inflation adjustment to see true returns.
            </p>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Loan Planning</h3>
            <p className="text-gray-600 text-sm">
              Understanding your amortization schedule helps you plan better. See exactly how much interest you'll pay and when your loan will be paid off.
            </p>
          </div>
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-2">Small Differences Add Up</h3>
            <p className="text-gray-600 text-sm">
              A 1% difference in interest rate creates huge differences in final amounts over time. Use what-if scenarios to explore the impact.
            </p>
          </div>
        </div>
      </div>
    </main>
  );
}
