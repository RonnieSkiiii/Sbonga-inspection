// Inspection App JavaScript
class InspectionApp {
    constructor() {
        this.inspections = this.loadInspections();
        this.currentView = 'inspectionsList';
        this.photos = [];
        this.init();
    }

    init() {
        this.bindEvents();
        this.renderInspectionsList();
    }

    bindEvents() {
        // Navigation buttons
        document.getElementById('newInspectionBtn').addEventListener('click', () => this.showView('newInspection'));
        document.getElementById('backToList').addEventListener('click', () => this.showView('inspectionsList'));
        document.getElementById('backFromSummary').addEventListener('click', () => this.showView('inspectionsList'));
        document.getElementById('cancelBtn').addEventListener('click', () => this.showView('inspectionsList'));

        // Form submission
        document.getElementById('inspectionForm').addEventListener('submit', (e) => this.handleFormSubmit(e));

        // Photo upload
        document.getElementById('addPhotosBtn').addEventListener('click', () => {
            document.getElementById('photoInput').click();
        });
        document.getElementById('photoInput').addEventListener('change', (e) => this.handlePhotoUpload(e));
    }

    showView(viewName) {
        // Hide all views
        document.querySelectorAll('.view').forEach(view => view.classList.remove('active'));
        
        // Show selected view
        document.getElementById(viewName).classList.add('active');
        this.currentView = viewName;

        // Reset form if going to new inspection
        if (viewName === 'newInspection') {
            this.resetForm();
        }
    }

    resetForm() {
        document.getElementById('inspectionForm').reset();
        this.photos = [];
        this.updatePhotoPreview();
    }

    handleFormSubmit(e) {
        e.preventDefault();
        
        const formData = {
            id: this.generateId(),
            createdAt: new Date().toISOString(),
            property: {
                address: document.getElementById('address').value,
                type: document.getElementById('propertyType').value,
                size: document.getElementById('propertySize').value
            },
            checklist: this.getChecklistData(),
            notes: document.getElementById('notes').value,
            photos: this.photos
        };

        this.inspections.unshift(formData);
        this.saveInspections();
        this.renderInspectionsList();
        this.showView('inspectionsList');
    }

    getChecklistData() {
        const checklistItems = [
            'roof', 'plumbing', 'electrical', 'foundation', 'windows', 'hvac'
        ];
        
        return checklistItems.map(item => ({
            id: item,
            title: this.getChecklistTitle(item),
            status: document.getElementById(item).checked
        }));
    }

    getChecklistTitle(item) {
        const titles = {
            roof: 'Roof condition',
            plumbing: 'Plumbing system',
            electrical: 'Electrical system',
            foundation: 'Foundation/Structure',
            windows: 'Windows and doors',
            hvac: 'Heating/AC system'
        };
        return titles[item];
    }

    handlePhotoUpload(e) {
        const files = Array.from(e.target.files);
        files.forEach(file => {
            if (file.type.startsWith('image/')) {
                const reader = new FileReader();
                reader.onload = (event) => {
                    this.photos.push(event.target.result);
                    this.updatePhotoPreview();
                };
                reader.readAsDataURL(file);
            }
        });
    }

    updatePhotoPreview() {
        const container = document.getElementById('photoPreview');
        container.innerHTML = '';

        this.photos.forEach((photo, index) => {
            const photoItem = document.createElement('div');
            photoItem.className = 'photo-item';
            photoItem.innerHTML = `
                <img src="${photo}" alt="Inspection photo">
                <button class="remove-photo" onclick="app.removePhoto(${index})">×</button>
            `;
            container.appendChild(photoItem);
        });
    }

    removePhoto(index) {
        this.photos.splice(index, 1);
        this.updatePhotoPreview();
    }

    renderInspectionsList() {
        const container = document.getElementById('inspectionsContainer');
        
        if (this.inspections.length === 0) {
            container.innerHTML = '<p class="empty-state">No inspections yet. Create your first one!</p>';
            return;
        }

        container.innerHTML = this.inspections.map(inspection => `
            <div class="inspection-card" onclick="app.showInspectionSummary('${inspection.id}')">
                <h3>${inspection.property.address}</h3>
                <p><strong>Type:</strong> ${inspection.property.type}</p>
                <p><strong>Size:</strong> ${inspection.property.size}</p>
                <p><strong>Date:</strong> ${new Date(inspection.createdAt).toLocaleDateString()}</p>
                <p><strong>Status:</strong> ${this.getInspectionStatus(inspection)}</p>
            </div>
        `).join('');
    }

    getInspectionStatus(inspection) {
        const passed = inspection.checklist.filter(item => item.status).length;
        const total = inspection.checklist.length;
        return `${passed}/${total} items passed`;
    }

    showInspectionSummary(inspectionId) {
        const inspection = this.inspections.find(i => i.id === inspectionId);
        if (!inspection) return;

        const summaryContent = document.getElementById('summaryContent');
        const passed = inspection.checklist.filter(item => item.status).length;
        const total = inspection.checklist.length;

        summaryContent.innerHTML = `
            <div class="summary-section">
                <h3>Property Information</h3>
                <p><strong>Address:</strong> ${inspection.property.address}</p>
                <p><strong>Type:</strong> ${inspection.property.type}</p>
                <p><strong>Size:</strong> ${inspection.property.size}</p>
                <p><strong>Inspection Date:</strong> ${new Date(inspection.createdAt).toLocaleString()}</p>
            </div>

            <div class="summary-section">
                <h3>Inspection Results (${passed}/${total} passed)</h3>
                <div class="checklist-summary">
                    ${inspection.checklist.map(item => `
                        <div class="checklist-summary-item">
                            <div class="status-badge ${item.status ? 'status-pass' : 'status-fail'}"></div>
                            <span>${item.title}</span>
                        </div>
                    `).join('')}
                </div>
            </div>

            ${inspection.photos.length > 0 ? `
                <div class="summary-section">
                    <h3>Photos (${inspection.photos.length})</h3>
                    <div class="photo-grid">
                        ${inspection.photos.map(photo => `
                            <img src="${photo}" alt="Inspection photo">
                        `).join('')}
                    </div>
                </div>
            ` : ''}

            ${inspection.notes ? `
                <div class="summary-section">
                    <h3>Notes</h3>
                    <p>${inspection.notes}</p>
                </div>
            ` : ''}
        `;

        this.showView('inspectionSummary');
    }

    generateId() {
        return 'inspection_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    }

    loadInspections() {
        const stored = localStorage.getItem('propertyInspections');
        return stored ? JSON.parse(stored) : [];
    }

    saveInspections() {
        localStorage.setItem('propertyInspections', JSON.stringify(this.inspections));
    }
}

// Initialize the app when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    window.app = new InspectionApp();
});
