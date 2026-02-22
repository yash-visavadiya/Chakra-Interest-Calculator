// Calculation utilities for interest calculations

export interface CalculationResult {
  principal: number;
  rate: number;
  time: number;
  totalAmount: number;
  interestEarned: number;
  yearlyData: YearlyData[];
}

export interface YearlyData {
  year: number;
  amount: number;
  interestEarned: number;
}

export interface CompoundingResult extends CalculationResult {
  frequency: CompoundingFrequency;
  frequencyLabel: string;
}

export type CompoundingFrequency = 'daily' | 'monthly' | 'quarterly' | 'annual';

const FREQUENCY_MAP: Record<CompoundingFrequency, number> = {
  daily: 365,
  monthly: 12,
  quarterly: 4,
  annual: 1,
};

const FREQUENCY_LABELS: Record<CompoundingFrequency, string> = {
  daily: 'Daily',
  monthly: 'Monthly',
  quarterly: 'Quarterly',
  annual: 'Annually',
};

/**
 * Calculate compound interest
 * Formula: A = P(1 + r/n)^(nt)
 * where:
 * P = principal
 * r = annual interest rate (as decimal)
 * n = number of times interest is compounded per year
 * t = time in years
 * A = final amount
 */
export function calculateCompoundInterest(
  principal: number,
  annualRate: number,
  years: number,
  frequency: CompoundingFrequency = 'annual'
): CompoundingResult {
  const n = FREQUENCY_MAP[frequency];
  const r = annualRate / 100; // Convert percentage to decimal

  // Calculate final amount
  const exponent = n * years;
  const base = 1 + r / n;
  const totalAmount = principal * Math.pow(base, exponent);
  const interestEarned = totalAmount - principal;

  // Generate yearly data
  const yearlyData: YearlyData[] = [];
  for (let year = 0; year <= Math.floor(years); year++) {
    const yearExponent = n * year;
    const yearAmount = principal * Math.pow(base, yearExponent);
    yearlyData.push({
      year,
      amount: yearAmount,
      interestEarned: yearAmount - principal,
    });
  }

  // Add final partial year if needed
  if (Math.floor(years) !== years) {
    const yearExponent = n * years;
    const yearAmount = principal * Math.pow(base, yearExponent);
    yearlyData[yearlyData.length - 1] = {
      year: years,
      amount: yearAmount,
      interestEarned: yearAmount - principal,
    };
  }

  return {
    principal,
    rate: annualRate,
    time: years,
    totalAmount,
    interestEarned,
    frequency,
    frequencyLabel: FREQUENCY_LABELS[frequency],
    yearlyData,
  };
}

/**
 * Calculate simple interest
 * Formula: A = P(1 + rt)
 * where:
 * P = principal
 * r = annual interest rate (as decimal)
 * t = time in years
 * A = final amount
 */
export function calculateSimpleInterest(
  principal: number,
  annualRate: number,
  years: number
): CalculationResult {
  const r = annualRate / 100; // Convert percentage to decimal

  // Calculate final amount
  const totalAmount = principal * (1 + r * years);
  const interestEarned = totalAmount - principal;

  // Generate yearly data
  const yearlyData: YearlyData[] = [];
  for (let year = 0; year <= Math.floor(years); year++) {
    const yearAmount = principal * (1 + r * year);
    yearlyData.push({
      year,
      amount: yearAmount,
      interestEarned: yearAmount - principal,
    });
  }

  // Add final partial year if needed
  if (Math.floor(years) !== years) {
    const yearAmount = principal * (1 + r * years);
    yearlyData[yearlyData.length - 1] = {
      year: years,
      amount: yearAmount,
      interestEarned: yearAmount - principal,
    };
  }

  return {
    principal,
    rate: annualRate,
    time: years,
    totalAmount,
    interestEarned,
    yearlyData,
  };
}

/**
 * Format currency for display (Indian Rupees)
 */
export function formatCurrency(value: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value);
}

/**
 * Format percentage for display
 */
export function formatPercentage(value: number): string {
  return `${value.toFixed(2)}%`;
}

/**
 * Get all available compounding frequencies
 */
export function getCompoundingFrequencies(): { value: CompoundingFrequency; label: string }[] {
  return [
    { value: 'daily', label: 'Daily' },
    { value: 'monthly', label: 'Monthly' },
    { value: 'quarterly', label: 'Quarterly' },
    { value: 'annual', label: 'Annually' },
  ];
}

/**
 * Calculate inflation-adjusted returns (real value)
 * Real Value = Nominal Value / (1 + inflation rate)^time
 */
export function calculateInflationAdjusted(
  nominalValue: number,
  inflationRate: number,
  years: number
): number {
  const adjustedRate = inflationRate / 100;
  return nominalValue / Math.pow(1 + adjustedRate, years);
}

/**
 * Add inflation adjustment to calculation results
 */
export interface InflationAdjustedResult extends CalculationResult {
  inflationRate: number;
  realTotalAmount: number;
  realInterestEarned: number;
  inflationImpact: number;
  inflationAdjustedYearlyData: YearlyData[];
}

export function addInflationAdjustment(
  result: CalculationResult,
  inflationRate: number
): InflationAdjustedResult {
  const realTotalAmount = calculateInflationAdjusted(result.totalAmount, inflationRate, result.time);
  const realPrincipal = calculateInflationAdjusted(result.principal, inflationRate, result.time);
  const realInterestEarned = realTotalAmount - realPrincipal;
  const inflationImpact = result.totalAmount - realTotalAmount;

  const inflationAdjustedYearlyData = result.yearlyData.map((yearData) => ({
    ...yearData,
    amount: calculateInflationAdjusted(yearData.amount, inflationRate, yearData.year),
    interestEarned: calculateInflationAdjusted(yearData.interestEarned, inflationRate, yearData.year),
  }));

  return {
    ...result,
    inflationRate,
    realTotalAmount,
    realInterestEarned,
    inflationImpact,
    inflationAdjustedYearlyData,
  };
}

/**
 * Loan Amortization Schedule
 */
export interface AmortizationPayment {
  paymentNumber: number;
  paymentAmount: number;
  principalPayment: number;
  interestPayment: number;
  remainingBalance: number;
}

export interface AmortizationSchedule {
  loanAmount: number;
  annualRate: number;
  loanTermMonths: number;
  monthlyRate: number;
  monthlyPayment: number;
  totalPayments: number;
  totalInterest: number;
  totalAmountPaid: number;
  payments: AmortizationPayment[];
}

/**
 * Calculate loan amortization schedule
 * Monthly Payment = P * [r(1+r)^n] / [(1+r)^n - 1]
 * where:
 * P = loan amount
 * r = monthly interest rate (annual rate / 12 / 100)
 * n = number of monthly payments
 */
export function calculateLoanAmortization(
  loanAmount: number,
  annualRate: number,
  loanTermMonths: number
): AmortizationSchedule {
  const monthlyRate = annualRate / 100 / 12;
  const monthlyPayment =
    (loanAmount * (monthlyRate * Math.pow(1 + monthlyRate, loanTermMonths))) /
    (Math.pow(1 + monthlyRate, loanTermMonths) - 1);

  const payments: AmortizationPayment[] = [];
  let remainingBalance = loanAmount;
  let totalInterest = 0;

  for (let i = 1; i <= loanTermMonths; i++) {
    const interestPayment = remainingBalance * monthlyRate;
    const principalPayment = monthlyPayment - interestPayment;
    remainingBalance -= principalPayment;
    totalInterest += interestPayment;

    // Handle rounding errors on final payment
    const finalPayment = i === loanTermMonths;
    const finalRemainingBalance = finalPayment ? 0 : remainingBalance;
    const finalInterestPayment = finalPayment ? interestPayment + remainingBalance : interestPayment;
    const finalPrincipalPayment = monthlyPayment - finalInterestPayment;

    payments.push({
      paymentNumber: i,
      paymentAmount: monthlyPayment,
      principalPayment: finalPrincipalPayment,
      interestPayment: finalInterestPayment,
      remainingBalance: finalRemainingBalance,
    });

    if (finalPayment) {
      remainingBalance = 0;
    }
  }

  return {
    loanAmount,
    annualRate,
    loanTermMonths,
    monthlyRate,
    monthlyPayment,
    totalPayments: loanTermMonths,
    totalInterest,
    totalAmountPaid: loanAmount + totalInterest,
    payments,
  };
}
