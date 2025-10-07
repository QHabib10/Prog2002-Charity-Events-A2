const API_BASE_URL = 'http://localhost:3000/api';
m
function getQueryParam(name) {
  const params = new URLSearchParams(window.location.search);
  return params.get(name);
}

async function loadEvent(id) {
  const res = await fetch(`${API_BASE_URL}/events/${id}`);
  const json = await res.json();
  if (!json.success) throw new Error(json.message || "Failed to load event");
  return json.data;
}

async function submitRegistration(eventId, data) {
  const res = await fetch(`${API_BASE_URL}/registrations`, {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify({ event_id: eventId, ...data })
  });
  return res.json();
}

document.addEventListener("DOMContentLoaded", async () => {
  const id = getQueryParam("id");
  const titleEl = document.getElementById("eventTitle");
  const infoEl = document.getElementById("eventInfo");
  const form = document.getElementById("regForm");
  const msgEl = document.getElementById("regMsg");

  if (!id) {
    titleEl.textContent = "Error: no event ID";
    return;
  }

  try {
    const ev = await loadEvent(id);
    titleEl.textContent = ev.name;
    infoEl.innerHTML = ` 
    <p> Location : ${ev.location}</p>
    <p> Date and time :  ${new Date(ev.eventDateTime).toLocaleString()} </p>
    `;
  } catch (err) {
    console.error(err);
    titleEl.textContent = "Error loading event";
  }

  form.addEventListener("submit", async (e) => {
    e.preventDefault();
    msgEl.textContent = "";

    const data = {
      full_name: document.getElementById("fullName").value.trim(),
      email: document.getElementById("email").value.trim(),
      phone: document.getElementById("phone").value.trim(),
      tickets: parseInt(document.getElementById("tickets").value, 10),
      contact_details: document.getElementById("contact").value.trim()
    };

    if (!data.full_name || !data.email || !data.phone || !data.tickets) {
      msgEl.style.color = "red";
      msgEl.textContent = "Please fill in all required fields.";
      return;
    }

    try {
      const result = await submitRegistration(id, data);
      if (result.success) {
        msgEl.style.color = "green";
        msgEl.textContent = "Registration successful!";
        form.reset();
      } else {
        msgEl.style.color = "red";
        msgEl.textContent = result.message || "Registration failed.";
      }
    } catch (err) {
      console.error(err);
      msgEl.style.color = "red";
      msgEl.textContent = "Server error.";
    }
  });
});
