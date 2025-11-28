class Calculator {
    constructor(previousOperandTextElement, currentOperandTextElement) {
        this.previousOperandTextElement = previousOperandTextElement;
        this.currentOperandTextElement = currentOperandTextElement;
        this.clear();
    }

    // Reset semua nilai
    clear() {
        this.currentOperand = '0';
        this.previousOperand = '';
        this.operation = undefined;
        this.shouldResetScreen = false;
        this.updateDisplay();
    }

    // Hapus satu karakter terakhir
    delete() {
        if (this.currentOperand === '0') return;
        
        this.currentOperand = this.currentOperand.toString().slice(0, -1);
        
        // Jika kosong setelah delete, kembalikan ke 0
        if (this.currentOperand === '' || this.currentOperand === '-') {
            this.currentOperand = '0';
        }
        this.updateDisplay();
    }

    // Menambahkan angka ke layar
    appendNumber(number) {
        // Cek jika layar harus di-reset (misal setelah tekan =)
        if (this.shouldResetScreen) {
            this.currentOperand = '';
            this.shouldResetScreen = false;
        }

        // Validasi: hanya boleh satu titik desimal
        if (number === '.' && this.currentOperand.includes('.')) return;
        
        // Validasi: Cegah 0 di depan (misal: 05) kecuali desimal
        if (this.currentOperand === '0' && number !== '.') {
            this.currentOperand = number.toString();
        } else {
            this.currentOperand = this.currentOperand.toString() + number.toString();
        }
        
        this.updateDisplay();
    }

    // Memilih operator matematika
    chooseOperation(operation) {
        if (this.currentOperand === '') return;
        
        // Jika ada perhitungan sebelumnya yang belum selesai, hitung dulu
        if (this.previousOperand !== '') {
            this.compute();
        }

        this.operation = operation;
        this.previousOperand = this.currentOperand;
        this.currentOperand = ''; // Kosongkan layar untuk angka kedua
        this.updateDisplay();
    }

    // Melakukan perhitungan
    compute() {
        let computation;
        const prev = parseFloat(this.previousOperand);
        const current = parseFloat(this.currentOperand);

        if (isNaN(prev) || isNaN(current)) return;

        switch (this.operation) {
            case '+':
                computation = prev + current;
                break;
            case '-':
                computation = prev - current;
                break;
            case '×':
                computation = prev * current;
                break;
            case '÷':
                // Validasi pembagian dengan nol
                if (current === 0) {
                    alert("Tidak bisa membagi dengan nol!");
                    this.clear();
                    return;
                }
                computation = prev / current;
                break;
            case '%':
                computation = prev % current;
                break;
            default:
                return;
        }

        // Pembulatan desimal agar tidak terlalu panjang (max 8 desimal)
        this.currentOperand = Math.round(computation * 100000000) / 100000000;
        this.operation = undefined;
        this.previousOperand = '';
        this.shouldResetScreen = true; // Tandai agar input angka berikutnya me-reset layar
        this.updateDisplay();
    }

    // Format angka dengan koma (misal: 1,000,000)
    getDisplayNumber(number) {
        const stringNumber = number.toString();
        const integerDigits = parseFloat(stringNumber.split('.')[0]);
        const decimalDigits = stringNumber.split('.')[1];
        
        let integerDisplay;
        if (isNaN(integerDigits)) {
            integerDisplay = '';
        } else {
            integerDisplay = integerDigits.toLocaleString('en', { maximumFractionDigits: 0 });
        }

        if (decimalDigits != null) {
            return `${integerDisplay}.${decimalDigits}`;
        } else {
            return integerDisplay;
        }
    }

    // Update UI
    updateDisplay() {
        this.currentOperandTextElement.innerText = this.getDisplayNumber(this.currentOperand);
        
        if (this.operation != null) {
            this.previousOperandTextElement.innerText = 
                `${this.getDisplayNumber(this.previousOperand)} ${this.operation}`;
        } else {
            this.previousOperandTextElement.innerText = '';
        }
    }
}

// --- INISIALISASI ---
const previousOperandTextElement = document.getElementById('previousOperand');
const currentOperandTextElement = document.getElementById('currentOperand');

// Membuat Object Calculator (Global agar bisa diakses HTML onclick)
const calculator = new Calculator(previousOperandTextElement, currentOperandTextElement);


// --- LOGIKA TEMA (DARK / LIGHT MODE) ---
const themeToggle = document.getElementById('themeToggle');
const themeIcon = document.getElementById('themeIcon');
const body = document.body;

// Cek preferensi lokal pengguna
const currentTheme = localStorage.getItem('theme');
if (currentTheme === 'dark') {
    body.classList.add('dark-mode');
    themeIcon.classList.replace('ph-sun', 'ph-moon');
}

themeToggle.addEventListener('click', () => {
    body.classList.toggle('dark-mode');
    
    // Ganti Ikon dan Simpan Preferensi
    if (body.classList.contains('dark-mode')) {
        themeIcon.classList.replace('ph-sun', 'ph-moon');
        localStorage.setItem('theme', 'dark');
    } else {
        themeIcon.classList.replace('ph-moon', 'ph-sun');
        localStorage.setItem('theme', 'light');
    }
});

// --- KEYBOARD SUPPORT (Opsional agar lebih profesional) ---
document.addEventListener('keydown', (e) => {
    if ((e.key >= 0 && e.key <= 9) || e.key === '.') calculator.appendNumber(e.key);
    if (e.key === '=' || e.key === 'Enter') { e.preventDefault(); calculator.compute(); }
    if (e.key === 'Backspace') calculator.delete();
    if (e.key === 'Escape') calculator.clear();
    if (e.key === '+' || e.key === '-' || e.key === '*' || e.key === '/') {
        let op = e.key;
        if (op === '*') op = '×';
        if (op === '/') op = '÷';
        calculator.chooseOperation(op);
    }
});