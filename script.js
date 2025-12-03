// ...existing code...
const form = document.getElementById('licenseForm');
const clearBtn = document.getElementById('clearForm');
const licensesList = document.getElementById('licensesList');
const totalLicenses = document.getElementById('totalLicenses');
const activeLicenses = document.getElementById('activeLicenses');
const expiredLicenses = document.getElementById('expiredLicenses');
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const statusFilter = document.getElementById('statusFilter');
const typeFilter = document.getElementById('typeFilter');

const editModal = document.getElementById('editModal');
const editForm = document.getElementById('editForm');

let licenses = JSON.parse(localStorage.getItem('licenses') || '[]');

function save() {
    localStorage.setItem('licenses', JSON.stringify(licenses));
    render();
}

function isExpired(dateStr) {
    if (!dateStr) return false;
    const today = new Date();
    const d = new Date(dateStr);
    return d < new Date(today.getFullYear(), today.getMonth(), today.getDate());
}

function render() {
    const q = (searchInput && searchInput.value || '').toLowerCase();
    const sFilter = statusFilter && statusFilter.value;
    const tFilter = typeFilter && typeFilter.value;

    const filtered = licenses.filter(l => {
        const matchesQ = [l.name, l.issuingBody, l.number, l.responsible, l.observations, l.type, l.status]
            .join(' ').toLowerCase().includes(q);
        const matchesStatus = sFilter ? l.status === sFilter : true;
        const matchesType = tFilter ? l.type === tFilter : true;
        return matchesQ && matchesStatus && matchesType;
    });

    if (!licensesList) return;

    licensesList.innerHTML = '';
    if (filtered.length === 0) {
        licensesList.innerHTML = '<p>Nenhuma licença encontrada.</p>';
    } else {
        filtered.forEach(l => {
            const item = document.createElement('div');
            item.className = 'license-item';
            item.innerHTML = `
                <div class="license-main">
                    <h3>${escapeHtml(l.name)} <span class="badge">${escapeHtml(l.type)}</span></h3>
                    <p><strong>Nº:</strong> ${escapeHtml(l.number)} • <strong>Órgão:</strong> ${escapeHtml(l.issuingBody)}</p>
                    <p><strong>Emissão:</strong> ${escapeHtml(l.issueDate || '-')} • <strong>Validade:</strong> ${escapeHtml(l.expiryDate || '-')}</p>
                    <p><strong>Status:</strong> <span class="status ${escapeHtml(l.status)}">${escapeHtml(l.status)}</span> • <strong>Responsável:</strong> ${escapeHtml(l.responsible)}</p>
                    <p class="obs">${escapeHtml(l.observations || '')}</p>
                </div>
                <div class="license-actions">
                    <button class="btn edit" data-id="${l.id}">Editar</button>
                    <button class="btn delete" data-id="${l.id}">Excluir</button>
                </div>
            `;
            licensesList.appendChild(item);
        });
    }

    // stats
    if (totalLicenses) totalLicenses.textContent = licenses.length;
    if (activeLicenses) activeLicenses.textContent = licenses.filter(l => l.status === 'ativa').length;
    if (expiredLicenses) expiredLicenses.textContent = licenses.filter(l => isExpired(l.expiryDate)).length;

    // attach actions
    document.querySelectorAll('.btn.delete').forEach(btn =>
        btn.addEventListener('click', e => {
            const id = e.currentTarget.dataset.id;
            if (confirm('Excluir esta licença?')) {
                licenses = licenses.filter(x => x.id !== id);
                save();
            }
        })
    );
    document.querySelectorAll('.btn.edit').forEach(btn =>
        btn.addEventListener('click', e => openEditModal(e.currentTarget.dataset.id))
    );
}

function openEditModal(id) {
    const l = licenses.find(x => x.id === id);
    if (!l || !editForm || !editModal) return;
    // montar form de edição
    editForm.innerHTML = `
        <input type="hidden" id="editId" value="${l.id}">
        <div class="form-group"><label>Nome</label><input id="editName" type="text" value="${escapeHtml(l.name)}" required></div>
        <div class="form-group"><label>Tipo</label>
            <select id="editType" required>
                <option value="operacao">Licença de Operação</option>
                <option value="ambiental">Licença Ambiental</option>
                <option value="sanitaria">Licença Sanitária</option>
                <option value="alvara">Alvará de Funcionamento</option>
                <option value="outro">Outro</option>
            </select>
        </div>
        <div class="form-group"><label>Órgão Emissor</label><input id="editIssuing" type="text" value="${escapeHtml(l.issuingBody)}" required></div>
        <div class="form-group"><label>Número</label><input id="editNumber" type="text" value="${escapeHtml(l.number)}" required></div>
        <div class="form-group"><label>Data de Emissão</label><input id="editIssue" type="date" value="${l.issueDate || ''}" required></div>
        <div class="form-group"><label>Data de Validade</label><input id="editExpiry" type="date" value="${l.expiryDate || ''}" required></div>
        <div class="form-group"><label>Status</label>
            <select id="editStatus" required>
                <option value="ativa">Ativa</option>
                <option value="vencida">Vencida</option>
                <option value="renovacao">Em Renovação</option>
                <option value="suspensa">Suspensa</option>
            </select>
        </div>
        <div class="form-group"><label>Responsável</label><input id="editResponsible" type="text" value="${escapeHtml(l.responsible)}" required></div>
        <div class="form-group"><label>Observações</label><textarea id="editObservations">${escapeHtml(l.observations)}</textarea></div>
        <div class="form-actions">
            <button type="button" id="saveEdit" class="btn btn-primary">Salvar</button>
            <button type="button" id="cancelEdit" class="btn btn-secondary">Cancelar</button>
        </div>
    `;
    // set selected options
    document.getElementById('editType').value = l.type;
    document.getElementById('editStatus').value = l.status;

    editModal.style.display = 'block';

    document.getElementById('saveEdit').addEventListener('click', () => {
        const id = document.getElementById('editId').value;
        const idx = licenses.findIndex(x => x.id === id);
        if (idx === -1) return;
        licenses[idx] = {
            ...licenses[idx],
            name: document.getElementById('editName').value.trim(),
            type: document.getElementById('editType').value,
            issuingBody: document.getElementById('editIssuing').value.trim(),
            number: document.getElementById('editNumber').value.trim(),
            issueDate: document.getElementById('editIssue').value,
            expiryDate: document.getElementById('editExpiry').value,
            status: document.getElementById('editStatus').value,
            responsible: document.getElementById('editResponsible').value.trim(),
            observations: document.getElementById('editObservations').value.trim(),
        };
        save();
        closeModal();
    });

    document.getElementById('cancelEdit').addEventListener('click', closeModal);
}

function closeModal() {
    if (!editModal || !editForm) return;
    editModal.style.display = 'none';
    editForm.innerHTML = '';
}

function escapeHtml(str = '') {
    return String(str).replace(/[&<>"']/g, s => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[s]));
}

// fechar modal ao clicar no X ou fora
const modalClose = document.querySelector('#editModal .close');
if (modalClose) modalClose.addEventListener('click', closeModal);
window.addEventListener('click', e => { if (e.target === editModal) closeModal(); });

// submeter novo registro
if (form) {
    form.addEventListener('submit', e => {
        e.preventDefault();
        const newLicense = {
            id: String(Date.now()),
            name: document.getElementById('licenseName').value.trim(),
            type: document.getElementById('licenseType').value,
            issuingBody: document.getElementById('issuingBody').value.trim(),
            number: document.getElementById('licenseNumber').value.trim(),
            issueDate: document.getElementById('issueDate').value,
            expiryDate: document.getElementById('expiryDate').value,
            status: document.getElementById('status').value,
            responsible: document.getElementById('responsible').value.trim(),
            observations: document.getElementById('observations').value.trim(),
        };
        licenses.push(newLicense);
        save();
        form.reset();
    });
}

// limpar formulário
if (clearBtn) clearBtn.addEventListener('click', () => form.reset());

// filtros e busca
if (searchBtn) searchBtn.addEventListener('click', render);
if (searchInput) searchInput.addEventListener('input', render);
if (statusFilter) statusFilter.addEventListener('change', render);
if (typeFilter) typeFilter.addEventListener('change', render);

// inicializa
render();
// ...existing code...