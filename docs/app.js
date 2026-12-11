
let transactions = JSON.parse(
    localStorage.getItem("piggyTransactions")
) || [];

// Format money
function formatMoney(amount) {
    return "₺" + amount.toFixed(2);
}

// Calculate totals
function updateDashboard() {
    let income = 0;
    let expenses = 0;

    for (let transaction of transactions) {
        if (transaction.type === "income") {
            income += transaction.amount;
        } else {
            expenses += transaction.amount;
        }
    }

    document.getElementById("income").textContent =
        formatMoney(income);

    document.getElementById("expenses").textContent =
        formatMoney(expenses);

    document.getElementById("balance").textContent =
        formatMoney(income - expenses);
}

// Save transactions
function saveTransactions() {
    localStorage.setItem(
        "piggyTransactions",
        JSON.stringify(transactions)
    );
}

// Display transactions
function showTransactions() {
    let list = document.getElementById("transactionList");

    list.innerHTML = "";

    if (transactions.length === 0) {
        list.textContent = "No transactions yet.";
        return;
    }

    for (let transaction of transactions) {

        let item = document.createElement("div");
        item.className = "transaction-item";

        let details = document.createElement("div");

        let name = document.createElement("strong");
        name.textContent = transaction.name;

        let category = document.createElement("p");
        category.textContent = transaction.category +
            " • " + (transaction.date || "No date");

        let amount = document.createElement("span");

        let sign = transaction.type === "income" ? "+" : "-";

        amount.className = transaction.type;
        amount.textContent = sign + formatMoney(transaction.amount);

        let actions = document.createElement("div");
        actions.className = "transaction-actions";

        let deleteButton = document.createElement("button");
        deleteButton.textContent = "×";
        deleteButton.className = "delete-btn";
        deleteButton.type = "button";

        deleteButton.addEventListener("click", function() {
            deleteTransaction(transaction.id);
        });

        details.append(name, category);
        actions.append(amount, deleteButton);

        item.append(details, actions);
        list.appendChild(item);
    }
}

// Delete transaction
function deleteTransaction(id) {

    if (!confirm("Delete this transaction?")) {
        return;
    }

    transactions = transactions.filter(
        transaction => transaction.id !== id
    );

    saveTransactions();
    updateDashboard();
    showTransactions();
}

// Add transaction
document.getElementById("transactionForm")
    .addEventListener("submit", function(event) {

        event.preventDefault();

        let name = document.getElementById("transactionName").value.trim();

        let amount = Number(
            document.getElementById("transactionAmount").value
        );

        let type = document.getElementById("transactionType").value;

        let category = document.getElementById("transactionCategory").value;

        if (!name || !Number.isFinite(amount) || amount <= 0) {
            alert("Please enter valid information.");
            return;
        }

        let transaction = {
            id: Date.now(),
            name: name,
            amount: amount,
            type: type,
            category: category,
            date: new Date().toLocaleDateString("tr-TR")
        };

        transactions.push(transaction);

        saveTransactions();
        updateDashboard();
        showTransactions();

        this.reset();
    });

// Bank connection
document.getElementById("connectBank")
    .addEventListener("click", function() {
        alert("Bank integration is coming soon!");
    });

// Initialize application
updateDashboard();
showTransactions();
