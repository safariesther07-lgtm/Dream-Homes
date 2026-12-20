// SUPABASE CONNECTION

const SUPABASE_URL = "https://lshhyldmydatxgmwykra.supabase.co";

const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_mEPwf7ZrggYqRazLFheXhg_KUJD2OWc";

const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_PUBLISHABLE_KEY
);

function inquire(apartmentType) {

    const phoneNumber = "254745978415";

    const message = "Hello Mashaka's Rentals! " +
        "I am interested in your " +
        apartmentType +
        " in Zimmerman. " +
        "Kindly share more details about availability and rent.";

    const whatsappLink =
        "https://wa.me/" + phoneNumber +
        "?text=" + encodeURIComponent(message);

    window.open(whatsappLink, "_blank");

}

function goToTop() {
    window.scrollTo({
        top: 0,
        behavior: "smooth"
    });
}

function exploreApartments() {
    document.getElementById("apartments").scrollIntoView({
        behavior: "smooth"
    });
}

function filterApartments() {

    const searchInput = document
        .getElementById("searchInput")
        .value.toLowerCase();

    const selectedType = document
        .getElementById("apartmentFilter")
        .value;

    const apartments = document
        .querySelectorAll(".apartment-card");

    apartments.forEach(function(apartment) {

        const apartmentName = apartment
            .querySelector("h3")
            .textContent.toLowerCase();

        const category = apartment.dataset.category;

        const matchesSearch = apartmentName
            .includes(searchInput);

        const matchesType =
            selectedType === "all" ||
            category === selectedType;

        if (matchesSearch && matchesType) {
            apartment.style.display = "block";
        } else {
            apartment.style.display = "none";
        }

    });

}

function updateProperty() {

    const propertyType =
        document.getElementById("propertyType").value;

    const propertyPrice =
        document.getElementById("propertyPrice").value;

    const propertyStatus =
        document.getElementById("propertyStatus").value;

    if (propertyPrice === "" || Number(propertyPrice) <= 0) {
        alert("Please enter a valid rental price.");
        return;
    }

    // Get previously saved properties
    let properties = JSON.parse(
        localStorage.getItem("mashakaProperties") || "{}"
    );

    // Save the new information
    properties[propertyType] = {
        price: Number(propertyPrice),
        status: propertyStatus
    };

    localStorage.setItem(
        "mashakaProperties",
        JSON.stringify(properties)
    );

    // Update the apartment card
    displayProperty(propertyType, properties[propertyType]);
    updateDashboardOverview();
    

    alert("Apartment details saved successfully!");
}


// Display apartment information
loadSavedProperties();
function displayProperty(type, details) {

    const apartment = document.querySelector(
        '[data-category="' + type + '"]'
    );

    if (!apartment) return;

    apartment.querySelector(".rent").textContent =
        "Rent: KSh " + details.price.toLocaleString("en-KE");

    apartment.querySelector(".availability").textContent =
        "Availability: " + details.status;
}


// Load saved information when the page opens
loadSavedProperties();
updateDashboardOverview();

function loadSavedProperties() {

    const properties = JSON.parse(
        localStorage.getItem("mashakaProperties") || "{}"
    );

    for (const type in properties) {
        displayProperty(type, properties[type]);
    }

}

// Load saved properties when the page opens
loadSavedProperties();
updateDashboardOverview();


async function ownerLogin() {
    const email = document.getElementById("ownerUsername").value.trim();

    const password = document.getElementById("ownerPassword").value;

    const message = document.getElementById("loginMessage");

    message.textContent = "Signing in...";

    try {
        // Sign in using Supabase
        const { data, error } = await supabaseClient.auth.signInWithPassword({
            email: email,
            password: password
        });

        if (error) throw error;

        // Find the owner's role
        const { data: roleData, error: roleError } = await supabaseClient
            .from("owner_roles")
            .select("role")
            .eq("user_id", data.user.id)
            .single();

        if (roleError || !roleData) {
            await supabaseClient.auth.signOut();
            throw new Error("This account has no assigned owner role.");
        }

        // Save the role for dashboard display
        window.currentOwnerRole = roleData.role;

        message.style.color = "green";
        message.textContent = "Login successful!";

        document.getElementById("owner-login").style.display = "none";
        document.getElementById("owner-dashboard").style.display = "block";

        displayHouseImages();

    } catch (error) {
        message.style.color = "red";
        message.textContent = error.message;
    }
}

window.ownerLogout = async function() {
    try {
        const { error } = await supabaseClient.auth.signOut();

        if (error) {
            throw error;
        }

        // Clear the previous owner's role
        window.currentOwnerRole = null;

        // Hide the dashboard
        document.getElementById("owner-dashboard").style.display = "none";

        // Show the login section
        document.getElementById("owner-login").style.display = "flex";

        // Clear login fields
        document.getElementById("ownerUsername").value = "";
        document.getElementById("ownerPassword").value = "";

        document.getElementById("loginMessage").textContent = "";

        // Refresh galleries without admin Delete buttons
        displayHouseImages();

        alert("You have logged out successfully!");

    } catch (error) {
        alert("Logout failed: " + error.message);
    }
};

function updateDashboardOverview() {

    const inventory = JSON.parse(
        localStorage.getItem("mashakaInventory") || "{}"
    );

    let total = 0;
    let occupied = 0;
    let available = 0;
    let income = 0;

    for (const category in inventory) {

        const property = inventory[category];

        total += Number(property.total) || 0;
        occupied += Number(property.occupied) || 0;
        available += Number(property.vacant) || 0;
        income += Number(property.monthlyRent) || 0;
    }

    document.getElementById("totalApartments").textContent = total;

    document.getElementById("availableApartments").textContent =
        available;

    document.getElementById("occupiedApartments").textContent =
        occupied;

    
}




function editApartment(type) {
    document.getElementById("propertyType").value = type;

    const properties = JSON.parse(
        localStorage.getItem("mashakaProperties") || "{}"
    );

    const property = properties[type];

    if (property) {
        document.getElementById("propertyPrice").value = property.price;
        document.getElementById("propertyStatus").value = property.status;
    }

    document.getElementById("propertyType").scrollIntoView({
        behavior: "smooth",
        block: "center"
    });
}

function savePropertyInventory() {

    const categories = [
        {
            name: "Bedsitters",
            total: "bedsitterTotal",
            occupied: "bedsitterOccupied",
            rent: "bedsitterRent"
        },
        {
            name: "One Bedroom",
            total: "oneBedroomTotal",
            occupied: "oneBedroomOccupied",
            rent: "oneBedroomRent"
        },
        {
            name: "Two Bedrooms",
            total: "twoBedroomTotal",
            occupied: "twoBedroomOccupied",
            rent: "twoBedroomRent"
        }
    ];

    let inventory = {};

    for (const category of categories) {

        const total = Number(
            document.getElementById(category.total).value
        );

        const occupied = Number(
            document.getElementById(category.occupied).value
        );

        const rent = Number(
            document.getElementById(category.rent).value
        );

        if (
            document.getElementById(category.total).value === "" ||
            document.getElementById(category.occupied).value === "" ||
            document.getElementById(category.rent).value === ""
        ) {
            alert("Please fill in all property information.");
            return;
        }

        if (
            !Number.isInteger(total) ||
            !Number.isInteger(occupied) ||
            total < 0 ||
            occupied < 0 ||
            occupied > total ||
            !Number.isFinite(rent) ||
            rent <= 0
        ) {
            alert("Please check your numbers. Occupied units cannot exceed total units.");
            return;
        }

        const vacant = total - occupied;
        const monthlyRent = occupied * rent;

        inventory[category.name] = {
            total: total,
            occupied: occupied,
            vacant: vacant,
            rentPerUnit: rent,
            monthlyRent: monthlyRent
        };
    }

    localStorage.setItem(
        "mashakaInventory",
        JSON.stringify(inventory)
    );
    const updateTime = new Date().toLocaleString("en-KE");
    localStorage.setItem("mashakaLastUpdated", updateTime);
    document.getElementById("lastUpdated"). textContent = "Last updated: " + updateTime;
    displayInventory(inventory);
    updateDashboardOverview();

    alert("Property information saved successfully!");

    console.log("Saved inventory:", inventory);
}

function displayInventory(inventory) {

    const categories = [
        {
            name: "Bedsitters",
            prefix: "bedsitter"
        },
        {
            name: "One Bedroom",
            prefix: "oneBedroom"
        },
        {
            name: "Two Bedrooms",
            prefix: "twoBedroom"
        }
    ];

    let combinedIncome = 0;

    categories.forEach(function(category) {

        const details = inventory[category.name];
        const prefix = category.prefix;

        document.getElementById(prefix + "TotalDisplay").textContent =
            details.total;

        document.getElementById(prefix + "OccupiedDisplay").textContent =
            details.occupied;

        document.getElementById(prefix + "VacantDisplay").textContent =
            details.vacant;

        document.getElementById(prefix + "IncomeDisplay").textContent =
            "KSh " + details.monthlyRent.toLocaleString("en-KE");

        combinedIncome += details.monthlyRent;
    });

    document.getElementById("combinedMonthlyIncome").textContent =
        "KSh " + combinedIncome.toLocaleString("en-KE");
}

function loadPropertyInventory() {

    const savedInventory = localStorage.getItem("mashakaInventory");

    if (!savedInventory) return;

    const inventory = JSON.parse(savedInventory);

    // Restore the owner's form inputs
    const fields = [
        ["bedsitterTotal", "Bedsitters", "total"],
        ["bedsitterOccupied", "Bedsitters", "occupied"],
        ["bedsitterRent", "Bedsitters", "rentPerUnit"],

        ["oneBedroomTotal", "One Bedroom", "total"],
        ["oneBedroomOccupied", "One Bedroom", "occupied"],
        ["oneBedroomRent", "One Bedroom", "rentPerUnit"],

        ["twoBedroomTotal", "Two Bedrooms", "total"],
        ["twoBedroomOccupied", "Two Bedrooms", "occupied"],
        ["twoBedroomRent", "Two Bedrooms", "rentPerUnit"]
    ];

    fields.forEach(function(field) {

        document.getElementById(field[0]).value =
            inventory[field[1]][field[2]];

    });

    // Restore the dashboard results
    displayInventory(inventory);
    updateDashboardOverview();
}
function loadLastUpdated() {

    const savedTime = localStorage.getItem("mashakaLastUpdated");

    if (savedTime) {
        document.getElementById("lastUpdated").textContent =
            "Last updated: " + savedTime;
    }
}
loadPropertyInventory();
loadLastUpdated();

async function uploadHouseImages() {
    const files = document.getElementById("houseImages").files;
    const category = document.getElementById("apartmentCategory").value;

    if (!category) {
        alert("Please select an apartment category.");
        return;
    }

    if (files.length === 0) {
        alert("Please choose at least one image.");
        return;
    }

    // Confirm the signed-in owner
    const { data: userData, error: userError } =
        await supabaseClient.auth.getUser();

    if (userError || !userData.user) {
        alert("Please log in before uploading images.");
        return;
    }

    const uploadedImages = [];

    for (const file of files) {
        const formData = new FormData();

        formData.append("file", file);
        formData.append("upload_preset", "mashaka_rentals");
        formData.append("folder", "mashaka_rentals/" + category);

        try {
            const response = await fetch(
                "https://api.cloudinary.com/v1_1/Kr9dg9ek/image/upload",
                {
                    method: "POST",
                    body: formData
                }
            );

            const result = await response.json();

            if (!response.ok) {
                throw new Error(result.error?.message || "Upload failed.");
            }

            // Save image details in Supabase
            const { error: databaseError } = await supabaseClient
                .from("apartment_images")
                .insert({
                    category: category,
                    image_url: result.secure_url,
                    cloudinary_public_id: result.public_id,
                    created_by: userData.user.id
                });

            if (databaseError) {
                throw databaseError;
            }

            uploadedImages.push(result.secure_url);

        } catch (error) {
            alert("Image upload failed: " + error.message);
            return;
        }
    }

    // Keep the existing local gallery working for now
    const storageKey = "mashakaGallery_" + category;

    const savedImages = JSON.parse(
        localStorage.getItem(storageKey) || "[]"
    );

    savedImages.push(...uploadedImages);

    localStorage.setItem(
        storageKey,
        JSON.stringify(savedImages)
    );

    displayHouseImages();

    alert("Images uploaded and saved successfully!");
}

function previewHouseImages() {
    const files = document.getElementById("houseImages").files;
    const preview = document.getElementById("imagePreview");

    preview.innerHTML = "";

    for (const file of files) {
        const image = document.createElement("img");

        image.src = URL.createObjectURL(file);
        image.style.width = "120px";
        image.style.height = "100px";
        image.style.objectFit = "cover";
        image.style.margin = "8px";
        image.style.borderRadius = "8px";

        preview.appendChild(image);
    }
}
async function displayHouseImages() {
    const categories = [
        "bedsitter",
        "one-bedroom",
        "two-bedroom"
    ];

    // Clear the existing galleries
    categories.forEach(category => {
        const gallery = document.getElementById(
            "gallery-" + category
        );

        if (gallery) {
            gallery.innerHTML = "";
        }
    });

    // Fetch images from Supabase
    const { data: images, error } = await supabaseClient
        .from("apartment_images")
        .select("id, category, image_url, created_at")
        .order("created_at", { ascending: false });

    if (error) {
        console.error("Gallery loading failed:", error.message);
        return;
    }

    // Display the images
    images.forEach(item => {
        const gallery = document.getElementById(
            "gallery-" + item.category
        );

        if (!gallery) return;

        const image = document.createElement("img");

        image.src = item.image_url;
        image.alt = "Apartment photo";

        gallery.appendChild(image);
    });
}
function deleteHouseImage(category, index) {
    const confirmDelete = confirm(
        "Are you sure you want to delete this image?"
    );

    if (!confirmDelete) return;

    const storageKey = "mashakaGallery_" + category;

    const images = JSON.parse(
        localStorage.getItem(storageKey) || "[]"
    );

    images.splice(index, 1);

    localStorage.setItem(
        storageKey,
        JSON.stringify(images)
    );

    displayHouseImages();

    alert("Image removed from the gallery.");
}

async function testSupabaseConnection() {
    const { data, error } = await supabaseClient
        .from("apartment_images")
        .select("id")
        .limit(1);

    if (error) {
        console.error("Supabase connection failed:", error.message);
        alert("Connection failed. Check the browser console.");
    } else {
        console.log("Supabase connection successful!", data);
        alert("Supabase connected successfully!");
    }
}

async function changeOwnerPassword() {
    const newPassword = document.getElementById("newPassword").value;
    const confirmPassword = document.getElementById("confirmPassword").value;
    const message = document.getElementById("passwordMessage");

    if (!newPassword || !confirmPassword) {
        message.textContent = "Please fill in both password fields.";
        message.style.color = "red";
        return;
    }

    if (newPassword.length < 8) {
        message.textContent = "Password must be at least 8 characters.";
        message.style.color = "red";
        return;
    }

    if (newPassword !== confirmPassword) {
        message.textContent = "Passwords do not match.";
        message.style.color = "red";
        return;
    }

    const { error } = await supabaseClient.auth.updateUser({
        password: newPassword
    });

    if (error) {
        message.textContent = error.message;
        message.style.color = "red";
        return;
    }

    message.textContent = "Password updated successfully!";
    message.style.color = "green";

    document.getElementById("newPassword").value = "";
    document.getElementById("confirmPassword").value = "";
}

async function forgotOwnerPassword() {
    const email = document.getElementById("ownerUsername").value.trim();
    const message = document.getElementById("loginMessage");

    if (!email) {
        message.textContent = "Please enter your account email first.";
        message.style.color = "red";
        return;
    }

    message.textContent = "Sending password reset email...";
    message.style.color = "blue";

    const { error } = await supabaseClient.auth.resetPasswordForEmail(
        email,
        {
            redirectTo: window.location.origin
        }
    );

    if (error) {
        message.textContent = error.message;
        message.style.color = "red";
        return;
    }

    message.textContent =
        "Password reset instructions have been sent. Check your email.";
    message.style.color = "green";
}