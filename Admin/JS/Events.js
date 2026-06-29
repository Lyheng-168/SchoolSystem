// ==========================================
// EVENTS MANAGEMENT SYSTEM
// APPWRITE CRUD
// ==========================================

import { databases, databaseID, Query, ID } from './appwriteConfig.js';

// Your Appwrite Collection ID
const COLLECTION_ID = 'events';

let events = [];
let editingID = null;

// ==========================================
// LOAD EVENTS
// ==========================================

async function loadEvents() {
  try {
    const response = await databases.listDocuments(databaseID, COLLECTION_ID, [
      Query.orderDesc('$createdAt'),
    ]);

    events = response.documents;

    displayEvents(events);

    updateStatistics();
  } catch (error) {
    console.log('Load Events Error:', error);
  }
}

// ==========================================
// DISPLAY TABLE
// ==========================================

function displayEvents(data) {
  const table = document.getElementById('event-table-body');

  table.innerHTML = '';

  data.forEach((event, index) => {
    const status = getEventStatus(event.eventDate);

    table.innerHTML += `
        <tr>
            <td>
                ${index + 1}
            </td>
            <td>
                ${event.eventName}
            </td>
            <td>
                ${event.category}
            </td>
            <td>
                ${event.eventDate}
            </td>
            <td>

    ${formatTime(event.startTime)}
    -
    ${formatTime(event.endTime)}

</td>
            <td>
                ${event.location}
            </td>
         <td>
                <span class="status status-${status.toLowerCase()}">
                    ${status}
               </span>
            </td>
           <td class="action-buttons">
    <button
    class="btn-edit"
    onclick="editEvent('${event.$id}')">
        <i class="fa-solid fa-pen"></i>
        Edit
    </button>
    <button
    class="btn-delete"
    onclick="deleteEvent('${event.$id}')">
   <i class="fa-solid fa-trash"></i>
        Delete
    </button>
</td>
        </tr>
        `;
  });
}

// ==========================================
// AUTO STATUS
// ==========================================

function getEventStatus(date) {
  const today = new Date().toISOString().split('T')[0];

  if (date === today) {
    return 'Today';
  }

  if (date > today) {
    return 'Upcoming';
  }

  return 'Completed';
}

// ==========================================
// TIME FORMAT (24H TO 12H AM/PM)
// ==========================================

function formatTime(time) {
  if (!time) return '';

  let [hour, minute] = time.split(':');

  hour = parseInt(hour);

  let period = hour >= 12 ? 'PM' : 'AM';

  hour = hour % 12 || 12;

  return `${hour}:${minute} ${period}`;
}
// ==========================================
// UPDATE CARDS
// ==========================================

function updateStatistics() {
  document.getElementById('total-events').innerText = events.length;

  document.getElementById('upcoming-events').innerText = events.filter(
    (e) => getEventStatus(e.eventDate) === 'Upcoming',
  ).length;

  document.getElementById('today-events').innerText = events.filter(
    (e) => getEventStatus(e.eventDate) === 'Today',
  ).length;

  document.getElementById('completed-events').innerText = events.filter(
    (e) => getEventStatus(e.eventDate) === 'Completed',
  ).length;
}

// ==========================================
// OPEN MODAL
// ==========================================

window.openModal = function () {
  document.getElementById('event-modal').classList.add('show');
};
// ==========================================
// CLOSE MODAL
// ==========================================

window.closeModal = function () {
  document.getElementById('event-modal').classList.remove('show');

  document.getElementById('event-form').reset();

  editingID = null;

  document.getElementById('modal-title').innerText = 'Add Event';
};

// ==========================================
// ADD EVENT
// ==========================================

document.getElementById('event-form').addEventListener('submit', async (e) => {
  e.preventDefault();

  const eventData = {
    eventName: document.getElementById('event-name').value,

    category: document.getElementById('event-category').value,

    eventDate: document.getElementById('event-date').value,

    startTime: document.getElementById('start-time').value,

    endTime: document.getElementById('end-time').value,

    location: document.getElementById('event-location').value,

    organizer: document.getElementById('event-organizer').value,

    description: document.getElementById('event-description').value,
  };

  try {
    // UPDATE MODE

    if (editingID) {
      await databases.updateDocument(
        databaseID,

        COLLECTION_ID,

        editingID,

        eventData,
      );

      editingID = null;
    }

    // CREATE MODE
    else {
      await databases.createDocument(
        databaseID,

        COLLECTION_ID,

        ID.unique(),

        eventData,
      );
    }

    closeModal();

    loadEvents();
  } catch (error) {
    console.log('Save Error:', error);
  }
});

// ==========================================
// DELETE EVENT
// ==========================================

window.deleteEvent = async function (id) {
  const confirmDelete = confirm('Are you sure you want to delete this event?');

  if (!confirmDelete) return;

  try {
    await databases.deleteDocument(
      databaseID,

      COLLECTION_ID,

      id,
    );

    loadEvents();
  } catch (error) {
    console.log('Delete Error:', error);
  }
};

// ==========================================
// EDIT EVENT
// ==========================================

window.editEvent = function (id) {
  const event = events.find((e) => e.$id === id);

  if (!event) return;

  editingID = id;

  document.getElementById('modal-title').innerText = 'Edit Event';

  openModal();

  document.getElementById('event-name').value = event.eventName;

  document.getElementById('event-category').value = event.category;

  document.getElementById('event-date').value = event.eventDate;

  document.getElementById('start-time').value = event.startTime;

  document.getElementById('end-time').value = event.endTime;

  document.getElementById('event-location').value = event.location;

  document.getElementById('event-organizer').value = event.organizer;

  document.getElementById('event-description').value = event.description;
};

// ==========================================
// SEARCH
// ==========================================

document.getElementById('event-search').addEventListener('input', (e) => {
  const keyword = e.target.value.toLowerCase();

  const result = events.filter(
    (event) =>
      event.eventName.toLowerCase().includes(keyword) ||
      event.category.toLowerCase().includes(keyword) ||
      event.location.toLowerCase().includes(keyword),
  );

  displayEvents(result);
});

// ==========================================
// FILTER
// ==========================================

document.querySelectorAll('.filter-btn').forEach((button) => {
  button.addEventListener('click', () => {
    document
      .querySelectorAll('.filter-btn')
      .forEach((btn) => btn.classList.remove('active'));

    button.classList.add('active');

    const filter = button.dataset.filter;

    if (filter === 'all') {
      displayEvents(events);

      return;
    }

    const filtered = events.filter(
      (event) => getEventStatus(event.eventDate) === filter,
    );

    displayEvents(filtered);
  });
});

// ==========================================
// START SYSTEM
// ==========================================

loadEvents();
