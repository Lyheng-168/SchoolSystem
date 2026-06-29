import { databases, databaseID,account } from './appwriteConfig.js';
async function checkLogin() {
  try {
    await account.get();
  } catch (error) {
    window.location.replace("indexLogin.html");
  }
}
function timeAgo(dateString) {
  const seconds = Math.floor((new Date() - new Date(dateString)) / 1000);

  const intervals = [
    { label: 'year', value: 31536000 },
    { label: 'month', value: 2592000 },
    { label: 'day', value: 86400 },
    { label: 'hour', value: 3600 },
    { label: 'minute', value: 60 },
  ];

  for (const i of intervals) {
    const result = Math.floor(seconds / i.value);

    if (result >= 1) {
      return `${result} ${i.label}${result > 1 ? 's' : ''} ago`;
    }
  }

  return 'Just now';
}

function renderRecentActivities() {
  const container = document.getElementById('recent-activities');
  if (!container) return;

  const studentAdd = JSON.parse(localStorage.getItem('lastStudentAddActivity'));
  const studentDelete = JSON.parse(
    localStorage.getItem('lastStudentDeleteActivity'),
  );

  const teacherAdd = JSON.parse(localStorage.getItem('lastTeacherAddActivity'));
  const teacherDelete = JSON.parse(
    localStorage.getItem('lastTeacherDeleteActivity'),
  );

  const bookAdd = JSON.parse(localStorage.getItem('lastBookAddActivity'));
  const bookDelete = JSON.parse(localStorage.getItem('lastBookDeleteActivity'));

  container.innerHTML = '';

  // ================= STUDENTS =================
  if (studentAdd || studentDelete) {
    container.innerHTML += `<h4>Students</h4>`;
  }

  if (studentAdd) {
    container.innerHTML += `
      <div class="activity-item">
        <div class="activity-icon activity-green">
          <i class="fa-solid fa-user-plus"></i>
        </div>
        <div class="activity-content">
          <p>${studentAdd.message}</p>
          <span>${timeAgo(studentAdd.time)}</span>
        </div>
      </div>
    `;
  }

  if (studentDelete) {
    container.innerHTML += `
      <div class="activity-item">
        <div class="activity-icon activity-red">
          <i class="fa-solid fa-trash"></i>
        </div>
        <div class="activity-content">
          <p>${studentDelete.message}</p>
          <span>${timeAgo(studentDelete.time)}</span>
        </div>
      </div>
    `;
  }

  // ================= TEACHERS =================
  if (teacherAdd || teacherDelete) {
    container.innerHTML += `<h4>Teachers</h4>`;
  }

  if (teacherAdd) {
    container.innerHTML += `
      <div class="activity-item">
        <div class="activity-icon activity-green">
          <i class="fa-solid fa-chalkboard-user"></i>
        </div>
        <div class="activity-content">
          <p>${teacherAdd.message}</p>
          <span>${timeAgo(teacherAdd.time)}</span>
        </div>
      </div>
    `;
  }

  if (teacherDelete) {
    container.innerHTML += `
      <div class="activity-item">
        <div class="activity-icon activity-red">
          <i class="fa-solid fa-trash"></i>
        </div>
        <div class="activity-content">
          <p>${teacherDelete.message}</p>
          <span>${timeAgo(teacherDelete.time)}</span>
        </div>
      </div>
    `;
  }

  // ================= BOOKS =================
  if (bookAdd || bookDelete) {
    container.innerHTML += `<h4>Books</h4>`;
  }

  if (bookAdd) {
    container.innerHTML += `
      <div class="activity-item">
        <div class="activity-icon activity-green">
          <i class="fa-solid fa-circle-plus"></i>
        </div>
        <div class="activity-content">
          <p>${bookAdd.message}</p>
          <span>${timeAgo(bookAdd.time)}</span>
        </div>
      </div>
    `;
  }

  if (bookDelete) {
    container.innerHTML += `
      <div class="activity-item">
        <div class="activity-icon activity-red">
          <i class="fa-solid fa-trash"></i>
        </div>
        <div class="activity-content">
          <p>${bookDelete.message}</p>
          <span>${timeAgo(bookDelete.time)}</span>
        </div>
      </div>
    `;
  }
}
const DASHBOARD = {
  getStudents() {
    return JSON.parse(localStorage.getItem('students') || '[]');
  },
  renderStudentDistribution() {
    const students = this.getStudents();

    const male = students.filter((s) => s.gender === 'Male').length;
    const female = students.filter((s) => s.gender === 'Female').length;

    const container = document.getElementById('student-distribution-chart');
    if (!container) return;

    container.innerHTML = `
    <div class="chart-wrapper">
      <h3>Student Distribution</h3>

      <div class="performance-chart">
        
        <div class="grade-row">
          <div class="grade-label">Male</div>
          <div class="grade-bar-wrapper">
            <div class="grade-bar" style="width:${students.length ? (male / students.length) * 100 : 0}%; background:#3b82f6;"></div>
          </div>
          <div class="grade-count">${male}</div>
        </div>

        <div class="grade-row">
          <div class="grade-label">Female</div>
          <div class="grade-bar-wrapper">
            <div class="grade-bar" style="width:${students.length ? (female / students.length) * 100 : 0}%; background:#ec4899;"></div>
          </div>
          <div class="grade-count">${female}</div>
        </div>

      </div>
    </div>
  `;
  },
  metrics: {},
  // ==========================================
  // LOAD EVENTS DATA
  // ==========================================

  async loadEventData() {
    try {
      const res = await databases.listDocuments(databaseID, 'events');

      this.metrics.totalEvents = res.documents.length;
    } catch (err) {
      console.error(err);

      this.metrics.totalEvents = 0;
    }
  },
  async loadExamData() {
    try {
      const res = await databases.listDocuments(databaseID, 'exams');

      this.metrics.totalExams = res.documents.length;
    } catch (err) {
      console.error(err);
      this.metrics.totalExams = 0;
    }
  },
  async loadBookData() {
    try {
      const res = await databases.listDocuments(databaseID, 'books');

      this.metrics.totalBooks = res.documents.length;

      this.metrics.availableBooks = res.documents.filter(
        (b) => b.availability === 'Available',
      ).length;

      this.metrics.borrowedBooks = res.documents.filter(
        (b) => b.availability === 'Borrowed',
      ).length;
    } catch (err) {
      console.error(err);
      this.metrics.totalBooks = 0;
      this.metrics.availableBooks = 0;
      this.metrics.borrowedBooks = 0;
    }
  },
  async loadStudentData() {
    try {
      const res = await databases.listDocuments(
        databaseID,
        'usertable', // ⚠️ CHANGE THIS IF YOUR COLLECTION ID IS DIFFERENT
      );

      console.log('Appwrite Students:', res.documents); // DEBUG

      this.metrics.totalStudents = res.documents.length;
    } catch (err) {
      console.error('Appwrite Error:', err);
      this.metrics.totalStudents = 0;
    }
  },

  async init() {
    await this.loadStudentData();
    await this.loadTeacherData();
    await this.loadBookData();
    await this.loadExamData(); // <-- add this
    await this.loadEventData();

    this.renderMetricsCards();
    this.renderQuickActions();
    this.renderStudentDistribution();

    renderRecentActivities();
  },

  async loadTeacherData() {
    try {
      const res = await databases.listDocuments(databaseID, 'teachers');

      this.metrics.totalTeachers = res.documents.length;
    } catch (err) {
      console.error(err);
      this.metrics.totalTeachers = 0;
    }
  },
  renderMetricsCards() {
    const container = document.getElementById('metrics-container');
    if (!container) return;

    container.innerHTML = `


        <!-- STUDENTS -->

        <div class="metric-card metric-blue">

            <div class="metric-icon">

                <i class="fa-solid fa-user-graduate"></i>

            </div>

            <div>
                <h2>${this.metrics.totalStudents}</h2>
                <p>Total Students</p>
            </div>

        </div>





        <!-- TEACHERS -->

        <div class="metric-card metric-purple">

            <div class="metric-icon">

                <i class="fa-solid fa-chalkboard-user"></i>

            </div>

            <div>
                <h2>${this.metrics.totalTeachers}</h2>
                <p>Total Teachers</p>
            </div>

        </div>





        <!-- BOOKS -->

        <div class="metric-card metric-orange">

            <div class="metric-icon">

                <i class="fa-solid fa-book"></i>

            </div>


            <div>
                <h2>${this.metrics.totalBooks}</h2>
                <p>Total Books</p>
            </div>

        </div>







        <!-- EXAMS -->

        <div class="metric-card metric-red">

            <div class="metric-icon">

                <i class="fa-solid fa-file-pen"></i>

            </div>


            <div>
                <h2>${this.metrics.totalExams}</h2>
                <p>Total Exams</p>
            </div>

        </div>







        <!-- EVENTS -->

        <div class="metric-card metric-indigo">

            <div class="metric-icon">

                <i class="fa-solid fa-calendar-days"></i>

            </div>


            <div>
                <h2>${this.metrics.totalEvents}</h2>
                <p>Total Events</p>
            </div>

        </div>


    `;
  },
  renderQuickActions() {
    const el = document.getElementById('quick-actions');
    if (!el) return;

    el.innerHTML = `
    <a class="quick-action quick-action-blue" href="Student.html">
      <i class="fa-solid fa-user-graduate"></i>
      Add Student
    </a>

    <a class="quick-action quick-action-green" href="Teacher.html">
      <i class="fa-solid fa-chalkboard-user"></i>
      Add Teacher
    </a>

    <a class="quick-action quick-action-purple" href="Library.html">
      <i class="fa-solid fa-book"></i>
      Library
    </a>

    <a class="quick-action quick-action-orange" href="Exam.html">
      <i class="fa-solid fa-file-pen"></i>
      Exams
    </a>

    <a class="quick-action quick-action-red" href="Events.html">
    <i class="fa-solid fa-calendar-days"></i>
      Events
    </a>

    <a class="quick-action quick-action-setting" href="Setting.html">
      <i class="fa-solid fa-gear"></i>
      Settings
    </a>
  `;
  },
};

(async () => {
    await checkLogin();
    await DASHBOARD.init();
})();
