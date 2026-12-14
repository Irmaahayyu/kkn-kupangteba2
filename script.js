(function () {
  // Tiap kelompok di data.js masuk ke baris yang sesuai di index.html
  const BARIS = {
    pimpinan: document.getElementById("row-pimpinan"),
    sekretaris: document.getElementById("row-sekretaris"),
    bendahara: document.getElementById("row-bendahara"),
    pdd: document.getElementById("row-pdd"),
    "humas-top": document.getElementById("row-humas-top"),
    "humas-bottom": document.getElementById("row-humas-bottom")
  };

  const LABEL_KELOMPOK = {
    pimpinan: "Pimpinan Kelompok",
    sekretaris: "Kesekretariatan",
    bendahara: "Bendahara",
    humas: "Divisi Humas",
    pdd: "Divisi PDD"
  };

  function bikinKartu(m, i) {
    return `
      <button type="button" class="id-card-wrapper" data-index="${i}"
              aria-label="Lihat kartu ${m.nama}, ${m.jabatan}">
        <div class="id-card-surface">
          <div class="id-card-shimmer"></div>
          <img src="${m.kartu}" alt="ID card ${m.nama}, ${m.jabatan}" loading="lazy">
        </div>
      </button>`;
  }

  function isiKartu() {
    if (typeof ANGGOTA === "undefined") return;
    let humasKe = 0;
    ANGGOTA.forEach(function (m, i) {
      let tujuan = m.kelompok;
      // Humas membentuk piramida: yang pertama di atas, sisanya di bawah
      if (m.kelompok === "humas") {
        tujuan = humasKe === 0 ? "humas-top" : "humas-bottom";
        humasKe++;
      }
      if (BARIS[tujuan]) BARIS[tujuan].insertAdjacentHTML("beforeend", bikinKartu(m, i));
    });
  }

  // ---------- Efek miring 3D (hanya di perangkat yang punya mouse) ----------
  function pasangTilt() {
    if (!window.matchMedia("(hover: hover)").matches) return;
    document.querySelectorAll(".id-card-wrapper").forEach(function (kartu) {
      const surface = kartu.querySelector(".id-card-surface");
      kartu.addEventListener("mousemove", function (e) {
        const r = kartu.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5;
        const y = (e.clientY - r.top) / r.height - 0.5;
        surface.style.transform =
          "translateY(-6px) rotateX(" + (-y * 8).toFixed(2) + "deg) rotateY(" + (x * 8).toFixed(2) + "deg)";
      });
      kartu.addEventListener("mouseleave", function () {
        surface.style.transform = "";
      });
    });
  }

  // ---------- Pop-up pratinjau ----------
  const modal = document.getElementById("member-modal");
  const kotak = document.getElementById("member-modal-box");
  let kartuTerakhir = null;

  function bukaModal(i, tombolAsal) {
    const m = ANGGOTA[i];
    kartuTerakhir = tombolAsal;

    document.getElementById("modal-card-img").src = m.kartu;
    document.getElementById("modal-card-img").alt = "ID card " + m.nama;
    document.getElementById("modal-division-badge").textContent = LABEL_KELOMPOK[m.kelompok] || "";
    document.getElementById("modal-name").textContent = m.nama;
    document.getElementById("modal-role").textContent = m.jabatan;

    // Program studi dan fakultas
    const prodiEl = document.getElementById("modal-prodi");
    if (m.prodi && m.fakultas) {
      prodiEl.textContent = m.prodi + " • " + m.fakultas;
      prodiEl.classList.remove("hidden");
    } else {
      prodiEl.classList.add("hidden");
    }

    const link = document.getElementById("modal-ig-link");
    if (m.instagram) {
      link.href = "https://www.instagram.com/" + m.instagram + "/";
      document.getElementById("modal-ig-handle").textContent = "Buka Instagram @" + m.instagram;
      link.classList.remove("hidden");
    } else {
      link.classList.add("hidden"); // tidak ada IG, tombol disembunyikan
    }

    modal.classList.remove("hidden");
    modal.classList.add("flex");
    document.body.style.overflow = "hidden";
    requestAnimationFrame(function () {
      kotak.classList.remove("scale-95", "opacity-0");
      kotak.classList.add("scale-100", "opacity-100");
    });
    document.getElementById("close-modal-btn").focus();
  }

  function tutupModal() {
    kotak.classList.remove("scale-100", "opacity-100");
    kotak.classList.add("scale-95", "opacity-0");
    document.body.style.overflow = "";
    setTimeout(function () {
      modal.classList.add("hidden");
      modal.classList.remove("flex");
      if (kartuTerakhir) kartuTerakhir.focus();
    }, 200);
  }

  function pasangModal() {
    document.querySelectorAll(".id-card-wrapper").forEach(function (kartu) {
      kartu.addEventListener("click", function () {
        bukaModal(parseInt(kartu.dataset.index, 10), kartu);
      });
    });
    document.getElementById("close-modal-btn").addEventListener("click", tutupModal);
    document.getElementById("close-modal-footer-btn").addEventListener("click", tutupModal);
    modal.addEventListener("click", function (e) {
      if (e.target === modal) tutupModal();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !modal.classList.contains("hidden")) tutupModal();
    });
  }

  // ---------- Menu mobile (tombol garis tiga di HP) ----------
  function pasangMenuMobile() {
    const tombol = document.getElementById("mobile-menu-btn");
    const menu = document.getElementById("mobile-menu");
    if (!tombol || !menu) return;

    function tutupMenu() {
      menu.classList.add("hidden");
      tombol.setAttribute("aria-expanded", "false");
    }

    tombol.addEventListener("click", function (e) {
      e.stopPropagation();
      const tertutup = menu.classList.toggle("hidden");
      tombol.setAttribute("aria-expanded", String(!tertutup));
    });

    document.querySelectorAll(".mobile-nav-link").forEach(function (link) {
      link.addEventListener("click", tutupMenu);
    });

    document.addEventListener("click", function (e) {
      if (!menu.classList.contains("hidden") && !menu.contains(e.target) && !tombol.contains(e.target)) {
        tutupMenu();
      }
    });

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !menu.classList.contains("hidden")) tutupMenu();
    });
  }

  // ---------- Animasi muncul saat di-scroll ----------
  function pasangScrollReveal() {
    const elemen = document.querySelectorAll(".fade-up");
    if (!("IntersectionObserver" in window)) {
      elemen.forEach(function (el) { el.classList.add("visible"); });
      return;
    }
    const pengamat = new IntersectionObserver(function (daftar) {
      daftar.forEach(function (d) {
        if (d.isIntersecting) {
          d.target.classList.add("visible");
          pengamat.unobserve(d.target);
        }
      });
    }, { threshold: 0.1 });
    elemen.forEach(function (el) { pengamat.observe(el); });
  }

  // ---------- Tombol kembali ke atas ----------
  function pasangScrollTop() {
    const tombol = document.getElementById("scroll-top-btn");
    if (tombol) {
      tombol.addEventListener("click", function () {
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    }
  }

  // ---------- Jalankan semuanya ----------
  document.addEventListener("DOMContentLoaded", function () {
    isiKartu();
    pasangTilt();
    pasangModal();
    pasangMenuMobile();
    pasangScrollReveal();
    pasangScrollTop();
    if (window.lucide) window.lucide.createIcons();
  });
})();