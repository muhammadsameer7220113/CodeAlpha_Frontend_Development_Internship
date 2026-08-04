/* ============================================
   CALCPRO - Calculator JavaScript
   CodeAlpha Internship - Task 2
   ============================================ */

class Calculator {
    constructor() {
        this.display = document.getElementById('display');
        this.history = document.getElementById('history');
        this.currentValue = '0';
        this.previousValue = '';
        this.operator = null;
        this.shouldResetDisplay = false;
        this.init();
    }

    init() {
        // Button clicks
        document.querySelectorAll('.btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.handleButtonClick(e));
        });

        // Keyboard support
        document.addEventListener('keydown', (e) => this.handleKeyboard(e));
    }

    handleButtonClick(e) {
        const btn = e.target;
        const action = btn.dataset.action;
        const value = btn.dataset.value;

        if (action === 'clear') {
            this.clear();
        } else if (action === 'delete') {
            this.delete();
        } else if (action === 'percent') {
            this.percent();
        } else if (action === 'operator') {
            this.chooseOperator(value);
        } else if (action === 'calculate') {
            this.calculate();
        } else if (value !== undefined) {
            this.appendNumber(value);
        }
    }

    handleKeyboard(e) {
        const key = e.key;

        // Numbers and decimal
        if (/^[0-9.]$/.test(key)) {
            e.preventDefault();
            this.appendNumber(key);
        }
        // Operators
        else if (['+', '-', '*', '/'].includes(key)) {
            e.preventDefault();
            this.chooseOperator(key);
        }
        // Enter or Equals
        else if (key === 'Enter' || key === '=') {
            e.preventDefault();
            this.calculate();
        }
        // Backspace
        else if (key === 'Backspace') {
            e.preventDefault();
            this.delete();
        }
        // Escape (Clear)
        else if (key === 'Escape') {
            e.preventDefault();
            this.clear();
        }
        // Percent
        else if (key === '%') {
            e.preventDefault();
            this.percent();
        }
    }

    appendNumber(number) {
        // Prevent multiple decimals
        if (number === '.' && this.currentValue.includes('.')) return;

        // Reset display if needed
        if (this.shouldResetDisplay) {
            this.currentValue = number === '.' ? '0.' : number;
            this.shouldResetDisplay = false;
        } else {
            // Replace initial 0
            if (this.currentValue === '0' && number !== '.') {
                this.currentValue = number;
            } else {
                this.currentValue += number;
            }
        }

        this.updateDisplay();
    }

    chooseOperator(op) {
        if (this.currentValue === '') return;

        if (this.previousValue !== '' && !this.shouldResetDisplay) {
            this.calculate();
        }

        this.operator = op;
        this.previousValue = this.currentValue;
        this.shouldResetDisplay = true;
        this.updateHistory();
    }

    calculate() {
        if (this.operator === null || this.previousValue === '' || this.currentValue === '') {
            return;
        }

        let result;
        const prev = parseFloat(this.previousValue);
        const current = parseFloat(this.currentValue);

        switch (this.operator) {
            case '+':
                result = prev + current;
                break;
            case '-':
                result = prev - current;
                break;
            case '*':
                result = prev * current;
                break;
            case '/':
                if (current === 0) {
                    this.showError('Cannot divide by zero');
                    return;
                }
                result = prev / current;
                break;
            default:
                return;
        }

        // Format result
        result = this.formatNumber(result);

        this.currentValue = result.toString();
        this.operator = null;
        this.previousValue = '';
        this.shouldResetDisplay = true;
        this.updateDisplay();
        this.updateHistory(true);
    }

    percent() {
        const value = parseFloat(this.currentValue);
        if (isNaN(value)) return;

        this.currentValue = (value / 100).toString();
        this.updateDisplay();
    }

    delete() {
        if (this.currentValue.length === 1 || this.currentValue === 'Error') {
            this.currentValue = '0';
        } else {
            this.currentValue = this.currentValue.slice(0, -1);
        }
        this.updateDisplay();
    }

    clear() {
        this.currentValue = '0';
        this.previousValue = '';
        this.operator = null;
        this.shouldResetDisplay = false;
        this.display.classList.remove('error');
        this.updateDisplay();
        this.updateHistory();
    }

    showError(message) {
        this.currentValue = message;
        this.display.classList.add('error');
        this.shouldResetDisplay = true;
        this.updateDisplay();
        this.updateHistory();
    }

    formatNumber(num) {
        // Handle very large or very small numbers
        if (Math.abs(num) > 999999999999) {
            return num.toExponential(6);
        }

        // Round to avoid floating point issues
        const rounded = Math.round(num * 1000000000) / 1000000000;

        // Format with commas
        return rounded.toLocaleString('en-US', { 
            maximumFractionDigits: 9 
        }).replace(/,/g, '');
    }

    updateDisplay() {
        // Format display with commas
        const displayValue = this.currentValue === 'Error' || this.currentValue.includes('Cannot')
            ? this.currentValue
            : this.formatDisplay(this.currentValue);

        this.display.textContent = displayValue;
    }

    formatDisplay(value) {
        if (value.includes('e')) return value;

        const parts = value.split('.');
        parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',');
        return parts.join('.');
    }

    updateHistory(completed = false) {
        if (completed) {
            this.history.textContent = '';
        } else if (this.operator && this.previousValue) {
            const opSymbol = this.operator === '*' ? '×' : 
                           this.operator === '/' ? '÷' : this.operator;
            this.history.textContent = `${this.formatDisplay(this.previousValue)} ${opSymbol}`;
        } else {
            this.history.textContent = '';
        }
    }
}

// Initialize Calculator
document.addEventListener('DOMContentLoaded', () => {
    new Calculator();
});