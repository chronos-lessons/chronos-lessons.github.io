// Фоновая музыка: две свободные записи (общественное достояние и CC0), без авторских прав.
//  • Клод Дебюсси, «Лунный свет» (Clair de lune), исполняет Laurens Goedhart, 2011. Общественное достояние.
//  • Фредерик Шопен, Ноктюрн ми-бемоль мажор, соч. 9 № 2, исполняет Peter Johnston (Musopen). CC0.
// Источник записей: Wikimedia Commons. Звук по умолчанию выключен; включает маленькая кнопка ♪.
// Файлы грузятся только после включения, играют по кругу, плавно появляются и затихают.

const music = (() => {
  const tracks = [
    { src: "assets/music/clair-de-lune.m4a", title: "Дебюсси · «Лунный свет»", who: "Laurens Goedhart, общественное достояние" },
    { src: "assets/music/nocturne-op9-2.m4a", title: "Шопен · Ноктюрн соч. 9 № 2", who: "Peter Johnston, CC0" }
  ];
  const VOLUME = .32;
  let audio = null;
  let index = 0;
  let on = false;
  let fade = 0;

  function ramp(to, ms, done) {
    cancelAnimationFrame(fade);
    const from = audio.volume;
    const start = performance.now();
    const step = now => {
      const t = Math.min(1, (now - start) / ms);
      audio.volume = from + (to - from) * t;
      if (t < 1) fade = requestAnimationFrame(step);
      else done?.();
    };
    fade = requestAnimationFrame(step);
  }

  function load(i) {
    index = i % tracks.length;
    audio.src = tracks[index].src;
  }

  async function start() {
    if (!audio) {
      audio = new Audio();
      audio.preload = "none";
      audio.volume = 0;
      audio.addEventListener("ended", () => {
        if (!on) return;
        load(index + 1);
        audio.volume = 0;
        audio.play().then(() => ramp(VOLUME, 2500)).catch(() => {});
      });
      load(0);
    }
    on = true;
    refresh();
    try {
      await audio.play();
      ramp(VOLUME, 2200);
    } catch {
      on = false;
      refresh();
    }
  }

  function stop() {
    on = false;
    refresh();
    if (!audio) return;
    ramp(0, 700, () => { if (!on) audio.pause(); });
  }

  function refresh() {
    const now = tracks[index];
    document.querySelectorAll('[data-action="music"]').forEach(button => {
      button.setAttribute("aria-pressed", String(on));
      button.setAttribute("aria-label", on ? "Выключить музыку" : "Включить музыку");
      button.title = on ? `Выключить музыку · ${now.title}` : "Включить музыку";
      if (button.dataset.label !== undefined) button.textContent = on ? "Музыка включена" : "Музыка выключена";
    });
    document.querySelectorAll("[data-music-credit]").forEach(node => {
      node.textContent = on ? `${now.title} — ${now.who}. Wikimedia Commons.` : "";
    });
  }

  // Когда вкладка скрыта, музыка ставится на паузу и продолжается после возвращения.
  document.addEventListener("visibilitychange", () => {
    if (!audio || !on) return;
    if (document.hidden) audio.pause();
    else audio.play().catch(() => {});
  });

  return { toggle: () => (on ? stop() : start()), refresh, isOn: () => on };
})();
