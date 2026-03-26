// --- 1. Firebase Configuration ---
const firebaseConfig = {
    apiKey: "AIzaSyAo8uBDjLkm9Qi6x1rrTC0o4NffEdJrXso",
    authDomain: "royalfeast-restaurant.firebaseapp.com",
    databaseURL: "https://royalfeast-restaurant-default-rtdb.firebaseio.com",
    projectId: "royalfeast-restaurant",
    storageBucket: "royalfeast-restaurant.firebasestorage.app",
    messagingSenderId: "397260960621",
    appId: "1:397260960621:web:d031c5b0269899d003e064"
};

// Initialize Firebase
firebase.initializeApp(firebaseConfig);
const database = firebase.database();

// --- 2. Password Check Logic ---
const ADMIN_PASS = "123"; 

window.checkAdminPassword = function() {
    const input = document.getElementById('adminPassInput').value;
    const error = document.getElementById('loginError');
    const overlay = document.getElementById('adminLoginOverlay');
    const dashboard = document.getElementById('mainDashboard');

    if (input === ADMIN_PASS) {
        overlay.style.display = "none";
        dashboard.style.display = "block";
        loadRealtimeData(); // Bookings load karega
        loadAdminMenu();    // Products manage karne ke liye load karega
    } else {
        error.style.display = "block";
        document.getElementById('adminPassInput').value = "";
    }
}

// --- 3. Load Bookings from Firebase ---
function loadRealtimeData() {
    const bookingsRef = database.ref('bookings');

    bookingsRef.on('value', (snapshot) => {
        const data = snapshot.val();
        const tableBody = document.getElementById('adminTableBody');
        const countLabel = document.getElementById('bookingCount');
        
        tableBody.innerHTML = ""; 
        let count = 0;

        if (data) {
            Object.keys(data).forEach((key) => {
                count++;
                const booking = data[key];
                
                const row = `
                    <tr>
                        <td>
                            <strong>${booking.name}</strong><br>
                            <small style="color: #888;">${booking.email}</small>
                        </td>
                        <td>${booking.date} at ${booking.time}</td>
                        <td>${booking.guests} Persons</td>
                        <td>
                            <button class="del-btn" onclick="deleteRecord('${key}')">Delete</button>
                        </td>
                    </tr>
                `;
                tableBody.innerHTML += row;
            });
        }
        countLabel.innerText = count;
    });
}

// --- 4. NEW: Load Products for Management (Small Cards) ---
function loadAdminMenu() {
    const menuRef = database.ref('products');

    menuRef.on('value', (snapshot) => {
        const data = snapshot.val();
        const adminMenuDisplay = document.getElementById('adminMenuDisplay');
        
        if(!adminMenuDisplay) return;
        adminMenuDisplay.innerHTML = ""; 

        if (data) {
            Object.keys(data).forEach((key) => {
                const product = data[key];
                
                const miniCard = `
                    <div style="background: white; padding: 10px; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.05); text-align: center; border: 1px solid #eee;">
                        <img src="${product.image}" style="width: 100%; height: 100px; object-fit: cover; border-radius: 5px;" onerror="this.src='https://via.placeholder.com/150'">
                        <h4 style="margin: 8px 0 2px 0; font-size: 14px; color: #333;">${product.name}</h4>
                        <p style="font-size: 13px; color: #c5a059; font-weight: 600; margin-bottom: 8px;">Rs. ${product.price}</p>
                        <button onclick="deleteProduct('${key}')" style="background: #ff4757; color: white; border: none; padding: 6px; border-radius: 4px; cursor: pointer; font-size: 11px; width: 100%;">
                            Remove Item
                        </button>
                    </div>
                `;
                adminMenuDisplay.innerHTML += miniCard;
            });
        } else {
            adminMenuDisplay.innerHTML = "<p style='color:#888; grid-column: 1/-1; text-align: center;'>No products found in menu.</p>";
        }
    });
}

// --- 5. Add New Product Logic ---
window.addNewProduct = function() {
    const name = document.getElementById('itemName').value;
    const price = document.getElementById('itemPrice').value;
    const img = document.getElementById('itemImg').value;

    if (name && price && img) {
        database.ref('products').push({
            name: name,
            price: price,
            image: img
        }).then(() => {
            alert("Product Added Successfully!");
            document.getElementById('itemName').value = "";
            document.getElementById('itemPrice').value = "";
            document.getElementById('itemImg').value = "";
        }).catch(err => alert("Error adding product: " + err.message));
    } else {
        alert("Bhai, please saari fields fill karein!");
    }
}

// --- 6. Delete Functions ---

// Product Delete Karne Ke Liye
window.deleteProduct = (id) => {
    if (confirm("Kya aap waqai ye item menu se hatana chahte hain?")) {
        database.ref('products/' + id).remove()
            .then(() => { alert("Product deleted!"); })
            .catch((err) => { alert("Error: " + err.message); });
    }
}

// Booking Delete Karne Ke Liye
window.deleteRecord = (id) => {
    if (confirm("Are you sure you want to delete this booking?")) {
        database.ref('bookings/' + id).remove()
            .then(() => { alert("Record deleted successfully."); })
            .catch((err) => { alert("Error: " + err.message); });
    }
}