
const transactionForm = document.getElementById("transactionForm");
const descriptionInput = document.getElementById("description");
const amountInput = document.getElementById("amount");
const typeInput = document.getElementById("type");
const categoryInput = document.getElementById("category");
const dateInput = document.getElementById("date");
const transactionList = document.getElementById("transactionList");
const filterType = document.getElementById("filterType");

const totalBalance = document.getElementById("totalBalance");
const totalIncome = document.getElementById("totalIncome");
const totalExpense = document.getElementById("totalExpense");

// Get today's date
const today = new Date();
dateInput.value = [
  today.getFullYear(),
  String(today.getMonth() + 1).padStart(2, "0"),
  String(today.getDate()).padStart(2, "0")
].join("-");

document.getElementById("currentDate").textContent =
  today.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric"
  });

// Load saved transactions
let transactions = [];

try {
  const savedTransactions = JSON.parse(
    localStorage.getItem("expenseFlowTransactions") || "[]"
  );

  if (Array.isArray(savedTransactions)) {
    transactions = savedTransactions;
  }
} catch (error) {
  console.error("Unable to load saved transactions:", error);
}

// Format currency
function formatCurrency(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2
  }).format(amount);
}

// Save transactions
function saveTransactions() {
  localStorage.setItem(
    "expenseFlowTransactions",
    JSON.stringify(transactions)
  );
}

// Add transaction
transactionForm.addEventListener("submit", function (event) {
  event.preventDefault();

  const description = descriptionInput.value.trim();
  const amount = Number(amountInput.value);
  const type = typeInput.value;
  const category = categoryInput.value;
  const date = dateInput.value;

  if (!description || !Number.isFinite(amount) || amount <= 0 || !date) {
    alert("Please enter valid transaction details.");
    return;
  }

  const transaction = {
    id: Date.now().toString() + Math.random().toString(36).slice(2),
    description,
    amount,
    type,
    category,
    date
  };

  transactions.unshift(transaction);

  saveTransactions();
  updateDashboard();

  transactionForm.reset();

  dateInput.value = [
    today.getFullYear(),
    String(today.getMonth() + 1).padStart(2, "0"),
    String(today.getDate()).padStart(2, "0")
  ].join("-");

  typeInput.value = "expense";
  descriptionInput.focus();
});

// Update dashboard
function updateDashboard() {
  const income = transactions
    .filter(item => item.type === "income")
    .reduce((sum, item) => sum + item.amount, 0);

  const expense = transactions
    .filter(item => item.type === "expense")
    .reduce((sum, item) => sum + item.amount, 0);

  const balance = income - expense;

  totalBalance.textContent = formatCurrency(balance);
  totalIncome.textContent = formatCurrency(income);
  totalExpense.textContent = formatCurrency(expense);

  displayTransactions();
}

// Display transactions
function displayTransactions() {
  const selectedFilter = filterType.value;

  const filteredTransactions = transactions.filter(item => {
    return selectedFilter === "all" || item.type === selectedFilter;
  });

  transactionList.innerHTML = "";

  if (filteredTransactions.length === 0) {
    const emptyState = document.createElement("div");
    emptyState.className = "empty-state";

    const icon = document.createElement("div");
    icon.textContent = "₹";

    const heading = document.createElement("h4");
    heading.textContent = "No transactions found";

    const message = document.createElement("p");
    message.textContent = "Add a transaction to see it here.";

    emptyState.append(icon, heading, message);
    transactionList.appendChild(emptyState);
    return;
  }

  filteredTransactions.forEach(transaction => {
    const item = document.createElement("div");
    item.className = "transaction-item";

    const left = document.createElement("div");
    left.className = "transaction-left";

    const icon = document.createElement("div");
    icon.className = "transaction-icon";

    if (transaction.type === "expense") {
      icon.classList.add("expense");
      icon.textContent = "↙";
    } else {
      icon.textContent = "↗";
    }

    const info = document.createElement("div");
    info.className = "transaction-info";

    const name = document.createElement("h4");
    name.textContent = transaction.description;

    const details = document.createElement("p");
    details.textContent =
      `${transaction.category} • ${formatDate(transaction.date)}`;

    info.append(name, details);
    left.append(icon, info);

    const right = document.createElement("div");
    right.className = "transaction-right";

    const amount = document.createElement("span");
    amount.className = `transaction-amount ${transaction.type}`;

    amount.textContent =
      `${transaction.type === "income" ? "+" : "-"}${formatCurrency(transaction.amount)}`;

    const deleteButton = document.createElement("button");
    deleteButton.className = "delete-btn";
    deleteButton.textContent = "×";
    deleteButton.title = "Delete transaction";
    deleteButton.setAttribute("aria-label", "Delete transaction");

    deleteButton.addEventListener("click", () => {
      deleteTransaction(transaction.id);
    });

    right.append(amount, deleteButton);
    item.append(left, right);

    transactionList.appendChild(item);
  });
}

// Format date
function formatDate(date) {
  return new Date(date + "T00:00:00").toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric"
  });
}

// Delete transaction
function deleteTransaction(id) {
  const confirmed = confirm("Are you sure you want to delete this transaction?");

  if (!confirmed) return;

  transactions = transactions.filter(item => item.id !== id);

  saveTransactions();
  updateDashboard();
}

// Filter transactions
filterType.addEventListener("change", displayTransactions);

// Initial dashboard load
updateDashboard();
