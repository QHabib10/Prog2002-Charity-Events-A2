const API_BASE = "http://localhost:3000/api"; 

async function loadEvents() {
  const res = await fetch(`${API_BASE}/admin/events`);
  const events = await res.json();
  const tbody = document.querySelector("#eventsTable tbody");
  if (!tbody) return;
  tbody.innerHTML = "";

  events.forEach(ev => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td>${ev.event_id}</td>
      <td>${ev.title}</td>
      <td>${ev.status}</td>
      <td>${new Date(ev.event_datetime).toLocaleDateString()}</td>
      <td>${ev.location}</td>
      <td><button data-id="${ev.event_id}" class="deleteBtn">Delete</button></td>
    `;
    tbody.appendChild(tr);
  });

//   delete 
  document.querySelectorAll(".deleteBtn").forEach(btn => {
    btn.addEventListener("click", async e => {
      const id = e.target.dataset.id;
      if (confirm("Delete this event?")) {
        const res = await fetch(`${API_BASE}/events/${id}`, { method: "DELETE" });

        const data = await res.json();
        if (res.ok) {
          alert(data.message|| "Deleted successfully");
          loadEvents();
        } else {
        alert(data.message || " Unknown error");
        }
      }
    });
  });
}

// ---------------- New Event ----------------
 // adjust if different

const newEventForm = document.getElementById("newEventForm");
if (newEventForm) {
  newEventForm.addEventListener("submit", async e => {
    e.preventDefault();
    const formData = Object.fromEntries(new FormData(newEventForm));
    
    try {
      const res = await fetch(`${API_BASE}/events`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      });

      const msg = document.getElementById("newEventMsg");

      if (res.ok) {
        const data = await res.json();
        msg.textContent = ` Event created successfully! (ID: ${data.eventId})`;
        msg.style.color = "green";
        newEventForm.reset();
      } else {
        const errorData = await res.json();
        msg.textContent = `❌ Error: ${errorData.message || "Could not create event"}`;
        msg.style.color = "red";
      }
    } catch (err) {
      console.error("Request failed", err);
      const msg = document.getElementById("newEventMsg");
      msg.textContent = "❌ Server error.";
      msg.style.color = "red";
    }
  });
}


// // ---------------- Update Event ----------------
// const fetchEventBtn = document.getElementById("fetchEventBtn");
// if (fetchEventBtn) {
//   fetchEventBtn.addEventListener("click", async () => {
//     const id = document.getElementById("eventIdInput").value;
//     if (!id) return alert("Enter event ID");

//     const res = await fetch(`${API_BASE}/events/${id}`);
//     if (!res.ok) return alert("Event not found");
//     const data = await res.json();
//     const event = data.event;
//     const regs = data.registrations;

//     const form = document.getElementById("updateEventForm");
//     form.style.display = "block";
//     form.dataset.id = id;

//     form.title.value = event.title;
//     form.short_description.value = event.short_description;
//     form.full_description.value = event.full_description;
//     form.event_datetime.value = event.event_datetime.replace(" ", "T");
//     form.location.value = event.location;
//     form.ticket_price.value = event.ticket_price;
//     form.status.value = event.status;

//     // show registrations
//     const regSection = document.getElementById("registrationsSection");
//     regSection.style.display = "block";
//     const tbody = document.querySelector("#registrationsTable tbody");
//     tbody.innerHTML = "";
//     regs.forEach(r => {
//       const tr = document.createElement("tr");
//       tr.innerHTML = `
//         <td>${r.registration_id}</td>
//         <td>${r.full_name}</td>
//         <td>${r.email}</td>
//         <td>${r.tickets}</td>
//         <td>${r.registration_date}</td>
//       `;
//       tbody.appendChild(tr);
//     });
//   });
// }

// const updateEventForm = document.getElementById("updateEventForm");
// if (updateEventForm) {
//   updateEventForm.addEventListener("submit", async e => {
//     e.preventDefault();
//     const id = updateEventForm.dataset.id;
//     const formData = Object.fromEntries(new FormData(updateEventForm));

//     const res = await fetch(`${API_BASE}/events/${id}`, {
//       method: "PUT",
//       headers: { "Content-Type": "application/json" },
//       body: JSON.stringify(formData)
//     });

//     const msg = document.getElementById("updateEventMsg");
//     if (res.ok) {
//       msg.textContent = "Event updated successfully!";
//     } else {
//       msg.textContent = "Error updating event.";
//     }
//   });
// }


// const fetchEventBtn = document.getElementById("fetchEventBtn");
// const eventIdInput = document.getElementById("eventIdInput");

// if (fetchEventBtn && eventIdInput) {
//   fetchEventBtn.addEventListener("click", async () => {
//     const id = eventIdInput.value.trim();
//     if (!id) return alert("Enter event ID");

//     const res = await fetch(`${API_BASE}/events/${id}`);
//     if (!res.ok) return alert("Event not found");

//     const data = await res.json();
//     const event = data.event;
//     const regs = data.registrations;

//     const form = document.getElementById("updateEventForm");
//     form.style.display = "block";
//     form.dataset.id = id;

//     // fill form fields (matching new names)
//     form.name.value = event.name;
//     form.shortDescription.value = event.short_description;
//     form.fullDescription.value = event.full_description;
//     form.eventDateTime.value = event.event_datetime.replace(" ", "T");
//     form.location.value = event.location;
//     form.ticketPrice.value = event.ticket_price;
//     form.goalAmount.value = event.goal_amount;
//     form.raisedAmount.value = event.progress_amount;
//     form.imageUrl.value = event.image_url;
//     form.isSuspended.value = event.is_suspended ? "1" : "0";

//     // show registrations
//     const regSection = document.getElementById("registrationsSection");
//     regSection.style.display = "block";
//     const tbody = document.querySelector("#registrationsTable tbody");
//     tbody.innerHTML = "";
//     regs.forEach(r => {
//       const tr = document.createElement("tr");
//       tr.innerHTML = `
//         <td>${r.registration_id}</td>
//         <td>${r.full_name}</td>
//         <td>${r.email}</td>
//         <td>${r.tickets}</td>
//         <td>${r.registration_date}</td>
//       `;
//       tbody.appendChild(tr);
//     });

//     // disable button so it can't fetch again immediately
//     fetchEventBtn.disabled = true;
//   });

//   // re-enable button when user types a new ID
//   eventIdInput.addEventListener("input", () => {
//     fetchEventBtn.disabled = false;
//   });
// }


// const fetchEventBtn = document.getElementById("fetchEventBtn");
// const eventIdInput = document.getElementById("eventIdInput");
// const updateEventForm = document.getElementById("updateEventForm");

// if (fetchEventBtn && eventIdInput) {
//   fetchEventBtn.addEventListener("click", async () => {
//     const id = eventIdInput.value.trim();
//     if (!id) return alert("Enter event ID");

//     const res = await fetch(`${API_BASE}/events/${id}`);
//     if (!res.ok) return alert("Event not found");

//     const data = await res.json();
//     const event = data.event;
//     const regs = data.registrations;

//     const form = document.getElementById("updateEventForm");
//     form.style.display = "block";
//     form.dataset.id = id;

//     // fill form fields
//     form.querySelector('[name="name"]').value = event.name;
//     form.querySelector('[name="shortDescription"]').value = event.short_description;
//     form.querySelector('[name="fullDescription"]').value = event.full_description;
//     form.querySelector('[name="eventDateTime"]').value = event.event_datetime.replace(" ", "T");
//     form.querySelector('[name="location"]').value = event.location;
//     form.querySelector('[name="ticketPrice"]').value = event.ticket_price;
//     form.querySelector('[name="goalAmount"]').value = event.goal_amount;
//     form.querySelector('[name="raisedAmount"]').value = event.progress_amount;
//     form.querySelector('[name="imageUrl"]').value = event.image_url;
//     form.querySelector('[name="isSuspended"]').value = event.is_suspended ? "1" : "0";
//     // show registrations
//     const regSection = document.getElementById("registrationsSection");
//     regSection.style.display = "block";
//     const tbody = document.querySelector("#registrationsTable tbody");
//     tbody.innerHTML = "";
//     regs.forEach(r => {
//       const tr = document.createElement("tr");
//       tr.innerHTML = `
//         <td>${r.registration_id}</td>
//         <td>${r.full_name}</td>
//         <td>${r.email}</td>
//         <td>${r.tickets}</td>
//         <td>${r.registration_date}</td>
//       `;
//       tbody.appendChild(tr);
//     });

//     // disable button so it can't fetch again immediately
//     fetchEventBtn.disabled = true;
//   });

//   // re-enable button when user types a new ID
//   eventIdInput.addEventListener("input", () => {
//     fetchEventBtn.disabled = false;
//   });
// }

// // 🔹 ADD UPDATE FORM SUBMIT HANDLER
// if (updateEventForm) {
//   updateEventForm.addEventListener("submit", async e => {
//     e.preventDefault();

//     const id = updateEventForm.dataset.id;
//     const formData = Object.fromEntries(new FormData(updateEventForm));

//     const res = await fetch(`${API_BASE}/events/${id}`, {
//       method: "PUT",
//       headers: { "Content-Type": "application/json" },
//       body: JSON.stringify(formData)
//     });

//     if (res.ok) {
//       alert("✅ Event updated successfully");
//     } else {
//       const err = await res.json();
//       alert("❌ Error: " + (err.error || "Update failed"));
//     }
//   });
// }


const fetchEventBtn = document.getElementById("fetchEventBtn");
const eventIdInput = document.getElementById("eventIdInput");
const updateEventForm = document.getElementById("updateEventForm");

if (fetchEventBtn && eventIdInput) {
  fetchEventBtn.addEventListener("click", async () => {
    const id = eventIdInput.value.trim();
    if (!id) return alert("Enter event ID");

    try {
      const res = await fetch(`${API_BASE}/events/${id}`);
      if (!res.ok) return alert("❌ Event not found");

      const data = await res.json();
        if (!data.success) return alert(" Event not found");
      const event = data.data; // ✅ backend sends event in data
        const regs = event.registrations || [];
   

      // show form
      updateEventForm.style.display = "block";
      updateEventForm.dataset.id = id;

  

   

    updateEventForm.querySelector('[name="name"]').value = event.name || "";
    updateEventForm.querySelector('[name="short_description"]').value = event.shortDescription || "";
    updateEventForm.querySelector('[name="full_description"]').value = event.fullDescription || "";

    // ✅ Fix datetime-local format
    if (event.eventDateTime) {
    const dt = new Date(event.eventDateTime);
    updateEventForm.querySelector('[name="event_datetime"]').value =
        dt.toISOString().slice(0, 16); // "YYYY-MM-DDTHH:MM"
    } else {
    updateEventForm.querySelector('[name="event_datetime"]').value = "";
    }

    updateEventForm.querySelector('[name="location"]').value = event.location || "";
    updateEventForm.querySelector('[name="ticket_price"]').value = event.ticketPrice || "";
    updateEventForm.querySelector('[name="goal_amount"]').value = event.goalAmount || "";

    // ✅ Fix raised amount (progressAmount vs progress_amount)
    updateEventForm.querySelector('[name="progress_amount"]').value =
    event.progressAmount ?? event.progress_amount ?? "";

    updateEventForm.querySelector('[name="image_url"]').value = event.imageUrl || "";
    updateEventForm.querySelector('[name="is_suspended"]').value = event.isSuspended ? "1" : "0";

    updateEventForm.querySelector('[name="charity_id"]').value = event.charityId || "";
    updateEventForm.querySelector('[name="category_id"]').value = event.categoryId || "";


      // show registrations
      const regSection = document.getElementById("registrationsSection");
      regSection.style.display = "block";
      const tbody = document.querySelector("#registrationsTable tbody");
      tbody.innerHTML = "";

      if (regs.length === 0) {
        const tr = document.createElement("tr");
        tr.innerHTML = `<td colspan="5" style="text-align:center;">No registrations for this event</td>`;
        tbody.appendChild(tr);
        } 
        else {

            regs.forEach(r => {
                const tr = document.createElement("tr");
                tr.innerHTML = `
                <td>${r.id}</td>
                <td>${r.fullName}</td>
                <td>${r.email}</td>
                <td>${r.tickets}</td>
                <td>${new Date(r.registrationDate).toLocaleString()}</td>
                `;
                tbody.appendChild(tr);
            
       
            });

        }

      fetchEventBtn.disabled = true; // prevent refetch spam
    } catch (err) {
      console.error(err);
      alert("⚠️ Error fetching event");
    }
  });

  // re-enable button when user types a new ID
  eventIdInput.addEventListener("input", () => {
    fetchEventBtn.disabled = false;
  });
}

// 🔹 Handle UPDATE form submit
if (updateEventForm) {
  updateEventForm.addEventListener("submit", async e => {
    e.preventDefault();

    const id = updateEventForm.dataset.id;
    const formData = Object.fromEntries(new FormData(updateEventForm));

    try {
      const res = await fetch(`${API_BASE}/events/${id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData)
      });

      if (res.ok) {
        alert("✅ Event updated successfully");
        updateEventForm.reset();
      } else {
        const err = await res.json();
        alert("❌ Error: " + (err.error || "Update failed"));
      }
    } catch (err) {
      console.error(err);
      alert("⚠️ Network error");
    }
  });
}

// ---------------- Auto-load list ----------------
if (document.querySelector("#eventsTable")) {
  loadEvents();
}
