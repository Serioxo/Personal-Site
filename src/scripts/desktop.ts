import "./email";

const mq = window.matchMedia("(max-width: 899px)");
const STORAGE = "jm-pos";

type Pos = { x: number; y: number; w: number; h: number };

const floating = new Map<string, Pos>();
let z = 2;
let cascade = 0;

function isMobile(): boolean {
  return mq.matches;
}

function taskbarHeight(): number {
  const raw = getComputedStyle(document.documentElement).getPropertyValue("--taskbar");
  const parsed = Number.parseInt(raw, 10);
  return Number.isFinite(parsed) ? parsed : 40;
}

function winById(id: string): HTMLElement | null {
  return document.getElementById(`win-${id}`);
}

function titleOf(win: HTMLElement): string {
  return win.querySelector("h2")?.textContent?.trim() || "window";
}

function load(): Record<string, Pos> {
  try {
    const raw = sessionStorage.getItem(STORAGE);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return {};
    return parsed as Record<string, Pos>;
  } catch {
    return {};
  }
}

function readPos(id: string): Pos | null {
  const pos = load()[id];
  if (!pos) return null;
  const values = [pos.x, pos.y, pos.w, pos.h];
  if (!values.every((value) => typeof value === "number" && Number.isFinite(value))) return null;
  return pos;
}

function save(win: HTMLElement): void {
  if (isMobile() || win.classList.contains("is-max")) return;
  const id = win.dataset.window;
  if (!id) return;
  const all = load();
  all[id] = {
    x: win.offsetLeft,
    y: win.offsetTop,
    w: win.offsetWidth,
    h: win.offsetHeight,
  };
  try {
    sessionStorage.setItem(STORAGE, JSON.stringify(all));
  } catch {
    /* sessionStorage can throw in private mode */
  }
}

function clamp(win: HTMLElement, x: number, y: number): { x: number; y: number } {
  const desk = document.getElementById("desktop");
  const width = desk?.clientWidth ?? window.innerWidth;
  const height = desk?.clientHeight ?? window.innerHeight;
  const maxX = Math.max(0, width - win.offsetWidth);
  const maxY = Math.max(0, height - taskbarHeight() - win.offsetHeight);
  return {
    x: Math.min(Math.max(0, x), maxX),
    y: Math.min(Math.max(0, y), maxY),
  };
}

function placeFresh(win: HTMLElement): void {
  const id = win.dataset.window ?? "";
  const saved = readPos(id);
  if (saved) {
    if (saved.w > 220) win.style.width = `${saved.w}px`;
    if (saved.h > 140) win.style.height = `${saved.h}px`;
    const pos = clamp(win, saved.x, saved.y);
    win.style.left = `${pos.x}px`;
    win.style.top = `${pos.y}px`;
    return;
  }
  const desk = document.getElementById("desktop");
  const iconCol = 108;
  const area = desk?.clientWidth ?? window.innerWidth;
  const x = Math.max(iconCol, (area - win.offsetWidth) / 2) + cascade * 22;
  const y = 20 + cascade * 22;
  const pos = clamp(win, x, y);
  win.style.left = `${pos.x}px`;
  win.style.top = `${pos.y}px`;
  cascade += 1;
}

function syncTasks(): void {
  const host = document.getElementById("tasks");
  if (!host) return;
  const open = [...document.querySelectorAll<HTMLElement>(".window.is-open")];
  const ids = new Set(open.map((win) => win.dataset.window));
  host.querySelectorAll<HTMLButtonElement>("[data-task]").forEach((button) => {
    if (!ids.has(button.dataset.task)) button.remove();
  });

  for (const win of open) {
    const id = win.dataset.window;
    if (!id) continue;
    let button = host.querySelector<HTMLButtonElement>(`[data-task="${CSS.escape(id)}"]`);
    if (!button) {
      button = document.createElement("button");
      button.type = "button";
      button.className = "btn task-btn";
      button.dataset.task = id;
      const icon = win.querySelector(".titlebar svg");
      if (icon) button.append(icon.cloneNode(true));
      const label = document.createElement("span");
      label.textContent = titleOf(win);
      button.append(label);
      host.append(button);
    }
    const pressed = win.classList.contains("is-active") && !win.classList.contains("is-min");
    button.classList.toggle("is-active", pressed);
    button.setAttribute("aria-pressed", pressed ? "true" : "false");
  }
}

function activateTop(): void {
  const open = [...document.querySelectorAll<HTMLElement>(".window.is-open:not(.is-min)")];
  open.sort((a, b) => Number(a.style.zIndex || 0) - Number(b.style.zIndex || 0));
  document.querySelectorAll(".window.is-active").forEach((win) => win.classList.remove("is-active"));
  open.at(-1)?.classList.add("is-active");
  syncTasks();
}

function bringToFront(win: HTMLElement): void {
  z += 1;
  win.style.zIndex = String(z);
  document.querySelectorAll(".window.is-active").forEach((item) => item.classList.remove("is-active"));
  if (!win.classList.contains("is-min")) win.classList.add("is-active");
  syncTasks();
}

function openWindow(id: string): void {
  const win = winById(id);
  if (!win) return;
  win.classList.add("is-open");
  win.classList.remove("is-min");
  win.setAttribute("role", "dialog");
  if (isMobile()) {
    win.style.left = "";
    win.style.top = "";
    win.style.width = "";
    win.style.height = "";
    win.classList.remove("is-max");
  } else if (!win.dataset.placed) {
    placeFresh(win);
    win.dataset.placed = "1";
    save(win);
  }
  bringToFront(win);
  win.focus();
}

function closeWindow(id: string): void {
  const win = winById(id);
  if (!win) return;
  win.classList.remove("is-open", "is-min", "is-max", "is-active");
  win.removeAttribute("role");
  activateTop();
  document.querySelector<HTMLElement>(`.desk-icon[data-open="${CSS.escape(id)}"]`)?.focus();
}

function minimise(id: string): void {
  const win = winById(id);
  if (!win) return;
  win.classList.add("is-min");
  win.classList.remove("is-active");
  activateTop();
  document.querySelector<HTMLButtonElement>(`[data-task="${CSS.escape(id)}"]`)?.focus();
}

function toggleMax(win: HTMLElement): void {
  const id = win.dataset.window;
  if (!id) return;
  const button = win.querySelector<HTMLButtonElement>('[data-action="max"]');
  if (win.classList.contains("is-max")) {
    win.classList.remove("is-max");
    const prev = floating.get(id);
    if (prev) {
      win.style.left = `${prev.x}px`;
      win.style.top = `${prev.y}px`;
      win.style.width = `${prev.w}px`;
      win.style.height = `${prev.h}px`;
    }
    button?.setAttribute("aria-label", `Maximise ${titleOf(win)}`);
  } else {
    floating.set(id, {
      x: win.offsetLeft,
      y: win.offsetTop,
      w: win.offsetWidth,
      h: win.offsetHeight,
    });
    win.style.width = "";
    win.style.height = "";
    win.classList.add("is-max");
    button?.setAttribute("aria-label", `Restore ${titleOf(win)}`);
  }
  bringToFront(win);
}

const MIN_W = 280;
const MIN_H = 160;

function resizeTo(win: HTMLElement, width: number, height: number): void {
  const desk = document.getElementById("desktop");
  const maxW = Math.max(MIN_W, (desk?.clientWidth ?? window.innerWidth) - win.offsetLeft);
  const maxH = Math.max(MIN_H, (desk?.clientHeight ?? window.innerHeight) - taskbarHeight() - win.offsetTop);
  win.style.width = `${Math.min(maxW, Math.max(MIN_W, width))}px`;
  win.style.height = `${Math.min(maxH, Math.max(MIN_H, height))}px`;
}

function bindResize(win: HTMLElement): void {
  const grip = win.querySelector<HTMLElement>("[data-resize]");
  if (!grip) return;

  grip.addEventListener("pointerdown", (event) => {
    if (isMobile() || win.classList.contains("is-max")) return;
    event.preventDefault();
    bringToFront(win);
    const originX = event.clientX;
    const originY = event.clientY;
    const startW = win.offsetWidth;
    const startH = win.offsetHeight;
    try {
      grip.setPointerCapture(event.pointerId);
    } catch {
      /* capture is unavailable for some pointer events */
    }

    const move = (ev: PointerEvent) => {
      resizeTo(win, startW + ev.clientX - originX, startH + ev.clientY - originY);
    };
    const up = (ev: PointerEvent) => {
      grip.removeEventListener("pointermove", move);
      grip.removeEventListener("pointerup", up);
      if (grip.hasPointerCapture(ev.pointerId)) grip.releasePointerCapture(ev.pointerId);
      save(win);
    };
    grip.addEventListener("pointermove", move);
    grip.addEventListener("pointerup", up);
  });

  grip.addEventListener("keydown", (event) => {
    if (isMobile() || win.classList.contains("is-max")) return;
    const step = event.shiftKey ? 48 : 16;
    let dw = 0;
    let dh = 0;
    if (event.key === "ArrowRight") dw = step;
    else if (event.key === "ArrowLeft") dw = -step;
    else if (event.key === "ArrowDown") dh = step;
    else if (event.key === "ArrowUp") dh = -step;
    else return;
    event.preventDefault();
    resizeTo(win, win.offsetWidth + dw, win.offsetHeight + dh);
    save(win);
  });
}

function bindDrag(win: HTMLElement): void {
  const bar = win.querySelector<HTMLElement>("[data-drag]");
  if (!bar) return;

  bar.addEventListener("pointerdown", (event) => {
    if (isMobile() || win.classList.contains("is-max")) {
      bringToFront(win);
      return;
    }
    if ((event.target as HTMLElement).closest("button")) {
      bringToFront(win);
      return;
    }
    bringToFront(win);
    const originX = event.clientX;
    const originY = event.clientY;
    const startLeft = win.offsetLeft;
    const startTop = win.offsetTop;
    bar.setPointerCapture(event.pointerId);

    const move = (ev: PointerEvent) => {
      const pos = clamp(win, startLeft + ev.clientX - originX, startTop + ev.clientY - originY);
      win.style.left = `${pos.x}px`;
      win.style.top = `${pos.y}px`;
    };
    const up = (ev: PointerEvent) => {
      bar.removeEventListener("pointermove", move);
      bar.removeEventListener("pointerup", up);
      if (bar.hasPointerCapture(ev.pointerId)) bar.releasePointerCapture(ev.pointerId);
      save(win);
    };
    bar.addEventListener("pointermove", move);
    bar.addEventListener("pointerup", up);
  });

  bar.addEventListener("dblclick", (event) => {
    if (isMobile() || (event.target as HTMLElement).closest("button")) return;
    toggleMax(win);
  });
}

function selectIcon(icon: Element): void {
  document.querySelectorAll(".desk-icon.is-selected").forEach((item) => item.classList.remove("is-selected"));
  icon.classList.add("is-selected");
}

function boot(): void {
  if (!document.documentElement.classList.contains("booting")) return;
  const screen = document.getElementById("boot");
  if (!screen) return;
  let finished = false;
  const finish = (event?: Event) => {
    if (finished) return;
    finished = true;
    if (event?.type === "keydown") event.preventDefault();
    document.documentElement.classList.remove("booting");
    window.clearTimeout(timer);
    window.removeEventListener("keydown", onKey, true);
    try {
      sessionStorage.setItem("jm-booted", "1");
    } catch {
      /* ignore */
    }
  };
  const onKey = (event: KeyboardEvent) => finish(event);
  const timer = window.setTimeout(() => finish(), 1500);
  window.addEventListener("keydown", onKey, true);
  screen.addEventListener("pointerdown", () => finish());
}

function clock(): void {
  const node = document.getElementById("clock");
  if (!node) return;
  const format = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/London",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
  const paint = () => {
    const value = format.format(new Date());
    node.textContent = value;
    node.setAttribute("datetime", value);
  };
  paint();
  window.setInterval(paint, 10000);
}

function menu(): void {
  const start = document.getElementById("start-btn");
  const panel = document.getElementById("start-menu");
  const shutdown = document.getElementById("shutdown");
  if (!start || !panel) return;

  const setOpen = (open: boolean, focusStart = false) => {
    panel.hidden = !open;
    start.setAttribute("aria-expanded", open ? "true" : "false");
    if (open) panel.querySelector<HTMLElement>("a, button:not(:disabled)")?.focus();
    else if (focusStart) start.focus();
  };

  start.addEventListener("click", () => setOpen(Boolean(panel.hidden)));

  document.getElementById("shutdown-open")?.addEventListener("click", () => {
    setOpen(false);
    if (!shutdown) return;
    shutdown.hidden = false;
    document.getElementById("shutdown-back")?.focus();
  });

  document.getElementById("shutdown-back")?.addEventListener("click", () => {
    if (shutdown) shutdown.hidden = true;
    start.focus();
  });

  document.addEventListener("pointerdown", (event) => {
    const target = event.target as Node;
    if (!panel.hidden && !panel.contains(target) && !start.contains(target)) setOpen(false);
  });

  document.addEventListener("keydown", (event) => {
    if (document.documentElement.classList.contains("booting")) return;
    if (event.key !== "Escape") return;
    if (shutdown && !shutdown.hidden) {
      shutdown.hidden = true;
      start.focus();
      return;
    }
    if (!panel.hidden) {
      setOpen(false, true);
      return;
    }
    const focused = document.activeElement?.closest<HTMLElement>(".window");
    const active = document.querySelector<HTMLElement>(".window.is-active:not(.is-min)");
    const id = focused?.dataset.window ?? active?.dataset.window;
    if (!id) return;
    event.preventDefault();
    closeWindow(id);
  });
}

function pointer(): void {
  document.addEventListener("click", (event) => {
    const target = event.target as HTMLElement;
    const action = target.closest<HTMLElement>("[data-action]");
    if (action) {
      const win = action.closest<HTMLElement>(".window");
      const id = win?.dataset.window;
      if (!win || !id) return;
      if (action.dataset.action === "close") closeWindow(id);
      else if (action.dataset.action === "min") minimise(id);
      else if (action.dataset.action === "max" && !isMobile()) toggleMax(win);
      return;
    }

    const task = target.closest<HTMLButtonElement>("[data-task]");
    if (task?.dataset.task) {
      const win = winById(task.dataset.task);
      if (!win) return;
      const active = win.classList.contains("is-active") && !win.classList.contains("is-min");
      if (active) minimise(task.dataset.task);
      else openWindow(task.dataset.task);
      return;
    }

    const opener = target.closest<HTMLElement>("[data-open]");
    if (!opener?.dataset.open) return;
    event.preventDefault();
    const id = opener.dataset.open;
    if (opener.classList.contains("desk-icon")) {
      selectIcon(opener);
      const detail = event instanceof MouseEvent ? event.detail : 0;
      if (detail === 0 || detail >= 2 || isMobile()) openWindow(id);
      return;
    }
    openWindow(id);
    const panel = document.getElementById("start-menu");
    const start = document.getElementById("start-btn");
    if (panel && start) {
      panel.hidden = true;
      start.setAttribute("aria-expanded", "false");
    }
  });

  document.addEventListener("pointerdown", (event) => {
    const target = event.target as HTMLElement;
    if (target.closest(".desk-icon, .window, .taskbar, .start-menu, .boot, .shutdown")) return;
    document.querySelectorAll(".desk-icon.is-selected").forEach((icon) => icon.classList.remove("is-selected"));
  });
}

function watchViewport(): void {
  mq.addEventListener("change", () => {
    document.querySelectorAll<HTMLElement>(".window").forEach((win) => {
      if (isMobile()) {
        win.classList.remove("is-max");
        win.style.left = "";
        win.style.top = "";
        win.style.width = "";
        win.style.height = "";
        return;
      }
      if (!win.classList.contains("is-open") || win.classList.contains("is-min")) return;
      const saved = win.dataset.window ? readPos(win.dataset.window) : null;
      if (saved) {
        if (saved.w > 220) win.style.width = `${saved.w}px`;
        if (saved.h > 140) win.style.height = `${saved.h}px`;
        const pos = clamp(win, saved.x, saved.y);
        win.style.left = `${pos.x}px`;
        win.style.top = `${pos.y}px`;
        win.dataset.placed = "1";
      } else if (!win.dataset.placed) {
        placeFresh(win);
        win.dataset.placed = "1";
      }
    });
  });
}

function init(): void {
  document.querySelectorAll<HTMLElement>(".window").forEach((win) => {
    bindDrag(win);
    bindResize(win);
  });
  document.querySelectorAll<HTMLElement>(".window.is-open").forEach((win) => {
    win.setAttribute("role", "dialog");
    if (!isMobile()) {
      placeFresh(win);
      win.dataset.placed = "1";
    }
    bringToFront(win);
  });
  boot();
  clock();
  menu();
  pointer();
  watchViewport();
}

init();
