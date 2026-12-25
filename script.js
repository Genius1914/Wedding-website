/**
 * Client-customizable wedding configuration.
 * Update these values to personalize the site for your clients.
 */
const WEDDING_CONFIG = {
  coupleNames: "Clara & Julian",
  weddingDateISO: "2027-09-18T16:30:00-07:00",
  weddingEndISO: "2027-09-18T23:30:00-07:00",
  venue: {
    name: "Meadowbrook Estate",
    address: "1420 Vineyard Lane, Sonoma, CA 95476",
    lat: 38.2919,
    lng: -122.4580,
    note: "Ceremony & Reception • Valet & Shuttle Drop-off"
  },
  hotel: {
    name: "Hotel Sonoma (Room Block)",
    lat: 38.2935,
    lng: -122.4565,
    note: "Main Shuttle Pickup at 3:30 PM & 3:45 PM"
  },
  airport: {
    name: "Sonoma County Airport (STS)",
    lat: 38.5089,
    lng: -122.8128,
    note: "Nearest Regional Airport (~35 min drive)"
  }
};

document.addEventListener("DOMContentLoaded", () => {
  initNavbar();
  initCountdown();
  initScheduleTabs();
  initMap();
  initFAQ();
  initRSVP();
});

/* 1. Sticky Navbar & Mobile Menu */
function initNavbar() {
  const navbar = document.getElementById("navbar");
  const toggle = document.getElementById("nav-toggle");
  const navLinks = document.getElementById("nav-links");

  const onScroll = () => {
    if (window.scrollY > 40) {
      navbar.classList.add("scrolled");
    } else {
      navbar.classList.remove("scrolled");
    }
  };

  window.addEventListener("scroll", onScroll, { passive: true });
  onScroll();

  if (toggle && navLinks) {
    toggle.addEventListener("click", () => {
      const isOpen = navLinks.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(isOpen));
    });

    navLinks.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        navLinks.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }
}

/* 2. Live Countdown Timer */
function initCountdown() {
  const target = new Date(WEDDING_CONFIG.weddingDateISO).getTime();
  const daysEl = document.getElementById("cd-days");
  const hoursEl = document.getElementById("cd-hours");
  const minsEl = document.getElementById("cd-mins");
  const secsEl = document.getElementById("cd-secs");

  function update() {
    const now = Date.now();
    const diff = target - now;

    if (diff <= 0) {
      daysEl.textContent = "0";
      hoursEl.textContent = "00";
      minsEl.textContent = "00";
      secsEl.textContent = "00";
      return;
    }

    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    const hours = Math.floor((diff / (1000 * 60 * 60)) % 24);
    const mins = Math.floor((diff / (1000 * 60)) % 60);
    const secs = Math.floor((diff / 1000) % 60);

    daysEl.textContent = String(days);
    hoursEl.textContent = String(hours).padStart(2, "0");
    minsEl.textContent = String(mins).padStart(2, "0");
    secsEl.textContent = String(secs).padStart(2, "0");
  }

  update();
  setInterval(update, 1000);
}

/* 3. Schedule Tabs */
function initScheduleTabs() {
  const buttons = document.querySelectorAll(".tab-btn");
  const panels = document.querySelectorAll(".schedule-panel");

  buttons.forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = `tab-${btn.dataset.tab}`;

      buttons.forEach((b) => {
        b.classList.remove("active");
        b.setAttribute("aria-selected", "false");
      });
      panels.forEach((p) => p.classList.remove("active"));

      btn.classList.add("active");
      btn.setAttribute("aria-selected", "true");
      const panel = document.getElementById(targetId);
      if (panel) panel.classList.add("active");
    });
  });
}

/* 4. Interactive Map (Leaflet) */
function initMap() {
  const mapEl = document.getElementById("wedding-map");
  if (!mapEl) return;

  if (typeof L === "undefined") {
    mapEl.innerHTML = `
      <div style="display:flex;align-items:center;justify-content:center;height:100%;padding:2rem;text-align:center;color:#655f58;">
        <div>
          <strong style="display:block;margin-bottom:0.5rem;color:#22201e;">Interactive Map Offline</strong>
          Use the Google Maps or Apple Maps buttons to view directions to ${WEDDING_CONFIG.venue.name}.
        </div>
      </div>`;
    return;
  }

  const map = L.map("wedding-map", {
    scrollWheelZoom: false
  }).setView([WEDDING_CONFIG.venue.lat, WEDDING_CONFIG.venue.lng], 14);

  L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
    attribution: "&copy; OpenStreetMap contributors",
    maxZoom: 18
  }).addTo(map);

  const createPin = (color) =>
    L.divIcon({
      className: "custom-pin",
      html: `<span style="display:block;width:18px;height:18px;border-radius:50%;background:${color};border:3px solid #fff;box-shadow:0 2px 8px rgba(0,0,0,0.35);"></span>`,
      iconSize: [18, 18],
      iconAnchor: [9, 9]
    });

  const venueMarker = L.marker([WEDDING_CONFIG.venue.lat, WEDDING_CONFIG.venue.lng], {
    icon: createPin("#0f1f3d")
  }).addTo(map);
  venueMarker.bindPopup(`<strong>${WEDDING_CONFIG.venue.name}</strong><br>${WEDDING_CONFIG.venue.note}`);

  const hotelMarker = L.marker([WEDDING_CONFIG.hotel.lat, WEDDING_CONFIG.hotel.lng], {
    icon: createPin("#6b1d2f")
  }).addTo(map);
  hotelMarker.bindPopup(`<strong>${WEDDING_CONFIG.hotel.name}</strong><br>${WEDDING_CONFIG.hotel.note}`);

  const airportMarker = L.marker([WEDDING_CONFIG.airport.lat, WEDDING_CONFIG.airport.lng], {
    icon: createPin("#475569")
  }).addTo(map);
  airportMarker.bindPopup(`<strong>${WEDDING_CONFIG.airport.name}</strong><br>${WEDDING_CONFIG.airport.note}`);

  map.fitBounds(
    [
      [WEDDING_CONFIG.venue.lat, WEDDING_CONFIG.venue.lng],
      [WEDDING_CONFIG.hotel.lat, WEDDING_CONFIG.hotel.lng]
    ],
    { padding: [60, 60], maxZoom: 15 }
  );
}

/* 5. FAQ Accordion */
function initFAQ() {
  const items = document.querySelectorAll(".faq-item");
  items.forEach((item) => {
    const btn = item.querySelector(".faq-question");
    const answer = item.querySelector(".faq-answer");
    if (!btn || !answer) return;

    btn.addEventListener("click", () => {
      const isOpen = item.classList.contains("open");

      items.forEach((other) => {
        other.classList.remove("open");
        const otherBtn = other.querySelector(".faq-question");
        const otherAns = other.querySelector(".faq-answer");
        if (otherBtn) otherBtn.setAttribute("aria-expanded", "false");
        if (otherAns) otherAns.style.maxHeight = null;
      });

      if (!isOpen) {
        item.classList.add("open");
        btn.setAttribute("aria-expanded", "true");
        answer.style.maxHeight = answer.scrollHeight + "px";
      }
    });
  });
}

/* 6. RSVP Form & Calendar (.ics) Export */
function initRSVP() {
  const form = document.getElementById("rsvp-form");
  const confirmation = document.getElementById("rsvp-confirmation");
  const summaryBox = document.getElementById("rsvp-summary-box");
  const confirmText = document.getElementById("rsvp-confirm-text");
  const editBtn = document.getElementById("edit-rsvp-btn");
  const icsBtn = document.getElementById("download-ics-btn");
  const attendingRadios = document.querySelectorAll('input[name="attending"]');
  const attendingOnlyFields = document.querySelectorAll(".attending-only");

  if (!form) return;

  const toggleAttendingFields = () => {
    const isAttending = document.querySelector('input[name="attending"]:checked')?.value === "yes";
    attendingOnlyFields.forEach((el) => {
      el.style.display = isAttending ? "flex" : "none";
    });
  };

  attendingRadios.forEach((r) => r.addEventListener("change", toggleAttendingFields));
  toggleAttendingFields();

  const renderConfirmation = (data) => {
    form.style.display = "none";
    confirmation.classList.add("visible");

    if (data.attending === "yes") {
      confirmText.textContent = `We are thrilled to celebrate with you, ${data.name}!`;
      summaryBox.innerHTML = `
        <strong>Guest(s):</strong> ${escapeHtml(data.name)} (${escapeHtml(data.partySize)} guest${data.partySize === "1" ? "" : "s"})<br>
        <strong>Events:</strong> ${escapeHtml(data.events.join(", ") || "None selected")}<br>
        <strong>Entree:</strong> ${escapeHtml(data.meal)}<br>
        ${data.dietary ? `<strong>Dietary Notes:</strong> ${escapeHtml(data.dietary)}<br>` : ""}
        ${data.song ? `<strong>Song Request:</strong> ${escapeHtml(data.song)}<br>` : ""}
        ${data.note ? `<strong>Note:</strong> ${escapeHtml(data.note)}` : ""}
      `;
    } else {
      confirmText.textContent = `Thank you for letting us know, ${data.name}. You will be missed!`;
      summaryBox.innerHTML = `
        <strong>Guest(s):</strong> ${escapeHtml(data.name)}<br>
        <strong>Status:</strong> Regretfully Declines
        ${data.note ? `<br><strong>Note:</strong> ${escapeHtml(data.note)}` : ""}
      `;
    }
  };

  // Restore saved RSVP if present
  const saved = localStorage.getItem("wedding_rsvp_submission");
  if (saved) {
    try {
      renderConfirmation(JSON.parse(saved));
    } catch {
      localStorage.removeItem("wedding_rsvp_submission");
    }
  }

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    if (!form.reportValidity()) return;

    const formData = new FormData(form);
    const data = {
      name: String(formData.get("name") || "").trim(),
      email: String(formData.get("email") || "").trim(),
      attending: String(formData.get("attending") || "yes"),
      partySize: String(formData.get("partySize") || "1"),
      meal: String(formData.get("meal") || ""),
      events: formData.getAll("events").map(String),
      dietary: String(formData.get("dietary") || "").trim(),
      song: String(formData.get("song") || "").trim(),
      note: String(formData.get("note") || "").trim(),
      submittedAt: new Date().toISOString()
    };

    localStorage.setItem("wedding_rsvp_submission", JSON.stringify(data));
    renderConfirmation(data);
  });

  if (editBtn) {
    editBtn.addEventListener("click", () => {
      confirmation.classList.remove("visible");
      form.style.display = "block";
    });
  }

  if (icsBtn) {
    icsBtn.addEventListener("click", downloadWeddingICS);
  }
}

function downloadWeddingICS() {
  const formatICSDate = (iso) =>
    new Date(iso).toISOString().replace(/[-:]/g, "").split(".")[0] + "Z";

  const icsContent = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Wedding Website//Celebration//EN",
    "BEGIN:VEVENT",
    `UID:wedding-${Date.now()}@clarandjulian.example`,
    `DTSTAMP:${formatICSDate(new Date().toISOString())}`,
    `DTSTART:${formatICSDate(WEDDING_CONFIG.weddingDateISO)}`,
    `DTEND:${formatICSDate(WEDDING_CONFIG.weddingEndISO)}`,
    `SUMMARY:${WEDDING_CONFIG.coupleNames} Wedding Celebration`,
    `LOCATION:${WEDDING_CONFIG.venue.name}, ${WEDDING_CONFIG.venue.address}`,
    "DESCRIPTION:Ceremony at 4:30 PM followed by Cocktail Hour, Dinner & Dancing.",
    "END:VEVENT",
    "END:VCALENDAR"
  ].join("\r\n");

  const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "wedding-celebration.ics";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, (ch) => {
    const map = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
    return map[ch];
  });
}
