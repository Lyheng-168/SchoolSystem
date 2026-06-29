import { databases, databaseID, ID } from "./appwriteConfig.js";
const collectionID = "books";

const form = document.getElementById("book-form");
const modal = document.getElementById("book-modal");


const tbody = document.getElementById("booksTableBody");
const searchInput = document.getElementById("bookSearch");
const filterAvailability = document.getElementById("filterAvailability");
filterAvailability?.addEventListener("change", applyFilters);

const totalBooks = document.getElementById("statTotalBooks");
const availableBooks = document.getElementById("statAvailable");
const borrowedBooks = document.getElementById("statBorrowed");
const categories = document.getElementById("statCategories");

let books = [];
async function reSequenceBookIds() {

    const res = await databases.listDocuments(databaseID, collectionID);

    const sorted = res.documents.sort((a, b) => {
        return a.bookId.localeCompare(b.bookId);
    });

    for (let i = 0; i < sorted.length; i++) {

        const newId = "BK" + String(i + 1).padStart(3, "0");

        await databases.updateDocument(
            databaseID,
            collectionID,
            sorted[i].$id,
            {
                bookId: newId
            }
        );
    }

    await loadBooks(); // refresh UI
}
function generateBookId() {

    if (books.length === 0) return "BK001";

    const numbers = books.map(b =>
        parseInt(b.bookId.replace("BK", ""))
    );

    const max = Math.max(...numbers);

    return "BK" + String(max + 1).padStart(3, "0");
}
// Close modal when clicking outside
modal.addEventListener("click", (e) => {

    if (e.target === modal) {

        closeBookModal();

    }

});
async function loadBooks() {
    try {
        const res = await databases.listDocuments(databaseID, collectionID);

        books = res.documents.map((book, index) => ({
            ...book,
            displayId: index + 1
        }));

        applyFilters();
        updateSummary();
    } catch (err) {
        console.error(err);
    }
}
function renderBooks(data) {

    tbody.innerHTML = "";

    if (data.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="6">No books found.</td>
            </tr>
        `;
        return;
    }

    data.forEach(book => {

        tbody.innerHTML += `
            <tr>
                <td>${book.bookId}</td>
                <td>${book.title}</td>
                <td>${book.author}</td>
                <td>${book.category}</td>

                <td>
                    ${
                        book.availability === "Available"
                        ? '<span class="badge badge-available">Available</span>'
                        : '<span class="badge badge-borrowed">Borrowed</span>'
                    }
                </td>

                <td class="action-cell">

    <button class="btn-icon edit-btn" onclick="editBook('${book.$id}')">
        <i class="fa-solid fa-pen"></i>
    </button>

    <button class="btn-icon delete-btn" onclick="deleteBook('${book.$id}')">
        <i class="fa-solid fa-trash"></i>
    </button>

   <button class="btn-icon toggle-btn" onclick="toggleAvailability('${book.$id}', '${book.availability}')">
    ${book.availability === "Available" ? "Borrow" : "Return"}
</button>

</td>
            </tr>
        `;

    });

}
// =================== Update Summary ================
function updateSummary() {

    totalBooks.innerText = books.length;

    availableBooks.innerText =
        books.filter(book => book.availability === "Available").length;

    borrowedBooks.innerText =
        books.filter(book => book.availability === "Borrowed").length;

    categories.innerText =
        [...new Set(books.map(book => book.category))].length;

}

function applyFilters() {

    const keyword = (searchInput?.value || "").toLowerCase();
    const status = filterAvailability.value;

    let filtered = books;

    if (status !== "all") {
        filtered = filtered.filter(book =>
            book.availability === status
        );
    }

    filtered = filtered.filter(book =>
        book.bookId.toLowerCase().includes(keyword) ||
        book.title.toLowerCase().includes(keyword) ||
        book.author.toLowerCase().includes(keyword) ||
        book.category.toLowerCase().includes(keyword)
    );

    renderBooks(filtered);

    // ✅ ADD THIS
    updateSummary();
}

// ================= Search Books ===========
searchInput?.addEventListener("input", applyFilters);

// ================= Add Book =================
form.addEventListener("submit", async (e) => {

   e.preventDefault();

const documentId = document.getElementById("book-document-id").value;
const newBookId = generateBookId();

try {

    // ================= EDIT =================
    if (documentId) {

        await databases.updateDocument(
            databaseID,
            collectionID,
            documentId,
            {
                title: document.getElementById("book-title").value.trim(),
                author: document.getElementById("book-author").value.trim(),
                category: document.getElementById("book-category").value,
                availability: document.getElementById("book-availability").value
            }
        );

    }
    // ================= ADD =================
    else {

        await databases.createDocument(
            databaseID,
            collectionID,
            ID.unique(),
            {
                bookId: newBookId,
                title: document.getElementById("book-title").value.trim(),
                author: document.getElementById("book-author").value.trim(),
                category: document.getElementById("book-category").value,
                availability: document.getElementById("book-availability").value
            }
        );
       localStorage.setItem("lastBookAddActivity", JSON.stringify({
  message: `Added book: ${document.getElementById("book-title").value}`,
  time: new Date().toISOString()
}));
    }

    form.reset();
    document.getElementById("book-document-id").value = "";

    closeBookModal();
    await loadBooks();

} catch (error) {
    console.error(error);
    alert(error.message);
}

});



loadBooks();



window.deleteBook = async function (id) {
    if (!confirm("Are you sure you want to delete this book?")) return;
    
    try {
        
        const book = books.find(b => b.$id === id);
        await databases.deleteDocument(
            databaseID,
            collectionID,
            id
        );
        
        localStorage.setItem("lastBookDeleteActivity", JSON.stringify({
            message: `Deleted book: ${book?.title || "Unknown"}`,
            time: new Date().toISOString()
        }));
        await reSequenceBookIds();
      
        await loadBooks();

    } catch (err) {
        console.error(err);
        alert(err.message);
    }
};

// ================= EDIT BOOK =================
window.editBook = async function (id) {

    const book = await databases.getDocument(
        databaseID,
        collectionID,
        id
    );

    openBookModal();

    document.getElementById("book-document-id").value = book.$id;

    document.getElementById("book-title").value = book.title;
    document.getElementById("book-author").value = book.author;
    document.getElementById("book-category").value = book.category;
    document.getElementById("book-availability").value = book.availability;
};

// ================= TOGGLE AVAILABILITY =================
window.toggleAvailability = async function (id, currentStatus) {

    try {

        const newStatus = currentStatus === "Available"
            ? "Borrowed"
            : "Available";

        await databases.updateDocument(
            databaseID,
            collectionID,
            id,
            {
                availability: newStatus
            }
        );

        await loadBooks();

    } catch (err) {
        console.error(err);
        alert(err.message);
    }
};