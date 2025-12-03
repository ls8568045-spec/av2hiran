// auth.js
document.addEventListener('DOMContentLoaded', function() {
    const loginForm = document.getElementById('loginForm');

    loginForm.addEventListener('submit', function(event) {
        event.preventDefault();

        const username = document.getElementById('username').value;
        const password = document.getElementById('password').value;

        if (validateCredentials(username, password)) {
            // Simulate successful login
            alert('Login bem-sucedido!');
            // Redirect to the main application page
            window.location.href = 'index.html';
        } else {
            alert('Nome de usuário ou senha inválidos. Tente novamente.');
        }
    });

    function validateCredentials(username, password) {
        // Placeholder for actual authentication logic
        // In a real application, you would check against a database or an API
        return username === 'admin' && password === 'password123';
    }
});