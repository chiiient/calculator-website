
        // Calculator State
        let currentValue = '0';
        let previousValue = '';
        let operator = null;
        let shouldResetScreen = false;
        let lastCalculation = '';

        // DOM Elements
        const currentDisplay = document.getElementById('current');
        const historyDisplay = document.getElementById('history');

        // Update display
        function updateDisplay() {
            currentDisplay.textContent = formatNumber(currentValue);
            if (currentValue.length > 10) {
                currentDisplay.classList.add('shrink');
            } else {
                currentDisplay.classList.remove('shrink');
            }
        }

        // Format number with commas
        function formatNumber(num) {
            if (num === 'Error' || num === 'Infinity' || num === '-Infinity' || num === 'NaN') return 'Error';

            if (num.includes('e')) return num;

            const parts = num.split('.');
            if (parts[0].length > 15) {
                return parseFloat(num).toExponential(6);
            }

            let intPart = parts[0];
            let isNeg = false;
            if (intPart.startsWith('-')) {
                isNeg = true;
                intPart = intPart.substring(1);
            }

            let formatted = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
            if (isNeg) formatted = '-' + formatted;

            if (parts.length > 1) {
                formatted += '.' + parts[1];
            }
            return formatted;
        }

        // Append number
        function appendNumber(num) {
            if (currentValue === 'Error') {
                currentValue = '0';
            }

            if (shouldResetScreen) {
                currentValue = '0';
                shouldResetScreen = false;
            }

            if (currentValue.replace('-', '').replace('.', '').length >= 15) return;

            if (currentValue === '0' && num !== '0') {
                currentValue = num;
            } else if (currentValue === '0' && num === '0') {
                return;
            } else if (currentValue === '-0') {
                currentValue = '-' + num;
            } else {
                currentValue += num;
            }

            updateDisplay();
            animateButton(event.target);
        }

        // Append dot
        function appendDot() {
            if (shouldResetScreen) {
                currentValue = '0';
                shouldResetScreen = false;
            }

            if (!currentValue.includes('.')) {
                currentValue += '.';
            }

            updateDisplay();
            animateButton(event.target);
        }

        // Set operator
        function setOperator(op) {
            if (currentValue === 'Error') return;

            if (operator && !shouldResetScreen) {
                calculate(true);
            }

            previousValue = currentValue;
            operator = op;
            shouldResetScreen = true;

            const opSymbols = { '+': '+', '-': '−', '*': '×', '/': '÷' };
            historyDisplay.textContent = formatNumber(previousValue) + ' ' + opSymbols[op];

            // Highlight active operator
            document.querySelectorAll('.btn-operator').forEach(btn => btn.classList.remove('active'));
            const activeBtn = document.querySelector(`.btn-operator[data-op="${op}"]`);
            if (activeBtn) activeBtn.classList.add('active');

            animateButton(event.target);
        }

        // Calculate
        function calculate(isChained = false) {
            if (!operator || previousValue === '') return;

            const prev = parseFloat(previousValue);
            const curr = parseFloat(currentValue);
            let result;

            const opSymbols = { '+': '+', '-': '−', '*': '×', '/': '÷' };

            switch (operator) {
                case '+': result = prev + curr; break;
                case '-': result = prev - curr; break;
                case '*': result = prev * curr; break;
                case '/':
                    if (curr === 0) {
                        result = 'Error';
                        showToast('Tidak bisa membagi dengan nol!');
                    } else {
                        result = prev / curr;
                    }
                    break;
            }

            if (result !== 'Error') {
                result = parseFloat(result.toPrecision(12));
                lastCalculation = `${formatNumber(previousValue)} ${opSymbols[operator]} ${formatNumber(currentValue)} =`;
            } else {
                lastCalculation = `${formatNumber(previousValue)} ${opSymbols[operator]} ${formatNumber(currentValue)} =`;
            }

            if (!isChained) {
                historyDisplay.textContent = lastCalculation;
            }

            currentValue = result.toString();
            previousValue = '';
            operator = null;
            shouldResetScreen = true;

            updateDisplay();

            document.querySelectorAll('.btn-operator').forEach(btn => btn.classList.remove('active'));

            if (!isChained) {
                animateDisplay();
                animateButton(event?.target);
            }
        }

        // Clear all
        function clearAll() {
            currentValue = '0';
            previousValue = '';
            operator = null;
            shouldResetScreen = false;
            lastCalculation = '';
            historyDisplay.textContent = '';
            updateDisplay();
            document.querySelectorAll('.btn-operator').forEach(btn => btn.classList.remove('active'));
            animateButton(event.target);
        }

        // Toggle sign
        function toggleSign() {
            if (currentValue === '0' || currentValue === 'Error') return;

            if (currentValue.startsWith('-')) {
                currentValue = currentValue.substring(1);
            } else {
                currentValue = '-' + currentValue;
            }

            updateDisplay();
            animateButton(event.target);
        }

        // Percentage
        function percentage() {
            if (currentValue === 'Error') return;

            const num = parseFloat(currentValue);
            currentValue = (num / 100).toString();
            updateDisplay();
            animateButton(event.target);
        }

        // Scientific functions
        function scientificFunc(func) {
            if (currentValue === 'Error') return;

            const num = parseFloat(currentValue);
            let result;

            switch (func) {
                case 'sin':
                    result = Math.sin(num * Math.PI / 180);
                    historyDisplay.textContent = `sin(${formatNumber(currentValue)})`;
                    break;
                case 'cos':
                    result = Math.cos(num * Math.PI / 180);
                    historyDisplay.textContent = `cos(${formatNumber(currentValue)})`;
                    break;
                case 'tan':
                    if (num % 90 === 0 && num % 180 !== 0) {
                        result = 'Error';
                        showToast('Tidak terdefinisi!');
                    } else {
                        result = Math.tan(num * Math.PI / 180);
                    }
                    historyDisplay.textContent = `tan(${formatNumber(currentValue)})`;
                    break;
                case 'log':
                    if (num <= 0) {
                        result = 'Error';
                        showToast('Harus bilangan positif!');
                    } else {
                        result = Math.log10(num);
                    }
                    historyDisplay.textContent = `log(${formatNumber(currentValue)})`;
                    break;
                case 'ln':
                    if (num <= 0) {
                        result = 'Error';
                        showToast('Harus bilangan positif!');
                    } else {
                        result = Math.log(num);
                    }
                    historyDisplay.textContent = `ln(${formatNumber(currentValue)})`;
                    break;
                case 'sqrt':
                    if (num < 0) {
                        result = 'Error';
                        showToast('Tidak bisa akar bilangan negatif!');
                    } else {
                        result = Math.sqrt(num);
                    }
                    historyDisplay.textContent = `√(${formatNumber(currentValue)})`;
                    break;
                case 'square':
                    result = num * num;
                    historyDisplay.textContent = `(${formatNumber(currentValue)})²`;
                    break;
                case 'pi':
                    result = Math.PI;
                    historyDisplay.textContent = 'π';
                    break;
            }

            if (result !== 'Error') {
                result = parseFloat(result.toPrecision(12));
            }

            currentValue = result.toString();
            shouldResetScreen = true;
            updateDisplay();
            animateDisplay();
            animateButton(event.target);
        }

        // Toggle mode
        function toggleMode(mode) {
            const panel = document.getElementById('scientificPanel');
            const modeBtns = document.querySelectorAll('.mode-btn');

            modeBtns.forEach(btn => btn.classList.remove('active'));

            if (mode === 'scientific') {
                panel.classList.add('show');
                modeBtns[1].classList.add('active');
            } else {
                panel.classList.remove('show');
                modeBtns[0].classList.add('active');
            }
        }

        // Button press animation
        function animateButton(btn) {
            if (!btn) return;
            btn.classList.remove('pressed');
            void btn.offsetWidth;
            btn.classList.add('pressed');
            setTimeout(() => btn.classList.remove('pressed'), 150);
        }

        // Display animation
        function animateDisplay() {
            const display = document.getElementById('display');
            display.style.transform = 'scale(1.015)';
            display.style.transition = 'transform 0.15s ease';
            setTimeout(() => {
                display.style.transform = 'scale(1)';
            }, 150);
        }

        // Toast notification
        function showToast(message) {
            const toast = document.getElementById('toast');
            toast.textContent = message;
            toast.classList.add('show');
            setTimeout(() => toast.classList.remove('show'), 2500);
        }

        // Keyboard support
        document.addEventListener('keydown', (e) => {
            e.preventDefault();

            if (e.key >= '0' && e.key <= '9') {
                appendNumber(e.key);
                highlightKey('.btn-number', e.key);
            } else if (e.key === '.') {
                appendDot();
            } else if (e.key === '+') {
                fakeClickOperator('+');
            } else if (e.key === '-') {
                fakeClickOperator('-');
            } else if (e.key === '*') {
                fakeClickOperator('*');
            } else if (e.key === '/') {
                fakeClickOperator('/');
            } else if (e.key === 'Enter' || e.key === '=') {
                const eqBtn = document.querySelector('.btn-equals');
                animateButton(eqBtn);
                window.event = { target: eqBtn };
                calculate();
            } else if (e.key === 'Escape' || e.key === 'Delete') {
                const acBtn = document.querySelector('.btn-function');
                animateButton(acBtn);
                window.event = { target: acBtn };
                clearAll();
            } else if (e.key === 'Backspace') {
                backspace();
            }
        });

        function fakeClickOperator(op) {
            const btn = document.querySelector(`.btn-operator[data-op="${op}"]`);
            if (btn) {
                animateButton(btn);
                window.event = { target: btn };
                setOperator(op);
            }
        }

        function highlightKey(selector, num) {
            const btns = document.querySelectorAll(selector);
            btns.forEach(btn => {
                if (btn.textContent === num) {
                    animateButton(btn);
                }
            });
        }

        // Backspace
        function backspace() {
            if (shouldResetScreen || currentValue === 'Error') {
                currentValue = '0';
                shouldResetScreen = false;
                updateDisplay();
                return;
            }

            if (currentValue.length === 1 || (currentValue.length === 2 && currentValue.startsWith('-'))) {
                currentValue = '0';
            } else {
                currentValue = currentValue.slice(0, -1);
            }

            updateDisplay();
        }

        // Initialize
        updateDisplay();
    