(() => {
  const ua = navigator.userAgent || "";
  const isPS4 = /PlayStation 4/i.test(ua);
  const match = ua.match(/(?:PlayStation 4).*?(\d+\.\d+)/i);
  const detectedFw = match ? match[1] : (isPS4 ? "14.02" : null);

  // DOM elements
  const elFw = document.getElementById("fw-val");
  const elDotFw = document.getElementById("fw-dot");
  const elPlat = document.getElementById("plat-val");
  const elDotPlat = document.getElementById("plat-dot");
  const elBtn = document.getElementById("launch-btn");
  const elStatus = document.getElementById("status-text");
  const elTrack = document.getElementById("progress-track");
  const elBar = document.getElementById("progress-bar");
  const elAutoRun = document.getElementById("autorun-toggle");
  const elCacheStatus = document.getElementById("cache-status");

  // Local storage for user preferences
  const AUTORUN_KEY = "gh_loader_autorun";
  let autoRunEnabled = localStorage.getItem(AUTORUN_KEY) === "true";
  if (elAutoRun) {
    elAutoRun.checked = autoRunEnabled;
    elAutoRun.addEventListener("change", (e) => {
      autoRunEnabled = e.target.checked;
      localStorage.setItem(AUTORUN_KEY, autoRunEnabled);
    });
  }

  // Diagnostics check
  function initDiagnostics() {
    if (isPS4) {
      elPlat.textContent = "PlayStation 4";
      elDotPlat.className = "dot active";
    } else {
      elPlat.textContent = "Браузер ПК / Dev";
      elDotPlat.className = "dot warn";
    }

    if (detectedFw) {
      elFw.textContent = detectedFw;
      elDotFw.className = (detectedFw === "14.02") ? "dot active" : "dot warn";
    } else {
      elFw.textContent = isPS4 ? "14.02 (Стандарт)" : "Тестовый режим";
      elDotFw.className = "dot active";
    }

    elBtn.disabled = false;
    elStatus.textContent = "Готов к запуску. Нажмите кнопку или используйте геймпад.";
  }

  // Offline Cache events
  function initCacheEvents() {
    if (window.applicationCache) {
      const ac = window.applicationCache;
      ac.addEventListener("checking", () => {
        elCacheStatus.textContent = "Кэш: проверка обновлений...";
      });
      ac.addEventListener("downloading", () => {
        elCacheStatus.textContent = "Кэш: загрузка офлайн-файлов...";
      });
      ac.addEventListener("cached", () => {
        elCacheStatus.textContent = "Кэш: сохранён (работает офлайн)";
      });
      ac.addEventListener("noupdate", () => {
        elCacheStatus.textContent = "Кэш: актуален (офлайн готов)";
      });
      ac.addEventListener("updateready", () => {
        elCacheStatus.textContent = "Кэш: доступно обновление (перезагрузите)";
      });
      ac.addEventListener("error", () => {
        elCacheStatus.textContent = "Кэш: офлайн";
      });
    } else {
      elCacheStatus.textContent = "Офлайн-режим активен";
    }
  }

  // Launch action
  async function launch() {
    if (!window.LoaderEngine || window.LoaderEngine.isRunning()) return;

    elBtn.disabled = true;
    elTrack.classList.add("active");
    elBar.style.width = "0%";

    const result = await window.LoaderEngine.run(
      (pct) => {
        elBar.style.width = pct + "%";
      },
      (msg) => {
        elStatus.textContent = msg;
      }
    );

    if (result.success) {
      elBtn.innerHTML = "<span>ГОТОВО ✔</span>";
      elBtn.style.background = "var(--accent-success)";
      elBtn.style.color = "#000";
    } else {
      elBtn.disabled = false;
      elBtn.innerHTML = "<span>ПОВТОРИТЬ ЗАПУСК</span>";
    }
  }

  elBtn.addEventListener("click", launch);

  // Initialize
  initDiagnostics();
  initCacheEvents();

  // Auto-run if enabled
  if (autoRunEnabled) {
    setTimeout(() => {
      launch();
    }, 1200);
  }
})();
