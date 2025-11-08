import React, { useState, useEffect } from 'react';
import { calculateEMI } from '../emiUtils';
import './EMIForm.css';

function EMIForm({ onCalculate }) {
  const [formData, setFormData] = useState({
    principal: '100000',
    annualRate: '10',
    emi: '',
    startMonth: 'January 2025',
    months: '120'
  });

  const [calculatedEMI, setCalculatedEMI] = useState(null);
  const [prepayments, setPrepayments] = useState([]);
  const [newPrepayment, setNewPrepayment] = useState({
    month: '',
    amount: ''
  });
  const [rateChanges, setRateChanges] = useState([]);
  const [newRateChange, setNewRateChange] = useState({
    month: '',
    newRate: ''
  });

  // Auto-calculate EMI when principal, rate, and months are provided
  useEffect(() => {
    if (formData.principal && formData.annualRate && formData.months) {
      const emi = calculateEMI(
        parseFloat(formData.principal),
        parseFloat(formData.annualRate),
        parseInt(formData.months)
      );
      setCalculatedEMI(emi);
    } else {
      setCalculatedEMI(null);
    }
  }, [formData.principal, formData.annualRate, formData.months]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value
    });
  };

  const handlePrepaymentChange = (e) => {
    const { name, value } = e.target;
    setNewPrepayment({
      ...newPrepayment,
      [name]: value
    });
  };

  const addPrepayment = () => {
    if (!newPrepayment.month || !newPrepayment.amount) {
      alert('Please enter both month number and prepayment amount');
      return;
    }

    const monthNum = parseInt(newPrepayment.month);
    const amount = parseFloat(newPrepayment.amount);

    if (monthNum < 1 || monthNum > parseInt(formData.months)) {
      alert(`Month must be between 1 and ${formData.months}`);
      return;
    }

    if (amount <= 0) {
      alert('Prepayment amount must be greater than 0');
      return;
    }

    setPrepayments([...prepayments, { month: monthNum, amount }].sort((a, b) => a.month - b.month));
    setNewPrepayment({ month: '', amount: '' });
  };

  const removePrepayment = (index) => {
    setPrepayments(prepayments.filter((_, i) => i !== index));
  };

  const handleRateChangeInput = (e) => {
    const { name, value } = e.target;
    setNewRateChange({
      ...newRateChange,
      [name]: value
    });
  };

  const addRateChange = () => {
    if (!newRateChange.month || !newRateChange.newRate) {
      alert('Please enter both month number and new interest rate');
      return;
    }

    const monthNum = parseInt(newRateChange.month);
    const newRate = parseFloat(newRateChange.newRate);

    if (monthNum < 2 || monthNum > parseInt(formData.months)) {
      alert(`Month must be between 2 and ${formData.months}`);
      return;
    }

    if (newRate < 0 || newRate > 100) {
      alert('Interest rate must be between 0 and 100');
      return;
    }

    setRateChanges([...rateChanges, { month: monthNum, newRate }].sort((a, b) => a.month - b.month));
    setNewRateChange({ month: '', newRate: '' });
  };

  const removeRateChange = (index) => {
    setRateChanges(rateChanges.filter((_, i) => i !== index));
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    // Use manually entered EMI or calculated EMI
    const finalEMI = formData.emi ? parseFloat(formData.emi) : calculatedEMI;

    if (!formData.principal || !formData.annualRate || !finalEMI || !formData.startMonth || !formData.months) {
      alert('Please fill in all required fields');
      return;
    }

    onCalculate({
      principal: parseFloat(formData.principal),
      annualRate: parseFloat(formData.annualRate),
      emi: finalEMI,
      startMonth: formData.startMonth,
      months: parseInt(formData.months),
      prepayments: prepayments,
      rateChanges: rateChanges
    });
  };

  const handleExport = () => {
    const exportData = {
      principal: formData.principal,
      annualRate: formData.annualRate,
      emi: formData.emi,
      startMonth: formData.startMonth,
      months: formData.months,
      prepayments: prepayments,
      rateChanges: rateChanges
    };

    const dataStr = JSON.stringify(exportData, null, 2);
    const dataBlob = new Blob([dataStr], { type: 'application/json' });
    const url = URL.createObjectURL(dataBlob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `emi-parameters-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleImport = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const importedData = JSON.parse(event.target.result);

        // Validate imported data
        if (typeof importedData !== 'object') {
          alert('Invalid JSON format');
          return;
        }

        // Update form data
        setFormData({
          principal: importedData.principal || '',
          annualRate: importedData.annualRate || '',
          emi: importedData.emi || '',
          startMonth: importedData.startMonth || 'January 2025',
          months: importedData.months || ''
        });

        // Update prepayments
        if (Array.isArray(importedData.prepayments)) {
          setPrepayments(importedData.prepayments);
        }

        // Update rate changes
        if (Array.isArray(importedData.rateChanges)) {
          setRateChanges(importedData.rateChanges);
        }

        alert('Parameters imported successfully!');
      } catch (error) {
        alert('Error reading file: ' + error.message);
      }
    };
    reader.readAsText(file);

    // Reset file input
    e.target.value = '';
  };

  return (
    <div className="emi-form-container">
      <div className="form-header">
        <h2>EMI Calculator</h2>
        <div className="import-export-buttons">
          <button type="button" onClick={handleExport} className="export-btn">
            Export Parameters
          </button>
          <label htmlFor="import-file" className="import-btn">
            Import Parameters
            <input
              type="file"
              id="import-file"
              accept=".json"
              onChange={handleImport}
              style={{ display: 'none' }}
            />
          </label>
        </div>
      </div>
      <form onSubmit={handleSubmit} className="emi-form">
        <div className="form-layout">
          <div className="form-left-column">
            <div className="form-group">
              <label htmlFor="principal">Principal Amount (₹)</label>
              <input
                type="number"
                id="principal"
                name="principal"
                value={formData.principal}
                onChange={handleChange}
                placeholder="Enter principal amount"
                min="0"
                step="1000"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="annualRate">Annual Rate of Interest (%)</label>
              <input
                type="number"
                id="annualRate"
                name="annualRate"
                value={formData.annualRate}
                onChange={handleChange}
                placeholder="Enter annual rate"
                min="0"
                max="100"
                step="0.1"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="months">Time Period (Months)</label>
              <input
                type="number"
                id="months"
                name="months"
                value={formData.months}
                onChange={handleChange}
                placeholder="Enter number of months"
                min="1"
                step="1"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="emi">
                EMI Amount (₹)
                {calculatedEMI && (
                  <span className="calculated-hint">
                    {' '}(Calculated: ₹{calculatedEMI.toFixed(2)})
                  </span>
                )}
              </label>
              <input
                type="number"
                id="emi"
                name="emi"
                value={formData.emi}
                onChange={handleChange}
                placeholder={calculatedEMI ? `Auto: ${calculatedEMI.toFixed(2)}` : "Will be auto-calculated"}
                min="0"
                step="0.01"
              />
              <small className="help-text">Leave empty to use calculated EMI</small>
            </div>

            <div className="form-group">
              <label htmlFor="startMonth">Start Month</label>
              <input
                type="text"
                id="startMonth"
                name="startMonth"
                value={formData.startMonth}
                onChange={handleChange}
                placeholder="e.g., January 2024"
                required
              />
              <small className="help-text">Format: Month Year (e.g., January 2024)</small>
            </div>
          </div>

          <div className="form-right-column">
            <div className="prepayment-section">
          <h3>Principal Prepayments (Optional)</h3>
          <div className="prepayment-input-group">
            <div className="prepayment-inputs">
              <div className="form-group-inline">
                <label htmlFor="prepayment-month">Month #</label>
                <input
                  type="number"
                  id="prepayment-month"
                  name="month"
                  value={newPrepayment.month}
                  onChange={handlePrepaymentChange}
                  placeholder="e.g., 12"
                  min="1"
                  max={formData.months}
                />
              </div>
              <div className="form-group-inline">
                <label htmlFor="prepayment-amount">Amount (₹)</label>
                <input
                  type="number"
                  id="prepayment-amount"
                  name="amount"
                  value={newPrepayment.amount}
                  onChange={handlePrepaymentChange}
                  placeholder="e.g., 10000"
                  min="0"
                  step="1000"
                />
              </div>
              <button type="button" onClick={addPrepayment} className="add-prepayment-btn">
                Add Prepayment
              </button>
            </div>
          </div>

          {prepayments.length > 0 && (
            <div className="prepayments-list">
              <h4>Scheduled Prepayments:</h4>
              <ul>
                {prepayments.map((prepayment, index) => (
                  <li key={index}>
                    Month {prepayment.month}: ₹{prepayment.amount.toLocaleString('en-IN')}
                    <button
                      type="button"
                      onClick={() => removePrepayment(index)}
                      className="remove-btn"
                    >
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="rate-change-section">
          <h3>Interest Rate Changes (Optional)</h3>
          <div className="rate-change-input-group">
            <div className="rate-change-inputs">
              <div className="form-group-inline">
                <label htmlFor="rate-change-month">From Month #</label>
                <input
                  type="number"
                  id="rate-change-month"
                  name="month"
                  value={newRateChange.month}
                  onChange={handleRateChangeInput}
                  placeholder="e.g., 13"
                  min="2"
                  max={formData.months}
                />
              </div>
              <div className="form-group-inline">
                <label htmlFor="rate-change-rate">New Rate (%)</label>
                <input
                  type="number"
                  id="rate-change-rate"
                  name="newRate"
                  value={newRateChange.newRate}
                  onChange={handleRateChangeInput}
                  placeholder="e.g., 8.5"
                  min="0"
                  max="100"
                  step="0.1"
                />
              </div>
              <button type="button" onClick={addRateChange} className="add-rate-change-btn">
                Add Rate Change
              </button>
            </div>
          </div>

          {rateChanges.length > 0 && (
            <div className="rate-changes-list">
              <h4>Scheduled Rate Changes:</h4>
              <ul>
                {rateChanges.map((rateChange, index) => (
                  <li key={index}>
                    From Month {rateChange.month}: {rateChange.newRate}%
                    <button
                      type="button"
                      onClick={() => removeRateChange(index)}
                      className="remove-btn"
                    >
                      Remove
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          )}
            </div>
          </div>
        </div>

        <button type="submit" className="calculate-btn">
          Calculate Amortization Schedule
        </button>
      </form>
    </div>
  );
}

export default EMIForm;
