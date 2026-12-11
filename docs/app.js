
let transactions = JSON.parse(
    localStorage.getItem("piggyTransactions")
) || [];

let editingId = null;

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

    drawChart();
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
            " • " + displayDate(transaction.date);

        let amount = document.createElement("span");

        let sign = transaction.type === "income" ? "+" : "-";

        amount.className = transaction.type;
        amount.textContent = sign + formatMoney(transaction.amount);

        let actions = document.createElement("div");
        actions.className = "transaction-actions";

        // Edit button
        let editButton = document.createElement("button");

        editButton.type = "button";
        editButton.className = "edit-btn";
        editButton.textContent = "✎";
        editButton.setAttribute("aria-label", "Edit transaction");

        editButton.onclick = () => editTransaction(transaction.id);

        // Delete button
        let deleteButton = document.createElement("button");

        deleteButton.textContent = "×";
        deleteButton.className = "delete-btn";
        deleteButton.type = "button";

        deleteButton.addEventListener("click", function() {
            deleteTransaction(transaction.id);
        });

        details.append(name, category);
        actions.append(amount, editButton, deleteButton);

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

    if (editingId === id) {
        resetForm();
    }

    saveTransactions();
    updateDashboard();
    showTransactions();
}

// Add or update transaction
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
            id: editingId === null ? Date.now() : editingId,
            name: name,
            amount: amount,
            type: type,
            category: category,
            date: document.getElementById("transactionDate").value
        };

        if (editingId === null) {
            transactions.push(transaction);
        } else {
            transactions = transactions.map(
                t => t.id === editingId ? transaction : t
            );
        }

        saveTransactions();
        updateDashboard();
        showTransactions();

        resetForm();
    });

// Bank connection
document.getElementById("connectBank")
    .addEventListener("click", function() {
        alert("Bank integration is coming soon!");
    });

// Get today's date
function today() {

    let d = new Date();

    return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;
}

// Convert old date format
function dateInputValue(date) {

    if (!date) return "";

    if (/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        return date;
    }

    let parts = date.split(".");

    if (parts.length === 3) {
        return `${parts[2]}-${parts[1].padStart(2,"0")}-${parts[0].padStart(2,"0")}`;
    }

    return "";
}

// Display date
function displayDate(date) {

    let value = dateInputValue(date);

    return value
        ? value.split("-").reverse().join(".")
        : "No date";
}

// Reset transaction form
function resetForm() {

    editingId = null;

    document.getElementById("transactionForm").reset();

    document.getElementById("transactionDate").value = today();

    document.getElementById("formTitle").textContent =
        "Add Transaction";

    document.getElementById("submitTransaction").textContent =
        "+ Add Transaction";

    document.getElementById("cancelEdit").hidden = true;
}

// Edit transaction
function editTransaction(id) {

    let t = transactions.find(t => t.id === id);

    if (!t) return;
    showPage("activity");

    editingId = id;

    document.getElementById("transactionName").value = t.name;

    document.getElementById("transactionAmount").value = t.amount;

    document.getElementById("transactionType").value = t.type;

    document.getElementById("transactionCategory").value = t.category;

    document.getElementById("transactionDate").value =
        dateInputValue(t.date);

    document.getElementById("formTitle").textContent =
        "Edit Transaction";

    document.getElementById("submitTransaction").textContent =
        "Save Changes";

    document.getElementById("cancelEdit").hidden = false;

    document.querySelector(".add-card").scrollIntoView({
        behavior: "smooth",
        block: "center"
    });
}

// Cancel editing
document.getElementById("cancelEdit")
    .addEventListener("click", resetForm);

// Draw Donut Chart
function drawChart() {

    let canvas = document.getElementById("expenseChart");
    let ctx = canvas.getContext("2d");

    let legend = document.getElementById("chartLegend");

    let totals = new Map();

    // Group expenses by category
    for (let t of transactions) {

        if (t.type === "expense") {

            totals.set(
                t.category,
                (totals.get(t.category) || 0) + t.amount
            );
        }
    }

    let total = [...totals.values()].reduce(
        (a, b) => a + b, 0
    );

    // Pastel colors
    let colors = {
        Food: "#e58aaa",
        Groceries: "#a8cbb5",
        Shopping: "#bca9e2",
        Transport: "#a8cce6",
        Bills: "#f1c49f",
        Salary: "#d5a6bf",
        Other: "#e8b7c8"
    };

    ctx.clearRect(0, 0, 280, 280);
    legend.replaceChildren();

    // Empty chart
    ctx.lineWidth = 34;
    ctx.strokeStyle = "#f5e5ec";

    ctx.beginPath();
    ctx.arc(140, 140, 100, 0, Math.PI * 2);
    ctx.stroke();

    let start = -Math.PI / 2;

    // Draw categories
    for (let [category, amount] of totals) {

        let angle = amount / total * Math.PI * 2;

        let color = colors[category] || colors.Other;

        ctx.strokeStyle = color;

        ctx.beginPath();

        ctx.arc(
            140,
            140,
            100,
            start,
            start + angle
        );

        ctx.stroke();

        start += angle;

        // Chart legend
        let row = document.createElement("div");
        row.className = "legend-row";

        let dot = document.createElement("span");
        dot.className = "legend-dot";
        dot.style.background = color;

        let label = document.createElement("span");
        label.textContent = category;

        let value = document.createElement("strong");

        let percentage = (amount / total * 100).toFixed(1);

        value.textContent =
            `${formatMoney(amount)} · ${percentage}%`;

        row.append(dot, label, value);
        legend.append(row);
    }

    // Chart center text
    ctx.textAlign = "center";

    ctx.fillStyle = "#947582";
    ctx.font = "14px Arial";

    ctx.fillText("Total expenses", 140, 130);

    ctx.fillStyle = "#49333d";
    ctx.font = "bold 18px Arial";

    ctx.fillText(formatMoney(total), 140, 155, 150);

    if (!total) {
        legend.textContent = "No expenses yet.";
    }
}

// Initialize application
resetForm();
updateDashboard();
showTransactions();
// Page navigation
function showPage(page) {

    let pages = {
        home: [
            ".balance-card",
            ".summary",
            ".transactions"
        ],

        activity: [
            ".add-card",
            ".transactions"
        ],

        analytics: [
            ".chart-card"
        ],

        wallet: [
            ".balance-card",
            ".bank-card"
        ]
    };

    let sections = document.querySelectorAll("main > section");

    for (let section of sections) {
        section.hidden = true;
    }

    for (let selector of pages[page]) {
        document.querySelector(selector).hidden = false;
    }

    let buttons = document.querySelectorAll(".nav-btn");

    for (let button of buttons) {
        button.classList.toggle(
            "active",
            button.dataset.page === page
        );
    }

    window.scrollTo(0, 0);

    if (page === "analytics") {
        drawChart();
    }
}

// Navigation buttons
document.querySelectorAll(".nav-btn").forEach(button => {

    button.addEventListener("click", function() {
        showPage(button.dataset.page);
    });

});

// Open Home by default
showPage("home");
// Register Service Worker
if ("serviceWorker" in navigator) {

    window.addEventListener("load", function() {

        navigator.serviceWorker.register("./sw.js")

            .then(function() {
                console.log("Piggy Service Worker registered!");
            })

            .catch(function(error) {
                console.log("Registration failed:", error);
            });

    });
}
