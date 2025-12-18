document.addEventListener("DOMContentLoaded", () => {

  /* ================= ELEMENTS ================= */
  const menuBtn = document.getElementById("menuBtn");
  const sidebar = document.getElementById("sidebar");

  const signinBtn = document.getElementById("signinBtn");
  const userName = document.getElementById("userName");
  const logoutBtn = document.getElementById("logoutBtn");

  const signinModal = document.getElementById("signinModal");
  const submitSignin = document.getElementById("submitSignin");
  const cancelSignin = document.getElementById("cancelSignin");

  const postItemBtn = document.getElementById("postItemBtn");
  const postModal = document.getElementById("postModal");
  const submitPost = document.getElementById("submitPost");
  const cancelPost = document.getElementById("cancelPost");

  const itemsContainer = document.getElementById("itemsContainer");
  const searchInput = document.getElementById("searchInput");




  const statusFilter = document.getElementById("statusFilter");
  statusFilter.addEventListener("change", () => {
  applyFilters();
  });


  const ADMIN_EMAIL = "admin@iitk.ac.in"; // change if you want

  function isAdmin() {
  const user = JSON.parse(localStorage.getItem("userProfile"));
  return user && user.email === ADMIN_EMAIL;
  

}

   let editingItemId = null;


  /* ================= SIDEBAR ================= */
  menuBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    sidebar.classList.toggle("open");
  });

  document.addEventListener("click", (e) => {
    if (!sidebar.contains(e.target) && !menuBtn.contains(e.target)) {
      sidebar.classList.remove("open");
    }
  });

  /* ================= SIGN IN ================= */
  signinBtn.addEventListener("click", () => {
    signinModal.classList.remove("hidden");
  });

  cancelSignin.addEventListener("click", () => {
    signinModal.classList.add("hidden");
  });

//   submitSignin.addEventListener("click", () => {
//     const profile = {
//       name: name.value.trim(),
//       roll: roll.value.trim(),
//       branch: branch.value.trim(),
//       year: year.value.trim(),
//       email: email.value.trim()
//     };

//     if (Object.values(profile).some(v => !v)) {
//       alert("Fill all details");
//       return;
//     }

//     localStorage.setItem("userProfile", JSON.stringify(profile));
//     localStorage.setItem("isLoggedIn", "true");

//     signinModal.classList.add("hidden");
//     updateHeader();
//   });

submitSignin.addEventListener("click", () => {
  const nameInput = document.getElementById("name");
  const rollInput = document.getElementById("roll");
  const branchInput = document.getElementById("branch");
  const yearInput = document.getElementById("year");
  const emailInput = document.getElementById("email");

  const profile = {
    name: nameInput.value.trim(),
    roll: rollInput.value.trim(),
    branch: branchInput.value.trim(),
    year: yearInput.value.trim(),
    email: emailInput.value.trim()
  };

  if (Object.values(profile).some(v => v === "")) {
    alert("Please fill all details");
    return;
  }

  localStorage.setItem("userProfile", JSON.stringify(profile));
  localStorage.setItem("isLoggedIn", "true");

  signinModal.classList.add("hidden");
  updateHeader();
});


  logoutBtn.addEventListener("click", () => {
    localStorage.clear();
    updateHeader();
    sidebar.classList.remove("open");
  });

  function updateHeader() {
    const loggedIn = localStorage.getItem("isLoggedIn");
    if (loggedIn === "true") {
      const user = JSON.parse(localStorage.getItem("userProfile"));
      userName.textContent = `Hello, ${user.name}`;
      userName.classList.remove("hidden");
      signinBtn.classList.add("hidden");
    } else {
      userName.classList.add("hidden");
      signinBtn.classList.remove("hidden");
    }
  }

  updateHeader();

  /* ================= LOST & FOUND ================= */
  const STORAGE_KEY = "lostFoundItems";

  const items = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];

  function saveItems() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  }

//   function renderItems(list) {
//     itemsContainer.innerHTML = "";

//     if (!list.length) {
//       itemsContainer.innerHTML = "<p>No items found.</p>";
//       return;
//     }

//     list.forEach(item => {
//       const card = document.createElement("div");
//       card.className = "item-card";

//       card.innerHTML = `
//         <img src="${item.image || "https://via.placeholder.com/140"}" class="item-image">
//         <div class="item-details">
//           <h3>${item.title}</h3>
//           <p>${item.desc}</p>
//           <p>📅 ${item.date}</p>
//           <p>📍 ${item.exactLocation || item.location}</p>
//           <p>📞 ${item.contact}</p>
//           <span class="tag ${item.status}">
//             ${item.status.toUpperCase()}
//           </span>
//         </div>
//       `;

//       itemsContainer.appendChild(card);
//     });
//   }

function renderItems(list) {
  itemsContainer.innerHTML = "";

  if (!list || list.length === 0) {
    itemsContainer.innerHTML = "<p>No items found.</p>";
    return;
  }

  list.forEach(item => {
    const card = document.createElement("div");
    card.className = `item-card ${item.status}`;

    const user = JSON.parse(localStorage.getItem("userProfile"));
  const canModify =
    user &&
    (user.email === item.postedByEmail || isAdmin());


    card.innerHTML = `
      <img 
        src="${item.image || 'assets/default-item.png'}" 
        class="item-image"
        alt="Item image"
        onclick="openImageModal('${item.image || 'assets/default-item.png'}')"
        >

      <div class="item-details" style="position: relative;">
        <h3>${item.title}</h3>

        <p>${item.desc}</p>

        <p>📅 ${item.date}</p>

        <p>📍 ${item.exactLocation }</p>

        <p>📞 ${item.contact}</p>

        <!-- LOST / FOUND BELOW CONTACT -->
        <span class="tag ${item.status}">
          ${item.status.toUpperCase()}
        </span>

        <!-- POSTED BY AT BOTTOM RIGHT -->
        <span class="posted-by">
          👤 ${item.postedBy || "Unknown"}
          ${item.postedByBranch ? `(${item.postedByBranch})` : ""}
        </span>

         ${
      canModify
        ? `
        <div class="item-actions">
          <button onclick="editItem(${item.id})">✏️ Edit</button>
          <button onclick="deleteItem(${item.id})">🗑 Delete</button>
        </div>
        `
        : ""
    }

      </div>
    `;

    itemsContainer.appendChild(card);
  });
}


  renderItems(items);

  // ================= FILTER LOGIC =================
function applyFilters() {
  const filterValue = statusFilter.value;
  const searchValue = searchInput.value.toLowerCase();

  let filteredItems = items;

  // Filter by Lost / Found
  if (filterValue !== "all") {
    filteredItems = filteredItems.filter(
      item => item.status === filterValue
    );
  }

  // Filter by search text
  if (searchValue) {
    filteredItems = filteredItems.filter(item =>
      item.desc.toLowerCase().includes(searchValue) ||
      (item.exactLocation &&
        item.exactLocation.toLowerCase().includes(searchValue))
    );
  }

  renderItems(filteredItems);
}

// ================= FILTER EVENTS =================

// When Lost / Found dropdown changes
statusFilter.addEventListener("change", () => {
  applyFilters();
});

// When search text changes
searchInput.addEventListener("input", () => {
  applyFilters();
});



//   /* ================= SEARCH ================= */
//   searchInput.addEventListener("input", () => {
//     const val = searchInput.value.toLowerCase();
//     renderItems(items.filter(i =>
//       i.desc.toLowerCase().includes(val) ||
//       i.location.toLowerCase().includes(val)
//     ));
//   });

  /* ================= POST ITEM ================= */
  postItemBtn.addEventListener("click", () => {
    if (localStorage.getItem("isLoggedIn") !== "true") {
      alert("Please sign in to post");
      return;
    }
    postModal.classList.remove("hidden");
  });

  cancelPost.addEventListener("click", () => {
    postModal.classList.add("hidden");
  });

  submitPost.addEventListener("click", () => {
    const status = itemStatus.value;
    const desc = itemDesc.value.trim();
    const contact = itemContact.value.trim();
    // const location = itemLocation.value.trim();
    const exactLocation = itemExactLocation.value.trim();
    const date = itemDate.value;
    const time = itemTime.value;
    const img = itemImage.files[0];

    if (!status || !desc || !contact || !exactLocation || !date) {
      alert("Fill all required fields");
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
        const user = JSON.parse(localStorage.getItem("userProfile"));

//       items.unshift({
//         title: desc.slice(0, 25) + "...",
//         desc,
//         date: time ? `${date} | ${time}` : date,
//         location,
//         exactLocation,
//         contact,
//         status,
//         image: reader.result,

//           // ✅ ADD THESE
//   postedBy: user.name,
//   postedByBranch: user.branch
//       });
      const newItem = {
    id: editingItemId ? editingItemId : Date.now(), // ⭐ unique id
    title: desc.slice(0, 25) + "...",
    desc,
    date: time ? `${date} | ${time}` : date,
    // location,
    exactLocation,
    contact,
    status,
    image: reader.result || "assets/default-item.png",

    // ⭐ ownership info
    postedBy: user.name,
    postedByBranch: user.branch,
    postedByEmail: user.email
  };

     if (editingItemId) {
    // ✏️ UPDATE EXISTING ITEM
    const index = items.findIndex(item => item.id === editingItemId);
    if (index !== -1) {
      items[index] = newItem;
    }
    editingItemId = null;
  } else {
    // ➕ ADD NEW ITEM
    items.unshift(newItem);
  }


      saveItems();
      renderItems(items);
    // applyFilters();

      postModal.classList.add("hidden");
      itemImage.value = "";
    };

    img ? reader.readAsDataURL(img) : reader.onload();
  });


  // ================= EDIT & DELETE FUNCTIONS =================

function deleteItem(id) {
  if (!confirm("Are you sure you want to delete this item?")) return;

  const index = items.findIndex(item => item.id === id);
  if (index === -1) return;

  items.splice(index, 1);
  saveItems();
//  applyFilters();
 renderItems(items);

}

function editItem(id) {
  const item = items.find(i => i.id === id);
  if (!item) return;

  // mark editing mode
  editingItemId = id;

  // prefill form
  itemStatus.value = item.status;
  itemDesc.value = item.desc;
  itemContact.value = item.contact;
  itemExactLocation.value = item.exactLocation;

  const parts = item.date.split(" | ");
  itemDate.value = parts[0];
  itemTime.value = parts[1] || "";

  // open modal
  postModal.classList.remove("hidden");
}

window.editItem = editItem;
window.deleteItem = deleteItem;

// ================= IMAGE PREVIEW =================

const imageModal = document.getElementById("imageModal");
const modalImage = document.getElementById("modalImage");
const closeImageModal = document.getElementById("closeImageModal");

function openImageModal(src) {
  modalImage.src = src;
  imageModal.classList.remove("hidden");
}

closeImageModal.addEventListener("click", () => {
  imageModal.classList.add("hidden");
});

imageModal.addEventListener("click", (e) => {
  if (e.target === imageModal) {
    imageModal.classList.add("hidden");
  }
});

window.openImageModal = openImageModal;

// ================= IMAGE ZOOM =================

let scale = 1;

modalImage.addEventListener("wheel", (e) => {
  e.preventDefault();

  if (e.deltaY < 0) {
    scale += 0.1;
  } else {
    scale -= 0.1;
  }

  scale = Math.min(Math.max(scale, 1), 3); // zoom range 1x – 3x
  modalImage.style.transform = `scale(${scale})`;
});

// Click to toggle zoom
modalImage.addEventListener("click", () => {
  if (scale === 1) {
    scale = 2;
    modalImage.style.transform = "scale(2)";
    modalImage.style.cursor = "zoom-out";
  } else {
    scale = 1;
    modalImage.style.transform = "scale(1)";
    modalImage.style.cursor = "zoom-in";
  }
});




});
