const API_BASE = "/api/expenses";

const elements = {
    summaryMonth: document.getElementById("summaryMonth"),
    monthlyTotal: document.getElementById("monthlyTotal"),
    monthlyLabel: document.getElementById("monthlyLabel"),
    monthlyCount: document.getElementById("monthlyCount"),
    topCategory: document.getElementById("topCategory"),
    topCategoryAmount: document.getElementById("topCategoryAmount"),
    overallTotal: document.getElementById("overallTotal"),
    breakdownMonthBadge: document.getElementById("breakdownMonthBadge"),
    categoryBreakdown: document.getElementById("categoryBreakdown"),

    form: document.getElementById("expenseForm"),
    formTitle: document.getElementById("formTitle"),
    expenseId: document.getElementById("expenseId"),
    title: document.getElementById("title"),
    amount: document.getElementById("amount"),
    category: document.getElementById("category"),
    expenseDate: document.getElementById("expenseDate"),
    description: document.getElementById("description"),
    submitBtn: document.getElementById("submitBtn"),
    cancelEditBtn: document.getElementById("cancelEditBtn"),

    filterCategory: document.getElementById("filterCategory"),
    filterMonth: document.getElementById("filterMonth"),
    clearFiltersBtn: document.getElementById("clearFiltersBtn"),
    tableBody: document.getElementById("expenseTableBody"),
    toast: document.getElementById("toast")
};

let currentExpenses = [];
let toastTimer = null;

function getTodayLocalDate() {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, "0");
    const day = String(now.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
}

function init() {
    const currentDate = getTodayLocalDate();
    const currentMonth = currentDate.slice(0, 7);

    elements.expenseDate.value = currentDate;
    elements.summaryMonth.value = currentMonth;
    elements.filterMonth.value = currentMonth;

    attachEventListeners();
    refreshDashboard();
}

function attachEventListeners() {
    elements.form.addEventListener("submit", handleFormSubmit);
    elements.cancelEditBtn.addEventListener("click", resetForm);

    elements.summaryMonth.addEventListener("change", () => {
        loadSummary();
    });

    elements.filterCategory.addEventListener("change", loadExpenses);
    elements.filterMonth.addEventListener("change", () => {
        if (elements.filterMonth.value) {
            elements.summaryMonth.value = elements.filterMonth.value;
            loadSummary();
        }
        loadExpenses();
    });

    elements.clearFiltersBtn.addEventListener("click", () => {
        elements.filterCategory.value = "All";
        elements.filterMonth.value = "";
        loadExpenses();
    });
}

async function refreshDashboard() {
    await Promise.all([loadExpenses(), loadSummary()]);
}

async function loadExpenses() {
    const params = new URLSearchParams();
    const category = elements.filterCategory.value;
    const month = elements.filterMonth.value;

    if (category && category !== "All") {
        params.append("category", category);
    }
    if (month) {
        params.append("month", month);
    }

    const url = params.toString() ? `${API_BASE}?${params.toString()}` : API_BASE;

    try {
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error("Failed to load expenses.");
        }
        currentExpenses = await response.json();
        renderExpensesTable(currentExpenses);
    } catch (error) {
        showToast(error.message, "error");
        elements.tableBody.innerHTML = `
            <tr>
                <td colspan="5" class="empty-table">Could not load expenses. Check backend connection.</td>
            </tr>
        `;
    }
}

async function loadSummary() {
    const month = elements.summaryMonth.value;
    const url = month ? `${API_BASE}/summary?month=${encodeURIComponent(month)}` : `${API_BASE}/summary`;

    try {
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error("Failed to load summary.");
        }
        const summary = await response.json();
        renderSummary(summary);
    } catch (error) {
        showToast(error.message, "error");
    }
}

function renderSummary(summary) {
    const monthlyTotal = Number(summary.monthlyTotal || 0);
    const overallTotal = Number(summary.overallTotal || 0);
    const categoryTotals = summary.categoryTotals || {};

    elements.monthlyTotal.textContent = formatCurrency(monthlyTotal);
    elements.overallTotal.textContent = formatCurrency(overallTotal);
    elements.monthlyCount.textContent = summary.monthlyCount ?? 0;
    elements.monthlyLabel.textContent = formatMonthLabel(summary.month);
    elements.breakdownMonthBadge.textContent = formatMonthLabel(summary.month);

    const entries = Object.entries(categoryTotals);
    if (entries.length === 0) {
        elements.topCategory.textContent = "—";
        elements.topCategoryAmount.textContent = "₹0.00";
        elements.categoryBreakdown.innerHTML = `<p class="empty-hint">No expenses recorded for this month yet.</p>`;
        return;
    }

    const [topCat, topAmt] = entries[0];
    elements.topCategory.textContent = topCat;
    elements.topCategoryAmount.textContent = formatCurrency(Number(topAmt));

    elements.categoryBreakdown.innerHTML = entries
        .map(([cat, amount]) => {
            const numericAmount = Number(amount);
            const percent = monthlyTotal > 0 ? Math.round((numericAmount / monthlyTotal) * 100) : 0;
            return `
                <div class="breakdown-item">
                    <div class="breakdown-row">
                        <span>${escapeHtml(cat)}</span>
                        <span>${formatCurrency(numericAmount)} (${percent}%)</span>
                    </div>
                    <div class="progress-track">
                        <div class="progress-fill" style="width: ${percent}%"></div>
                    </div>
                </div>
            `;
        })
        .join("");
}

function renderExpensesTable(expenses) {
    if (!expenses || expenses.length === 0) {
        elements.tableBody.innerHTML = `
            <tr>
                <td colspan="5" class="empty-table">No expenses found for the selected filter.</td>
            </tr>
        `;
        return;
    }

    elements.tableBody.innerHTML = expenses
        .map((expense) => `
            <tr>
                <td>${escapeHtml(expense.expenseDate)}</td>
                <td>
                    <div class="expense-title">${escapeHtml(expense.title)}</div>
                    ${expense.description ? `<div class="expense-desc">${escapeHtml(expense.description)}</div>` : ""}
                </td>
                <td><span class="category-pill">${escapeHtml(expense.category)}</span></td>
                <td class="text-right amount-cell">${formatCurrency(Number(expense.amount))}</td>
                <td class="text-right">
                    <div class="action-group">
                        <button type="button" class="btn btn-sm btn-edit" onclick="startEditExpense(${expense.id})">Edit</button>
                        <button type="button" class="btn btn-sm btn-delete" onclick="deleteExpense(${expense.id})">Delete</button>
                    </div>
                </td>
            </tr>
        `)
        .join("");
}

async function handleFormSubmit(event) {
    event.preventDefault();

    const payload = {
        title: elements.title.value.trim(),
        amount: parseFloat(elements.amount.value),
        category: elements.category.value,
        expenseDate: elements.expenseDate.value,
        description: elements.description.value.trim()
    };

    if (!payload.title || Number.isNaN(payload.amount) || payload.amount <= 0 || !payload.category || !payload.expenseDate) {
        showToast("Please fill in title, valid amount, category, and date.", "error");
        return;
    }

    const editingId = elements.expenseId.value;
    const isEditing = Boolean(editingId);
    const url = isEditing ? `${API_BASE}/${editingId}` : API_BASE;
    const method = isEditing ? "PUT" : "POST";

    try {
        const response = await fetch(url, {
            method,
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payload)
        });

        if (!response.ok) {
            const errorBody = await response.json().catch(() => ({}));
            const firstError = Object.values(errorBody)[0] || "Could not save expense.";
            throw new Error(firstError);
        }

        showToast(isEditing ? "Expense updated successfully." : "Expense added successfully.", "success");
        resetForm();

        const savedMonth = payload.expenseDate.slice(0, 7);
        elements.summaryMonth.value = savedMonth;
        if (elements.filterMonth.value) {
            elements.filterMonth.value = savedMonth;
        }
        await refreshDashboard();
    } catch (error) {
        showToast(error.message, "error");
    }
}

window.startEditExpense = function (id) {
    const expense = currentExpenses.find((item) => item.id === id);
    if (!expense) {
        return;
    }

    elements.expenseId.value = expense.id;
    elements.title.value = expense.title;
    elements.amount.value = expense.amount;
    elements.category.value = expense.category;
    elements.expenseDate.value = expense.expenseDate;
    elements.description.value = expense.description || "";

    elements.formTitle.textContent = "Edit Expense";
    elements.submitBtn.textContent = "Update Expense";
    elements.cancelEditBtn.classList.remove("hidden");
    elements.title.focus();
};

window.deleteExpense = async function (id) {
    if (!confirm("Are you sure you want to delete this expense?")) {
        return;
    }

    try {
        const response = await fetch(`${API_BASE}/${id}`, { method: "DELETE" });
        if (!response.ok) {
            throw new Error("Failed to delete expense.");
        }
        showToast("Expense deleted.", "success");
        if (Number(elements.expenseId.value) === id) {
            resetForm();
        }
        await refreshDashboard();
    } catch (error) {
        showToast(error.message, "error");
    }
};

function resetForm() {
    const today = getTodayLocalDate();
    elements.form.reset();
    elements.expenseId.value = "";
    elements.expenseDate.value = today;
    elements.formTitle.textContent = "Add New Expense";
    elements.submitBtn.textContent = "Add Expense";
    elements.cancelEditBtn.classList.add("hidden");
}

function formatCurrency(value) {
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR"
    }).format(value);
}

function formatMonthLabel(yearMonth) {
    if (!yearMonth || !yearMonth.includes("-")) {
        return "Selected Month";
    }
    const [year, month] = yearMonth.split("-").map(Number);
    const date = new Date(year, month - 1, 1);
    return date.toLocaleDateString("en-IN", { month: "long", year: "numeric" });
}

function escapeHtml(text) {
    if (text === null || text === undefined) {
        return "";
    }
    return String(text)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}

function showToast(message, type = "success") {
    elements.toast.textContent = message;
    elements.toast.className = `toast ${type}`;
    if (toastTimer) {
        clearTimeout(toastTimer);
    }
    toastTimer = setTimeout(() => {
        elements.toast.classList.add("hidden");
    }, 3200);
}

document.addEventListener("DOMContentLoaded", init);
