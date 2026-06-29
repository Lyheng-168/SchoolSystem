import { databases, databaseID, ID, Query } from "../JS/appwriteConfig.js";

// ===============================
// COLLECTION ID
// ===============================

const COLLECTION_ID = "exams";

// ===============================
// LOAD EXAMS
// ===============================

function formatToAMPM(time24) {

    let [hour, minute] = time24.split(":");

    hour = parseInt(hour);

    const ampm = hour >= 12 ? "PM" : "AM";

    hour = hour % 12;

    if (hour === 0) hour = 12;

    return `${hour.toString().padStart(2, "0")}:${minute} ${ampm}`;
}

function convertTo24Hour(time12) {

    if (!time12) return "";

    let [time, modifier] = time12.split(" ");

    let [hours, minutes] = time.split(":");

    hours = parseInt(hours);

    if (modifier === "PM" && hours !== 12) {
        hours += 12;
    }

    if (modifier === "AM" && hours === 12) {
        hours = 0;
    }

    return `${hours.toString().padStart(2,"0")}:${minutes}`;
}
async function loadExams() {

    const res = await databases.listDocuments(
        databaseID,
        COLLECTION_ID
    );

    const tbody = document.getElementById("exam-table-body");

    tbody.innerHTML = "";

    let total = res.documents.length;
    let upcoming = 0;
    let completed = 0;

    res.documents.forEach((exam, index) => {

        if (exam.status === "Upcoming") upcoming++;
        if (exam.status === "Completed") completed++;

        tbody.innerHTML += `
            <tr>
                <td>${index + 1}</td>
                <td>${exam.examName}</td>
                <td>${exam.subject}</td>
                <td>${exam.grade}</td>
                <td>${exam.examDate}</td>
                <td>${exam.startTime}</td>
                <td>${exam.endTime}</td>
                <td>
    <span 
        class="status ${exam.status.toLowerCase()}" 
        style="cursor:pointer"
        onclick="toggleStatus('${exam.$id}', '${exam.status}')"
    >
        ${exam.status}
    </span>
</td>
                <td>
                    <button class="btn-edit" onclick="editExam('${exam.$id}')">
                        <i class="fas fa-pen"></i> Edit
                    </button>

                    <button class="btn-delete" onclick="deleteExam('${exam.$id}')">
                        <i class="fas fa-trash"></i> Delete
                    </button>
                </td>
            </tr>
        `;
    });

    document.getElementById("total-exams").innerText = total;
    document.getElementById("upcoming-exams").innerText = upcoming;
    document.getElementById("completed-exams").innerText = completed;
}

// ===============================
// SAVE EXAM (CREATE + UPDATE)
// ===============================

const form = document.getElementById("exam-form");

form.addEventListener("submit", async (e) => {

    e.preventDefault();

    const id = document.getElementById("exam-id").value;

    const data = {
        examName: document.getElementById("exam-name").value,
        subject: document.getElementById("exam-subject").value,
        grade: document.getElementById("exam-grade").value,
        examDate: document.getElementById("exam-date").value,
       startTime: formatToAMPM(document.getElementById("start-time").value),
    endTime: formatToAMPM(document.getElementById("end-time").value),
        status: document.getElementById("exam-status").value
    };

    if (id) {

        await databases.updateDocument(
            databaseID,
            COLLECTION_ID,
            id,
            data
        );

    } else {

        await databases.createDocument(
            databaseID,
            COLLECTION_ID,
            ID.unique(),
            data
        );

    }

    closeModal();
    loadExams();
});

// ===============================
// EDIT
// ===============================

window.editExam = async function (id) {

    const exam = await databases.getDocument(
        databaseID,
        "exams",
        id
    );

    // store ID
    document.getElementById("exam-id").value = exam.$id;

    // fill ALL fields (IMPORTANT)
    document.getElementById("exam-name").value = exam.examName;
    document.getElementById("exam-subject").value = exam.subject;
    document.getElementById("exam-grade").value = exam.grade;
    document.getElementById("exam-date").value = exam.examDate;
    document.getElementById("start-time").value = exam.startTime.replace(" AM","").replace(" PM","");
    document.getElementById("end-time").value = exam.endTime.replace(" AM","").replace(" PM","");
    document.getElementById("exam-status").value = exam.status;

    // open modal WITH DATA
    document.getElementById("exam-modal").classList.add("active");
    document.body.classList.add("modal-open");

};
// ===============================
// DELETE
// ===============================

window.deleteExam = async function (id) {

    if (!confirm("Are you sure you want to delete this exam?")) return;

    await databases.deleteDocument(
        databaseID,
        COLLECTION_ID,
        id
    );

    loadExams();
};

// ===============================
// SEARCH
// ===============================

document.getElementById("exam-search").addEventListener("input", function () {

    const value = this.value.toLowerCase();

    document.querySelectorAll("#exam-table-body tr").forEach(row => {

        row.style.display = row.innerText.toLowerCase().includes(value)
            ? ""
            : "none";

    });

});

window.toggleStatus = async function (id, currentStatus) {

    let newStatus;

    if (currentStatus === "Upcoming") {
        newStatus = "Completed";
    } else {
        newStatus = "Upcoming";
    }

    await databases.updateDocument(
        databaseID,
        "exams",
        id,
        {
            status: newStatus
        }
    );

    loadExams();
};
// ===============================
// INIT
// ===============================

loadExams();