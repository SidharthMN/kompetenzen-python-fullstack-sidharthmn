const input = document.getElementById('inputBox');
const buttons = document.querySelectorAll('button');

let string = "";
const operators = ['+', '-', '*', '/', '%'];

function updateInputDisplay(val) {
    input.value = val;
    input.scrollLeft = input.scrollWidth;
}

Array.from(buttons).forEach(button => {
    button.addEventListener('click', (e) => {
        const value = e.target.innerText.trim();
        handleInput(value);
    });
});

function handleInput(btnValue) {
    const lastChar = string.slice(-1);
    const secondLastChar = string.slice(-2, -1);

    // ================= EQUAL / CALCULATION =================
    if (btnValue === '=') {
        if (!string) return;

        // Clean trailing operators if any
        let cleanExpr = string;
        while (operators.includes(cleanExpr.slice(-1))) {
            cleanExpr = cleanExpr.slice(0, -1);
        }

        try {
            const result = new Function(`return ${cleanExpr}`)();

            if (result === Infinity || result === -Infinity || isNaN(result)) {
                string = "Error";
            } else {
                string = String(Math.round(result * 1e10) / 1e10);
            }
        } catch {
            string = "Error";
        }

        updateInputDisplay(string);
        if (string === "Error") string = "";
        return;
    }

    // ================= ALL CLEAR =================
    if (btnValue === 'AC') {
        string = "";
        updateInputDisplay("");
        return;
    }

    // ================= DELETE =================
    if (btnValue === 'DEL') {
        if (string === "Error") {
            string = "";
        } else {
            string = string.slice(0, -1);
        }
        updateInputDisplay(string);
        return;
    }

    // ================= OPERATORS & NEGATIVE SIGNS =================
    if (operators.includes(btnValue)) {
        // Reset if recovering from an error
        if (string === "Error") string = "";

        // Case 1: Expression is empty
        if (string === "") {
            if (btnValue === '-') {
                string = "-";
                updateInputDisplay(string);
            }
            return;
        }

        // Case 2: Minus used as a negative sign after an operator (e.g., 5 * -)
        if (btnValue === '-') {
            if (['*', '/', '+', '%'].includes(lastChar)) {
                string += '-';
                updateInputDisplay(string);
                return;
            }
            // Avoid double negative signs like '--'
            if (lastChar === '-') {
                return;
            }
        }

        // Case 3: Replaced operator when changing operation (e.g., entered 5 * -, then hit +)
        if (operators.includes(lastChar)) {
            if (operators.includes(secondLastChar)) {
                // If there are two operators (like '*-'), replace both with the new operator
                string = string.slice(0, -2) + btnValue;
            } else {
                // Otherwise replace just the last operator
                string = string.slice(0, -1) + btnValue;
            }
            updateInputDisplay(string);
            return;
        }

        // Normal operator addition
        string += btnValue;
        updateInputDisplay(string);
        return;
    }

    // ================= DECIMAL POINT =================
    if (btnValue === '.') {
        const parts = string.split(/[\+\-\*\/%]/);
        const currentNumber = parts[parts.length - 1];

        if (currentNumber.includes('.')) return;

        if (currentNumber === "") {
            string += "0.";
            updateInputDisplay(string);
            return;
        }
    }

    // ================= NUMBERS =================
    if (string === "0" && btnValue !== '.') {
        string = btnValue;
    } else {
        string += btnValue;
    }

    updateInputDisplay(string);
}