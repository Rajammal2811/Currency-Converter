
const fromCurrency = document.getElementById("fromCurrency");
const toCurrency = document.getElementById("toCurrency");
const amount = document.getElementById("amount");
const convertBtn = document.getElementById("convertBtn");
const swapBtn = document.getElementById("swapBtn");
const result = document.getElementById("result");
const rateInfo = document.getElementById("rateInfo");
const status = document.getElementById("status");
const history = document.getElementById("history");

const API_URL = "https://api.frankfurter.dev/v1";

const fallbackCurrencies = {
    USD: "United States Dollar",
    INR: "Indian Rupee",
    EUR: "Euro",
    GBP: "British Pound",
    JPY: "Japanese Yen",
    AUD: "Australian Dollar",
    CAD: "Canadian Dollar",
    SGD: "Singapore Dollar",
    AED: "UAE Dirham",
    CHF: "Swiss Franc",
    CNY: "Chinese Yuan",
    KRW: "South Korean Won"
};

async function loadCurrencies() {
    try {
        const response = await fetch(`${API_URL}/currencies`);

        if (!response.ok) {
            throw new Error("Unable to load currencies");
        }

        const currencies = await response.json();

        fromCurrency.innerHTML = "";
        toCurrency.innerHTML = "";

        Object.entries(currencies).forEach(([code, name]) => {
            fromCurrency.add(new Option(`${code} - ${name}`, code));
            toCurrency.add(new Option(`${code} - ${name}`, code));
        });

    } catch (error) {
        fromCurrency.innerHTML = "";
        toCurrency.innerHTML = "";

        Object.entries(fallbackCurrencies).forEach(([code, name]) => {
            fromCurrency.add(new Option(`${code} - ${name}`, code));
            toCurrency.add(new Option(`${code} - ${name}`, code));
        });

        showStatus("Using the available currency list.", "error");
    }

    fromCurrency.value = "USD";
    toCurrency.value = "INR";
}

function showStatus(message, type = "") {
    status.textContent = message;
    status.className = "status " + type;
}

async function convertCurrency() {
    const value = Number(amount.value);
    const from = fromCurrency.value;
    const to = toCurrency.value;

    if (!Number.isFinite(value) || value <= 0) {
        result.textContent = "Please enter a valid amount.";
        rateInfo.textContent = "";
        showStatus("Amount must be greater than zero.", "error");
        return;
    }

    convertBtn.disabled = true;
    convertBtn.textContent = "Converting...";
    result.textContent = "Fetching exchange rate...";
    rateInfo.textContent = "";
    showStatus("");

    try {
        let rate = 1;

        if (from !== to) {
            const response = await fetch(
                `${API_URL}/latest?base=${encodeURIComponent(from)}&symbols=${encodeURIComponent(to)}`
            );

            if (!response.ok) {
                throw new Error("Exchange rate unavailable");
            }

            const data = await response.json();
            rate = data.rates[to];

            if (typeof rate !== "number") {
                throw new Error("Invalid exchange rate received");
            }
        }

        const convertedAmount = value * rate;

        result.textContent =
            `${value.toLocaleString(undefined, { maximumFractionDigits: 4 })} ${from} = ` +
            `${convertedAmount.toLocaleString(undefined, { maximumFractionDigits: 4 })} ${to}`;

        rateInfo.textContent = `1 ${from} = ${rate.toFixed(6)} ${to}`;

        showStatus("Conversion successful!", "success");

        addHistory(value, from, convertedAmount, to);

    } catch (error) {
        result.textContent = "Conversion failed. Please try again.";
        showStatus("Unable to fetch exchange rates. Check your internet connection.", "error");
        console.error(error);

    } finally {
        convertBtn.disabled = false;
        convertBtn.textContent = "Convert Currency";
    }
}

function addHistory(value, from, converted, to) {
    if (history.querySelector("li")?.textContent === "No conversions yet.") {
        history.innerHTML = "";
    }

    const item = document.createElement("li");

    item.textContent =
        `${value} ${from} → ${converted.toFixed(4)} ${to}`;

    history.prepend(item);

    if (history.children.length > 5) {
        history.lastElementChild.remove();
    }
}

swapBtn.addEventListener("click", () => {
    const previousCurrency = fromCurrency.value;

    fromCurrency.value = toCurrency.value;
    toCurrency.value = previousCurrency;

    convertCurrency();
});

convertBtn.addEventListener("click", convertCurrency);

loadCurrencies();
