import React, { useState } from 'react';
import './App.css';
import EMIForm from './components/EMIForm';
import AmortizationTable from './components/AmortizationTable';
import { generateAmortizationSchedule } from './emiUtils';

function App() {
  const [schedule, setSchedule] = useState(null);

  const handleCalculate = (data) => {
    const amortizationSchedule = generateAmortizationSchedule(
      data.principal,
      data.annualRate,
      data.emi,
      data.startMonth,
      data.months,
      data.prepayments || [],
      data.rateChanges || []
    );

    setSchedule(amortizationSchedule);
  };

  return (
    <div className="App">
      <div className="container">
        <header className="app-header">
          <h1>EMI Visualizer</h1>
          <p className="subtitle">Calculate and visualize your loan amortization schedule</p>
        </header>

        <EMIForm onCalculate={handleCalculate} />

        {schedule && <AmortizationTable schedule={schedule} />}
      </div>
    </div>
  );
}

export default App;
