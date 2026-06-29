import { databases, databaseID, storage, storageID } from './appwriteConfig.js';

const collectionID = 'teachers';

const params = new URLSearchParams(window.location.search);
const id = params.get('id');

async function loadTeacher() {
  const teacher = await databases.getDocument(databaseID, collectionID, id);

  document.getElementById('teacher-name').innerText = teacher.teacherName;
  document.getElementById('teacher-email').innerText = teacher.email;
  document.getElementById('teacher-subject').innerText = teacher.subject;
  document.getElementById('teacher-phone').innerText = teacher.phone;

  // ✅ FIXED LINE
  document.getElementById('teacher-grade').innerText = teacher.grade;

  document.getElementById('teacher-created').innerText =
    new Date(teacher.$createdAt).toLocaleDateString();

  let imageUrl =
    'https://ui-avatars.com/api/?name=' +
    encodeURIComponent(teacher.teacherName);

  if (teacher.profileImage) {
    imageUrl = storage.getFileView(storageID, teacher.profileImage);
  }

  document.getElementById('teacher-photo').src = imageUrl;
}

loadTeacher();
