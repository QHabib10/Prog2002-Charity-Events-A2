
const API_BASE_URL = 'http://localhost:3000/api';

function getQueryParam(name) {
  const params=new URLSearchParams(window.location.search);
  return params.get(name);
}

async function fetchEventDetails(id) {

  const res =await fetch(`${API_BASE_URL}/events/${id}`);
  const json=await res.json();
  
  if (!json.success) throw new Error(json.message ||'Failed to load event');
  return json.data;
}

function createProgressBar(goal, progress) {
  const wrap=document.createElement('div');
  const label= document.createElement('div');
  label.className = 'meta';
  label.textContent= `Goal: $${goal.toFixed(2)} • Raised: $${progress.toFixed(2)}`;
  wrap.appendChild(label);

  const progressDiv =document.createElement('div');
  progressDiv.className= 'progress';
  const inner=document.createElement('i');
  const percent = goal > 0 ? Math.min(100, (progress / goal) * 100) : 0;
  inner.style.width = `${percent}%`;
  inner.title =  `${percent.toFixed(1)}%`;
  progressDiv.appendChild(inner);
  wrap.appendChild(progressDiv);
  return wrap;
}

document.addEventListener('DOMContentLoaded', async () => {
  const id =getQueryParam('id');
  const container =document.getElementById('eventDetail');
  if (!id) {
    container.innerHTML ='<h2>Error</h2><p>No event ID specified.</p>';
    return;
  }

  try {
    const ev =await fetchEventDetails(id);
    container.innerHTML ='';
    const img =document.createElement('img');
    img.src =ev.imageUrl ||  'assets/img/placeholder.png';
    img.style.width =  '100%';
    img.style.height ='300px';
    img.style.objectFit = 'cover';
    container.appendChild(img);

    const title=document.createElement('h2');
    title.textContent =ev.name;
    container.appendChild(title);

    const meta = document.createElement('div');
    meta.className ='meta';
    meta.innerHTML =`<span class="badge">Category :${ev.category}</span> 
    <p> Date and Time :${new Date(ev.eventDateTime).toLocaleString()}</p> 
    <p> Location: ${ev.location} </p>`;
    container.appendChild(meta);

    const desc = document.createElement('p');
    desc.textContent =`Full Discription: ${ ev.fullDescription || ev.shortDescription ||''}`;
    container.appendChild(desc);

    const ticket = document.createElement('div');
    ticket.className ='meta';
    ticket.textContent =ev.ticketPrice ===0 ? 'Free entry' :`Ticket price: $${ev.ticketPrice.toFixed(2)}`;
    container.appendChild(ticket);

    container.appendChild(createProgressBar(ev.goalAmount,ev.progressAmount));

    const registerBtn= document.createElement('button');
    registerBtn.className ='btn';
    registerBtn.textContent ='Register';
    registerBtn.style.marginTop ='12px';
    
    container.appendChild(registerBtn);

    const charityDiv =document.createElement('div');
    charityDiv.className ='meta';
    charityDiv.style.marginTop ='10px';
    charityDiv.innerHTML =  `<strong>Organiser:</strong> ${ev.charity || ''}`;
    container.appendChild(charityDiv);

  } catch (err) {
    console.error(err);
    container.innerHTML ='<h2>Error</h2><p>Event not found or suspended.</p>';
  }
});

async function fetchRegistrations(eventId) {
  const res = await fetch(`${API_BASE_URL}/events/${eventId}`);
  const json = await res.json();
  if (!json.success) throw new Error(json.message || "Failed to load registrations");
  return json.data.registrations || [];
}

function renderRegistrations(list) {
  const container = document.getElementById("registrations");
  container.innerHTML = "";

  if (list.length === 0) {
    container.textContent = "No registrations yet.";
    return;
  }

  list.forEach(r => {

    const card = document.createElement("div");
    card.className = "registration-card";

    card.innerHTML = `
      <p><strong>UserId: </strong>${r.id}</p>
      <p><strong>Username:</strong> ${r.fullName}</p>
      <p><strong>Email:</strong> ${r.email}</p>
      <p><strong>Tickets:</strong> ${r.tickets}</p>
      <p><strong>Registration date:</strong> ${new Date(r.registrationDate).toLocaleString()}</p>
    `;

    container.appendChild(card);
  });
}

function setupRegisterButton(eventId) {
  const btn = document.querySelector("button.btn");
  if (btn) {
    btn.removeEventListener("click", () => {}); 
    btn.addEventListener("click", () => {
      window.location.href = `register.html?id=${eventId}`;
    });
  }
}

document.addEventListener("DOMContentLoaded", async () => {
  const id = getQueryParam("id");
  if (!id) return;
  try {
    const regs = await fetchRegistrations(id);
    renderRegistrations(regs);
    setupRegisterButton(id);
  } catch (err) {
    console.error(err);
    document.getElementById("registrations").textContent = "Error loading registrations.";
  }
});
