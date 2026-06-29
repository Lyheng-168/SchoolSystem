import { databases, databaseID, Query, ID } from './appwriteConfig.js';

// ======================
// CONFIG
// ======================
const collectionID = 'usertable';

const form = document.getElementById('studentForm');
const tbody = document.getElementById('studentTableBody');

const searchInput = document.querySelector('.search input');
const searchBtn = document.querySelector('.search button');
const studentPhone = document.getElementById("studentPhone");
const phoneError = document.getElementById("student-phone-error");

studentPhone.addEventListener("input", () => {

    if (/[^0-9]/.test(studentPhone.value)) {

        phoneError.textContent = "Phone number can contain numbers only.";

        studentPhone.classList.add("invalid");

        studentPhone.value = studentPhone.value.replace(/[^0-9]/g, "");

    } else {

        phoneError.textContent = "";

        studentPhone.classList.remove("invalid");

    }

});
let students = [];
let editingId = null;

// ======================
// MODAL CONTROLS
// ======================
const openModalBtn = document.getElementById('openModal');
const closeModalBtn = document.getElementById('closeModal');
const closeModalButton = document.getElementById('closeModalButton');
const studentModal = document.getElementById('studentModal');


// ======================
// ACTIVITY LOG
// ======================
function saveActivity(type, message) {
  const activity = {
    type,
    message,
    time: new Date().toISOString(),
  };

  // ✅ ADD activity
  if (type === "student-add") {
    localStorage.setItem("lastAddActivity", JSON.stringify(activity));
  }

  // ❌ DELETE activity
  if (type === "student-delete") {
    localStorage.setItem("lastDeleteActivity", JSON.stringify(activity));
  }

  // ✏️ UPDATE activity (optional)
  if (type === "student-update") {
    localStorage.setItem("lastUpdateActivity", JSON.stringify(activity));
  }
}
openModalBtn?.addEventListener('click', () => {
  studentModal.classList.add('active');
});

function closeModal() {
  studentModal.classList.remove('active');
}

closeModalBtn?.addEventListener('click', closeModal);
closeModalButton?.addEventListener('click', closeModal);

studentModal?.addEventListener('click', (e) => {
  if (e.target === studentModal) closeModal();
});

// ======================
// LOAD DATA
// ======================
async function loadStudents() {
  try {
    const res = await databases.listDocuments(databaseID, collectionID);
  students = res.documents.map((s, index) => {
  return {
    ...s,
    displayId: index + 1
  };
});
    localStorage.setItem("students", JSON.stringify(students));
    render(students);
    updateSummary();
  } catch (error) {
    console.error('LOAD ERROR:', error);
  }
}

// ======================
// CREATE / UPDATE
// ======================
form.addEventListener('submit', async (e) => {
  e.preventDefault();
const phone = studentPhone.value.trim();

if (phone === "") {
    phoneError.textContent = "Phone number is required.";
    studentPhone.classList.add("invalid");
    studentPhone.focus();
    return;
}

if (!/^[0-9]+$/.test(phone)) {
    phoneError.textContent = "Phone number must contain only numbers.";
    studentPhone.classList.add("invalid");
    studentPhone.focus();
    return;
}

phoneError.textContent = "";
studentPhone.classList.remove("invalid");
  const data = {
    studentName: studentName.value,
    gender: studentGender.value,
    dob: studentDob.value,
    classId: studentClass.value,
    phone: studentPhone.value,
    email: studentEmail.value,
    address: studentAddress.value,
  };

  try {
    if (editingId) {
      await databases.updateDocument(databaseID, collectionID, editingId, data);

      saveActivity('student-update', `Student updated: ${data.studentName}`);

      editingId = null;
    } else {
      await databases.createDocument(
        databaseID,
        collectionID,
        ID.unique(),
        data,
      );

      saveActivity('student-add', `New student added: ${data.studentName}`);
      localStorage.setItem("lastStudentAddActivity", JSON.stringify({
  message: `Added student: ${data.studentName}`,
  time: new Date().toISOString()
}));
    }

    form.reset();
    closeModal();
    loadStudents();
  } catch (error) {
    console.error('SAVE ERROR:', error);
    alert(error.message);
  }
});

// ======================
// DELETE (WITH CONFIRM)
// ======================
window.deleteStudent = async function (id) {
  const ok = confirm('Are you sure you want to delete this student?');
  if (!ok) return;

  try {
   const student =
    students.find(s => s.$id === id);

await databases.deleteDocument(
    databaseID,
    collectionID,
    id
);
localStorage.setItem("lastStudentDeleteActivity", JSON.stringify({
  message: `Deleted student: ${student?.studentName || "Unknown"}`,
  time: new Date().toISOString()
}));

saveActivity(
    "student-delete",
    `Student deleted: ${student?.studentName || "Unknown"}`
);

loadStudents();
  } catch (error) {
    alert(error.message);
  }
};

// ======================
// EDIT
// ======================
window.editStudent = function (id) {
  const student = students.find((s) => s.$id === id);
  if (!student) return;

  editingId = id;


  studentName.value = student.studentName;
  studentGender.value = student.gender;
  studentDob.value = student.dob;
  studentClass.value = student.classId;
  studentPhone.value = student.phone;
  studentEmail.value = student.email;
  studentAddress.value = student.address;

  studentModal.classList.add('active');
};

// ======================
// SEARCH
// ======================
function searchStudents(keyword) {
  keyword = keyword.toLowerCase();

  const filtered = students.filter(
    (s) =>
        String(s.displayId).includes(keyword) ||
      s.studentName.toLowerCase().includes(keyword) ||
      s.classId.toLowerCase().includes(keyword) ||
      s.phone.toLowerCase().includes(keyword),
  );

  render(filtered);
}

// LIVE SEARCH
searchInput?.addEventListener('input', (e) => {
  searchStudents(e.target.value);
});

// BUTTON SEARCH
searchBtn?.addEventListener('click', () => {
  searchStudents(searchInput.value);
});

// ======================
// RENDER TABLE
// ======================
function render(data) {
  tbody.innerHTML = '';

  data.forEach((s,index) => {
    tbody.innerHTML += `
        <tr>
            <td>${s.displayId}</td>
            <td>${s.studentName}</td>
            <td>${s.gender}</td>
            <td>${s.dob}</td>
            <td>${s.classId}</td>
            <td>${s.phone}</td>
            <td>${s.email || ''}</td>
            <td>${s.address || ''}</td>
            <td>
                <button class="edit-btn" onclick="editStudent('${s.$id}')">✏️ Edit</button>
                <button class="delete-btn" onclick="deleteStudent('${s.$id}')">🗑 Delete</button>
            </td>
        </tr>
        `;
  });
}

// ======================
// SUMMARY
// ======================
function updateSummary() {
  document.getElementById('studentCount').innerText = students.length;

  const male = students.filter((s) => s.gender === 'Male').length;
  const female = students.filter((s) => s.gender === 'Female').length;

  document.getElementById('maleCount').innerText = male;
  document.getElementById('femaleCount').innerText = female;
}

// ======================
// EXPORT CSV
// ======================
document.getElementById('exportCsv')?.addEventListener('click', () => {
  let csv = 'Student ID,Name,Gender,DOB,Class,Phone,Email,Address\n';

  students.forEach((s) => {
    csv += `${s.displayId},${s.studentName},${s.gender},${s.dob},${s.classId},${s.phone},${s.email || ''},${s.address || ''}\n`;
  });

  const blob = new Blob([csv], { type: 'text/csv' });
  const url = URL.createObjectURL(blob);

  const a = document.createElement('a');
  a.href = url;
  a.download = 'students.csv';
  a.click();
});

// ======================
// INIT
// ======================
loadStudents();

// ======================
// PRINT REPORT
// ======================
document.getElementById('printReport')?.addEventListener('click', () => {
  const printWindow = window.open('', '', 'width=900,height=650');

  printWindow.document.write(`
        <html>
        <head>
            <title>Student Report</title>
            <style>
                body {
                    font-family: Arial;
                    padding: 20px;
                }

                h2 {
                    text-align: center;
                    margin-bottom: 20px;
                }

                table {
                    width: 100%;
                    border-collapse: collapse;
                }

                th, td {
                    border: 1px solid #000;
                    padding: 8px;
                    text-align: left;
                }

                th {
                    background: #f2f2f2;
                }
            </style>
        </head>
        <body>

        <h2>Student Report</h2>

        <table>
            <thead>
                <tr>
                    <th>ID</th>
                    <th>Name</th>
                    <th>Gender</th>
                    <th>DOB</th>
                    <th>Class</th>
                    <th>Phone</th>
                    <th>Email</th>
                    <th>Address</th>
                </tr>
            </thead>
            <tbody>
                ${students
                  .map(
                    (s) => `
                    <tr>
                        <td>${s.displayId}</td>
                        <td>${s.studentName}</td>
                        <td>${s.gender}</td>
                        <td>${s.dob}</td>
                        <td>${s.classId}</td>
                        <td>${s.phone}</td>
                        <td>${s.email || ''}</td>
                        <td>${s.address || ''}</td>
                    </tr>
                `,
                  )
                  .join('')}
            </tbody>
        </table>

        </body>
        </html>
    `);

  printWindow.document.close();
  printWindow.print();
});
