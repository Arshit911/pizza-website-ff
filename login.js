// ─── Toggle between Login and Register panels ────────────────────────────────
const container = document.querySelector('.container');

document.querySelector('.register-btn').addEventListener('click', () => {
    container.classList.add('active');
});

document.querySelector('.login-btn').addEventListener('click', () => {
    container.classList.remove('active');
});

// ─── LOGIN ────────────────────────────────────────────────────────────────────
document.getElementById('loginForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const username = document.getElementById('username').value.trim();
    const password = document.getElementById('password').value;

    try {
        const res = await fetch('/api/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, password })
        });

        const data = await res.json();

        if (res.ok) {
            localStorage.setItem('token', data.token);
            // Redirect to main page after successful login
          window.location.href = '/public/index.html';
        } else {
            alert(data.message);
        }
    } catch (error) {
        console.error(error);
        alert('Cannot connect to server. Make sure server.js is running.');
    }
});

// ─── REGISTER ────────────────────────────────────────────────────────────────
document.getElementById('registerForm').addEventListener('submit', async (e) => {
    e.preventDefault();

    const username = document.getElementById('regUsername').value.trim();
    const email    = document.getElementById('regEmail').value.trim();
    const password = document.getElementById('regPassword').value;

    try {
        const response = await fetch('/api/register', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ username, email, password })
        });

        const data = await response.json();

        if (response.ok) {
            alert('Registration successful! You can now login.');
            container.classList.remove('active'); // switch back to login form
        } else {
            alert(data.message);
        }
    } catch (error) {
        console.error(error);
        alert('Cannot connect to server. Make sure server.js is running.');
    }
});
