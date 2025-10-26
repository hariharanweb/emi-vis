/**
 * Calculate EMI (Equated Monthly Installment)
 * Formula: EMI = P × r × (1+r)^n / ((1+r)^n - 1)
 * @param {number} principal - Loan amount
 * @param {number} annualRate - Annual interest rate (in percentage)
 * @param {number} months - Loan tenure in months
 * @returns {number} EMI amount
 */
export function calculateEMI(principal, annualRate, months) {
  const monthlyRate = annualRate / (12 * 100); // Convert annual % to monthly decimal

  if (monthlyRate === 0) {
    return principal / months;
  }

  const numerator = principal * monthlyRate * Math.pow(1 + monthlyRate, months);
  const denominator = Math.pow(1 + monthlyRate, months) - 1;

  return numerator / denominator;
}

/**
 * Generate amortization schedule
 * @param {number} principal - Loan amount
 * @param {number} annualRate - Annual interest rate (in percentage)
 * @param {number} emi - EMI amount
 * @param {string} startMonth - Start month (e.g., "January 2024")
 * @param {number} months - Number of months
 * @param {Array} prepayments - Array of prepayment objects with month and amount
 * @param {Array} rateChanges - Array of rate change objects with month and newRate
 * @returns {Array} Array of objects containing amortization details
 */
export function generateAmortizationSchedule(principal, annualRate, emi, startMonth, months, prepayments = [], rateChanges = []) {
  const schedule = [];
  let currentRate = annualRate;
  let monthlyRate = currentRate / (12 * 100); // Convert annual % to monthly decimal

  // Create a map of prepayments by month number for quick lookup
  const prepaymentMap = {};
  prepayments.forEach(p => {
    prepaymentMap[p.month] = p.amount;
  });

  // Create a map of rate changes by month number for quick lookup
  const rateChangeMap = {};
  rateChanges.forEach(rc => {
    rateChangeMap[rc.month] = rc.newRate;
  });

  let openingBalance = principal;
  const [monthName, year] = startMonth.split(' ');
  const startDate = new Date(`${monthName} 1, ${year}`);

  for (let i = 0; i < months; i++) {
    const monthNumber = i + 1;

    // Check if there's a rate change in this month
    const hasRateChange = rateChangeMap[monthNumber] !== undefined;
    if (hasRateChange) {
      currentRate = rateChangeMap[monthNumber];
      monthlyRate = currentRate / (12 * 100);
    }

    // Calculate month label
    const currentDate = new Date(startDate);
    currentDate.setMonth(startDate.getMonth() + i);
    const month = currentDate.toLocaleDateString('en-US', { month: 'short', year: 'numeric' });

    // Calculate interest for current month
    const monthlyInterest = openingBalance * monthlyRate;

    // Calculate principal component
    const principalComponent = emi - monthlyInterest;

    // Calculate closing balance after regular EMI
    let closingBalance = Math.max(0, openingBalance - principalComponent);

    // Check if there's a prepayment in this month
    const prepaymentAmount = prepaymentMap[monthNumber] || 0;

    // Apply prepayment to closing balance
    if (prepaymentAmount > 0) {
      closingBalance = Math.max(0, closingBalance - prepaymentAmount);
    }

    schedule.push({
      month,
      monthNumber,
      openingBalance: parseFloat(openingBalance.toFixed(2)),
      monthlyInterest: parseFloat(monthlyInterest.toFixed(2)),
      principal: parseFloat(principalComponent.toFixed(2)),
      emi: parseFloat(emi.toFixed(2)),
      prepayment: parseFloat(prepaymentAmount.toFixed(2)),
      closingBalance: parseFloat(closingBalance.toFixed(2)),
      hasPrepayment: prepaymentAmount > 0,
      hasRateChange: hasRateChange,
      currentRate: parseFloat(currentRate.toFixed(2))
    });

    // Update opening balance for next iteration
    openingBalance = closingBalance;

    // Break if loan is fully paid
    if (closingBalance === 0) {
      break;
    }
  }

  return schedule;
}

/**
 * Format currency
 * @param {number} amount - Amount to format
 * @returns {string} Formatted currency string
 */
export function formatCurrency(amount) {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: 2
  }).format(amount);
}
