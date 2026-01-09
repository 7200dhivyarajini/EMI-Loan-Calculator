// DOM Elements
const loanAmountInput = document.getElementById('loanAmountInput');
const loanAmountSlider = document.getElementById('loanAmountSlider');
const loanAmountDisplay = document.getElementById('loanAmountDisplay');
const loanIncrementBtn = document.getElementById('loanIncrementBtn');
const loanDecrementBtn = document.getElementById('loanDecrementBtn');

const interestRateInput = document.getElementById('interestRateInput');
const interestRateSlider = document.getElementById('interestRateSlider');
const interestRateDisplay = document.getElementById('interestRateDisplay');
const interestIncrementBtn = document.getElementById('interestIncrementBtn');
const interestDecrementBtn = document.getElementById('interestDecrementBtn');

const tenureInput = document.getElementById('tenureInput');
const tenureSlider = document.getElementById('tenureSlider');
const tenureDisplay = document.getElementById('tenureDisplay');
const tenureIncrementBtn = document.getElementById('tenureIncrementBtn');
const tenureDecrementBtn = document.getElementById('tenureDecrementBtn');
const tenureUnitSuffix = document.getElementById('tenureUnitSuffix');
const tenureMin = document.getElementById('tenureMin');
const tenureMax = document.getElementById('tenureMax');

const yearsToggle = document.getElementById('yearsToggle');
const monthsToggle = document.getElementById('monthsToggle');
const calculateBtn = document.getElementById('calculateBtn');
const resetBtn = document.getElementById('resetBtn');

// Result Elements
const currentEmi = document.getElementById('currentEmi');
const emiResult = document.getElementById('emiResult');
const emiDaily = document.getElementById('emiDaily');
const emiYearly = document.getElementById('emiYearly');
const principalBreakdown = document.getElementById('principalBreakdown');
const interestBreakdown = document.getElementById('interestBreakdown');
const totalPayment = document.getElementById('totalPayment');
const totalInterest = document.getElementById('totalInterest');
const principalProgress = document.getElementById('principalProgress');
const interestProgress = document.getElementById('interestProgress');
const interestPercentage = document.getElementById('interestPercentage');
const effectiveRate = document.getElementById('effectiveRate');
const totalTenure = document.getElementById('totalTenure');
const chartPrincipal = document.getElementById('chartPrincipal');
const amortizationBody = document.getElementById('amortizationBody');
const lastUpdated = document.getElementById('lastUpdated');

// Chart
let paymentChart = null;

// State
let isYears = true;
let lastUpdateTime = Date.now();

// Format currency in Indian Rupees
function formatCurrency(amount) {
    if (amount >= 10000000) {
        return '₹' + (amount / 10000000).toFixed(1) + ' Cr';
    } else if (amount >= 100000) {
        return '₹' + (amount / 100000).toFixed(1) + ' L';
    }
    return new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0
    }).format(amount);
}

// Format number with commas
function formatNumber(num) {
    return new Intl.NumberFormat('en-IN').format(Math.round(num));
}

// Update time display
function updateLastUpdated() {
    const now = Date.now();
    const diff = now - lastUpdateTime;
    
    if (diff < 1000) {
        lastUpdated.textContent = 'Updated just now';
    } else if (diff < 60000) {
        lastUpdated.textContent = 'Updated a few seconds ago';
    } else if (diff < 120000) {
        lastUpdated.textContent = 'Updated a minute ago';
    } else {
        lastUpdated.textContent = 'Updated a few minutes ago';
    }
}

// Update loan amount from input
function updateLoanAmountFromInput() {
    let value = parseFloat(loanAmountInput.value) || 0;
    value = Math.max(100000, Math.min(value, 50000000));
    
    // Round to nearest 1000
    value = Math.round(value / 1000) * 1000;
    
    loanAmountInput.value = value;
    loanAmountSlider.value = value;
    loanAmountDisplay.textContent = formatCurrency(value);
    
    lastUpdateTime = Date.now();
    updateLastUpdated();
    calculateEMI();
}

// Update interest rate from input
function updateInterestRateFromInput() {
    let value = parseFloat(interestRateInput.value) || 0;
    value = Math.max(1, Math.min(value, 20));
    
    // Round to 1 decimal place
    value = Math.round(value * 10) / 10;
    
    interestRateInput.value = value;
    interestRateSlider.value = value;
    interestRateDisplay.textContent = `${value.toFixed(1)}% per year`;
    
    lastUpdateTime = Date.now();
    updateLastUpdated();
    calculateEMI();
}

// Update tenure from input
function updateTenureFromInput() {
    let value = parseInt(tenureInput.value) || 0;
    
    if (isYears) {
        value = Math.max(1, Math.min(value, 30));
        tenureInput.value = value;
        tenureSlider.value = value;
        tenureDisplay.textContent = `${value} Years (${value * 12} Months)`;
        tenureMin.textContent = '1 Year';
        tenureMax.textContent = '30 Years';
    } else {
        value = Math.max(1, Math.min(value, 360));
        tenureInput.value = value;
        tenureSlider.value = value;
        const years = Math.floor(value / 12);
        const months = value % 12;
        let display = `${value} Months`;
        if (years > 0) {
            display += ` (${years} Year${years > 1 ? 's' : ''}`;
            if (months > 0) {
                display += ` ${months} Month${months > 1 ? 's' : ''}`;
            }
            display += ')';
        }
        tenureDisplay.textContent = display;
        tenureMin.textContent = '1 Month';
        tenureMax.textContent = '360 Months';
    }
    
    lastUpdateTime = Date.now();
    updateLastUpdated();
    calculateEMI();
}

// Update from slider
function updateLoanAmountFromSlider() {
    const value = parseInt(loanAmountSlider.value);
    loanAmountInput.value = value;
    updateLoanAmountFromInput();
}

function updateInterestRateFromSlider() {
    const value = parseFloat(interestRateSlider.value);
    interestRateInput.value = value;
    updateInterestRateFromInput();
}

function updateTenureFromSlider() {
    const value = parseInt(tenureSlider.value);
    tenureInput.value = value;
    updateTenureFromInput();
}

// Toggle between years and months
function toggleTenureUnit(unit) {
    isYears = unit === 'years';
    
    yearsToggle.classList.toggle('active', isYears);
    monthsToggle.classList.toggle('active', !isYears);
    
    if (isYears) {
        tenureSlider.min = 1;
        tenureSlider.max = 30;
        tenureSlider.step = 1;
        tenureUnitSuffix.textContent = 'Years';
        
        // Convert current value to years if it's in months
        let currentValue = parseInt(tenureInput.value);
        if (currentValue > 30) { // If it looks like months
            currentValue = Math.round(currentValue / 12);
        }
        currentValue = Math.max(1, Math.min(currentValue, 30));
        tenureInput.value = currentValue;
        tenureSlider.value = currentValue;
    } else {
        tenureSlider.min = 1;
        tenureSlider.max = 360;
        tenureSlider.step = 1;
        tenureUnitSuffix.textContent = 'Months';
        
        // Convert current value to months if it's in years
        let currentValue = parseInt(tenureInput.value);
        if (currentValue <= 30) { // If it looks like years
            currentValue = currentValue * 12;
        }
        currentValue = Math.max(1, Math.min(currentValue, 360));
        tenureInput.value = currentValue;
        tenureSlider.value = currentValue;
    }
    
    updateTenureFromInput();
}

// Increment/Decrement functions
function incrementLoanAmount() {
    let value = parseInt(loanAmountInput.value) || 0;
    value += 100000;
    loanAmountInput.value = Math.min(value, 50000000);
    updateLoanAmountFromInput();
}

function decrementLoanAmount() {
    let value = parseInt(loanAmountInput.value) || 0;
    value -= 100000;
    loanAmountInput.value = Math.max(value, 100000);
    updateLoanAmountFromInput();
}

function incrementInterestRate() {
    let value = parseFloat(interestRateInput.value) || 0;
    value += 0.1;
    interestRateInput.value = Math.min(value, 20);
    updateInterestRateFromInput();
}

function decrementInterestRate() {
    let value = parseFloat(interestRateInput.value) || 0;
    value -= 0.1;
    interestRateInput.value = Math.max(value, 1);
    updateInterestRateFromInput();
}

function incrementTenure() {
    let value = parseInt(tenureInput.value) || 0;
    value += 1;
    tenureInput.value = value;
    updateTenureFromInput();
}

function decrementTenure() {
    let value = parseInt(tenureInput.value) || 0;
    value -= 1;
    tenureInput.value = Math.max(value, 1);
    updateTenureFromInput();
}

// Quick button actions
document.querySelectorAll('.quick-btn').forEach(btn => {
    btn.addEventListener('click', function() {
        const action = this.getAttribute('data-action');
        const value = parseFloat(this.getAttribute('data-value'));
        
        if (this.closest('.control-card').querySelector('.control-icon.interest')) {
            // Interest rate card
            let current = parseFloat(interestRateInput.value) || 0;
            if (action === 'increase') {
                interestRateInput.value = Math.min(current + value, 20);
            } else {
                interestRateInput.value = Math.max(current - value, 1);
            }
            updateInterestRateFromInput();
            
        } else if (this.closest('.control-card').querySelector('.control-icon.tenure')) {
            // Tenure card
            let current = parseInt(tenureInput.value) || 0;
            if (action === 'increase') {
                tenureInput.value = current + value;
            } else {
                tenureInput.value = Math.max(current - value, 1);
            }
            updateTenureFromInput();
            
        } else {
            // Loan amount card
            let current = parseInt(loanAmountInput.value) || 0;
            if (action === 'increase') {
                loanAmountInput.value = Math.min(current + value, 50000000);
            } else {
                loanAmountInput.value = Math.max(current - value, 100000);
            }
            updateLoanAmountFromInput();
        }
    });
});

// Calculate EMI
function calculateEMI() {
    const principal = parseFloat(loanAmountInput.value);
    const annualRate = parseFloat(interestRateInput.value);
    const monthlyRate = annualRate / 12 / 100;
    
    let months = parseInt(tenureInput.value);
    if (isYears) {
        months = months * 12;
    }
    
    // EMI formula
    const emi = principal * monthlyRate * Math.pow(1 + monthlyRate, months) / 
                (Math.pow(1 + monthlyRate, months) - 1);
    
    // Calculate totals
    const totalPaymentAmount = emi * months;
    const totalInterestAmount = totalPaymentAmount - principal;
    const interestPercentageVal = (totalInterestAmount / totalPaymentAmount * 100).toFixed(0);
    const principalPercentageVal = (principal / totalPaymentAmount * 100).toFixed(0);
    
    // Update UI
    if (!isNaN(emi) && isFinite(emi)) {
        currentEmi.textContent = formatCurrency(emi);
        emiResult.textContent = formatCurrency(emi);
        emiDaily.textContent = formatCurrency(emi / 30) + ' per day';
        emiYearly.textContent = formatCurrency(emi * 12) + ' per year';
        
        principalBreakdown.textContent = formatCurrency(principal);
        interestBreakdown.textContent = formatCurrency(totalInterestAmount);
        totalPayment.textContent = formatCurrency(totalPaymentAmount);
        totalInterest.textContent = formatCurrency(totalInterestAmount);
        
        principalProgress.style.width = `${principalPercentageVal}%`;
        interestProgress.style.width = `${interestPercentageVal}%`;
        interestPercentage.textContent = `${interestPercentageVal}% Interest`;
        
        effectiveRate.textContent = `${annualRate.toFixed(1)}% p.a.`;
        totalTenure.textContent = `${months} months`;
        chartPrincipal.textContent = `${principalPercentageVal}%`;
        
        // Update chart
        updateChart(principal, totalInterestAmount);
        
        // Generate amortization table
        generateAmortizationTable(principal, monthlyRate, months, emi);
    }
}

// Update chart
function updateChart(principal, interest) {
    const ctx = document.getElementById('paymentChart').getContext('2d');
    
    if (paymentChart) {
        paymentChart.destroy();
    }
    
    paymentChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: ['Principal', 'Interest'],
            datasets: [{
                data: [principal, interest],
                backgroundColor: [
                    '#4361ee',
                    '#f8961e'
                ],
                borderWidth: 0,
                hoverOffset: 15
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    display: false
                },
                tooltip: {
                    callbacks: {
                        label: function(context) {
                            let label = context.label || '';
                            if (label) {
                                label += ': ';
                            }
                            label += formatCurrency(context.raw);
                            return label;
                        }
                    }
                }
            },
            cutout: '70%'
        }
    });
}

// Generate amortization table
function generateAmortizationTable(principal, monthlyRate, months, emi) {
    let balance = principal;
    let html = '';
    
    // Calculate for first 5 years or total years if less than 5
    const yearsToShow = Math.min(5, Math.ceil(months / 12));
    
    for (let year = 1; year <= yearsToShow; year++) {
        let yearPrincipal = 0;
        let yearInterest = 0;
        
        // Calculate for each month in the year
        const monthsInYear = Math.min(12, months - ((year - 1) * 12));
        for (let month = 1; month <= monthsInYear; month++) {
            if (balance <= 0) break;
            
            const interestPayment = balance * monthlyRate;
            const principalPayment = emi - interestPayment;
            
            yearPrincipal += principalPayment;
            yearInterest += interestPayment;
            balance -= principalPayment;
        }
        
        html += `
            <div class="table-row">
                <div>Year ${year}</div>
                <div>${formatCurrency(yearPrincipal)}</div>
                <div>${formatCurrency(yearInterest)}</div>
                <div>${formatCurrency(balance > 0 ? balance : 0)}</div>
            </div>
        `;
    }
    
    amortizationBody.innerHTML = html;
}

// Reset calculator
function resetCalculator() {
    loanAmountInput.value = 2500000;
    interestRateInput.value = 8.5;
    tenureInput.value = 20;
    
    // Reset to years
    isYears = true;
    yearsToggle.classList.add('active');
    monthsToggle.classList.remove('active');
    tenureUnitSuffix.textContent = 'Years';
    
    // Update all values
    updateLoanAmountFromInput();
    updateInterestRateFromInput();
    updateTenureFromInput();
    
    // Show success message
    const originalText = resetBtn.innerHTML;
    resetBtn.innerHTML = '<i class="fas fa-check"></i> Reset Complete!';
    resetBtn.style.borderColor = '#28a745';
    resetBtn.style.color = '#28a745';
    
    setTimeout(() => {
        resetBtn.innerHTML = originalText;
        resetBtn.style.borderColor = '';
        resetBtn.style.color = '';
    }, 2000);
}

// Event Listeners
loanAmountInput.addEventListener('input', updateLoanAmountFromInput);
loanAmountSlider.addEventListener('input', updateLoanAmountFromSlider);
loanIncrementBtn.addEventListener('click', incrementLoanAmount);
loanDecrementBtn.addEventListener('click', decrementLoanAmount);

interestRateInput.addEventListener('input', updateInterestRateFromInput);
interestRateSlider.addEventListener('input', updateInterestRateFromSlider);
interestIncrementBtn.addEventListener('click', incrementInterestRate);
interestDecrementBtn.addEventListener('click', decrementInterestRate);

tenureInput.addEventListener('input', updateTenureFromInput);
tenureSlider.addEventListener('input', updateTenureFromSlider);
tenureIncrementBtn.addEventListener('click', incrementTenure);
tenureDecrementBtn.addEventListener('click', decrementTenure);

yearsToggle.addEventListener('click', () => toggleTenureUnit('years'));
monthsToggle.addEventListener('click', () => toggleTenureUnit('months'));

resetBtn.addEventListener('click', resetCalculator);

// View full table button
document.getElementById('viewFullTable').addEventListener('click', function() {
    alert('Full amortization table view would open in a new window. In a real application, this would show a detailed table.');
});

// Print button
document.getElementById('printBtn').addEventListener('click', function() {
    window.print();
});

// Export PDF button
document.getElementById('exportBtn').addEventListener('click', function() {
    const data = {
        loanAmount: loanAmountInput.value,
        interestRate: interestRateInput.value,
        tenure: tenureInput.value,
        tenureUnit: isYears ? 'years' : 'months',
        emi: emiResult.textContent,
        totalInterest: totalInterest.textContent,
        totalPayment: totalPayment.textContent,
        date: new Date().toLocaleString()
    };
    
    const originalText = this.innerHTML;
    this.innerHTML = '<i class="fas fa-check"></i> Exported!';
    
    setTimeout(() => {
        this.innerHTML = originalText;
    }, 2000);
    
    console.log('Exporting data:', data);
    alert('PDF export functionality would generate a detailed report. Here is the data:\n\n' + JSON.stringify(data, null, 2));
});

// Keyboard shortcuts
document.addEventListener('keydown', (e) => {
    const activeElement = document.activeElement;
    
    // Don't interfere with input fields
    if (activeElement.tagName === 'INPUT') return;
    
    // Number keys for quick presets
    if (e.key >= '1' && e.key <= '9') {
        const presets = {
            '1': 1000000,  // 10L
            '2': 2500000,  // 25L
            '3': 5000000,  // 50L
            '4': 5.5,      // Interest rate
            '5': 8.5,      // Interest rate
            '6': 12.5,     // Interest rate
            '7': 10,       // Tenure
            '8': 15,       // Tenure
            '9': 20        // Tenure
        };
        
        if (presets[e.key]) {
            if (e.key <= '3') {
                loanAmountInput.value = presets[e.key];
                updateLoanAmountFromInput();
            } else if (e.key <= '6') {
                interestRateInput.value = presets[e.key];
                updateInterestRateFromInput();
            } else {
                tenureInput.value = presets[e.key];
                updateTenureFromInput();
            }
        }
    }
    
    // Arrow keys for adjustments
    switch(e.key) {
        case 'ArrowUp':
            incrementLoanAmount();
            e.preventDefault();
            break;
        case 'ArrowDown':
            decrementLoanAmount();
            e.preventDefault();
            break;
        case 'ArrowRight':
            incrementInterestRate();
            e.preventDefault();
            break;
        case 'ArrowLeft':
            decrementInterestRate();
            e.preventDefault();
            break;
        case 'r':
        case 'R':
            if (e.ctrlKey) {
                resetCalculator();
                e.preventDefault();
            }
            break;
    }
});

// Initialize calculator
function initializeCalculator() {
    // Set initial values
    updateLoanAmountFromInput();
    updateInterestRateFromInput();
    updateTenureFromInput();
    
    // Add calculate button listener (though it auto-calculates)
    calculateBtn.addEventListener('click', calculateEMI);
    
    // Initial calculation
    calculateEMI();
    
    // Set initial update time
    updateLastUpdated();
    
    // Auto-update time display every minute
    setInterval(updateLastUpdated, 60000);
}

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', initializeCalculator);