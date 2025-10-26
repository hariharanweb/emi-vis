import React from 'react';
import { formatCurrency } from '../emiUtils';
import './AmortizationTable.css';

function AmortizationTable({ schedule }) {
  if (!schedule || schedule.length === 0) {
    return null;
  }

  // Calculate totals
  const totals = schedule.reduce(
    (acc, row) => ({
      totalInterest: acc.totalInterest + row.monthlyInterest,
      totalPrincipal: acc.totalPrincipal + row.principal,
      totalEMI: acc.totalEMI + row.emi,
      totalPrepayment: acc.totalPrepayment + (row.prepayment || 0)
    }),
    { totalInterest: 0, totalPrincipal: 0, totalEMI: 0, totalPrepayment: 0 }
  );

  const hasPrepayments = schedule.some(row => row.hasPrepayment);
  const hasRateChanges = schedule.some(row => row.hasRateChange);

  return (
    <div className="amortization-container">
      <div className="table-header">
        <h2>Amortization Schedule</h2>
        <div className="summary-stats">
          <div className="stat">
            <span className="stat-label">Total Interest:</span>
            <span className="stat-value">{formatCurrency(totals.totalInterest)}</span>
          </div>
          <div className="stat">
            <span className="stat-label">Total Principal:</span>
            <span className="stat-value">{formatCurrency(totals.totalPrincipal)}</span>
          </div>
          <div className="stat">
            <span className="stat-label">Total EMI Paid:</span>
            <span className="stat-value">{formatCurrency(totals.totalEMI)}</span>
          </div>
          {hasPrepayments && (
            <div className="stat">
              <span className="stat-label">Total Prepayments:</span>
              <span className="stat-value prepayment">{formatCurrency(totals.totalPrepayment)}</span>
            </div>
          )}
        </div>
      </div>

      <div className="table-wrapper">
        <table className="amortization-table">
          <thead>
            <tr>
              <th>Month</th>
              <th>Opening Balance</th>
              {hasRateChanges && <th>Rate (%)</th>}
              <th>Monthly Interest</th>
              <th>Principal</th>
              <th>EMI</th>
              {hasPrepayments && <th>Prepayment</th>}
              <th>Closing Balance</th>
            </tr>
          </thead>
          <tbody>
            {schedule.map((row, index) => {
              const rowClass = [
                row.hasPrepayment ? 'prepayment-row' : '',
                row.hasRateChange ? 'rate-change-row' : ''
              ].filter(Boolean).join(' ');

              return (
                <tr key={index} className={rowClass}>
                  <td data-label="Month">{row.month}</td>
                  <td data-label="Opening Balance">{formatCurrency(row.openingBalance)}</td>
                  {hasRateChanges && (
                    <td data-label="Rate (%)" className={row.hasRateChange ? 'rate-change-highlight' : ''}>
                      {row.hasRateChange && <strong>{row.currentRate}%</strong>}
                      {!row.hasRateChange && <span className="rate-unchanged">{row.currentRate}%</span>}
                    </td>
                  )}
                  <td data-label="Monthly Interest" className="interest">
                    {formatCurrency(row.monthlyInterest)}
                  </td>
                  <td data-label="Principal" className="principal">
                    {formatCurrency(row.principal)}
                  </td>
                  <td data-label="EMI" className="emi">
                    {formatCurrency(row.emi)}
                  </td>
                  {hasPrepayments && (
                    <td data-label="Prepayment" className={row.hasPrepayment ? 'prepayment-highlight' : ''}>
                      {row.hasPrepayment ? formatCurrency(row.prepayment) : '-'}
                    </td>
                  )}
                  <td data-label="Closing Balance">{formatCurrency(row.closingBalance)}</td>
                </tr>
              );
            })}
          </tbody>
          <tfoot>
            <tr className="totals-row">
              <td><strong>Total</strong></td>
              <td></td>
              {hasRateChanges && <td></td>}
              <td><strong>{formatCurrency(totals.totalInterest)}</strong></td>
              <td><strong>{formatCurrency(totals.totalPrincipal)}</strong></td>
              <td><strong>{formatCurrency(totals.totalEMI)}</strong></td>
              {hasPrepayments && <td><strong>{formatCurrency(totals.totalPrepayment)}</strong></td>}
              <td></td>
            </tr>
          </tfoot>
        </table>
      </div>
    </div>
  );
}

export default AmortizationTable;
