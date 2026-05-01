const balance = document.getElementById('balance');
const money_plus = document.getElementById('money-plus');
const money_minus = document.getElementById('money-minus');
const list = document.getElementById('list');
const form = document.getElementById('form');
const text = document.getElementById('text');
const amount = document.getElementById('amount');
const dateInput = document.getElementById('date');
const clearAllBtn = document.getElementById('clear-all');
const ctx = document.getElementById('expenseChart').getContext('2d');

let chartInstance = null;

// Local Storage functionality
const localStorageTransactions = JSON.parse(
  localStorage.getItem('transactions')
);

let transactions =
  localStorage.getItem('transactions') !== null ? localStorageTransactions : [];

// Add transaction
function addTransaction(e) {
  e.preventDefault();

  if (text.value.trim() === '' || amount.value.trim() === '' || dateInput.value.trim() === '') {
    alert('Please add a text, amount, and date');
  } else {
    const transaction = {
      id: generateID(),
      text: text.value,
      amount: +amount.value,
      date: dateInput.value
    };

    transactions.push(transaction);

    addTransactionDOM(transaction);

    updateValues();
    updateChart();

    updateLocalStorage();

    text.value = '';
    amount.value = '';
    dateInput.value = '';
  }
}

// Generate random ID
function generateID() {
  return Math.floor(Math.random() * 100000000);
}

// Add transactions to DOM list
function addTransactionDOM(transaction) {
  // Get sign
  const sign = transaction.amount < 0 ? '-' : '+';
  
  // Format date or use fallback
  let txDate = 'No date';
  if (transaction.date) {
      // Create date object and adjust for timezone issues by using the raw string
      const dateParts = transaction.date.split('-');
      if (dateParts.length === 3) {
          txDate = `${dateParts[1]}/${dateParts[2]}/${dateParts[0]}`;
      } else {
          txDate = transaction.date;
      }
  }

  const item = document.createElement('li');

  // Add class based on value
  item.classList.add(transaction.amount < 0 ? 'minus' : 'plus');

  item.innerHTML = `
    <div class="transaction-info">
        <strong>${transaction.text}</strong>
        <span class="transaction-date">${txDate}</span>
    </div>
    <span class="transaction-amount">${sign}₹${Math.abs(transaction.amount).toFixed(2)}</span>
    <button class="delete-btn" onclick="removeTransaction(${transaction.id})">×</button>
  `;

  list.appendChild(item);
}

// Update the balance, income and expense
function updateValues() {
  const amounts = transactions.map(transaction => transaction.amount);

  const total = amounts.reduce((acc, item) => (acc += item), 0).toFixed(2);

  const income = amounts
    .filter(item => item > 0)
    .reduce((acc, item) => (acc += item), 0)
    .toFixed(2);

  const expense = (
    amounts.filter(item => item < 0).reduce((acc, item) => (acc += item), 0) *
    -1
  ).toFixed(2);

  balance.innerText = `₹${total}`;
  money_plus.innerText = `+₹${income}`;
  money_minus.innerText = `-₹${expense}`;
}

// Remove transaction by ID
window.removeTransaction = function(id) {
  transactions = transactions.filter(transaction => transaction.id !== id);

  updateLocalStorage();

  init();
}

// Update local storage transactions
function updateLocalStorage() {
  localStorage.setItem('transactions', JSON.stringify(transactions));
}

// Initialize / Update Chart
function updateChart() {
    const amounts = transactions.map(transaction => transaction.amount);
    
    const income = amounts.filter(item => item > 0).reduce((acc, item) => (acc += item), 0);
    const expense = amounts.filter(item => item < 0).reduce((acc, item) => (acc += item), 0) * -1;
    
    const chartData = {
        labels: ['Income', 'Expense'],
        datasets: [{
            data: [income, expense],
            backgroundColor: [
                '#10b981', // success color
                '#ef4444'  // danger color
            ],
            borderWidth: 0,
            hoverOffset: 4
        }]
    };

    if (chartInstance) {
        chartInstance.data = chartData;
        chartInstance.update();
    } else {
        // Create chart for the first time
        Chart.defaults.color = '#475569';
        Chart.defaults.font.family = "'Outfit', sans-serif";
        chartInstance = new Chart(ctx, {
            type: 'doughnut',
            data: chartData,
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom',
                        labels: {
                            padding: 20,
                            font: {
                                family: "'Outfit', sans-serif",
                                size: 13
                            }
                        }
                    }
                },
                cutout: '75%',
                elements: {
                    arc: {
                        borderWidth: 0
                    }
                }
            }
        });
    }
}

// Init app
function init() {
  list.innerHTML = '';

  transactions.forEach(addTransactionDOM);
  updateValues();
  updateChart();
}

init();

form.addEventListener('submit', addTransaction);

// Clear all transactions
clearAllBtn.addEventListener('click', () => {
    if (confirm('Are you sure you want to clear all transactions?')) {
        transactions = [];
        updateLocalStorage();
        init();
    }
});
