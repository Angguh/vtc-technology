// ======================================================
// VTC TECHNOLOGY OPERATIONAL SYSTEM - DYNAMIC PASAL ENGINE
// ======================================================

function formatRupiah(angka) {
  return Number(angka || 0).toLocaleString("id-ID");
}

function getNextDocNo(tipe) {
  const counterKey = `vtcCounter_${tipe}`;
  let counter = localStorage.getItem(counterKey);
  counter = !counter ? 1 : parseInt(counter);

  const d = new Date();
  const tahun = d.getFullYear();
  const tanggal = String(d.getDate()).padStart(2, "0");
  const bulan = String(d.getMonth() + 1).padStart(2, "0");
  const nomor = String(counter).padStart(3, "0");

  return `VTC-${tipe}-${tahun}-${tanggal}${bulan}-${nomor}`;
}

function commitDocNo(tipe) {
  const counterKey = `vtcCounter_${tipe}`;
  let counter = localStorage.getItem(counterKey);
  counter = !counter ? 1 : parseInt(counter) + 1;
  localStorage.setItem(counterKey, counter);
}

let partsList = [];
let pasalList = []; // ARRAY PASAL DINAMIS
let clientCanvas, clientCtx;
let isDrawing = false;
let currentDocType = "QUO";

document.addEventListener("DOMContentLoaded", function () {
  const password = prompt("Masukkan Password Akses Admin VTC Tech");
  if (password === null) location.reload();
  if (password.trim() !== "admin") {
    document.body.innerHTML = `
              <div style="height:100vh;display:flex;justify-content:center;align-items:center;background:#070d19;color:white;flex-direction:column;font-family:sans-serif;">
                <h1 style="color:#00d2ff;">ACCESS DENIED</h1>
                <p>Password Akses Salah</p>
              </div>`;
    return;
  }

  document.getElementById("inDate").value = new Date()
    .toISOString()
    .split("T")[0];

  initClientSignaturePad();
  toggleMode();
  renderParts();
});

// LOGIKA PASAL DINAMIS (TAMBAH / HAPUS / RENDER)
function addPasal() {
  const title = document.getElementById("pasalTitleInput").value.trim();
  const content = document.getElementById("pasalContentInput").value.trim();

  if (!title || !content) {
    alert("Mohon isi Judul Pasal dan Detail Isinya!");
    return;
  }

  pasalList.push({ title, content });
  document.getElementById("pasalTitleInput").value = "";
  document.getElementById("pasalContentInput").value = "";
  renderPasals();
}

function removePasal(index) {
  pasalList.splice(index, 1);
  renderPasals();
}

function renderPasals() {
  // 1. Render di Panel Admin Input
  const managerBox = document.getElementById("pasalManagerList");
  if (managerBox) {
    managerBox.innerHTML = "";
    pasalList.forEach((p, idx) => {
      const item = document.createElement("div");
      item.className = "pasal-item-row";
      item.style.cssText =
        "background:#1e293b; padding:8px 12px; margin-bottom:8px; border-radius:6px; display:flex; justify-content:space-between; align-items:center; border:1px solid #334155;";
      item.innerHTML = `
          <div>
            <strong style="color:#00d2ff;">${p.title}</strong>
            <p style="margin:2px 0 0 0; font-size:12px; color:#cbd5e1;">${p.content}</p>
          </div>
          <button type="button" class="btn-del" onclick="removePasal(${idx})">Hapus</button>
        `;
      managerBox.appendChild(item);
    });
  }

  // 2. Render di Dokumen Resmi Printable
  const renderBox = document.getElementById("dynamicPasalRenderBox");
  if (renderBox) {
    renderBox.innerHTML = "";
    if (pasalList.length === 0) {
      renderBox.innerHTML = `<p style="color:#888; font-style:italic;">Belum ada pasal yang ditambahkan.</p>`;
    } else {
      pasalList.forEach((p) => {
        const pDiv = document.createElement("div");
        pDiv.style.marginBottom = "12px";
        pDiv.innerHTML = `
            <div class="clause-title">${p.title}</div>
            <div class="clause-body">${p.content}</div>
          `;
        renderBox.appendChild(pDiv);
      });
    }
  }
}

function loadDefaultPasals(mode) {
  pasalList = [];
  const clientName = document.getElementById("inClient").value || "Pihak Kedua";
  const f1 = document.getElementById("inField1").value || "-";
  const f2 = document.getElementById("inField2").value || "-";
  const f3 = document.getElementById("inField3").value || "-";

  if (mode === "spk") {
    pasalList = [
      {
        title: "PASAL 1: RUANG LINGKUP & TARGET DELIVERABLES",
        content:
          "VTC Technology berkewajiban menyelesaikan modul sistem integrasi hardware/software sesuai spesifikasi teknis kesepakatan.",
      },
      {
        title: "PASAL 2: NILAI PEKERJAAN & TERMIN PEMBAYARAN",
        content: `Nilai Total Pekerjaan disepakati sebesar ${f2} dengan skema pembayaran berdasarkan Termin: ${f3}.`,
      },
      {
        title: "PASAL 3: HAK CIPTA, GARANSI & KERAHASIAAN",
        content:
          "Source code, skematik hardware, dan algoritma sistem terlindungi hak cipta VTC Tech dan garansi berlaku pasca penyerahan sistem.",
      },
    ];
  } else if (mode === "bast") {
    pasalList = [
      {
        title: "PASAL 1: PERNYATAAN PENYERAHAN & SERAH TERIMA",
        content: `Pada hari ini, Pihak Pertama (VTC Tech) telah menyerahkan 100% hasil pekerjaan sistem kepada Pihak Kedua (${clientName}) berdasarkan acuan SPK/PO: ${f1}.`,
      },
      {
        title: "PASAL 2: DAFTAR DELIVERABLES & HASIL TESTING",
        content:
          "Seluruh hardware, modul robotik, dan software aplikasi telah melalui Quality Control (QC) dengan status Pass Testing 100%.",
      },
      {
        title: "PASAL 3: KETENTUAN MASA GARANSI",
        content: `Sistem ini ter-cover garansi pemeliharaan & bug fixing oleh VTC Tech selama ${f3} terhitung sejak BAST ini ditandatangani.`,
      },
    ];
  } else if (mode === "nda") {
    pasalList = [
      {
        title: "PASAL 1: DEFINISI INFORMASI RAHASIA",
        content:
          "Informasi Rahasia mencakup source code, arsitektur sistem, skematik elektronik, data operasional, dan algoritma robotik milik VTC Tech maupun Klien.",
      },
      {
        title: "PASAL 2: BATASAN & KEWAJIBAN KERAHASIAAN",
        content:
          "Para Pihak dilarang keras membocorkan, menyalin, atau mendistribusikan data rahasia proyek kepada pihak ketiga tanpa izin tertulis.",
      },
      {
        title: "PASAL 3: MASA BERLAKU & YURISDIKSI",
        content: `Kerahasiaan ini berlaku selama ${f2} dan tunduk pada aturan hukum serta yurisdiksi ${f3}.`,
      },
    ];
  } else if (mode === "founder") {
    pasalList = [
      {
        title: "PASAL 1: ALOKASI SAHAM (EQUITY) & ROLE",
        content: `Kedua Founder sepakat membagi kepemilikan equity sebesar ${f1} dengan porsi tanggung jawab operasional teknis & bisnis secara profesional.`,
      },
      {
        title: "PASAL 2: HAK SUARA & DEVIDEN",
        content: `Pembagian keuntungan/deviden disepakati dengan aturan ${f2}. Keputusan strategis wajib disetujui bersama oleh para Founder.`,
      },
      {
        title: "PASAL 3: KETENTUAN KHUSUS & KELUAR (EXIT)",
        content:
          "Saham terlindungi klausul Vesting Period dan pembatasan pengalihan saham internal VTC Tech.",
      },
    ];
  } else if (mode === "mou") {
    pasalList = [
      {
        title: "PASAL 1: RUANG LINGKUP KEMITRAAN R&D",
        content: `VTC Tech dan ${clientName} sepakat bermitra dalam bidang R&D Robotika, IoT, serta Sharing Facilities Lab (${f3}).`,
      },
      {
        title: "PASAL 2: IMPLEMENTASI PROYEK BERSAMA",
        content:
          "Pengerjaan proyek bersama antara tim engineer VTC Tech dan peneliti/mahasiswa Unisma diatur dalam perjanjian rinci terpisah.",
      },
      {
        title: "PASAL 3: MASA BERLAKU & EVALUASI",
        content: `MoU Kerjasama ini berlaku selama ${f2} dan dapat diperpanjang atas kesepakatan tertulis kedua belah pihak.`,
      },
    ];
  }
  renderPasals();
}

function toggleMode() {
  const mode = document.getElementById("appMode").value;

  // Sembunyikan semua container
  document.getElementById("outContainerTable").classList.add("hidden");
  document.getElementById("outContainerClause").classList.add("hidden");
  document.getElementById("outContainerInternEval").classList.add("hidden");
  document.getElementById("outContainerInternCert").classList.add("hidden");

  document.getElementById("groupTableInput").classList.add("hidden");
  document.getElementById("groupEvalInput").classList.add("hidden");
  document.getElementById("groupPasalInput").classList.add("hidden");
  document.getElementById("groupNotesInput").classList.remove("hidden");

  // TAMPILKAN KEMBALI KOLOM TTD DUA SISI SECARA DEFAULT
  document.getElementById("clientSigCol").style.display = "table-cell";
  document.getElementById("clientSigInputBox").style.display = "block";

  // RESET LABELS DEFAULT
  document.getElementById("lblInputClient").innerText =
    "Perusahaan Klien / Pihak Kedua";
  document.getElementById("lblInputPIC").innerText = "Nama PIC Klien";
  document.getElementById("lblOutClient").innerText = "Perusahaan Klien";
  document.getElementById("lblTextSignRight").innerText = "Disetujui Oleh,";
  document.getElementById("lblSignTechCompany").innerText = "VTC TECHNOLOGY";
  document.getElementById("lblSignTechSub").innerText = "VTC Tech Team";

  if (mode === "quo") {
    currentDocType = "QUO";
    document.getElementById("formTitle").innerText =
      "Panel Penawaran Harga (Quotation)";
    document.getElementById("outTitle").innerText =
      "Surat Penawaran Harga (Quotation)";
    document.getElementById("outSubtitle").innerText =
      "Pengembangan Sistem Automation & IT Integrator";

    document.getElementById("lblField1").innerText = "Lokasi Project";
    document.getElementById("lblField2").innerText = "Kategori Sistem";
    document.getElementById("lblField3").innerText = "Estimasi / Durasi";
    document.getElementById("lblOutField1").innerText = "Lokasi Project";
    document.getElementById("lblOutField2").innerText = "Kategori Sistem";
    document.getElementById("lblOutField3").innerText = "Estimasi / Durasi";

    document.getElementById("outContainerTable").classList.remove("hidden");
    document.getElementById("groupTableInput").classList.remove("hidden");
  } else if (mode === "inv") {
    currentDocType = "INV";
    document.getElementById("formTitle").innerText = "Panel Invoice Tagihan";
    document.getElementById("outTitle").innerText = "Faktur Tagihan (Invoice)";
    document.getElementById("outSubtitle").innerText =
      "Penagihan Layanan Hardware, Software & Jasa Integrasi";

    document.getElementById("lblField1").innerText = "No. PO Klien";
    document.getElementById("lblField2").innerText = "Metode Pembayaran";
    document.getElementById("lblField3").innerText = "Jatuh Tempo";
    document.getElementById("lblOutField1").innerText = "No. PO Klien";
    document.getElementById("lblOutField2").innerText = "Metode Pembayaran";
    document.getElementById("lblOutField3").innerText = "Jatuh Tempo";

    document.getElementById("outContainerTable").classList.remove("hidden");
    document.getElementById("groupTableInput").classList.remove("hidden");
  } else if (mode === "srv") {
    currentDocType = "LOG";
    document.getElementById("formTitle").innerText =
      "Panel Maintenance & Service Log";
    document.getElementById("outTitle").innerText =
      "Laporan Inspeksi & Maintenance Robotik";
    document.getElementById("outSubtitle").innerText =
      "Catatan Kalibrasi, Perbaikan & Pengujian Hardware";

    document.getElementById("lblField1").innerText = "Nama Alat/Robot";
    document.getElementById("lblField2").innerText = "Tipe Modul";
    document.getElementById("lblField3").innerText = "Running Hours";
    document.getElementById("lblOutField1").innerText = "Nama Alat/Robot";
    document.getElementById("lblOutField2").innerText = "Tipe Modul";
    document.getElementById("lblOutField3").innerText = "Running Hours";

    document.getElementById("outContainerTable").classList.remove("hidden");
    document.getElementById("groupTableInput").classList.remove("hidden");
  } else if (["spk", "bast", "nda", "founder", "mou"].includes(mode)) {
    if (mode === "spk") {
      currentDocType = "SPK";
      document.getElementById("formTitle").innerText = "Panel SPK Pekerjaan";
      document.getElementById("outTitle").innerText =
        "SURAT PERINTAH KERJA (SPK)";
      document.getElementById("outSubtitle").innerText =
        "Perjanjian Kerjasama & Instruksi Pengerjaan System";
      document.getElementById("lblField1").innerText = "Acuan Quotation/PO";
      document.getElementById("lblField2").innerText = "Nilai Pekerjaan (Rp)";
      document.getElementById("lblField3").innerText = "Termin Pembayaran";
      document.getElementById("lblOutField1").innerText = "Ref Quotation";
      document.getElementById("lblOutField2").innerText = "Nilai Pekerjaan";
      document.getElementById("lblOutField3").innerText = "Termin Pembayaran";
    } else if (mode === "bast") {
      currentDocType = "BAST";
      document.getElementById("formTitle").innerText = "Panel BAST Handover";
      document.getElementById("outTitle").innerText =
        "BERITA ACARA SERAH TERIMA (BAST)";
      document.getElementById("outSubtitle").innerText =
        "Serah Terima Hasil Pengerjaan Systems & Handover";
      document.getElementById("lblField1").innerText = "Acuan SPK / PO";
      document.getElementById("lblField2").innerText = "Versi Hardware/Modul";
      document.getElementById("lblField3").innerText = "Masa Garansi";
      document.getElementById("lblOutField1").innerText = "Ref SPK/PO";
      document.getElementById("lblOutField2").innerText = "Versi System";
      document.getElementById("lblOutField3").innerText = "Masa Garansi";
    } else if (mode === "nda") {
      currentDocType = "NDA";
      document.getElementById("formTitle").innerText = "Panel Agreement NDA";
      document.getElementById("outTitle").innerText =
        "PERJANJIAN KERAHASIAAN (NDA)";
      document.getElementById("outSubtitle").innerText =
        "Non-Disclosure Agreement Kerahasiaan Data VTC Tech";
      document.getElementById("lblField1").innerText = "Topik Proyek Rahasia";
      document.getElementById("lblField2").innerText = "Masa Berlaku NDA";
      document.getElementById("lblField3").innerText = "Yurisdiksi Hukum";
      document.getElementById("lblOutField1").innerText = "Topik Proyek";
      document.getElementById("lblOutField2").innerText = "Masa Berlaku";
      document.getElementById("lblOutField3").innerText = "Yurisdiksi";
    } else if (mode === "founder") {
      currentDocType = "FND";
      document.getElementById("formTitle").innerText =
        "Panel Founder's Agreement";
      document.getElementById("outTitle").innerText =
        "KESEPAKATAN PENDIRI (FOUNDER'S AGREEMENT)";
      document.getElementById("outSubtitle").innerText =
        "Komitmen Kepemilikan Saham & Pembagian Peran Operational VTC Tech";
      document.getElementById("lblInputClient").innerText = "Nama Co-Founder 2";
      document.getElementById("lblInputPIC").innerText = "Jabatan Co-Founder 2";
      document.getElementById("lblOutClient").innerText = "Co-Founder 2";
      document.getElementById("lblField1").innerText = "Pembagian Saham (%)";
      document.getElementById("lblField2").innerText = "Alokasi Deviden";
      document.getElementById("lblField3").innerText = "Status Entitas";
      document.getElementById("lblOutField1").innerText = "Alokasi Equity";
      document.getElementById("lblOutField2").innerText = "Deviden";
      document.getElementById("lblOutField3").innerText = "Status Entitas";
    } else if (mode === "mou") {
      currentDocType = "MOU";
      document.getElementById("formTitle").innerText =
        "Panel MoU Kemitraan Unisma";
      document.getElementById("outTitle").innerText =
        "MEMORANDUM OF UNDERSTANDING (MoU)";
      document.getElementById("outSubtitle").innerText =
        "Nota Kesepahaman Kemitraan R&D Robotika VTC Tech & Lab Unisma";
      document.getElementById("lblInputClient").innerText =
        "Fakultas / Lab Unisma";
      document.getElementById("lblInputPIC").innerText =
        "Nama Dekan / Kaprodi / Kepala Lab";
      document.getElementById("lblOutClient").innerText = "Pihak Akademis";
      document.getElementById("lblField1").innerText = "Fokus Kemitraan R&D";
      document.getElementById("lblField2").innerText = "Masa Berlaku MoU";
      document.getElementById("lblField3").innerText = "Sharing Facility";
      document.getElementById("lblOutField1").innerText = "Fokus R&D";
      document.getElementById("lblOutField2").innerText = "Masa Berlaku";
      document.getElementById("lblOutField3").innerText = "Fasilitas Lab";
    }

    document.getElementById("outContainerClause").classList.remove("hidden");
    document.getElementById("groupPasalInput").classList.remove("hidden");
    document.getElementById("groupNotesInput").classList.add("hidden");
    loadDefaultPasals(mode);
  } else if (mode === "magang_eval") {
    currentDocType = "MGG-EVAL";
    document.getElementById("formTitle").innerText =
      "Panel Evaluasi Penilaian Magang";
    document.getElementById("outTitle").innerText =
      "SURAT EVALUASI & PENILAIAN MAGANG";
    document.getElementById("outSubtitle").innerText =
      "Lembar Assessment Performa Mahasiswa Program Internship VTC Tech";

    document.getElementById("lblInputClient").innerText =
      "Nama Mahasiswa Magang";
    document.getElementById("lblInputPIC").innerText = "NIM Mahasiswa Magang";
    document.getElementById("lblOutClient").innerText = "Nama Mahasiswa";

    document.getElementById("lblField1").innerText = "Universitas / Instansi";
    document.getElementById("lblField2").innerText = "Periode Magang";
    document.getElementById("lblField3").innerText = "Mentor Supervisor";
    document.getElementById("lblOutField1").innerText = "Universitas";
    document.getElementById("lblOutField2").innerText = "Periode Magang";
    document.getElementById("lblOutField3").innerText = "Mentor VTC";

    // REVISI GAMBAR 2: KHUSUS EVALUASI MAGANG - SEMBUNYIKAN TTD KLIEN/MAHASISWA
    // TTD HANYA RESMI DARI PERUSAHAAN (VTC TECH)
    document.getElementById("clientSigCol").style.display = "none";
    document.getElementById("clientSigInputBox").style.display = "none";

    document
      .getElementById("outContainerInternEval")
      .classList.remove("hidden");
    document.getElementById("groupEvalInput").classList.remove("hidden");
  } else if (mode === "magang_cert") {
    currentDocType = "MGG-CERT";
    document.getElementById("formTitle").innerText =
      "Panel Surat Keterangan Selesai Magang";
    document.getElementById("outTitle").innerText =
      "SURAT KETERANGAN SELESAI MAGANG";
    document.getElementById("outSubtitle").innerText =
      "Certificate of Internship Completion - VTC Technology";

    document.getElementById("lblInputClient").innerText =
      "Nama Mahasiswa Magang";
    document.getElementById("lblInputPIC").innerText = "NIM Mahasiswa Magang";
    document.getElementById("lblOutClient").innerText = "Mahasiswa";
    document.getElementById("lblTextSignRight").innerText =
      "Penerima Sertifikat,";

    document.getElementById("lblField1").innerText = "Universitas / Kampus";
    document.getElementById("lblField2").innerText = "Durasi Magang";
    document.getElementById("lblField3").innerText = "Status Kelulusan";
    document.getElementById("lblOutField1").innerText = "Universitas";
    document.getElementById("lblOutField2").innerText = "Durasi Magang";
    document.getElementById("lblOutField3").innerText = "Status Lulus";

    document
      .getElementById("outContainerInternCert")
      .classList.remove("hidden");
  }

  document.getElementById("inNoDoc").value = getNextDocNo(currentDocType);
  updateDoc();
}

function updateDoc() {
  const mode = document.getElementById("appMode").value;

  document.getElementById("lblNoDoc").innerText =
    document.getElementById("inNoDoc").value || "-";
  document.getElementById("lblClient").innerText =
    document.getElementById("inClient").value || "-";
  document.getElementById("lblSignTech").innerText =
    document.getElementById("inTech").value || "_______________________";

  const inDate = document.getElementById("inDate").value;
  document.getElementById("lblDate").innerText = inDate
    ? new Date(inDate).toLocaleDateString("id-ID", {
        year: "numeric",
        month: "long",
        day: "numeric",
      })
    : "-";

  const clientName =
    document.getElementById("inClient").value || "PT KLIEN / PIHAK KEDUA";
  const picName =
    document.getElementById("inPIC").value || "_______________________";

  document.getElementById("lblSignClientCompany").innerText = clientName;

  // REVISI GAMBAR 1: FORMAT TTD KANAN (NAMA DI ATAS, NIM DI BAWAH, TANPA LABELS KLIEN)
  if (mode === "magang_cert") {
    document.getElementById("lblSignPIC").innerText = clientName; // Nama Mahasiswa
    document.getElementById("lblRoleRight").innerText = `NIM: ${picName}`; // NIM Mahasiswa
  } else {
    document.getElementById("lblSignPIC").innerText = picName;
    document.getElementById("lblRoleRight").innerText =
      "Penanggung Jawab Klien";
  }

  const f1 = document.getElementById("inField1").value || "-";
  const f2 = document.getElementById("inField2").value || "-";
  const f3 = document.getElementById("inField3").value || "-";

  document.getElementById("outValField1").innerText = f1;
  document.getElementById("outValField2").innerText = f2;
  document.getElementById("outValField3").innerText = f3;

  const notes = document.getElementById("inNotes").value.trim();

  if (mode === "magang_eval") {
    const s1 = parseInt(document.getElementById("scoreAttitude").value) || 0;
    const s2 = parseInt(document.getElementById("scoreTechnical").value) || 0;
    const s3 = parseInt(document.getElementById("scoreProblem").value) || 0;
    const s4 = parseInt(document.getElementById("scoreTeamwork").value) || 0;
    const s5 =
      parseInt(document.getElementById("scoreResponsibility").value) || 0;

    document.getElementById("outScore1").innerText = s1;
    document.getElementById("outScore2").innerText = s2;
    document.getElementById("outScore3").innerText = s3;
    document.getElementById("outScore4").innerText = s4;
    document.getElementById("outScore5").innerText = s5;

    const avg = ((s1 + s2 + s3 + s4 + s5) / 5).toFixed(1);
    document.getElementById("outScoreAvg").innerText = avg;

    let grade = "C";
    if (avg >= 85) grade = "A (Sangat Baik)";
    else if (avg >= 75) grade = "B (Baik)";
    else if (avg >= 60) grade = "C (Cukup)";
    else grade = "D (Kurang)";

    document.getElementById("outScoreGrade").innerText = grade;
    document.getElementById("outEvalNotes").innerText =
      notes !== ""
        ? notes
        : "Mahasiswa menunjukkan etika kerja yang sangat profesional dan penguasaan teknis yang baik.";
  } else if (mode === "magang_cert") {
    document.getElementById("outCertName").innerText = clientName;
    document.getElementById("outCertNIM").innerText = picName;
    document.getElementById("outCertUniv").innerText = f1;
    document.getElementById("outCertProject").innerText =
      notes !== ""
        ? `"${notes}"`
        : `"Pengembangan Sistem Automation & IT Integrator VTC Tech"`;
  } else {
    document.getElementById("lblNotes").innerText =
      notes !== ""
        ? notes
        : "Sistem & komponen dalam kondisi siap operasional sesuai standar teknis VTC.";
  }
}

function toggleStamp() {
  const isChecked = document.getElementById("chkStamp").checked;
  const stampImg = document.getElementById("outStampImage");
  if (stampImg) stampImg.style.display = isChecked ? "block" : "none";
}

function toggleSigVTC() {
  const isChecked = document.getElementById("chkSigVTC").checked;
  const sigImg = document.getElementById("outSigVTCImage");
  if (sigImg) sigImg.style.display = isChecked ? "block" : "none";
}

// CANVAS CLIENT SIGNATURE
function initClientSignaturePad() {
  clientCanvas = document.getElementById("clientSigPad");
  if (!clientCanvas) return;
  clientCtx = clientCanvas.getContext("2d");
  clientCtx.strokeStyle = "#0f172a";
  clientCtx.lineWidth = 2.5;
  clientCtx.lineCap = "round";

  function getPos(e) {
    const rect = clientCanvas.getBoundingClientRect();
    const clientX = e.touches ? e.touches[0].clientX : e.clientX;
    const clientY = e.touches ? e.touches[0].clientY : e.clientY;
    return {
      x: clientX - rect.left,
      y: clientY - rect.top,
    };
  }

  function startDraw(e) {
    isDrawing = true;
    const pos = getPos(e);
    clientCtx.beginPath();
    clientCtx.moveTo(pos.x, pos.y);
    if (e.type === "touchstart") e.preventDefault();
  }

  function moveDraw(e) {
    if (!isDrawing) return;
    const pos = getPos(e);
    clientCtx.lineTo(pos.x, pos.y);
    clientCtx.stroke();
    if (e.type === "touchmove") e.preventDefault();
  }

  function stopDraw() {
    if (isDrawing) {
      isDrawing = false;
      syncClientSig();
    }
  }

  clientCanvas.addEventListener("mousedown", startDraw);
  clientCanvas.addEventListener("mousemove", moveDraw);
  clientCanvas.addEventListener("mouseup", stopDraw);
  clientCanvas.addEventListener("mouseleave", stopDraw);

  clientCanvas.addEventListener("touchstart", startDraw, { passive: false });
  clientCanvas.addEventListener("touchmove", moveDraw, { passive: false });
  clientCanvas.addEventListener("touchend", stopDraw);
}

function clearClientSig() {
  clientCtx.clearRect(0, 0, clientCanvas.width, clientCanvas.height);
  document.getElementById("renderedClientSig").removeAttribute("src");
}

function syncClientSig() {
  document.getElementById("renderedClientSig").src =
    clientCanvas.toDataURL("image/png");
}

// PARTS TABLE LOGIC
function addPart() {
  const desc = document.getElementById("partDesc").value.trim();
  const qty = parseInt(document.getElementById("partQty").value) || 0;
  const price = parseFloat(document.getElementById("partPrice").value) || 0;

  if (desc !== "" && qty > 0) {
    partsList.push({ desc, qty, price, subtotal: qty * price });
    document.getElementById("partDesc").value = "";
    document.getElementById("partQty").value = "1";
    document.getElementById("partPrice").value = "";
    renderParts();
  } else {
    alert("Isi deskripsi item dan jumlahnya dengan benar!");
  }
}

function removePart(index) {
  partsList.splice(index, 1);
  renderParts();
}

function renderParts() {
  const tbody = document.getElementById("partsTbody");
  if (!tbody) return;
  tbody.innerHTML = "";
  let grandTotal = 0;

  if (partsList.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" class="center" style="color:#888; font-style:italic;">Belum ada penambahan item/modul.</td></tr>`;
  } else {
    partsList.forEach((item, index) => {
      grandTotal += item.subtotal;
      const row = document.createElement("tr");
      row.innerHTML = `
                <td class="center">${index + 1}</td>
                <td>${item.desc}</td>
                <td class="center">${item.qty}</td>
                <td style="text-align:right;">Rp ${formatRupiah(
                  item.price
                )}</td>
                <td style="text-align:right;">Rp ${formatRupiah(
                  item.subtotal
                )}</td>
                <td class="btn-del-cell" style="text-align:center;">
                  <button type="button" class="btn-del" onclick="removePart(${index})">X</button>
                </td>`;
      tbody.appendChild(row);
    });
  }
  document.getElementById("lblGrandTotal").innerText = formatRupiah(grandTotal);
}

// PDF GENERATOR
async function downloadPDF() {
  const printArea = document.querySelector(".printable-area");
  const btnPrint = document.querySelector(".btn-print");
  if (btnPrint) {
    btnPrint.disabled = true;
    btnPrint.innerText = "Memproses Dokumen PDF...";
  }

  const delButtons = printArea.querySelectorAll(".btn-del-cell, .btn-del");
  delButtons.forEach((el) => {
    el.style.visibility = "hidden";
  });

  try {
    const canvas = await html2canvas(printArea, {
      scale: 2,
      backgroundColor: "#ffffff",
      useCORS: true,
      allowTaint: true,
      logging: false,
    });

    const imgData = canvas.toDataURL("image/png");
    const jsPDFLib = window.jspdf ? window.jspdf.jsPDF : window.jsPDF;
    if (!jsPDFLib) throw new Error("Library jsPDF tidak ditemukan.");

    const pdf = new jsPDFLib({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
    });
    const pdfWidth = 190;
    const pageHeight = 277;
    let imgHeight = (canvas.height * pdfWidth) / canvas.width;

    if (imgHeight > pageHeight) {
      const scale = pageHeight / imgHeight;
      const fitWidth = pdfWidth * scale;
      pdf.addImage(
        imgData,
        "PNG",
        10 + (pdfWidth - fitWidth) / 2,
        10,
        fitWidth,
        pageHeight
      );
    } else {
      pdf.addImage(imgData, "PNG", 10, 10, pdfWidth, imgHeight);
    }

    const noDoc = document.getElementById("inNoDoc")?.value || "Dokumen_VTC";
    pdf.save(`${noDoc}.pdf`);
    commitDocNo(currentDocType);
  } catch (error) {
    alert("Gagal membuat PDF: " + error.message);
  } finally {
    delButtons.forEach((el) => {
      el.style.visibility = "";
    });
    if (btnPrint) {
      btnPrint.disabled = false;
      btnPrint.innerText = "🖨️ CETAK DOKUMEN PDF";
    }
  }
}
