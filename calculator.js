// Get DOM elements
const monthlyAmountInput = document.getElementById('monthlyAmount');
const result1 = document.getElementById('result1');
const result2 = document.getElementById('result2');
const result3 = document.getElementById('result3');
const gains1 = document.getElementById('gains1');
const gains2 = document.getElementById('gains2');
const gains3 = document.getElementById('gains3');
const savingsChartCanvas = document.getElementById('savingsChart');

let chart = null;

// Constants
const YEARS = 40;
const INFLATION_RATE = 0.02; // 2% inflation
const SAVINGS_INTEREST_RATE = 0.035; // 3.5% interest
const ISA_INTEREST_RATE = 0.10; // 10% average return
const MONTHS_PER_YEAR = 12;

/**
 * Calculate the value adjusted for inflation
 * @param {number} amount - The amount to adjust
 * @param {number} years - Number of years of inflation
 * @returns {number} The inflation-adjusted value
 */
function adjustForInflation(amount, years) {
    return amount / Math.pow(1 + INFLATION_RATE, years);
}

/**
 * Scenario 1: No Interest (just inflation)
 * Savings accumulate but lose value due to inflation
 */
function calculateScenario1(monthlyAmount) {
    const data = [];
    let totalSaved = 0;
    
    for (let year = 0; year <= YEARS; year++) {
        totalSaved = monthlyAmount * MONTHS_PER_YEAR * year;
        const adjustedValue = adjustForInflation(totalSaved, year);
        data.push(adjustedValue);
    }
    
    return {
        finalValue: data[YEARS],
        totalContributed: monthlyAmount * MONTHS_PER_YEAR * YEARS,
        data: data
    };
}

/**
 * Scenario 2: Savings Account with 3.5% interest, adjusted for inflation
 * Uses compound interest formula with monthly contributions
 */
function calculateScenario2(monthlyAmount) {
    const data = [];
    const monthlyRate = SAVINGS_INTEREST_RATE / 12;
    let balance = 0;
    
    for (let year = 0; year <= YEARS; year++) {
        // Calculate balance at the end of this year
        for (let month = 0; month < MONTHS_PER_YEAR; month++) {
            balance = balance * (1 + monthlyRate) + monthlyAmount;
        }
        
        // Adjust for inflation
        const adjustedValue = adjustForInflation(balance, year);
        data.push(adjustedValue);
    }
    
    return {
        finalValue: data[YEARS],
        totalContributed: monthlyAmount * MONTHS_PER_YEAR * YEARS,
        data: data
    };
}

/**
 * Scenario 3: Stocks & Shares ISA with 10% average return, adjusted for inflation
 * Tax-free investment account with compound interest
 */
function calculateScenario3(monthlyAmount) {
    const data = [];
    const monthlyRate = ISA_INTEREST_RATE / 12;
    let balance = 0;
    
    for (let year = 0; year <= YEARS; year++) {
        // Calculate balance at the end of this year
        for (let month = 0; month < MONTHS_PER_YEAR; month++) {
            balance = balance * (1 + monthlyRate) + monthlyAmount;
        }
        
        // Adjust for inflation
        const adjustedValue = adjustForInflation(balance, year);
        data.push(adjustedValue);
    }
    
    return {
        finalValue: data[YEARS],
        totalContributed: monthlyAmount * MONTHS_PER_YEAR * YEARS,
        data: data
    };
}

/**
 * Format currency for display
 */
function formatCurrency(value) {
    return '£' + value.toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

/**
 * Update all calculations and chart
 */
function updateCalculations() {
    const monthlyAmount = parseFloat(monthlyAmountInput.value) || 0;
    
    if (monthlyAmount < 0) {
        monthlyAmountInput.value = 0;
        return;
    }
    
    // Calculate all three scenarios
    const scenario1 = calculateScenario1(monthlyAmount);
    const scenario2 = calculateScenario2(monthlyAmount);
    const scenario3 = calculateScenario3(monthlyAmount);
    
    // Update result cards
    result1.textContent = formatCurrency(scenario1.finalValue);
    result2.textContent = formatCurrency(scenario2.finalValue);
    result3.textContent = formatCurrency(scenario3.finalValue);
    
    // Update gains
    const loss1 = scenario1.totalContributed - scenario1.finalValue;
    gains1.innerHTML = `Total contributed: ${formatCurrency(scenario1.totalContributed)}<br>Loss to inflation: <span class="negative">-${formatCurrency(loss1)}</span>`;
    
    const gain2 = scenario2.finalValue - scenario2.totalContributed;
    gains2.innerHTML = `Total contributed: ${formatCurrency(scenario2.totalContributed)}<br>Interest earned: <span class="positive">+${formatCurrency(gain2)}</span>`;
    
    const gain3 = scenario3.finalValue - scenario3.totalContributed;
    gains3.innerHTML = `Total contributed: ${formatCurrency(scenario3.totalContributed)}<br>Growth earned: <span class="positive">+${formatCurrency(gain3)}</span>`;
    
    // Update chart
    updateChart(scenario1.data, scenario2.data, scenario3.data);
}

/**
 * Create or update the comparison chart
 */
function updateChart(data1, data2, data3) {
    const labels = [];
    for (let year = 0; year <= YEARS; year++) {
        labels.push(year === 0 ? 'Year 0' : `Year ${year}`);
    }
    
    const chartData = {
        labels: labels,
        datasets: [
            {
                label: 'No Interest (Inflation Only)',
                data: data1,
                borderColor: '#e74c3c',
                backgroundColor: 'rgba(231, 76, 60, 0.1)',
                borderWidth: 2,
                tension: 0.3,
                fill: false,
                pointRadius: 0,
                pointHoverRadius: 6
            },
            {
                label: 'Savings Account (3.5%)',
                data: data2,
                borderColor: '#f39c12',
                backgroundColor: 'rgba(243, 156, 18, 0.1)',
                borderWidth: 2,
                tension: 0.3,
                fill: false,
                pointRadius: 0,
                pointHoverRadius: 6
            },
            {
                label: 'Stocks & Shares ISA (10%)',
                data: data3,
                borderColor: '#27ae60',
                backgroundColor: 'rgba(39, 174, 96, 0.1)',
                borderWidth: 2,
                tension: 0.3,
                fill: false,
                pointRadius: 0,
                pointHoverRadius: 6
            }
        ]
    };
    
    const chartOptions = {
        responsive: true,
        maintainAspectRatio: false,
        plugins: {
            legend: {
                display: false
            },
            tooltip: {
                callbacks: {
                    label: function(context) {
                        return formatCurrency(context.parsed.y);
                    }
                }
            }
        },
        scales: {
            y: {
                beginAtZero: true,
                title: {
                    display: true,
                    text: 'Amount (£)'
                },
                ticks: {
                    callback: function(value) {
                        return '£' + (value / 1000).toFixed(0) + 'k';
                    }
                }
            },
            x: {
                title: {
                    display: true,
                    text: 'Time (Years)'
                },
                ticks: {
                    maxTicksLimit: 10
                }
            }
        }
    };
    
    // Destroy existing chart if it exists
    if (chart) {
        chart.destroy();
    }
    
    // Create new chart
    const ctx = savingsChartCanvas.getContext('2d');
    chart = new Chart(ctx, {
        type: 'line',
        data: chartData,
        options: chartOptions
    });
}

// Event listeners
monthlyAmountInput.addEventListener('input', updateCalculations);
monthlyAmountInput.addEventListener('change', updateCalculations);

// Initial calculation
updateCalculations();