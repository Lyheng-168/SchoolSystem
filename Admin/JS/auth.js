import {
    account,
    databases,
    databaseID,
    ID
}
from "./appwriteConfig.js";

const USER_COLLECTION_ID = "users";

const registerForm = document.getElementById("registerForm");
const loginForm = document.getElementById("loginForm");
const phoneInput = document.getElementById("phone");
const phoneError = document.getElementById("phoneError");

if (phoneInput) {
    phoneInput.addEventListener("input", function () {

        const value = phoneInput.value;

        // check if contains letters or symbols
        if (/[^0-9]/.test(value)) {
            phoneError.textContent = "Only numbers are allowed (0-9)";
        } else {
            phoneError.textContent = "";
        }

    });
}
window.addEventListener("load", () => {
    if(loginForm){
        loginForm.reset();
    }
    if(registerForm){
        registerForm.reset();
    }
});

if(registerForm){

    registerForm.addEventListener("submit", registerUser);

}

if(loginForm){

    loginForm.addEventListener("submit", loginUser);

}

async function registerUser(e){

    e.preventDefault();

    const name =
    document.getElementById("name").value.trim();

    const email =
    document.getElementById("email").value.trim();

    const phone =
    document.getElementById("phone").value.trim();
   if (!/^\d{8,15}$/.test(phone)) {
    phoneError.textContent = "Phone must be 8–15 digits (numbers only)";
    phoneInput.focus();
    return;
} else {
    phoneError.textContent = "";
}

    const password =
    document.getElementById("password").value;

    const confirmPassword =
    document.getElementById("confirmPassword").value;

    if(password !== confirmPassword){

        alert("Passwords do not match");
        return;

    }

    try{

        const user = await account.create(
            ID.unique(),
            email,
            password,
            name
        );

        await databases.createDocument(
            databaseID,
            USER_COLLECTION_ID,
            ID.unique(),
            {
                name,
                email,
                phone,
            }
        );

     alert("Account created successfully!");

// Clear all input fields
registerForm.reset();

document.getElementById("password").type = "password";
document.getElementById("confirmPassword").type = "password";

// Wait 1 second before redirecting
setTimeout(() => {
    window.location.href = "indexLogin.html";
}, 1000);

    }
catch (error) {

    console.log(error);

    // Default message
    let message = "Something went wrong. Please try again.";

    // Appwrite duplicate error
    if (
        error.message.includes("already exists") ||
        error.type === "user_already_exists"
    ) {
        message = "This email or account already exists.";
    }

    // Show friendly message
    alert(message);
}

}

async function loginUser(e) {
    e.preventDefault();

    const email = document.getElementById("loginEmail").value.trim();
    const password = document.getElementById("loginPassword").value;

    try {

        await account.createEmailSession(email, password);

        alert("Login successful!");

        window.location.href = "index.html";

    } catch (error) {

    console.log(error);

    let message = "Login failed. Please try again.";

    // Wrong email or password (Appwrite standard error)
    if (
        error.message.includes("Invalid credentials") ||
        error.message.includes("invalid credentials")
    ) {
        message = "Wrong email or password.";
    }

    // User not found case
    if (
        error.message.includes("User not found") ||
        error.message.includes("user not found")
    ) {
        message = "Account not found. Please register first.";
    }

    alert(message);
}
}