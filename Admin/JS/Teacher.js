import { databases, databaseID, ID, storage, storageID } from "./appwriteConfig.js";

const collectionID = "teachers";

const form = document.getElementById("teacher-form");
const tbody = document.getElementById("teacher-table-body");
const searchInput = document.getElementById("teacher-search");
const teacherPhone = document.getElementById("teacher-phone");
const phoneError = document.getElementById("teacher-phone-error");

teacherPhone.addEventListener("input", () => {

    if (/[^0-9]/.test(teacherPhone.value)) {

        phoneError.textContent = "Phone number can contain numbers only.";

        teacherPhone.classList.add("invalid");

        teacherPhone.value = teacherPhone.value.replace(/[^0-9]/g, "");

    } else {

        phoneError.textContent = "";

        teacherPhone.classList.remove("invalid");

    }

});

let teachers = [];
function saveTeacherActivity(type, message) {
    const activity = {
        message,
        time: new Date().toISOString()
    };

    if (type === "teacher-add") {
        localStorage.setItem("lastTeacherAddActivity", JSON.stringify(activity));
    }

    if (type === "teacher-delete") {
        localStorage.setItem("lastTeacherDeleteActivity", JSON.stringify(activity));
    }

    if (type === "teacher-update") {
        localStorage.setItem("lastTeacherUpdateActivity", JSON.stringify(activity));
    }
}

// ================= LOAD =================
async function loadTeachers() {
    const res = await databases.listDocuments(databaseID, collectionID);

    teachers = res.documents.map((t, i) => ({
        ...t,
        displayId: i + 1
    }));

    render(teachers);
    updateSummary();
}

// ================= SUBMIT =================
form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const id = document.getElementById("teacher-id").value;
    const file = document.getElementById("teacher-profileImage").files[0];

    let imageId = "";

    if (id) {
        const existing = teachers.find(t => t.$id === id);
        imageId = existing?.profileImage || "";
    }

    if (file) {
        const uploaded = await storage.createFile(storageID, ID.unique(), file);
        imageId = uploaded.$id;
    }
const phone = teacherPhone.value.trim();
if (phone === "") {
    phoneError.textContent = "Phone number is required.";
    teacherPhone.classList.add("invalid");
    teacherPhone.focus();
    return;
}
if (phone !== "" && !/^[0-9]+$/.test(phone)) {
    phoneError.textContent = "Phone number must contain only numbers.";
    teacherPhone.classList.add("invalid");
    teacherPhone.focus();
    return;
}
phoneError.textContent = "";
teacherPhone.classList.remove("invalid");
    const data = {
        teacherName: document.getElementById("teacher-name").value,
        email: document.getElementById("teacher-email").value,
        subject: document.getElementById("teacher-subject").value,
        phone: document.getElementById("teacher-phone").value,
        grade: document.getElementById("teacher-grade").value,
        profileImage: imageId
    };

    if (id) {
    await databases.updateDocument(databaseID, collectionID, id, data);

    saveTeacherActivity(
        "teacher-update",
        `Updated teacher: ${data.teacherName}`
    );

} else {
    await databases.createDocument(databaseID, collectionID, ID.unique(), data);

    saveTeacherActivity(
        "teacher-add",
        `Added teacher: ${data.teacherName}`
    );
}

    form.reset();
    document.getElementById("teacher-id").value = "";
    closeModal();
    loadTeachers();
});

// ================= DELETE =================
window.deleteTeacher = async function (id) {
    if (!confirm("Delete this teacher?")) return;

    const teacher = teachers.find(t => t.$id === id);

    await databases.deleteDocument(databaseID, collectionID, id);

    saveTeacherActivity(
        "teacher-delete",
        `Deleted teacher: ${teacher?.teacherName || "Unknown"}`
    );

    loadTeachers();
};
// ================= EDIT =================
window.editTeacher = async function (id) {
    const t = await databases.getDocument(databaseID, collectionID, id);

    document.getElementById("teacher-id").value = t.$id;
    document.getElementById("teacher-name").value = t.teacherName;
    document.getElementById("teacher-email").value = t.email;
    document.getElementById("teacher-subject").value = t.subject;
    document.getElementById("teacher-phone").value = t.phone;
    document.getElementById("teacher-grade").value = t.grade;

    document.getElementById("modal-title").innerText = "Edit Teacher";

    document.getElementById("teacher-modal").classList.add("active");
};

// ================= RENDER =================
function render(data) {
    tbody.innerHTML = "";

    if (data.length === 0) {
        tbody.innerHTML = `<tr><td colspan="6">No teachers found</td></tr>`;
        return;
    }

    data.forEach(t => {

        const img = t.profileImage
            ? storage.getFileView(storageID, t.profileImage)
            : `https://ui-avatars.com/api/?name=${t.teacherName}`;

        tbody.innerHTML += `
        <tr>
            <td>${t.displayId}</td>
            <td>
                <div style="display:flex;align-items:center;gap:10px;">
                    <img src="${img}" style="width:65px;height:70px;border-radius:50%;">
                    ${t.teacherName}
                </div>
            </td>
            <td>${t.subject}</td>
            <td>${t.grade}</td>
            <td>${t.email}</td>
            <td>
    <div class="action-icons">

        <!-- VIEW -->
        <button class="view-btn" onclick="viewTeacher('${t.$id}')">
            <i class="fas fa-eye"></i>
        </button>

        <!-- EDIT -->
        <button class="edit-btn" onclick="editTeacher('${t.$id}')">
            <i class="fas fa-pen"></i>
        </button>

        <!-- DELETE -->
        <button class="delete-btn" onclick="deleteTeacher('${t.$id}')">
            <i class="fas fa-trash"></i>
        </button>

    </div>
</td>
        </tr>
        `;
    });
}

// ================= SEARCH =================
searchInput?.addEventListener("input", (e) => {
    const v = e.target.value.toLowerCase();

    const filtered = teachers.filter(t =>
        t.teacherName.toLowerCase().includes(v) ||
        t.email.toLowerCase().includes(v) ||
        t.subject.toLowerCase().includes(v) ||
        t.grade.toLowerCase().includes(v)
    );

    render(filtered);
});

// ================= SUMMARY =================
function updateSummary() {
    document.getElementById("total-teachers").innerText = teachers.length;
}

// ================= INIT =================
loadTeachers();
window.viewTeacher = function (id) {
    window.location.href = `TeacherProfile.html?id=${id}`;
};

// ================= CLOSE MODAL SAFE =================
window.closeModal = closeModal;
function closeModal() {
    document.getElementById("teacher-modal").classList.remove("active");
}