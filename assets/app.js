(() => {
  const ua = navigator.userAgent || "";
  const isPS4 = /PlayStation 4/i.test(ua);
  const match = ua.match(/(?:PlayStation 4).*?(\d+\.\d+)/i);
  const firmware = match ? match[1] : null;

  const fw = document.getElementById("firmware");
  const browser = document.getElementById("browser");
  const fwcheck = document.getElementById("fwcheck");
  const notice = document.getElementById("notice");
  const state = document.getElementById("state");

  function diagnose() {
    browser.textContent = isPS4 ? "Обнаружен PS4" : "Не PS4 / неизвестно";
    fw.textContent = firmware || (isPS4 ? "Не удалось определить" : "Не PS4");
    fwcheck.textContent = firmware === "14.02" ? "Целевая версия" :
      (firmware ? "Требуется проверка" : "Не определена");
    state.textContent = "ДИАГНОСТИКА ГОТОВА";
    notice.textContent = "Эксплойт и payload не подключены. Запуск отключён до проверки исходников, лицензий и аппаратной совместимости.";
  }

  document.getElementById("diag").addEventListener("click", diagnose);
  diagnose();
})();
