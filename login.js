document.addEventListener("DOMContentLoaded", () => {
    const loginForm = document.getElementById("loginForm");
    const emailInput = document.getElementById("email");
    const passwordInput = document.getElementById("password");
    const nameInput = document.getElementById("name");

    if (loginForm) {
        loginForm.addEventListener("submit", (e) => {
            e.preventDefault();

            const email = emailInput.value.trim();
            const password = passwordInput.value.trim();
            const name = nameInput.value.trim();

            console.log("Login attempt with:", { email, password, name });

            // Validation
            if (!email || !password || !name) {
                alert("Please fill all fields!");
                return;
            }

            if (email.length < 5) {
                alert("Please enter a valid email!");
                return;
            }

            if (password.length < 6) {
                alert("Password must be at least 6 characters!");
                return;
            }

            // Get initials from name
            const initials = name
                .split(" ")
                .map(word => word[0])
                .join("")
                .toUpperCase()
                .slice(0, 2);

            // Get role from email domain or default
            const emailDomain = email.split("@")[1].toLowerCase();
            let userRole = "Employee";
            
            if (emailDomain.includes("capregsoft")) {
                userRole = "HR Manager";
            } else if (emailDomain.includes("admin")) {
                userRole = "Administrator";
            }

            // Save to localStorage - CRITICAL KEYS
            localStorage.setItem("userName", name);
            localStorage.setItem("userEmail", email);
            localStorage.setItem("userRole", userRole);
            localStorage.setItem("userInitials", initials);
            localStorage.setItem("isLoggedIn", "true");
            localStorage.setItem("activeUserName", name);

            console.log("Login data saved to localStorage:", {
                userName: name,
                userEmail: email,
                userRole: userRole,
                userInitials: initials,
                isLoggedIn: "true"
            });

            // Small delay to ensure localStorage is saved
            setTimeout(() => {
                window.location.href = "index.html";
            }, 300);
        });
    }

    // Pre-fill for testing (comment out in production)
    if (emailInput && passwordInput && nameInput) {
        emailInput.value = "shahzaib@capregsoft.com";
        passwordInput.value = "password123";
        nameInput.value = "Shahzaib Khan";
    }
});