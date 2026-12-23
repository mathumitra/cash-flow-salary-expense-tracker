
"use strict";

const $ = id => document.getElementById(id);

const KEY = "cashflow-v1";
const MAX = 100000000000;

let state = {
  salary: 0,
  expenses: []
};

let currency = "INR";
let rate = 1;
let rateDate = "";
let chart;

// Validate monetary amounts.

function validAmount(n) {
  return Number.isSafeInteger(n) && n > 0 && n <= MAX;
}

function readAmount(value) {

  if (!/^\d+(\.\d{1,2})?$/.test(value)) {
    return null;
  }

  const n = Math.round(Number(value) * 100);

  return validAmount(n) ? n : null;
}

// Notification messages.

function notify(text, error = false) {

  $("message").textContent = text;

  $("message").classList.toggle("error", error);

  $("message").hidden = !text;
}

// Load saved records.

function load() {

  try {

    const raw = localStorage.getItem(KEY);

    if (!raw) return;

    const data = JSON.parse(raw);

    if (
      !data ||
      !(data.salary === 0 || validAmount(data.salary)) ||
      !Array.isArray(data.expenses)
    ) {
      throw new Error("Invalid records");
    }

    const seen = new Set();

    for (const e of data.expenses) {

      if (
        !e ||
        typeof e.id !== "string" ||
        seen.has(e.id) ||
        typeof e.name !== "string" ||
        !e.name.trim() ||
        e.name.length > 80 ||
        !validAmount(e.amount) ||
        typeof e.date !== "string" ||
        !Number.isFinite(Date.parse(e.date))
      ) {
        throw new Error("Invalid expense");
      }

      seen.add(e.id);
    }

    if (!Number.isSafeInteger(
      data.expenses.reduce((s, e) => s + e.amount, 0)
    )) {
      throw new Error("Total too large");
    }

    state = data;

  } catch {

    notify(
      "Saved records could not be loaded. A blank session is shown.",
      true
    );
  }
}

// Save records using LocalStorage.

function save(next, success) {

  try {

    localStorage.setItem(KEY, JSON.stringify(next));

  } catch {

    notify(
      "Unable to save. Your records were not changed.",
      true
    );

    return false;
  }

  state = next;

  notify(success);

  render();

  return true;
}

// Total expense calculation.

function totalExpenses() {

  return state.expenses.reduce(
    (sum, e) => sum + e.amount,
    0
  );
}

// Currency conversion.

function converted(paise) {

  return paise / 100 *
    (currency === "USD" ? rate : 1);
}

function money(paise) {

  return new Intl.NumberFormat(
    currency === "INR" ? "en-IN" : "en-US",
    {
      style: "currency",
      currency,
      maximumFractionDigits: 2
    }
  ).format(converted(paise));
}

// Display expense records.

function showExpenses() {

  const list = $("expenseList");

  list.replaceChildren();

  $("emptyState").hidden =
    state.expenses.length > 0;

  [...state.expenses].reverse().forEach(e => {

    const row = document.createElement("tr");

    for (const value of [
      e.name,
      new Date(e.date).toLocaleDateString("en-IN"),
      money(e.amount)
    ]) {

      const cell = document.createElement("td");

      cell.textContent = value;

      row.append(cell);
    }

    const cell = document.createElement("td");

    const button = document.createElement("button");

    button.type = "button";

    button.className = "delete";

    button.textContent = "Delete";

    button.setAttribute(
      "aria-label",
      "Delete expense: " + e.name
    );

    button.addEventListener("click", () => {

      save(
        {
          ...state,
          expenses: state.expenses.filter(
            x => x.id !== e.id
          )
        },
        "Expense deleted."
      );

    });

    cell.append(button);

    row.append(cell);

    list.append(row);

  });
}

// Dynamic pie chart.

function showChart(spent, balance) {

  const remaining = Math.max(balance, 0);

  const total = spent + remaining;

  const empty = total === 0;

  const spentPercent =
    empty ? 0 : spent / total * 100;

  const remainingPercent =
    empty ? 0 : 100 - spentPercent;

  $("spentShare").textContent =
    Math.round(spentPercent) + "%";

  $("remainingShare").textContent =
    Math.round(remainingPercent) + "%";

  $("chartSpent").textContent =
    money(spent);

  $("chartRemaining").textContent =
    money(remaining);

  $("chartDescription").textContent = empty

    ? "Enter your salary to see your spending breakdown."

    : "Expenses: " + money(spent) +
      " · Available: " + money(remaining) +
      (balance < 0
        ? " · Deficit: " + money(-balance)
        : ""
      );

  const fallback = $("chartFallback");

  const canvas = $("expenseChart");

  fallback.style.background = empty

    ? "#e5ebe5"

    : "conic-gradient(#c07d42 0% " +
      spentPercent +
      "%, #246b57 " +
      spentPercent +
      "% 100%)";

  fallback.setAttribute(
    "aria-label",
    $("chartDescription").textContent
  );

  canvas.setAttribute(
    "aria-label",
    $("chartDescription").textContent
  );

  if (chart) {

    chart.destroy();

    chart = undefined;
  }

  fallback.hidden = false;

  canvas.hidden = true;

  if (typeof Chart === "undefined") {
    return;
  }

  try {

    canvas.hidden = false;

    fallback.hidden = true;

    chart = new Chart(canvas, {

      type: "pie",

      data: {

        labels: empty
          ? ["No data"]
          : ["Expenses", "Available"],

        datasets: [{

          data: empty
            ? [1]
            : [spent, remaining],

          backgroundColor: empty
            ? ["#e5ebe5"]
            : ["#c07d42", "#246b57"],

          borderColor: "#ffffff",

          borderWidth: 3,

          hoverOffset: 3

        }]

      },

      options: {

        responsive: true,

        maintainAspectRatio: false,

        animation: false,

        plugins: {

          legend: {
            display: false
          },

          tooltip: {

            enabled: !empty,

            callbacks: {

              label: context =>
                context.label + ": " +
                money(context.raw)

            }

          }

        }

      }

    });

  } catch {

    canvas.hidden = true;

    fallback.hidden = false;
  }
}

// Update dashboard.

function render() {

  const spent = totalExpenses();

  const balance = state.salary - spent;

  $("salaryDisplay").textContent =
    money(state.salary);

  $("expenseDisplay").textContent =
    money(spent);

  $("balanceDisplay").textContent =
    money(balance);

  const low =
    state.salary > 0 &&
    balance < state.salary / 10;

  $("balanceCard").classList.toggle(
    "low",
    low
  );

  $("warning").hidden = !low;

  $("warning").textContent = low

    ? (
      balance < 0
        ? "Alert: expenses exceed your salary."
        : "Alert: your remaining balance is below 10% of salary."
    )

    : "";

  const count = state.expenses.length;

  $("entryCount").textContent =
    count +
    (count === 1
      ? " expense recorded"
      : " expenses recorded");

  $("historyCount").textContent =
    count +
    (count === 1
      ? " record"
      : " records");

  $("balanceTrack").hidden = !state.salary;

  $("balanceBar").style.width = (

    state.salary

      ? Math.max(
        0,
        Math.min(
          100,
          balance / state.salary * 100
        )
      )

      : 0

  ) + "%";

  showExpenses();

  showChart(spent, balance);
}

// Save salary.

$("salaryForm").addEventListener(
  "submit",
  event => {

    event.preventDefault();

    const salary =
      readAmount($("salary").value);

    if (salary === null) {

      return notify(
        "Enter a valid positive salary.",
        true
      );
    }

    save(
      { ...state, salary },
      "Salary saved."
    );

  }
);

// Add expense.

$("expenseForm").addEventListener(
  "submit",
  event => {

    event.preventDefault();

    const name =
      $("expenseName").value.trim();

    const amount =
      readAmount($("expenseAmount").value);

    if (!name || name.length > 80 || amount === null) {

      return notify(
        "Enter an expense name and valid positive amount.",
        true
      );
    }

    if (!state.salary) {

      return notify(
        "Save your salary first.",
        true
      );
    }

    if (!Number.isSafeInteger(
      totalExpenses() + amount
    )) {

      return notify(
        "The total is too large.",
        true
      );
    }

    const id =
      globalThis.crypto?.randomUUID?.() ??

      Date.now() + "-" +
      Math.random().toString(36).slice(2);

    const expense = {

      id,

      name,

      amount,

      date: new Date().toISOString()

    };

    if (save(

      {
        ...state,
        expenses: [...state.expenses, expense]
      },

      "Expense added."

    )) {

      $("expenseForm").reset();

      $("expenseName").focus();
    }

  }
);

// INR to USD reference-rate conversion.

$("currency").addEventListener(
  "change",
  async () => {

    const select = $("currency");

    if (select.value === "INR") {

      currency = "INR";

      $("rateInfo").textContent =
        "Amounts in INR";

      render();

      return;
    }

    select.disabled = true;

    $("rateInfo").textContent =
      "Loading INR to USD rate...";

    const controller = new AbortController();

    const timer = setTimeout(
      () => controller.abort(),
      10000
    );

    try {

      const response = await fetch(

        "https://api.frankfurter.dev/v2/rate/inr/usd",

        {
          signal: controller.signal
        }

      );

      if (!response.ok) {

        throw new Error("Request failed");
      }

      const data = await response.json();

      if (

        typeof data.rate !== "number" ||

        !Number.isFinite(data.rate) ||

        data.rate <= 0

      ) {

        throw new Error("Invalid exchange rate");
      }

      rate = data.rate;

      rateDate = typeof data.date === "string"
        ? data.date
        : "";

      currency = "USD";

      $("rateInfo").textContent =

        "Reference rate: 1 INR = " +

        rate.toPrecision(5) +

        " USD" +

        (rateDate ? " (" + rateDate + ")" : "");

      notify(
        "Amounts are displayed in USD. Saved values remain in INR."
      );

      render();

    } catch {

      currency = "INR";

      select.value = "INR";

      $("rateInfo").textContent =
        "Amounts in INR";

      notify(
        "Exchange rate unavailable. Try again when online.",
        true
      );

      render();

    } finally {

      clearTimeout(timer);

      select.disabled = false;
    }

  }
);

// PDF report formatting.

function pdfMoney(paise) {

  return currency + " " +

    converted(paise).toLocaleString(

      "en-US",

      {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2
      }

    );
}

// Standard PDF font text handling.

function pdfText(value) {

  return String(value)

    .normalize("NFKD")

    .replace(/[^\x20-\x7E]/g, "?");
}

// Generate PDF report.

$("downloadPdf").addEventListener(
  "click",
  () => {

    if (!window.jspdf?.jsPDF) {

      return notify(
        "PDF library unavailable. Try again online.",
        true
      );
    }

    try {

      const doc = new window.jspdf.jsPDF();

      const spent = totalExpenses();

      doc.setFontSize(21);

      doc.text(
        "Cash-Flow | Financial Report",
        16,
        20
      );

      doc.setFontSize(11);

      doc.text(
        "Generated: " +
        new Date().toLocaleDateString("en-IN"),
        16,
        30
      );

      doc.text(
        "Salary: " + pdfMoney(state.salary),
        16,
        42
      );

      doc.text(
        "Expenses: " + pdfMoney(spent),
        16,
        50
      );

      doc.text(
        "Balance: " +
        pdfMoney(state.salary - spent),
        16,
        58
      );

      let y = 69;

      if (currency === "USD") {

        doc.text(
          "Reference rate: 1 INR = " +
          rate.toPrecision(5) +
          " USD",
          16,
          y
        );

        y += 7;

        if (rateDate) {

          doc.text(
            "Rate date: " + pdfText(rateDate),
            16,
            y
          );

          y += 7;
        }
      }

      doc.setFontSize(14);

      doc.text(
        "Expense history",
        16,
        y
      );

      y += 10;

      doc.setFontSize(10);

      if (!state.expenses.length) {

        doc.text(
          "No expenses recorded.",
          16,
          y
        );

        y += 7;
      }

      for (const e of state.expenses) {

        const lines = doc.splitTextToSize(

          pdfText(e.name) + " | " +

          new Date(e.date).toLocaleDateString("en-IN") +

          " | " +

          pdfMoney(e.amount),

          178

        );

        for (const line of lines) {

          if (y > 275) {

            doc.addPage();

            y = 20;
          }

          doc.text(line, 16, y);

          y += 6;
        }

        y += 2;
      }

      if (y > 275) {

        doc.addPage();

        y = 20;
      }

      doc.text(
        "Non-ASCII names may be shown with ? in this PDF.",
        16,
        y
      );

      doc.save("cash-flow-report.pdf");

      notify("PDF report prepared.");

    } catch {

      notify(
        "Unable to create the PDF. Please retry.",
        true
      );
    }

  }
);

// Update active navigation links.

function updateNav() {

  const hash = location.hash || "#overview";

  document.querySelectorAll(".nav-link").forEach(link => {

    if (link.getAttribute("href") === hash) {

      link.setAttribute(
        "aria-current",
        "location"
      );

    } else {

      link.removeAttribute("aria-current");
    }

  });
}

window.addEventListener(
  "hashchange",
  updateNav
);

updateNav();

// Initialize application.

load();

$("salary").value = state.salary

  ? state.salary / 100

  : "";

render();
