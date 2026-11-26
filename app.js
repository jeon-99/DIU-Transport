const STORAGE_KEY = "diu-smart-parking-slots-v1";

const initialSlots = Array.from({ length: 32 }, (_, index) => {
  const number = index + 1;
  const isOccupied = [2, 4, 7, 9, 13, 16, 19, 22, 25, 29].includes(number);
  const isReserved = [5, 12, 21].includes(number);
  return {
    id: `A-${String(number).padStart(2, "0")}`,
    status: isOccupied ? "occupied" : isReserved ? "reserved" : "available",
    type: number % 11 === 0 ? "Accessible" : number % 7 === 0 ? "EV charging" : "Standard"
  };
});

let slots = loadSlots();
let activeFilter = "all";
let searchValue = "";
let toastTimer;

function loadSlots() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return initialSlots;
    const parsed = JSON.parse(saved);
    if (!Array.isArray(parsed) || parsed.length !== initialSlots.length) return initialSlots;
    const validStatuses = ["available", "occupied", "reserved"];
    return parsed.map((slot, index) => ({
      ...initialSlots[index],
      status: validStatuses.includes(slot.status) ? slot.status : initialSlots[index].status,
      reservedBy: slot.status === "reserved" && slot.reservedBy === "me" ? "me" : undefined
    }));
  } catch (error) {
    console.warn("Could not load saved parking slots.", error);
    return initialSlots;
  }
}

function saveSlots() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(slots));
  } catch (error) {
    console.warn("Could not save parking slots.", error);
    showToast("Changes could not be saved in this browser.");
  }
}

function showToast(message) {
  const toast = document.querySelector("#toast");
  if (!toast) return;
  toast.textContent = message;
  toast.classList.remove("opacity-0", "translate-y-3");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.add("opacity-0", "translate-y-3"), 2600);
}

function icon(name, classes = "h-5 w-5") {
  const paths = {
    car: '<path d="m5 11 1.5-4.5A2 2 0 0 1 8.4 5h7.2a2 2 0 0 1 1.9 1.5L19 11"/><path d="M3 11h18v7H3z"/><path d="M6 18v2m12-2v2M6 14h.01M18 14h.01"/>',
    grid: '<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>',
    clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    map: '<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3z"/><path d="M9 3v15m6-12v15"/>',
    bell: '<path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 12h4"/>',
    search: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>',
    chevron: '<path d="m9 18 6-6-6-6"/>',
    logout: '<path d="M10 17l5-5-5-5m5 5H3"/><path d="M12 3h7a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-7"/>',
    pin: '<path d="M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="2.5"/>',
    shield: '<path d="M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Z"/><path d="m9 12 2 2 4-4"/>',
    sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.42 1.42m11.3 11.3 1.42 1.42M2 12h2m16 0h2M4.93 19.07l1.42-1.42m11.3-11.3 1.42-1.42"/>'
  };
  return `<svg class="${classes}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || ""}</svg>`;
}

function renderLogin() {
  document.querySelector("#app").innerHTML = `
    <div class="grid min-h-screen lg:grid-cols-2">
      <section class="relative hidden overflow-hidden bg-[#12213b] px-12 py-10 text-white lg:flex lg:flex-col lg:justify-between xl:px-20">
        <div class="absolute -right-32 -top-32 h-96 w-96 rounded-full border border-white/10"></div>
        <div class="absolute -right-16 -top-16 h-64 w-64 rounded-full border border-white/10"></div>
        <div class="relative flex items-center gap-3">
          <div class="grid h-11 w-11 place-items-center rounded-2xl bg-brand">${icon("car", "h-6 w-6")}</div>
          <div><p class="brand-font text-base font-extrabold tracking-tight">DIU PARKING</p><p class="text-xs text-white/55">SMART CAMPUS MOBILITY</p></div>
        </div>
        <div class="relative max-w-lg pb-8">
          <div class="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs text-blue-100">${icon("sun", "h-4 w-4")} A better way to park on campus</div>
          <h1 class="brand-font text-5xl font-extrabold leading-[1.14] xl:text-6xl">Arrive easy.<br><span class="text-blue-300">Park smarter.</span></h1>
          <p class="mt-6 max-w-md text-base leading-7 text-slate-300">Find a spot, plan your arrival, and spend less time circling the campus.</p>
          <div class="mt-10 flex items-center gap-4 rounded-2xl border border-white/10 bg-white/[0.06] p-4">
            <div class="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-emerald-400/15 text-emerald-300">${icon("shield")}</div>
            <div><p class="text-sm font-semibold">Campus parking, at a glance</p><p class="mt-1 text-xs text-slate-300">Live availability for the DIU community</p></div>
          </div>
        </div>
        <p class="relative text-xs text-slate-400">Daffodil International University · Smart Campus</p>
      </section>
      <section class="flex items-center justify-center px-6 py-10 sm:px-10">
        <div class="w-full max-w-md">
          <div class="mb-12 flex items-center gap-3 lg:hidden">
            <div class="grid h-10 w-10 place-items-center rounded-xl bg-brand text-white">${icon("car")}</div>
            <span class="brand-font font-extrabold">DIU PARKING</span>
          </div>
          <div class="mb-9">
            <p class="mb-3 text-sm font-semibold uppercase tracking-[.15em] text-brand">Welcome back</p>
            <h2 class="brand-font text-3xl font-extrabold tracking-tight">Sign in to your account</h2>
            <p class="mt-3 text-sm leading-6 text-muted">Use your university account to access campus parking.</p>
          </div>
          <form id="login-form" class="space-y-5">
            <label class="block text-sm font-semibold text-ink" for="email">University email
              <input id="email" name="email" type="email" autocomplete="username" required placeholder="name@diu.edu.bd" class="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 font-normal outline-none transition placeholder:text-slate-400 focus:border-brand focus:ring-4 focus:ring-blue-100">
            </label>
            <label class="block text-sm font-semibold text-ink" for="password">Password
              <input id="password" name="password" type="password" autocomplete="current-password" required placeholder="Enter your password" class="mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 font-normal outline-none transition placeholder:text-slate-400 focus:border-brand focus:ring-4 focus:ring-blue-100">
            </label>
            <p id="login-error" class="hidden text-sm font-medium text-rose-600" role="alert"></p>
            <button type="submit" class="flex w-full items-center justify-center gap-2 rounded-xl bg-brand px-4 py-3.5 text-sm font-bold text-white shadow-lg shadow-blue-200 transition hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-200">Sign in ${icon("chevron", "h-4 w-4 rotate-0")}</button>
          </form>
          <div class="my-7 flex items-center gap-3 text-xs text-slate-400"><span class="h-px flex-1 bg-slate-200"></span>OR<span class="h-px flex-1 bg-slate-200"></span></div>
          <button id="demo-login" class="w-full rounded-xl border border-slate-200 bg-white px-4 py-3.5 text-sm font-bold text-ink transition hover:border-blue-200 hover:bg-blue-50">Explore demo dashboard</button>
          <p class="mt-5 text-center text-xs leading-5 text-muted">Demo mode is for preview only. Production sign-in requires a university authentication service.</p>
          <p class="mt-10 text-center text-xs text-slate-400">By continuing, you agree to the DIU campus parking guidelines.</p>
        </div>
      </section>
    </div>`;
  document.querySelector("#login-form").addEventListener("submit", (event) => {
    event.preventDefault();
    const email = document.querySelector("#email").value.trim();
    const error = document.querySelector("#login-error");
    error.textContent = "Secure sign-in is not connected yet. Use demo mode to preview the dashboard.";
    error.classList.remove("hidden");
    if (!email.endsWith("@diu.edu.bd")) {
      error.textContent = "Please use your university email address, or explore the demo dashboard.";
    }
  });
  document.querySelector("#demo-login").addEventListener("click", () => {
    sessionStorage.setItem("diu-parking-demo-session", "active");
    renderDashboard();
  });
}

function counts() {
  return slots.reduce((result, slot) => {
    result[slot.status] += 1;
    return result;
  }, { available: 0, occupied: 0, reserved: 0 });
}

function renderDashboard() {
  const totals = counts();
  const displayName = (sessionStorage.getItem("diu-parking-demo-email") || "Campus guest").split("@")[0];
  const filteredSlots = slots.filter((slot) => {
    const matchesStatus = activeFilter === "all" || slot.status === activeFilter;
    const matchesSearch = slot.id.toLowerCase().includes(searchValue.toLowerCase()) ||
      slot.type.toLowerCase().includes(searchValue.toLowerCase());
    return matchesStatus && matchesSearch;
  });
  document.querySelector("#app").innerHTML = `
    <div class="min-h-screen lg:flex">
      <aside class="hidden w-64 shrink-0 flex-col border-r border-slate-200/80 bg-white px-5 py-6 lg:flex">
        <a href="#" class="mb-10 flex items-center gap-3 px-2" aria-label="DIU Parking home">
          <span class="grid h-10 w-10 place-items-center rounded-xl bg-brand text-white">${icon("car")}</span>
          <span><span class="brand-font block text-sm font-extrabold tracking-tight">DIU PARKING</span><span class="text-[10px] font-semibold tracking-[.14em] text-muted">SMART CAMPUS</span></span>
        </a>
        <p class="mb-3 px-3 text-[10px] font-bold uppercase tracking-[.16em] text-slate-400">Workspace</p>
        <nav class="space-y-1">
          <a href="#overview" class="flex items-center gap-3 rounded-xl bg-blue-50 px-3 py-3 text-sm font-bold text-brand">${icon("grid", "h-[18px] w-[18px]")} Overview</a>
          <a href="#parking-map" class="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-muted transition hover:bg-slate-50 hover:text-ink">${icon("map", "h-[18px] w-[18px]")} Parking map</a>
          <button id="activity-link" class="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-medium text-muted transition hover:bg-slate-50 hover:text-ink">${icon("clock", "h-[18px] w-[18px]")} Activity</button>
        </nav>
        <div class="mt-auto rounded-2xl bg-[#f5f8ff] p-4">
          <div class="mb-3 grid h-9 w-9 place-items-center rounded-xl bg-white text-brand shadow-sm">${icon("shield", "h-[18px] w-[18px]")}</div>
          <p class="text-sm font-bold">Campus ready</p>
          <p class="mt-1 text-xs leading-5 text-muted">Parking availability is saved on this device for your demo session.</p>
        </div>
      </aside>
      <section class="min-w-0 flex-1">
        <header class="sticky top-0 z-20 flex h-[72px] items-center justify-between border-b border-slate-200/70 bg-white/90 px-5 backdrop-blur sm:px-8 lg:px-10">
          <div class="flex items-center gap-3">
            <span class="grid h-9 w-9 place-items-center rounded-xl bg-brand text-white lg:hidden">${icon("car", "h-[18px] w-[18px]")}</span>
            <div><p class="brand-font text-sm font-extrabold lg:text-base">Parking overview</p><p class="hidden text-xs text-muted sm:block">Daffodil Smart City · Ashulia, Dhaka</p></div>
          </div>
          <div class="flex items-center gap-3 sm:gap-5">
            <span class="hidden items-center gap-2 rounded-full bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 sm:flex"><span class="h-2 w-2 rounded-full bg-emerald-500"></span>System operational</span>
            <button id="notification-button" class="relative grid h-10 w-10 place-items-center rounded-xl text-muted transition hover:bg-slate-100" aria-label="Notifications">${icon("bell")}<span class="absolute right-2 top-2 h-2 w-2 rounded-full border-2 border-white bg-rose-500"></span></button>
            <div class="flex items-center gap-2.5 border-l border-slate-200 pl-3 sm:pl-5">
              <div class="grid h-9 w-9 place-items-center rounded-full bg-[#e7edff] text-xs font-bold uppercase text-brand">${escapeHtml(displayName.slice(0, 2))}</div>
              <div class="hidden sm:block"><p class="max-w-28 truncate text-xs font-bold capitalize">${escapeHtml(displayName)}</p><p class="text-[10px] text-muted">Campus guest</p></div>
              <button id="signout-button" class="ml-1 rounded-lg p-2 text-muted hover:bg-slate-100 hover:text-ink" aria-label="Sign out">${icon("logout", "h-4 w-4")}</button>
            </div>
          </div>
        </header>
        <main id="overview" class="mx-auto max-w-[1500px] px-5 py-7 sm:px-8 sm:py-9 lg:px-10">
          <div class="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div><p class="mb-2 text-xs font-semibold text-brand">THURSDAY, NOVEMBER 26</p><h1 class="brand-font text-2xl font-extrabold tracking-tight sm:text-[30px]">Good afternoon, ${escapeHtml(displayName.split(/[ ._-]/)[0])} <span aria-hidden="true">👋</span></h1><p class="mt-2 text-sm text-muted">Here’s your campus parking at a glance.</p></div>
            <div class="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-muted">${icon("clock", "h-4 w-4")} Updated just now</div>
          </div>
          <div class="mb-7 grid grid-cols-2 gap-3 lg:grid-cols-4 lg:gap-4">
            ${statCard("Total parking spaces", slots.length, "Across campus", "grid", "bg-blue-50 text-brand")}
            ${statCard("Available now", totals.available, `${Math.round(totals.available / slots.length * 100)}% of total capacity`, "car", "bg-emerald-50 text-mint")}
            ${statCard("Currently occupied", totals.occupied, "Live occupancy", "pin", "bg-amber-50 text-amber-600")}
            ${statCard("Reserved spaces", totals.reserved, "Scheduled arrivals", "clock", "bg-violet-50 text-violet-600")}
          </div>
          <div class="grid items-start gap-5 xl:grid-cols-[minmax(0,1.65fr)_minmax(300px,.8fr)]">
            <section id="parking-map" class="min-w-0 rounded-2xl border border-slate-200/80 bg-white p-5 shadow-soft sm:p-6">
              <div class="mb-5 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div><div class="flex items-center gap-2"><h2 class="brand-font text-lg font-extrabold">Parking lot A</h2><span class="rounded-md bg-slate-100 px-2 py-1 text-[10px] font-bold text-slate-500">MAIN LOT</span></div><p class="mt-1 text-xs text-muted">Select an available space to reserve it.</p></div>
                <label class="relative block sm:w-48">${icon("search", "pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400")}<input id="slot-search" type="search" value="${escapeHtml(searchValue)}" placeholder="Find a space..." class="w-full rounded-lg border border-slate-200 py-2.5 pl-9 pr-3 text-xs outline-none focus:border-brand focus:ring-2 focus:ring-blue-100"></label>
              </div>
              <div class="mb-5 flex flex-wrap items-center justify-between gap-3">
                <div class="flex flex-wrap gap-1.5" role="group" aria-label="Filter parking spaces">
                  ${filterButton("all", "All spaces", slots.length)}
                  ${filterButton("available", "Available", totals.available)}
                  ${filterButton("occupied", "Occupied", totals.occupied)}
                  ${filterButton("reserved", "Reserved", totals.reserved)}
                </div>
                <div class="flex gap-3 text-[10px] font-medium text-muted"><span class="flex items-center gap-1.5"><i class="h-2.5 w-2.5 rounded-sm bg-emerald-100 ring-1 ring-emerald-300"></i>Free</span><span class="flex items-center gap-1.5"><i class="h-2.5 w-2.5 rounded-sm bg-slate-100 ring-1 ring-slate-300"></i>Occupied</span><span class="flex items-center gap-1.5"><i class="h-2.5 w-2.5 rounded-sm bg-amber-100 ring-1 ring-amber-300"></i>Reserved</span></div>
              </div>
              <div class="mb-4 flex items-center justify-center gap-2 rounded-lg bg-slate-100 py-2 text-[10px] font-bold uppercase tracking-[.16em] text-slate-400">${icon("chevron", "h-3 w-3 -rotate-90")} Entrance</div>
              <div id="slot-grid" class="scrollbar-thin grid grid-cols-4 gap-2.5 sm:grid-cols-5 sm:gap-3 lg:grid-cols-6">
                ${filteredSlots.length ? filteredSlots.map(renderSlot).join("") : `<p class="col-span-full rounded-xl bg-slate-50 p-8 text-center text-sm text-muted">No spaces match your search.</p>`}
              </div>
              <div class="mt-5 flex items-center justify-center gap-2 rounded-lg bg-slate-100 py-2 text-[10px] font-bold uppercase tracking-[.16em] text-slate-400">${icon("chevron", "h-3 w-3 rotate-90")} Campus road</div>
              <p class="mt-4 text-center text-[11px] text-muted">Parking occupancy shown for demonstration. Availability is stored in this browser.</p>
            </section>
            <aside class="space-y-5">
              <section class="overflow-hidden rounded-2xl border border-slate-200/80 bg-white shadow-soft">
                <div class="flex items-center justify-between border-b border-slate-100 px-5 py-4"><div><h2 class="brand-font text-sm font-extrabold">Your parking</h2><p class="mt-1 text-xs text-muted">Your active reservation</p></div><span class="rounded-full bg-slate-100 px-2.5 py-1 text-[10px] font-bold text-slate-500">DEMO</span></div>
                <div id="my-parking" class="p-5">${renderMyParking()}</div>
              </section>
              <section class="rounded-2xl bg-[#162b4c] p-5 text-white shadow-soft">
                <div class="flex items-center justify-between"><div><p class="text-xs font-semibold text-blue-200">CAMPUS PARKING</p><h2 class="brand-font mt-1 text-lg font-extrabold">Make room for<br>what matters.</h2></div><div class="grid h-11 w-11 place-items-center rounded-xl bg-white/10 text-blue-200">${icon("car", "h-6 w-6")}</div></div>
                <p class="mt-3 text-xs leading-5 text-slate-300">A little planning makes campus arrivals smoother for everyone.</p>
                <a href="#parking-map" class="mt-4 inline-flex items-center gap-1 text-xs font-bold text-blue-200 hover:text-white">View parking map ${icon("chevron", "h-3.5 w-3.5")}</a>
              </section>
            </aside>
          </div>
          <footer class="mt-8 flex flex-col justify-between gap-2 border-t border-slate-200 pt-5 text-[11px] text-muted sm:flex-row"><span>DIU Smart Parking · Campus mobility made simpler</span><span>Demo interface · No live parking data</span></footer>
        </main>
      </section>
    </div>`;

  document.querySelector("#slot-search").addEventListener("input", (event) => {
    searchValue = event.target.value;
    updateSlotGrid();
  });
  document.querySelectorAll("[data-filter]").forEach((button) => {
    button.addEventListener("click", () => {
      activeFilter = button.dataset.filter;
      updateSlotGrid();
    });
  });
  document.querySelectorAll("[data-slot]").forEach((button) => {
    button.addEventListener("click", () => changeSlot(button.dataset.slot));
  });
  document.querySelector("#signout-button").addEventListener("click", () => {
    sessionStorage.removeItem("diu-parking-demo-session");
    sessionStorage.removeItem("diu-parking-demo-email");
    renderLogin();
  });
  document.querySelector("#notification-button").addEventListener("click", () => showToast("You’re all caught up."));
  document.querySelector("#activity-link").addEventListener("click", () => showToast("Activity history is not available in demo mode."));
}

function statCard(title, value, caption, iconName, colorClasses) {
  return `<article class="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-soft sm:p-5"><div class="mb-5 flex items-center justify-between"><span class="text-[11px] font-semibold text-muted sm:text-xs">${title}</span><span class="grid h-8 w-8 place-items-center rounded-lg ${colorClasses}">${icon(iconName, "h-4 w-4")}</span></div><p class="brand-font text-2xl font-extrabold tracking-tight sm:text-[28px]">${value}</p><p class="mt-1 text-[10px] text-muted sm:text-[11px]">${caption}</p></article>`;
}

function filterButton(value, label, count) {
  const selected = activeFilter === value;
  return `<button data-filter="${value}" class="rounded-lg px-2.5 py-2 text-[10px] font-semibold transition sm:px-3 ${selected ? "bg-ink text-white" : "bg-slate-50 text-muted hover:bg-slate-100"}">${label}<span class="ml-1 opacity-70">${count}</span></button>`;
}

function renderSlot(slot) {
  const states = {
    available: { classes: "border-emerald-200 bg-emerald-50 text-emerald-800 hover:border-emerald-400 hover:shadow-md hover:shadow-emerald-100", label: "Available", button: "Reserve" },
    occupied: { classes: "cursor-not-allowed border-slate-200 bg-slate-50 text-slate-400", label: "Occupied", button: "Occupied" },
    reserved: { classes: "cursor-not-allowed border-amber-200 bg-amber-50 text-amber-800", label: "Reserved", button: "Reserved" }
  };
  const state = states[slot.status];
  return `<button data-slot="${slot.id}" ${slot.status !== "available" ? "disabled" : ""} aria-label="${slot.id}, ${state.label}, ${slot.type}" class="slot min-h-[76px] rounded-xl border p-2 text-center ${state.classes}">
    <span class="mx-auto mb-1.5 block w-fit">${icon("car", "h-4 w-4")}</span>
    <span class="block text-xs font-extrabold">${slot.id}</span>
    <span class="mt-0.5 block truncate text-[9px] opacity-75">${slot.type}</span>
  </button>`;
}

function renderMyParking() {
  const reservation = slots.find((slot) => slot.status === "reserved" && slot.reservedBy === "me");
  if (!reservation) {
    return `<div class="rounded-xl border border-dashed border-slate-200 px-4 py-7 text-center"><div class="mx-auto mb-3 grid h-10 w-10 place-items-center rounded-full bg-slate-50 text-slate-400">${icon("car", "h-5 w-5")}</div><p class="text-xs font-bold text-ink">No active reservation</p><p class="mt-1 text-[11px] text-muted">Choose an available space on the map.</p></div>`;
  }
  return `<div class="rounded-xl bg-emerald-50 p-4"><div class="flex items-start justify-between"><div><p class="text-[10px] font-bold uppercase tracking-[.12em] text-emerald-700">Reserved space</p><p class="brand-font mt-1 text-2xl font-extrabold text-ink">${reservation.id}</p></div><span class="rounded-full bg-white px-2 py-1 text-[9px] font-bold text-emerald-700">ACTIVE</span></div><div class="mt-3 flex items-center gap-2 text-[11px] text-muted">${icon("pin", "h-3.5 w-3.5")} Parking lot A · ${reservation.type}</div><button id="release-reservation" class="mt-4 w-full rounded-lg border border-emerald-200 bg-white py-2 text-xs font-bold text-emerald-800 transition hover:bg-emerald-100">Cancel reservation</button></div>`;
}

function updateSlotGrid() {
  const filteredSlots = slots.filter((slot) => {
    const matchesStatus = activeFilter === "all" || slot.status === activeFilter;
    const matchesSearch = slot.id.toLowerCase().includes(searchValue.toLowerCase()) ||
      slot.type.toLowerCase().includes(searchValue.toLowerCase());
    return matchesStatus && matchesSearch;
  });
  const grid = document.querySelector("#slot-grid");
  if (grid) grid.innerHTML = filteredSlots.length ? filteredSlots.map(renderSlot).join("") : `<p class="col-span-full rounded-xl bg-slate-50 p-8 text-center text-sm text-muted">No spaces match your search.</p>`;
  document.querySelectorAll("[data-filter]").forEach((button) => {
    const selected = button.dataset.filter === activeFilter;
    button.className = `rounded-lg px-2.5 py-2 text-[10px] font-semibold transition sm:px-3 ${selected ? "bg-ink text-white" : "bg-slate-50 text-muted hover:bg-slate-100"}`;
  });
  document.querySelectorAll("[data-slot]").forEach((button) => {
    button.addEventListener("click", () => changeSlot(button.dataset.slot));
  });
}

function changeSlot(id) {
  const existing = slots.find((slot) => slot.status === "reserved" && slot.reservedBy === "me");
  const target = slots.find((slot) => slot.id === id);
  if (!target || target.status !== "available") return;
  if (existing) {
    showToast(`Cancel ${existing.id} before choosing another space.`);
    return;
  }
  target.status = "reserved";
  target.reservedBy = "me";
  saveSlots();
  renderDashboard();
  showToast(`${id} reserved for your visit.`);
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, (character) => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}

document.addEventListener("click", (event) => {
  if (event.target.closest("#release-reservation")) {
    const reservation = slots.find((slot) => slot.status === "reserved" && slot.reservedBy === "me");
    if (!reservation) return;
    reservation.status = "available";
    delete reservation.reservedBy;
    saveSlots();
    renderDashboard();
    showToast(`${reservation.id} reservation cancelled.`);
  }
});

if (sessionStorage.getItem("diu-parking-demo-session") === "active") {
  renderDashboard();
} else {
  renderLogin();
}
