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
  const elLogEntries = document.getElementById("log-entries");
  const elLogIndicator = document.getElementById("log-indicator");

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

    resetToReadyState("Готов к запуску. Нажмите кнопку или используйте геймпад.");
  }

  // Reset to initial launch-ready state
  function resetToReadyState(message) {
    elBtn.disabled = false;
    elBtn.style.background = "";
    elBtn.style.color = "";
    elBtn.innerHTML = "<span>АКТИВИРОВАТЬ GOLDHEN</span>";
    elTrack.classList.remove("active");
    elBar.style.width = "0%";
    elLogIndicator.textContent = "STANDBY";
    elLogIndicator.className = "log-indicator";
    if (message) elStatus.textContent = message;
  }

  // Log entry appender
  function appendLog(tag, message) {
    const time = new Date().toTimeString().split(" ")[0];
    const line = document.createElement("div");
    line.className = "log-line " + (tag === "done" ? "log-done" : (tag === "error" ? "log-error" : ""));

    let badgeClass = "badge-neutral";
    if (tag === "done") badgeClass = "badge-success";
    if (tag === "error") badgeClass = "badge-error";
    if (tag === "hen" || tag === "exec" || tag === "buf" || tag === "leak") badgeClass = "badge-accent";

    line.innerHTML = `<span class="log-time">[${time}]</span> <span class="log-badge ${badgeClass}">${tag.toUpperCase()}</span> <span class="log-msg">${message}</span>`;
    elLogEntries.appendChild(line);
    elLogEntries.scrollTop = elLogEntries.scrollHeight;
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

  // Launch action with 5-second countdown auto-reset
  async function launch() {
    if (!window.LoaderEngine || window.LoaderEngine.isRunning()) return;

    elBtn.disabled = true;
    elTrack.classList.add("active");
    elBar.style.width = "0%";
    elLogEntries.innerHTML = "";
    elLogIndicator.textContent = "RUNNING";
    elLogIndicator.className = "log-indicator running";

    appendLog("start", "Старт процедуры загрузки GoldHEN 2.4b18.14...");

    const result = await window.LoaderEngine.run(
      (pct) => {
        elBar.style.width = pct + "%";
      },
      (tag, msg) => {
        elStatus.textContent = msg;
        appendLog(tag, msg);
      }
    );

    if (result.success) {
      elBtn.innerHTML = "<span>AG done. ✔</span>";
      elBtn.style.background = "var(--accent-success)";
      elBtn.style.color = "#000";
      elLogIndicator.textContent = "AG DONE";
      elLogIndicator.className = "log-indicator done";

      // 5-second countdown back to launch page
      let countdown = 5;
      elStatus.textContent = `AG done. Возврат в меню через ${countdown} сек...`;
      appendLog("info", `Готово. Автоматический сброс в исходное меню через ${countdown} сек...`);

      const timer = setInterval(() => {
        countdown--;
        if (countdown > 0) {
          elStatus.textContent = `AG done. Возврат в меню через ${countdown} сек...`;
        } else {
          clearInterval(timer);
          resetToReadyState("Система готова к повторной активации.");
          appendLog("reset", "Интерфейс сброшен в исходное состояние.");
        }
      }, 1000);
    } else {
      elBtn.disabled = false;
      elBtn.innerHTML = "<span>ПОВТОРИТЬ ЗАПУСК</span>";
      elLogIndicator.textContent = "ERROR";
      elLogIndicator.className = "log-indicator error";
    }
  }

  elBtn.addEventListener("click", launch);

  // Initialize
  initDiagnostics();
  initCacheEvents();

  // Auto-run if enabled on fresh visit
  if (autoRunEnabled) {
    setTimeout(() => {
      launch();
    }, 1200);
  }
})();
