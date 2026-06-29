/**
 * Teacher Management JavaScript
 * Handles CRUD operations for teachers
 */

document.addEventListener("DOMContentLoaded", () => {
  const menuToggle = document.getElementById("menu-toggle");
  const slider = document.querySelector(".slider");
  const openTeacherModal = document.getElementById("openTeacherModal");
  const teacherModal = document.getElementById("teacherModal");
  const closeTeacherModal = document.getElementById("closeTeacherModal");
  const teacherForm = document.getElementById("teacherForm");
  const teacherTableBody = document.getElementById("teacherTableBody");
  const searchInput = document.querySelector(".search input");
  const exportButton = document.getElementById("exportCsv");
  const printButton = document.getElementById("printReport");
  const toastMessage = document.getElementById("toastMessage");
  const teacherCount = document.getElementById("teacherCount");

  let teachers = [];
  let editingTeacherId = null;

  // Validation rules for teacher form
  const teacherRules = {
    teacherName: [
      { type: 'required', message: 'Teacher name is required' },
      { type: 'minLength', value: 3, message: 'Name must be at least 3 characters' }
    ],
    teacherEmail: [
      { type: 'required', message: 'Email is required' },
      { type: 'email', message: 'Please enter a valid email address' }
    ],
    teacherPhone: [
      { type: 'required', message: 'Phone number is required' },
      { type: 'phone', message: 'Please enter a valid phone number' }
    ],
    teacherSubject: [
      { type: 'required', message: 'Subject is required' }
    ],
    teacherDOB: [
      { type: 'required', message: 'Date of birth is required' },
      { type: 'dob', message: 'Invalid date of birth' }
    ]
  };

  /**
   * Show toast notification
   */
  function showToast(message, type = 'success') {
    if (typeof NOTIFY !== 'undefined') {
      NOTIFY[type](message);
    } else {
      console.log(`[${type}] ${message}`);
    }
  }

  /**
   * Load teachers from localStorage
   */
  function loadTeachers() {
    try {
      const raw = localStorage.getItem("teacherRecords");
      teachers = raw ? JSON.parse(raw) : [];
    } catch (error) {
      console.error("Error loading teachers:", error);
      teachers = [];
    }
  }

  /**
   * Save teachers to localStorage
   */
  function saveTeachers() {
    localStorage.setItem("teacherRecords", JSON.stringify(teachers));
  }

  /**
   * Render teacher table
   */
  function renderTeacherTable() {
    if (!teacherTableBody) return;

    teacherTableBody.innerHTML = teachers.map(teacher => `
      <tr>
        <td>${teacher.id}</td>
        <td>${teacher.name}</td>
        <td>${teacher.email}</td>
        <td>${teacher.phone}</td>
        <td>${teacher.subject}</td>
        <td>${teacher.qualification || 'N/A'}</td>
        <td>${teacher.dob || 'N/A'}</td>
        <td>${teacher.joinDate || 'N/A'}</td>
        <td class="action-buttons">
          <button class="btn-small btn-edit" onclick="editTeacher('${teacher.id}')">
            <i class="fa-solid fa-edit"></i>
          </button>
          <button class="btn-small btn-delete" onclick="deleteTeacher('${teacher.id}')">
            <i class="fa-solid fa-trash"></i>
          </button>
        </td>
      </tr>
    `).join('');

    if (teachers.length === 0) {
      teacherTableBody.innerHTML = `
        <tr>
          <td colspan="9" style="text-align: center; padding: 30px; color: var(--muted);">
            <i class="fa-solid fa-inbox" style="font-size: 40px; margin-bottom: 10px; display: block;"></i>
            No teachers found. Click "Add Teacher" to create one.
          </td>
        </tr>
      `;
    }

    updateTeacherCount();
  }

  /**
   * Update teacher count
   */
  function updateTeacherCount() {
    if (teacherCount) {
      teacherCount.textContent = teachers.length;
    }
  }

  /**
   * Open teacher modal for adding/editing
   */
  function openModal(teacher = null) {
    if (!teacherModal) return;

    if (teacher) {
      editingTeacherId = teacher.id;
      document.getElementById("teacherName").value = teacher.name;
      document.getElementById("teacherEmail").value = teacher.email;
      document.getElementById("teacherPhone").value = teacher.phone;
      document.getElementById("teacherSubject").value = teacher.subject;
      document.getElementById("teacherQualification").value = teacher.qualification || '';
      document.getElementById("teacherDOB").value = teacher.dob || '';
      document.getElementById("teacherJoinDate").value = teacher.joinDate || '';
      document.querySelector(".modal-header h2").textContent = "Edit Teacher";
    } else {
      editingTeacherId = null;
      teacherForm.reset();
      document.querySelector(".modal-header h2").textContent = "Add Teacher";
    }

    teacherModal.style.display = "flex";
  }

  /**
   * Close teacher modal
   */
  function closeModal() {
    if (!teacherModal) return;
    teacherModal.style.display = "none";
    editingTeacherId = null;
    VALIDATOR.clearErrors(teacherForm);
  }

  /**
   * Save teacher (add or update)
   */
  function saveTeacher(e) {
    e.preventDefault();

    if (!teacherForm) return;

    // Validate form
    const formData = {
      teacherName: document.getElementById("teacherName").value,
      teacherEmail: document.getElementById("teacherEmail").value,
      teacherPhone: document.getElementById("teacherPhone").value,
      teacherSubject: document.getElementById("teacherSubject").value,
      teacherDOB: document.getElementById("teacherDOB").value
    };

    const validation = VALIDATOR.validateForm(formData, teacherRules);
    if (!validation.isValid) {
      VALIDATOR.displayErrors(teacherForm, validation.errors);
      return;
    }

    const teacherData = {
      id: editingTeacherId || `TCH-${Date.now()}`,
      name: document.getElementById("teacherName").value,
      email: document.getElementById("teacherEmail").value,
      phone: document.getElementById("teacherPhone").value,
      subject: document.getElementById("teacherSubject").value,
      qualification: document.getElementById("teacherQualification").value,
      dob: document.getElementById("teacherDOB").value,
      joinDate: document.getElementById("teacherJoinDate").value || new Date().toISOString().split('T')[0],
      department: document.getElementById("teacherDepartment")?.value || 'General'
    };

    if (editingTeacherId) {
      // Update existing teacher
      const index = teachers.findIndex(t => t.id === editingTeacherId);
      if (index !== -1) {
        teachers[index] = { ...teachers[index], ...teacherData };
        showToast("Teacher updated successfully", 'success');
      }
    } else {
      // Add new teacher
      teachers.push(teacherData);
      showToast("Teacher added successfully", 'success');
    }

    saveTeachers();
    renderTeacherTable();
    closeModal();
  }

  /**
   * Edit teacher
   */
  window.editTeacher = function(teacherId) {
    const teacher = teachers.find(t => t.id === teacherId);
    if (teacher) {
      openModal(teacher);
    }
  };

  /**
   * Delete teacher
   */
  window.deleteTeacher = async function(teacherId) {
    if (typeof NOTIFY !== 'undefined') {
      const confirmed = await NOTIFY.confirm(
        'Delete Teacher',
        'Are you sure you want to delete this teacher?',
        { confirmText: 'Delete', cancelText: 'Cancel' }
      );

      if (confirmed) {
        teachers = teachers.filter(t => t.id !== teacherId);
        saveTeachers();
        renderTeacherTable();
        showToast("Teacher deleted successfully", 'success');
      }
    } else {
      if (confirm('Are you sure you want to delete this teacher?')) {
        teachers = teachers.filter(t => t.id !== teacherId);
        saveTeachers();
        renderTeacherTable();
        showToast("Teacher deleted successfully", 'success');
      }
    }
  };

  /**
   * Search teachers
   */
  function searchTeachers(query) {
    if (!query.trim()) {
      renderTeacherTable();
      return;
    }

    const filtered = teachers.filter(teacher =>
      teacher.name.toLowerCase().includes(query.toLowerCase()) ||
      teacher.email.toLowerCase().includes(query.toLowerCase()) ||
      teacher.subject.toLowerCase().includes(query.toLowerCase()) ||
      teacher.phone.includes(query)
    );

    if (!teacherTableBody) return;

    teacherTableBody.innerHTML = filtered.map(teacher => `
      <tr>
        <td>${teacher.id}</td>
        <td>${teacher.name}</td>
        <td>${teacher.email}</td>
        <td>${teacher.phone}</td>
        <td>${teacher.subject}</td>
        <td>${teacher.qualification || 'N/A'}</td>
        <td>${teacher.dob || 'N/A'}</td>
        <td>${teacher.joinDate || 'N/A'}</td>
        <td class="action-buttons">
          <button class="btn-small btn-edit" onclick="editTeacher('${teacher.id}')">
            <i class="fa-solid fa-edit"></i>
          </button>
          <button class="btn-small btn-delete" onclick="deleteTeacher('${teacher.id}')">
            <i class="fa-solid fa-trash"></i>
          </button>
        </td>
      </tr>
    `).join('');

    if (filtered.length === 0) {
      teacherTableBody.innerHTML = `
        <tr>
          <td colspan="9" style="text-align: center; padding: 30px; color: var(--muted);">
            No teachers found matching your search.
          </td>
        </tr>
      `;
    }
  }

  /**
   * Export teachers to CSV
   */
  function exportToCSV() {
    if (teachers.length === 0) {
      showToast("No teachers to export", 'warning');
      return;
    }

    const headers = ['ID', 'Name', 'Email', 'Phone', 'Subject', 'Qualification', 'DOB', 'Join Date'];
    const csvContent = [
      headers.join(','),
      ...teachers.map(t => [
        t.id,
        `"${t.name}"`,
        t.email,
        t.phone,
        t.subject,
        t.qualification || 'N/A',
        t.dob || 'N/A',
        t.joinDate || 'N/A'
      ].join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `teachers_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);

    showToast("Teachers exported successfully", 'success');
  }

  /**
   * Print report
   */
  function printReport() {
    if (teachers.length === 0) {
      showToast("No teachers to print", 'warning');
      return;
    }

    const printWindow = window.open('', '', 'height=400,width=600');
    printWindow.document.write(`
      <html>
        <head>
          <title>Teacher Report</title>
          <style>
            body { font-family: Arial, sans-serif; }
            h1 { text-align: center; }
            table { width: 100%; border-collapse: collapse; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            th { background-color: #4CAF50; color: white; }
          </style>
        </head>
        <body>
          <h1>Teacher Report</h1>
          <p>Generated on: ${new Date().toLocaleString()}</p>
          <table>
            <thead>
              <tr>
                <th>ID</th>
                <th>Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>Subject</th>
                <th>Qualification</th>
                <th>Join Date</th>
              </tr>
            </thead>
            <tbody>
              ${teachers.map(t => `
                <tr>
                  <td>${t.id}</td>
                  <td>${t.name}</td>
                  <td>${t.email}</td>
                  <td>${t.phone}</td>
                  <td>${t.subject}</td>
                  <td>${t.qualification || 'N/A'}</td>
                  <td>${t.joinDate || 'N/A'}</td>
                </tr>
              `).join('')}
            </tbody>
          </table>
        </body>
      </html>
    `);
    printWindow.document.close();
    printWindow.print();
  }

  // Event listeners
  if (openTeacherModal) openTeacherModal.addEventListener("click", () => openModal());
  if (closeTeacherModal) closeTeacherModal.addEventListener("click", closeModal);
  if (teacherForm) teacherForm.addEventListener("submit", saveTeacher);
  if (searchInput) searchInput.addEventListener("input", (e) => searchTeachers(e.target.value));
  if (exportButton) exportButton.addEventListener("click", exportToCSV);
  if (printButton) printButton.addEventListener("click", printReport);

  // Close modal when clicking outside
  if (teacherModal) {
    window.addEventListener("click", (e) => {
      if (e.target === teacherModal) {
        closeModal();
      }
    });
  }

  // Load initial data
  loadTeachers();
  renderTeacherTable();
});
