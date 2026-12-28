(function () {
  const STORAGE_KEY = "edgegauge_docs_lang";

  const TOUR_PANELS = [
    {
      id: "rail",
      img: "mockups/01-floating-widget.png",
      captionEn: "Floating Multi-Widget Micro-Orb & Game-Chip Rails",
      captionTh: "แถบ Floating Multi-Widget แบบ Micro Orb และ Game Chip",
      dimEn: "Design Preview · Dual-Rail A/B",
      dimTh: "ภาพตัวอย่างดีไซน์ · Dual-Rail A/B",
      titleEn: "Ultra-Compact Micro-Orbs & Game Chips",
      titleTh: "ขนาดจิ๋ว Micro Orb 30 px และ Game Chip 22 px",
      descEn:
        "Keep live hardware metrics tucked unobtrusively along any monitor edge across two independent rails (Rail A & Rail B), reducing occupied screen area by ~77% compared to 62 px floating bubbles.",
      descTh:
        "วางตัวชี้วัดฮาร์ดแวร์ชิดขอบจอได้ทั้ง 4 ด้านแยก 2 รางอิสระ (Rail A & Rail B) ช่วยลดพื้นที่บังจอลงประมาณ 77% เมื่อเทียบกับวงกลมขนาด 62 px",
      bulletsEn: [
        "Three compact styles: Micro Orb (24–62 px), Game Chip (22 px pill), and animated Liquid Mini.",
        "Smart Alert Override pulses only the individual orb/chip crossing its configured threshold.",
        "Global Win32 cursor dragging (SWP_NOACTIVATE) snaps smoothly to Left, Right, Top, or Bottom edges.",
      ],
      bulletsTh: [
        "เลือกได้ 3 สไตล์: Micro Orb (24–62 px), Game Chip (22 px) และ Liquid Mini คลื่นน้ำอนิเมชั่น",
        "Smart Alert Override กะพริบเตือนเฉพาะปุ่มจิ๋วตัวที่ค่าเกินเกณฑ์ที่ตั้งไว้",
        "ลากด้วย Win32 cursor tracking (SWP_NOACTIVATE) ดูดติดขอบ ซ้าย/ขวา/บน/ล่าง โดยไม่แย่งโฟกัสเกม",
      ],
    },
    {
      id: "flyout",
      img: "mockups/02-full-widget.png",
      captionEn: "Synchronized Full Telemetry Flyout Panel",
      captionTh: "แผงข้อมูลแบบเต็ม Full Telemetry Flyout ที่ Sync ตรงกัน",
      dimEn: "One-Click Expand · Pin / Lock",
      dimTh: "คลิกเดียวกางแผง · ปุ่ม Pin / Lock",
      titleEn: "Complete System Snapshot in One Click",
      titleTh: "ดูรายละเอียดระบบครบชุดได้ในคลิกเดียว",
      descEn:
        "Clicking any floating orb or chip expands a translucent acrylic telemetry dashboard synchronized with every widget currently pinned on your active profile.",
      descTh:
        "คลิกที่ปุ่มจิ๋วตัวใดก็ได้เพื่อกางแผงข้อมูลโปร่งแสงแบบเต็มที่ Sync ตรงกับวิดเจ็ตทั้งหมดที่เปิดไว้ในโปรไฟล์ปัจจุบัน",
      bulletsEn: [
        "Displays active profile badge (Desktop / Fullscreen), separate dGPU/iGPU metrics, and RAM + top apps.",
        "Shows live network sparkline across all physical & virtual adapters with PINNED/HIDDEN indicators.",
        "Includes per-drive storage bars, NVMe temps, battery Watt rate, ICMP ping/jitter, and Pin/Lock toggles.",
      ],
      bulletsTh: [
        "แสดงป้ายโปรไฟล์ปัจจุบัน การ์ดจอแยก dGPU/iGPU และ RAM พร้อมรายชื่อแอปที่กินหน่วยความจำสูงสุด",
        "กราฟความเร็วเน็ตแบบสดแยกทุก Adapter (Wi-Fi/Ethernet/Virtual) พร้อมป้าย PINNED/HIDDEN",
        "แถบพื้นที่ว่างแยกลูก, อุณหภูมิ NVMe, แบตเตอรี่/วัตต์, Ping/Jitter และปุ่ม Pin/Lock",
      ],
    },
    {
      id: "settings",
      img: "mockups/03-main-program.png",
      captionEn: "Control Center — Dual-Profile Layout & Split-Privilege Config",
      captionTh: "หน้า Control Center — ตั้งค่า 2 โปรไฟล์และ Split-Privilege",
      dimEn: "5 Tabs · Zero-Flicker Updates",
      dimTh: "5 แท็บ · อัปเดตไร้การกระพริบ",
      titleEn: "Independent Desktop & Fullscreen Profiles",
      titleTh: "แยกตั้งค่า Desktop และ Fullscreen อิสระ 100%",
      descEn:
        "Configure every detail across five tabs (Overview, Profiles & Layout, Alerts & Rules, Sensors & Service, Startup & Tray) with live scaled orb previews and instant 1-click controls.",
      descTh:
        "ปรับแต่งได้ครบทุกจุดผ่าน 5 แท็บ (Overview, Profiles & Layout, Alerts & Rules, Sensors & Service, Startup & Tray) พร้อมตัวอย่าง Preview สดและปุ่มกดติดทันทีในคลิกเดียว",
      bulletsEn: [
        "Separate style, size, opacity, dock edge, Peek Half-Hide, Auto-Ghost, and widget lists per profile.",
        "Interactive Per-App Rules Builder for Hide All, Force Fullscreen, or Force Desktop overrides.",
        "One-click management for the optional Tier 2 Scheduled Task (edgegauge-sensor-svc.exe) and PawnIO status.",
      ],
      bulletsTh: [
        "แยกสไตล์ ขนาด ความโปร่งแสง ขอบจอ Peek Half-Hide Auto-Ghost และรายการวิดเจ็ตคนละชุดต่อโปรไฟล์",
        "ตัวสร้างกฎรายแอป (Hide All / Force Fullscreen / Force Desktop) แก้ไขได้โดยตรงในหน้าตั้งค่า",
        "จัดการบริการเสริม Tier 2 (edgegauge-sensor-svc.exe) และเช็กสถานะไดรเวอร์ PawnIO ได้ในคลิกเดียว",
      ],
    },
  ];

  const WIDGETS = [
    // Compute & Separable GPUs (10)
    { id: "cpu", tag: "CPU", cat: "compute", tier: 1, sample: "21%", en: "CPU Load", th: "โหลด CPU" },
    { id: "cpu_temp", tag: "CTMP", cat: "compute", tier: 2, sample: "53°C", en: "CPU Temperature", th: "อุณหภูมิ CPU" },
    { id: "cpu_clock", tag: "GHz", cat: "compute", tier: 1, sample: "4.18G", en: "CPU Boost Clock", th: "ความเร็ว CPU Boost" },
    { id: "cpu_power", tag: "CPW", cat: "compute", tier: 2, sample: "26.8W", en: "CPU Package Power", th: "กำลังไฟ CPU (RAPL)" },
    { id: "gpu_0", tag: "RTX", cat: "compute", tier: 1, sample: "48°C", en: "Discrete GPU (GPU0)", th: "การ์ดจอแยก (GPU0)" },
    { id: "vram_0", tag: "VRM", cat: "compute", tier: 1, sample: "0.7G", en: "VRAM Usage (GPU0)", th: "หน่วยความจำ VRAM" },
    { id: "gpu_pwr_0", tag: "GPW", cat: "compute", tier: 1, sample: "18.1W", en: "GPU0 Board Power", th: "กำลังไฟการ์ดจอแยก" },
    { id: "gpu_clk_0", tag: "GCK", cat: "compute", tier: 1, sample: "2.4G", en: "GPU0 Core Clock", th: "ความเร็ว Core GPU0" },
    { id: "gpu_1", tag: "iGPU", cat: "compute", tier: 1, sample: "8%", en: "Integrated GPU (GPU1)", th: "การ์ดจอออนบอร์ด (GPU1)" },
    { id: "fg_app", tag: "APP", cat: "compute", tier: 1, sample: "1.4%", en: "Foreground App Load", th: "โหลดแอปหน้าสุด" },

    // Memory & Per-Drive Storage (6)
    { id: "ram", tag: "RAM", cat: "memory", tier: 1, sample: "49%", en: "RAM Usage", th: "การใช้ RAM" },
    { id: "swap", tag: "SWP", cat: "memory", tier: 1, sample: "0.4G", en: "Swap / Pagefile", th: "Swap / Pagefile" },
    { id: "disk_c", tag: "C:", cat: "memory", tier: 1, sample: "220G", en: "Disk C: Free Space", th: "พื้นที่ว่างไดรฟ์ C:" },
    { id: "disk_d", tag: "D:", cat: "memory", tier: 1, sample: "87G", en: "Disk D: Free Space", th: "พื้นที่ว่างไดรฟ์ D:" },
    { id: "disk_z", tag: "Z:", cat: "memory", tier: 1, sample: "238G", en: "Disk Z: Free Space", th: "พื้นที่ว่างไดรฟ์ Z:" },
    { id: "disk_io", tag: "I/O", cat: "memory", tier: 1, sample: "R12 W4", en: "Disk Read/Write Speed", th: "ความเร็วอ่าน/เขียนดิสก์" },

    // Network (6)
    { id: "net_phys_wifi", tag: "WiF", cat: "network", tier: 1, sample: "↓4.2M", en: "Wi-Fi Adapter Speed", th: "ความเร็วเน็ต Wi-Fi" },
    { id: "net_virt_veth", tag: "vET", cat: "network", tier: 1, sample: "↓0 ↑0", en: "Ethernet / vETH", th: "Ethernet / vETH" },
    { id: "net_virt_vsw", tag: "vSW", cat: "network", tier: 1, sample: "↓0 ↑0", en: "Virtual Switch / VPN", th: "Virtual Switch / VPN" },
    { id: "wifi_sig", tag: "SIG", cat: "network", tier: 1, sample: "93%", en: "Wi-Fi Signal & RSSI", th: "สัญญาณ Wi-Fi & RSSI" },
    { id: "ping_jitter", tag: "JIT", cat: "network", tier: 1, sample: "±4ms", en: "Ping Jitter & Loss", th: "Ping Jitter & Loss" },
    { id: "net_session", tag: "DAT", cat: "network", tier: 1, sample: "1.8G", en: "Session Data Used", th: "ปริมาณข้อมูลที่ใช้รอบนี้" },

    // Battery & Gaming Extras (6)
    { id: "battery", tag: "BAT", cat: "gaming", tier: 1, sample: "100%", en: "Battery & Watt Rate", th: "แบตเตอรี่และวัตต์" },
    { id: "ping", tag: "PNG", cat: "gaming", tier: 1, sample: "18ms", en: "ICMP Ping Latency", th: "ค่า Latency (Ping)" },
    { id: "nvme_0", tag: "NV0", cat: "gaming", tier: 2, sample: "38°C", en: "NVMe 0 SMART Temp", th: "อุณหภูมิ NVMe 0" },
    { id: "nvme_1", tag: "NV1", cat: "gaming", tier: 2, sample: "48°C", en: "NVMe 1 SMART Temp", th: "อุณหภูมิ NVMe 1" },
    { id: "fps", tag: "FPS", cat: "gaming", tier: 2, sample: "144", en: "ETW FPS / FrameTime", th: "FPS / FrameTime (ETW)" },
    { id: "fps_low", tag: "1%L", cat: "gaming", tier: 2, sample: "118", en: "1% Low FPS / P99", th: "1% Low FPS / P99" },

    // Desktop & Fullscreen Utilities (4)
    { id: "clock", tag: "CLK", cat: "util", tier: 1, sample: "19:30", en: "24h Mini Clock", th: "นาฬิกา 24 ชม." },
    { id: "volume", tag: "VOL", cat: "util", tier: 1, sample: "68%", en: "Speaker Volume / Mute", th: "ระดับเสียงลำโพง" },
    { id: "mic", tag: "MIC", cat: "util", tier: 1, sample: "ON", en: "Microphone Status", th: "สถานะไมโครโฟน" },
    { id: "uptime", tag: "UP", cat: "util", tier: 1, sample: "6h 50m", en: "System Uptime", th: "ระยะเวลาเปิดเครื่อง" },
  ];

  let currentLang = "en";
  let currentTour = "rail";
  let currentCat = "all";
  let isFullscreenSim = false;
  let isAlertSim = false;

  function detectLang() {
    const q = new URLSearchParams(window.location.search).get("lang");
    if (q === "th" || q === "en") return q;
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "th" || saved === "en") return saved;
    return (navigator.language || "").toLowerCase().startsWith("th") ? "th" : "en";
  }

  function applyLang(lang) {
    currentLang = lang === "th" ? "th" : "en";
    localStorage.setItem(STORAGE_KEY, currentLang);
    document.documentElement.lang = currentLang;

    document.title =
      currentLang === "th"
        ? "EdgeGauge — วิดเจ็ตมอนิเตอร์ระบบแบบไร้ Admin และ Game HUD เต็มจออัตโนมัติสำหรับ Windows 10/11"
        : "EdgeGauge — Zero-Admin Floating Multi-Widget Monitor & Auto Fullscreen HUD for Windows 10/11";

    document.querySelectorAll("[data-en][data-th]").forEach((el) => {
      const val = el.getAttribute(currentLang === "th" ? "data-th" : "data-en");
      if (val !== null) el.textContent = val;
    });

    const toggleBtn = document.getElementById("lang-toggle-btn");
    if (toggleBtn) toggleBtn.textContent = currentLang === "th" ? "TH" : "EN";

    renderWorkbench();
    renderTour(currentTour);
    renderWidgets(currentCat);
  }

  function renderWorkbench() {
    const stage = document.getElementById("wb-stage");
    const deskBtn = document.getElementById("wb-desktop-btn");
    const fsBtn = document.getElementById("wb-fs-btn");
    const alertBtn = document.getElementById("wb-alert-btn");
    const badge = document.getElementById("wb-badge");
    const summary = document.getElementById("wb-summary");
    const title = document.getElementById("wb-profile-title");
    const ghostPill = document.getElementById("wb-ghost-pill");
    const style = document.getElementById("wb-style");
    const size = document.getElementById("wb-size");
    const edge = document.getElementById("wb-edge");
    const opacity = document.getElementById("wb-opacity");
    const poll = document.getElementById("wb-poll");
    const alertState = document.getElementById("wb-alert-state");
    const rtx = document.getElementById("sim-rtx");
    const rtxVal = document.getElementById("sim-rtx-val");

    if (!stage) return;
    stage.classList.toggle("is-fullscreen", isFullscreenSim);
    deskBtn?.setAttribute("aria-pressed", String(!isFullscreenSim));
    fsBtn?.setAttribute("aria-pressed", String(isFullscreenSim));
    alertBtn?.setAttribute("aria-pressed", String(isAlertSim));

    if (badge) {
      badge.textContent = isFullscreenSim ? "Fullscreen (Auto)" : "Desktop (Auto)";
      badge.className = isFullscreenSim ? "tag tag-amber" : "tag tag-emerald";
    }
    if (summary) {
      summary.textContent = isFullscreenSim
        ? currentLang === "th"
          ? "Top Bar · Game Chip 22 px · Ghost ON 68%"
          : "Top Bar · Game Chip 22 px · Ghost ON 68%"
        : currentLang === "th"
          ? "Right Rail · Micro Orb 30 px · Opacity 88%"
          : "Right Rail · Micro Orb 30 px · Opacity 88%";
    }
    if (title) {
      title.textContent =
        currentLang === "th"
          ? isFullscreenSim
            ? "ค่าโปรไฟล์ Fullscreen ปัจจุบัน"
            : "ค่าโปรไฟล์ Desktop ปัจจุบัน"
          : isFullscreenSim
            ? "Fullscreen Profile Parameters"
            : "Desktop Profile Parameters";
    }
    if (ghostPill) ghostPill.textContent = isFullscreenSim ? "Ghost: ON (Alt)" : "Ghost: OFF";
    if (style) style.textContent = isFullscreenSim ? "Game Chip" : "Micro Orb";
    if (size) size.textContent = isFullscreenSim ? "22 px" : "30 px";
    if (edge) edge.textContent = isFullscreenSim ? "Top Game-Bar" : "Right Rail";
    if (opacity) opacity.textContent = isFullscreenSim ? "68%" : "88%";
    if (poll) poll.textContent = isFullscreenSim ? "1500 ms (Eco)" : "1000 ms";
    if (alertState) {
      alertState.textContent = isAlertSim
        ? currentLang === "th"
          ? "RTX 86°C Pulse"
          : "RTX 86°C Pulse"
        : currentLang === "th"
          ? "ปกติ"
          : "Normal";
    }
    rtx?.classList.toggle("is-alert", isAlertSim);
    if (rtxVal) rtxVal.textContent = isAlertSim ? "86°" : "50°";
  }

  function renderTour(id) {
    const panel = TOUR_PANELS.find((p) => p.id === id) || TOUR_PANELS[0];
    currentTour = panel.id;

    document.querySelectorAll("[data-tour]").forEach((btn) => {
      btn.setAttribute("aria-selected", String(btn.getAttribute("data-tour") === panel.id));
    });

    const img = document.getElementById("tour-img");
    const cap = document.getElementById("tour-caption");
    const dim = document.getElementById("tour-dim");
    const title = document.getElementById("tour-title");
    const desc = document.getElementById("tour-desc");
    const bullets = document.getElementById("tour-bullets");

    if (img) {
      img.src = panel.img;
      img.alt = currentLang === "th" ? panel.captionTh : panel.captionEn;
    }
    if (cap) cap.textContent = currentLang === "th" ? panel.captionTh : panel.captionEn;
    if (dim) dim.textContent = currentLang === "th" ? panel.dimTh : panel.dimEn;
    if (title) title.textContent = currentLang === "th" ? panel.titleTh : panel.titleEn;
    if (desc) desc.textContent = currentLang === "th" ? panel.descTh : panel.descEn;
    if (bullets) {
      const list = currentLang === "th" ? panel.bulletsTh : panel.bulletsEn;
      bullets.innerHTML = list
        .map((txt) => `<li><span class="spec-bullet">›</span><span>${txt}</span></li>`)
        .join("");
    }
  }

  function renderWidgets(cat) {
    currentCat = cat || "all";
    document.querySelectorAll("[data-cat]").forEach((btn) => {
      btn.setAttribute("aria-pressed", String(btn.getAttribute("data-cat") === currentCat));
    });

    const grid = document.getElementById("widget-grid");
    if (!grid) return;
    const filtered = currentCat === "all" ? WIDGETS : WIDGETS.filter((w) => w.cat === currentCat);
    grid.innerHTML = filtered
      .map((w) => {
        const name = currentLang === "th" ? w.th : w.en;
        const tierLabel = w.tier === 1 ? "Tier 1" : "Tier 2";
        const tierCls = w.tier === 1 ? "t1" : "t2";
        return `
          <article class="widget-tile">
            <div class="wt-top">
              <span class="wt-tag">${w.tag}</span>
              <span class="wt-tier ${tierCls}">${tierLabel}</span>
            </div>
            <div class="wt-name">${name}</div>
            <div class="wt-meta">
              <span>${w.id}</span>
              <span class="wt-sample">${w.sample}</span>
            </div>
          </article>
        `;
      })
      .join("");
  }

  function bindEvents() {
    document.getElementById("lang-toggle-btn")?.addEventListener("click", () => {
      applyLang(currentLang === "th" ? "en" : "th");
    });

    document.getElementById("wb-desktop-btn")?.addEventListener("click", () => {
      isFullscreenSim = false;
      renderWorkbench();
    });

    document.getElementById("wb-fs-btn")?.addEventListener("click", () => {
      isFullscreenSim = true;
      renderWorkbench();
    });

    document.getElementById("wb-alert-btn")?.addEventListener("click", () => {
      isAlertSim = !isAlertSim;
      renderWorkbench();
    });

    const tourTabs = Array.from(document.querySelectorAll("[data-tour]"));
    tourTabs.forEach((btn, idx) => {
      btn.addEventListener("click", () => renderTour(btn.getAttribute("data-tour") || "rail"));
      btn.addEventListener("keydown", (ev) => {
        if (ev.key === "ArrowRight") {
          const next = tourTabs[(idx + 1) % tourTabs.length];
          next.focus();
          renderTour(next.getAttribute("data-tour") || "rail");
        } else if (ev.key === "ArrowLeft") {
          const prev = tourTabs[(idx - 1 + tourTabs.length) % tourTabs.length];
          prev.focus();
          renderTour(prev.getAttribute("data-tour") || "rail");
        }
      });
    });

    document.querySelectorAll("[data-cat]").forEach((btn) => {
      btn.addEventListener("click", () => renderWidgets(btn.getAttribute("data-cat") || "all"));
    });

    document.querySelectorAll("[data-copy-target]").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const id = btn.getAttribute("data-copy-target");
        const el = id ? document.getElementById(id) : null;
        if (!el) return;
        try {
          await navigator.clipboard.writeText(el.textContent || "");
          const orig = btn.getAttribute(currentLang === "th" ? "data-th" : "data-en") || "Copy";
          btn.textContent = currentLang === "th" ? "✓ คัดลอกแล้ว" : "✓ Copied";
          setTimeout(() => {
            btn.textContent = orig;
          }, 1500);
        } catch {
          // Ignore clipboard errors in restricted frames
        }
      });
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    bindEvents();
    applyLang(detectLang());
  });
})();
