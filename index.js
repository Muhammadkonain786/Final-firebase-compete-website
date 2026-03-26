// --- Firebase Configuration ---
const firebaseConfig = {
    apiKey: "AIzaSyAo8uBDjLkm9Qi6x1rrTC0o4NffEdJrXso",
    authDomain: "royalfeast-restaurant.firebaseapp.com",
    databaseURL: "https://royalfeast-restaurant-default-rtdb.firebaseio.com",
    projectId: "royalfeast-restaurant",
    storageBucket: "royalfeast-restaurant.firebasestorage.app",
    messagingSenderId: "397260960621",
    appId: "1:397260960621:web:d031c5b0269899d003e064"
};

firebase.initializeApp(firebaseConfig);
const database = firebase.database();
const auth = firebase.auth();
const googleProvider = new firebase.auth.GoogleAuthProvider();

// ==========================================
// 1. NEW: Real-time Menu Loader (Dashboard Connection)
// ==========================================
const menuDisplay = document.getElementById('menuDisplay');

if (menuDisplay) {
    database.ref('products').on('value', (snapshot) => {
        const products = snapshot.val();
        menuDisplay.innerHTML = ""; // Purana data clear karein

        if (products) {
            Object.keys(products).forEach((key) => {
                const p = products[key];
                
                const card = `
                    <div class="menu-card">
                        <img src="${p.image}" alt="${p.name}" onerror="this.src='https://via.placeholder.com/300x200?text=Dish+Image'">
                        <div class="card-info">
                            <h3>${p.name}</h3>
                            <p>Freshly prepared premium dish.</p>
                            <span class="price">Rs. ${p.price}</span>
                            <button class="add-to-cart-btn" onclick="addToCart('${p.name}')">Add to Cart</button>
                        </div>
                    </div>
                `;
                menuDisplay.innerHTML += card;
            });
        } else {
            menuDisplay.innerHTML = "<p style='text-align:center; width:100%; color:#888;'>No items available in the menu yet.</p>";
        }
    });
}

// ==========================================
// 2. Auth State Observer
// ==========================================
auth.onAuthStateChanged((user) => {
    const loginBtn = document.getElementById('loginBtn');
    const signupBtn = document.getElementById('signupBtn');
    const logoutBtn = document.getElementById('logoutBtn');

    if (user) {
        if(loginBtn) loginBtn.style.display = "none";
        if(signupBtn) signupBtn.style.display = "none";
        if(logoutBtn) logoutBtn.style.display = "block";
    } else {
        if(loginBtn) loginBtn.style.display = "block";
        if(signupBtn) signupBtn.style.display = "block";
        if(logoutBtn) logoutBtn.style.display = "none";
    }
});

// ==========================================
// 3. Modal Logic
// ==========================================
const authModal = document.getElementById('authModal');
let isSignUp = false;

window.openAuth = function(type) {
    if(!authModal) return;
    authModal.style.display = "block";
    isSignUp = (type === 'signup');
    
    document.getElementById('authEmail').value = "";
    document.getElementById('authPassword').value = "";

    const modalTitle = document.getElementById('modalTitle');
    const submitBtn = document.getElementById('authSubmitBtn');
    const toggleText = document.getElementById('toggleText');

    if (isSignUp) {
        modalTitle.innerText = "Sign Up";
        submitBtn.innerText = "Create Account";
        toggleText.innerHTML = `Already have an account? <span onclick="toggleAuth()" style="color:#c5a059; cursor:pointer;">Login</span>`;
    } else {
        modalTitle.innerText = "Login";
        submitBtn.innerText = "Login";
        toggleText.innerHTML = `Don't have an account? <span onclick="toggleAuth()" style="color:#c5a059; cursor:pointer;">Sign Up</span>`;
    }
}

window.closeModal = function() { if(authModal) authModal.style.display = "none"; }

window.toggleAuth = function() {
    isSignUp = !isSignUp;
    openAuth(isSignUp ? 'signup' : 'login');
}

// ==========================================
// 4. Login/Logout Functions
// ==========================================
window.loginWithGoogle = function() {
    auth.signInWithPopup(googleProvider)
        .then(() => {
            alert("Google Login Successful!");
            closeModal();
        })
        .catch(err => alert(err.message));
}

window.handleLogout = function() {
    auth.signOut().then(() => alert("Logged Out Successfully!"));
}

const authForm = document.getElementById('authForm');
if(authForm) {
    authForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const email = document.getElementById('authEmail').value;
        const password = document.getElementById('authPassword').value;

        if (isSignUp) {
            auth.createUserWithEmailAndPassword(email, password)
                .then(() => { alert("Account Created!"); closeModal(); })
                .catch(err => alert(err.message));
        } else {
            auth.signInWithEmailAndPassword(email, password)
                .then(() => { alert("Welcome Back!"); closeModal(); })
                .catch(err => alert(err.message));
        }
    });
}

// ==========================================
// 5. Cart & Booking Logic
// ==========================================
let cartCount = 0;
window.addToCart = function(itemName) {
    if (auth.currentUser) {
        cartCount++;
        const cartBadge = document.getElementById('cart-count');
        if(cartBadge) cartBadge.innerText = cartCount;
        alert(`${itemName} added to selection!`);
    } else {
        alert("Pehla signup karian please!");
        openAuth('signup');
    }
}

const reservationForm = document.getElementById('reservationForm');
if (reservationForm) {
    reservationForm.addEventListener('submit', (e) => {
        e.preventDefault();
        database.ref('bookings').push({
            name: document.getElementById('custName').value,
            email: document.getElementById('custEmail').value,
            date: document.getElementById('bookDate').value,
            time: document.getElementById('bookTime').value,
            guests: document.getElementById('guests').value,
            timestamp: Date.now()
        }).then(() => {
            alert("Booking Saved! Hum apse jald rabta karenge.");
            reservationForm.reset();
        }).catch(err => alert("Error saving booking: " + err.message));
    });
}