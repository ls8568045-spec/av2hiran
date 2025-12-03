// script.js

document.addEventListener('DOMContentLoaded', function() {
    const licenseForm = document.getElementById('licenseForm');
    const clearFormButton = document.getElementById('clearForm');
    const searchInput = document.getElementById('searchInput');
    const searchButton = document.getElementById('searchBtn');
    const licensesList = document.getElementById('licensesList');
    const totalLicenses = document.getElementById('totalLicenses');
    const activeLicenses = document.getElementById('activeLicenses');
    const expiredLicenses = document.getElementById('expiredLicenses');

    // Função para limpar o formulário
    clearFormButton.addEventListener('click', function() {
        licenseForm.reset();
    });

    // Função para buscar licenças
    searchButton.addEventListener('click', function() {
        const query = searchInput.value.toLowerCase();
        // Implementar lógica de busca
    });

    // Função para atualizar as estatísticas de licenças
    function updateLicenseStats() {
        // Implementar lógica para atualizar total, ativas e vencidas
    }

    // Adicionar mais funcionalidades conforme necessário
});