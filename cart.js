/**
 * Baby Grow Day Care - Sistem Keranjang Pendaftaran Multi-Anak (Registration Cart)
 * Fitur:
 * - Menampung pendaftaran beberapa anak sekaligus (misal: 2 atau 3 anak di kelas berbeda)
 * - Perhitungan biaya otomatis & Diskon Multi-Anak / Sibling (10%)
 * - Template Formulir Pendaftaran Resmi yang otomatis terisi lengkap
 * - 1-Click Kirim ke WhatsApp Day Care (0813-2503-4250) dengan format rapi
 * - Cetak / Simpan Bukti Pendaftaran (PDF / Print Form)
 * - Tersimpan di LocalStorage (tidak hilang saat pindah halaman)
 */

const DAYCARE_WA_NUMBER = "6281325034250"; // 0813-2503-4250

// Data Master Kelas & Program
const DAYCARE_CLASSES = {
  infant: {
    key: "infant",
    name: "Infant Care (Bayi 3 - 18 Bulan)",
    packageName: "Paket Bayi Sehat & Ceria",
    badge: "👶 3 - 18 Bulan",
    color: "purple",
    fullDayPrice: 2450000,
    halfDayPrice: 1750000,
    description: "Stimulasi sensori, tummy time, perawatan steril & perawat bersertifikasi."
  },
  toddler: {
    key: "toddler",
    name: "Toddler Class (Batita 1.5 - 3 Tahun)",
    packageName: "Paket Toddler Eksplorasi Aktif",
    badge: "🧸 1.5 - 3 Tahun",
    color: "amber",
    fullDayPrice: 2250000,
    halfDayPrice: 1550000,
    description: "Montessori sensory, motorik aktif, toilet training & sosialisasi ceria."
  },
  preschool: {
    key: "preschool",
    name: "Preschool & Playgroup (3 - 5 Tahun)",
    packageName: "Paket Preschool Mandiri & Kreatif",
    badge: "🎨 3 - 5 Tahun",
    color: "teal",
    fullDayPrice: 1950000,
    halfDayPrice: 1350000,
    description: "Kesiapan sekolah, stimulasi kognitif, seni kreasi & kemandirian."
  },
  afterschool: {
    key: "afterschool",
    name: "After School Care (5 - 7 Tahun)",
    packageName: "Paket Transit & Pendampingan",
    badge: "📚 5 - 7 Tahun",
    color: "indigo",
    fullDayPrice: 1450000,
    halfDayPrice: 950000,
    description: "Penjemputan sekolah, istirahat siang, pendampingan PR & kegiatan positif."
  }
};

// State Keranjang (LocalStorage + Memory Fallback agar tidak pernah hilang)
const CART_STORAGE_KEY = "babygrow_daycare_cart_v1";
window.__babyGrowCartState = window.__babyGrowCartState || { children: [], parent: {} };

function getRegistrationCart() {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && Array.isArray(parsed.children)) {
        window.__babyGrowCartState = {
          children: parsed.children,
          parent: parsed.parent || {}
        };
        return window.__babyGrowCartState;
      }
    }
  } catch (e) {
    console.warn("LocalStorage tidak tersedia, memakai memori sesi:", e);
  }
  if (!Array.isArray(window.__babyGrowCartState.children)) {
    window.__babyGrowCartState.children = [];
  }
  return window.__babyGrowCartState;
}

function saveRegistrationCart(cart) {
  const safeCart = {
    children: Array.isArray(cart.children) ? cart.children : [],
    parent: cart.parent || {}
  };
  window.__babyGrowCartState = safeCart;
  try {
    localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(safeCart));
  } catch (e) {
    console.warn("Gagal menyimpan ke LocalStorage, tersimpan di memori sesi:", e);
  }
  updateCartBadges();
}

function formatRupiah(num) {
  return "Rp " + Number(num).toLocaleString("id-ID");
}

/**
 * Update Badges di Navbar & Floating Button
 */
function updateCartBadges() {
  const cart = getRegistrationCart();
  const count = cart.children ? cart.children.length : 0;

  // Badges di header navbar
  document.querySelectorAll(".cart-badge-count").forEach(el => {
    el.innerText = count;
    if (count > 0) {
      el.classList.remove("hidden");
    } else {
      el.innerText = "0";
    }
  });

  // Floating widget
  const floatingBadge = document.getElementById("floatingCartBadge");
  const floatingText = document.getElementById("floatingCartText");
  if (floatingBadge) floatingBadge.innerText = count;
  if (floatingText) floatingText.innerText = count === 0 ? "Belum Ada Anak" : `${count} Anak Didaftarkan`;
}

/**
 * Toast Notification
 */
function showCartToast(message, isSuccess = true) {
  let toastContainer = document.getElementById("cartToastContainer");
  if (!toastContainer) {
    toastContainer = document.createElement("div");
    toastContainer.id = "cartToastContainer";
    toastContainer.className = "fixed bottom-24 right-6 z-50 flex flex-col gap-2 pointer-events-none";
    document.body.appendChild(toastContainer);
  }

  const toast = document.createElement("div");
  toast.className = `pointer-events-auto transform transition-all duration-300 ease-out translate-y-4 opacity-0 flex items-center gap-2.5 px-4 py-3 rounded-2xl shadow-xl text-xs sm:text-sm font-bold border ${
    isSuccess 
      ? "bg-white text-gray-900 border-emerald-300 shadow-emerald-500/20" 
      : "bg-white text-gray-900 border-rose-300 shadow-rose-500/20"
  }`;
  
  const icon = isSuccess ? "check-circle-2" : "alert-circle";
  const iconColor = isSuccess ? "text-emerald-500" : "text-rose-500";
  
  toast.innerHTML = `
    <i data-lucide="${icon}" class="w-5 h-5 ${iconColor} shrink-0"></i>
    <span>${message}</span>
  `;
  
  toastContainer.appendChild(toast);
  try { if (window.lucide && typeof window.lucide.createIcons === "function") window.lucide.createIcons(); } catch (err) {}

  requestAnimationFrame(() => {
    toast.classList.remove("translate-y-4", "opacity-0");
  });

  setTimeout(() => {
    toast.classList.add("translate-y-4", "opacity-0");
    setTimeout(() => toast.remove(), 300);
  }, 3500);
}

/**
 * Tambah Anak ke Keranjang
 */
function addChildToCart(childData) {
  const cart = getRegistrationCart();
  if (!cart.children) cart.children = [];

  const newChild = {
    id: "child_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
    fullName: childData.fullName.trim(),
    nickname: childData.nickname.trim() || childData.fullName.trim().split(" ")[0],
    gender: childData.gender || "Laki-laki",
    birthDate: childData.birthDate || "",
    ageString: childData.ageString.trim(),
    classKey: childData.classKey || "toddler",
    duration: childData.duration || "Full Day (07.00 - 18.00)",
    specialNotes: childData.specialNotes ? childData.specialNotes.trim() : "Tidak ada catatan alergi / khusus"
  };

  // Hitung biaya
  const cls = DAYCARE_CLASSES[newChild.classKey] || DAYCARE_CLASSES.toddler;
  const isFullDay = newChild.duration.includes("Full");
  newChild.price = isFullDay ? cls.fullDayPrice : cls.halfDayPrice;
  newChild.className = cls.name;
  newChild.packageName = cls.packageName;

  cart.children.push(newChild);
  saveRegistrationCart(cart);

  showCartToast(`✅ ${newChild.nickname} berhasil ditambahkan ke ${cls.name}!`);
  renderCartModalContent();
}

/**
 * Hapus Anak dari Keranjang
 */
function removeChildFromCart(childId) {
  const cart = getRegistrationCart();
  const child = cart.children.find(c => c.id === childId);
  const name = child ? child.nickname : "Anak";

  cart.children = cart.children.filter(c => c.id !== childId);
  saveRegistrationCart(cart);

  showCartToast(`🗑️ ${name} dihapus dari keranjang.`, false);
  renderCartModalContent();
}

/**
 * Hitung Total & Diskon Multi-Anak / Sibling
 */
function calculateCartTotals(cart) {
  const count = cart.children ? cart.children.length : 0;
  let subtotal = 0;

  if (cart.children) {
    cart.children.forEach(c => {
      subtotal += Number(c.price) || 0;
    });
  }

  // Aturan Diskon Multi-Anak: Jika mendaftarkan 2 anak atau lebih, dapat diskon 10%
  let discountRate = 0;
  if (count >= 2) {
    discountRate = 0.10; // Diskon 10%
  }

  const discountAmount = Math.round(subtotal * discountRate);
  const total = subtotal - discountAmount;

  return {
    count,
    subtotal,
    discountRate,
    discountAmount,
    total
  };
}

/**
 * Generate Template Pendaftaran Resmi (Formatted Text)
 */
function generateRegistrationTemplate() {
  const cart = getRegistrationCart();
  const totals = calculateCartTotals(cart);

  const parentName = document.getElementById("cartParentName")?.value.trim() || cart.parent?.name || "[Nama Ayah/Bunda]";
  const parentPhone = document.getElementById("cartParentPhone")?.value.trim() || cart.parent?.phone || "[No. WhatsApp]";
  const parentAddress = document.getElementById("cartParentAddress")?.value.trim() || cart.parent?.address || "[Alamat Tempat Tinggal]";
  const startDate = document.getElementById("cartStartDate")?.value || cart.parent?.startDate || "[Tanggal Rencana Masuk]";
  const surveyDate = document.getElementById("cartSurveyDate")?.value || cart.parent?.surveyDate || "[Jadwal Survey Lokasi]";
  const generalNotes = document.getElementById("cartGeneralNotes")?.value.trim() || cart.parent?.notes || "-";

  const dateNow = new Date().toLocaleDateString("id-ID", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric"
  });

  const regCode = "REG-" + new Date().getFullYear() + ("0" + (new Date().getMonth() + 1)).slice(-2) + "-" + Math.floor(1000 + Math.random() * 9000);

  let text = `*FORMULIR PENDAFTARAN RESMI BABY GROW DAY CARE CENTER*\n`;
  text += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
  text += `📋 *No. Registrasi:* ${regCode}\n`;
  text += `🗓 *Tanggal Pengajuan:* ${dateNow}\n\n`;

  text += `👤 *DATA ORANG TUA / WALI:*\n`;
  text += `• Nama Orang Tua: ${parentName}\n`;
  text += `• No. WhatsApp Aktif: ${parentPhone}\n`;
  text += `• Alamat Domisili: ${parentAddress}\n`;
  text += `• Rencana Mulai Masuk: ${startDate}\n`;
  text += `• Jadwal Survey / Trial: ${surveyDate}\n`;
  if (generalNotes && generalNotes !== "-") {
    text += `• Catatan Khusus: ${generalNotes}\n`;
  }
  text += `\n`;

  text += `👶 *DAFTAR ANAK YANG DIDAFTARKAN (${totals.count} ANAK):*\n`;
  text += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;

  if (cart.children && cart.children.length > 0) {
    cart.children.forEach((c, idx) => {
      text += `*[ANAK KE-${idx + 1}]*\n`;
      text += `• Nama Lengkap: ${c.fullName}\n`;
      text += `• Nama Panggilan: ${c.nickname} (${c.gender})\n`;
      text += `• Usia / Tgl Lahir: ${c.ageString} ${c.birthDate ? `(Lahir: ${c.birthDate})` : ""}\n`;
      text += `• Program / Kelas: *${c.className}*\n`;
      text += `• Pilihan Paket: ${c.packageName} - ${c.duration}\n`;
      text += `• Riwayat Alergi / Catatan: ${c.specialNotes}\n`;
      text += `• Estimasi Biaya Paket: ${formatRupiah(c.price)} / bln\n\n`;
    });
  } else {
    text += `(Belum ada data anak yang dimasukkan)\n\n`;
  }

  text += `💰 *RINGKASAN BIAYA PENDAFTARAN:*\n`;
  text += `• Total Anak: ${totals.count} Anak\n`;
  text += `• Subtotal Biaya: ${formatRupiah(totals.subtotal)}\n`;
  if (totals.discountAmount > 0) {
    text += `• Diskon Sibling / Multi-Anak (10%): -${formatRupiah(totals.discountAmount)}\n`;
  }
  text += `• *TOTAL ESTIMASI BULANAN: ${formatRupiah(totals.total)} / Bulan*\n`;
  text += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
  text += `Halo Admin Baby Grow Day Care, saya telah melengkapi formulir pendaftaran di atas untuk anak-anak kami. Mohon info ketersediaan slot kelas, panduan survey lokasi, serta langkah registrasi selanjutnya. Terima kasih! 🙏`;

  return text;
}

/**
 * Kirim Pendaftaran via WhatsApp (Direct Auto-WA)
 */
function sendRegistrationToWhatsApp() {
  const cart = getRegistrationCart();
  if (!cart.children || cart.children.length === 0) {
    alert("⚠️ Keranjang pendaftaran masih kosong. Silakan masukkan minimal 1 anak terlebih dahulu.");
    return;
  }

  // Simpan data orang tua ke cart
  saveParentDetailsFromInput();

  const formattedText = generateRegistrationTemplate();
  const waUrl = `https://wa.me/${DAYCARE_WA_NUMBER}?text=${encodeURIComponent(formattedText)}`;
  window.open(waUrl, "_blank");
}

/**
 * Salin Template ke Clipboard
 */
function copyRegistrationTemplateToClipboard() {
  saveParentDetailsFromInput();
  const text = generateRegistrationTemplate();
  navigator.clipboard.writeText(text).then(() => {
    showCartToast("📋 Template pendaftaran berhasil disalin!");
  });
}

/**
 * Cetak / Simpan PDF Formulir Pendaftaran
 */
function printRegistrationForm() {
  saveParentDetailsFromInput();
  const cart = getRegistrationCart();
  const totals = calculateCartTotals(cart);

  if (!cart.children || cart.children.length === 0) {
    alert("⚠️ Silakan tambahkan minimal 1 anak sebelum mencetak formulir.");
    return;
  }

  const parentName = cart.parent?.name || "Orang Tua / Wali";
  const parentPhone = cart.parent?.phone || "-";
  const parentAddress = cart.parent?.address || "-";
  const startDate = cart.parent?.startDate || "-";
  const regCode = "REG-" + new Date().getFullYear() + ("0" + (new Date().getMonth() + 1)).slice(-2) + "-" + Math.floor(1000 + Math.random() * 9000);

  let printWindow = window.open("", "_blank");
  printWindow.document.write(`
    <!DOCTYPE html>
    <html lang="id">
    <head>
      <meta charset="UTF-8">
      <title>Formulir Pendaftaran - Baby Grow Day Care</title>
      <style>
        body { font-family: 'Segoe UI', Arial, sans-serif; padding: 30px; color: #222; font-size: 13px; line-height: 1.5; }
        .header { display: flex; align-items: center; justify-content: space-between; border-bottom: 3px double #0284c7; padding-bottom: 15px; margin-bottom: 20px; }
        .logo-title { font-size: 22px; font-weight: bold; color: #0369a1; }
        .sub { font-size: 11px; color: #666; }
        .badge { background: #e0f2fe; color: #0369a1; padding: 4px 10px; border-radius: 20px; font-weight: bold; font-size: 11px; }
        .section-title { font-size: 14px; font-weight: bold; background: #f8fafc; padding: 6px 12px; border-left: 4px solid #0284c7; margin: 18px 0 10px 0; }
        table { width: 100%; border-collapse: collapse; margin-bottom: 15px; }
        th, td { border: 1px solid #cbd5e1; padding: 8px 10px; text-align: left; }
        th { background: #f1f5f9; font-weight: bold; font-size: 12px; }
        .total-box { margin-top: 15px; text-align: right; font-size: 14px; font-weight: bold; color: #0f172a; }
        .signature-grid { display: flex; justify-content: space-between; margin-top: 40px; padding: 0 40px; }
        .sign-col { text-align: center; width: 200px; }
        .sign-line { margin-top: 60px; border-bottom: 1px solid #333; }
        @media print { button { display: none; } }
      </style>
    </head>
    <body>
      <div class="header">
        <div>
          <div class="logo-title">BABY GROW DAY CARE CENTER</div>
          <div class="sub">Tempat Tumbuh Kembang Terbaik yang Aman & Penuh Kasih Sayang</div>
          <div class="sub">Jl. Melati Indah No. 28, Kebayoran Baru, Jakarta Selatan | WA: 0813-2503-4250</div>
        </div>
        <div style="text-align: right;">
          <span class="badge">REGISTRASI RESMI</span>
          <div style="font-size: 12px; font-weight: bold; margin-top: 6px;">${regCode}</div>
          <div class="sub">Tgl: ${new Date().toLocaleDateString("id-ID")}</div>
        </div>
      </div>

      <div class="section-title">I. DATA ORANG TUA / WALI</div>
      <table>
        <tr><td width="30%"><strong>Nama Orang Tua / Wali</strong></td><td>${parentName}</td></tr>
        <tr><td><strong>Nomor WhatsApp</strong></td><td>${parentPhone}</td></tr>
        <tr><td><strong>Alamat Tempat Tinggal</strong></td><td>${parentAddress}</td></tr>
        <tr><td><strong>Rencana Mulai Masuk</strong></td><td>${startDate}</td></tr>
      </table>

      <div class="section-title">II. DAFTAR ANAK YANG DIDAFTARKAN (${totals.count} ANAK)</div>
      <table>
        <thead>
          <tr>
            <th>No</th>
            <th>Nama Lengkap & Panggilan</th>
            <th>Usia / Gender</th>
            <th>Kelas & Program</th>
            <th>Paket Waktu</th>
            <th>Catatan Khusus / Alergi</th>
            <th>Biaya / Bln</th>
          </tr>
        </thead>
        <tbody>
          ${cart.children.map((c, i) => `
            <tr>
              <td align="center">${i + 1}</td>
              <td><strong>${c.fullName}</strong> (${c.nickname})</td>
              <td>${c.ageString} • ${c.gender}</td>
              <td>${c.className}</td>
              <td>${c.duration}</td>
              <td>${c.specialNotes}</td>
              <td>${formatRupiah(c.price)}</td>
            </tr>
          `).join("")}
        </tbody>
      </table>

      <div class="total-box">
        <div>Subtotal (${totals.count} Anak): ${formatRupiah(totals.subtotal)}</div>
        ${totals.discountAmount > 0 ? `<div style="color: #059669;">Diskon Multi-Anak (10%): -${formatRupiah(totals.discountAmount)}</div>` : ""}
        <div style="font-size: 16px; color: #0284c7; margin-top: 5px;">TOTAL ESTIMASI BIAYA: ${formatRupiah(totals.total)} / Bulan</div>
      </div>

      <div class="signature-grid">
        <div class="sign-col">
          <div>Orang Tua / Wali Murid</div>
          <div class="sign-line"></div>
          <div>(${parentName})</div>
        </div>
        <div class="sign-col">
          <div>Petugas Admissions Day Care</div>
          <div class="sign-line"></div>
          <div>(Baby Grow Admissions)</div>
        </div>
      </div>

      <div style="margin-top: 30px; text-align: center;">
        <button onclick="window.print()" style="padding: 10px 24px; background: #0284c7; color: white; border: none; border-radius: 8px; font-weight: bold; cursor: pointer;">Cetak Formulir Sekarang</button>
      </div>
    </body>
    </html>
  `);
  printWindow.document.close();
}

function saveParentDetailsFromInput() {
  const cart = getRegistrationCart();
  if (!cart.parent) cart.parent = {};

  const pName = document.getElementById("cartParentName")?.value.trim();
  const pPhone = document.getElementById("cartParentPhone")?.value.trim();
  const pAddr = document.getElementById("cartParentAddress")?.value.trim();
  const pStart = document.getElementById("cartStartDate")?.value;
  const pSurvey = document.getElementById("cartSurveyDate")?.value;
  const pNotes = document.getElementById("cartGeneralNotes")?.value.trim();

  if (pName) cart.parent.name = pName;
  if (pPhone) cart.parent.phone = pPhone;
  if (pAddr) cart.parent.address = pAddr;
  if (pStart) cart.parent.startDate = pStart;
  if (pSurvey) cart.parent.surveyDate = pSurvey;
  if (pNotes) cart.parent.notes = pNotes;

  saveRegistrationCart(cart);
}

/**
 * Buka Modal Tambah Anak
 */
let targetClassKeyForAdd = "toddler";

function openAddChildModal(classKey = "toddler") {
  targetClassKeyForAdd = classKey;
  let modal = document.getElementById("addChildModal");
  if (!modal) {
    injectModalsAndFloatingCart();
    modal = document.getElementById("addChildModal");
  }

  const selectClass = document.getElementById("newChildClassKey");
  if (selectClass) {
    selectClass.value = classKey;
  }

  // Reset form
  const form = document.getElementById("addChildForm");
  if (form) form.reset();

  modal.classList.remove("hidden");
  modal.classList.add("flex");
  document.body.style.overflow = "hidden";
}

function closeAddChildModal() {
  const modal = document.getElementById("addChildModal");
  if (modal) {
    modal.classList.add("hidden");
    modal.classList.remove("flex");
    document.body.style.overflow = "auto";
  }
}

function handleAddChildFormSubmit(e) {
  if (e) e.preventDefault();

  const fullName = document.getElementById("newChildFullName")?.value;
  const nickname = document.getElementById("newChildNickname")?.value;
  const birthDate = document.getElementById("newChildBirthDate")?.value;
  const ageString = document.getElementById("newChildAge")?.value;
  const gender = document.querySelector('input[name="newChildGender"]:checked')?.value || "Laki-laki";
  const classKey = document.getElementById("newChildClassKey")?.value || "toddler";
  const duration = document.getElementById("newChildDuration")?.value || "Full Day (07.00 - 18.00)";
  const specialNotes = document.getElementById("newChildNotes")?.value;

  if (!fullName || !ageString) {
    alert("⚠️ Mohon isi Nama Lengkap dan Usia Si Kecil.");
    return;
  }

  addChildToCart({
    fullName,
    nickname,
    birthDate,
    ageString,
    gender,
    classKey,
    duration,
    specialNotes
  });

  closeAddChildModal();
  openCartModal(); // Langsung buka keranjang agar orang tua melihat daftarnya
}

/**
 * Buka Modal / Drawer Keranjang Utama
 */
function openCartModal() {
  let modal = document.getElementById("registrationCartModal");
  if (!modal) {
    injectModalsAndFloatingCart();
    modal = document.getElementById("registrationCartModal");
  }

  if (modal) {
    modal.classList.remove("hidden");
    modal.classList.add("flex");
    modal.style.display = "flex";
    document.body.style.overflow = "hidden";
  }

  renderCartModalContent();
}

function closeCartModal() {
  saveParentDetailsFromInput();
  const modal = document.getElementById("registrationCartModal");
  if (modal) {
    modal.classList.add("hidden");
    modal.classList.remove("flex");
    modal.style.display = "none";
    document.body.style.overflow = "auto";
  }
}

/**
 * Render Konten Modal Keranjang
 */
function renderCartModalContent() {
  const cart = getRegistrationCart();
  const totals = calculateCartTotals(cart);
  const container = document.getElementById("cartChildrenList");
  const emptyState = document.getElementById("cartEmptyState");
  const hasItemsSection = document.getElementById("cartHasItemsSection");
  const livePreview = document.getElementById("cartLiveTemplatePreview");

  if (!container) return;

  // Isi data form orang tua jika ada
  if (cart.parent) {
    if (document.getElementById("cartParentName") && cart.parent.name) document.getElementById("cartParentName").value = cart.parent.name;
    if (document.getElementById("cartParentPhone") && cart.parent.phone) document.getElementById("cartParentPhone").value = cart.parent.phone;
    if (document.getElementById("cartParentAddress") && cart.parent.address) document.getElementById("cartParentAddress").value = cart.parent.address;
    if (document.getElementById("cartStartDate") && cart.parent.startDate) document.getElementById("cartStartDate").value = cart.parent.startDate;
    if (document.getElementById("cartSurveyDate") && cart.parent.surveyDate) document.getElementById("cartSurveyDate").value = cart.parent.surveyDate;
    if (document.getElementById("cartGeneralNotes") && cart.parent.notes) document.getElementById("cartGeneralNotes").value = cart.parent.notes;
  }

  if (!cart.children || cart.children.length === 0) {
    if (emptyState) emptyState.classList.remove("hidden");
    if (hasItemsSection) hasItemsSection.classList.add("hidden");
    container.innerHTML = "";
    if (livePreview) livePreview.innerText = "Belum ada anak di keranjang. Klik tombol '+ Tambah Anak' untuk mendaftarkan si kecil.";
    return;
  }

  if (emptyState) emptyState.classList.add("hidden");
  if (hasItemsSection) hasItemsSection.classList.remove("hidden");

  // Render kartu anak
  let html = "";
  cart.children.forEach((c, index) => {
    const cls = DAYCARE_CLASSES[c.classKey] || DAYCARE_CLASSES.toddler;
    const genderBadge = c.gender === "Perempuan" 
      ? '<span class="bg-pink-100 text-pink-700 text-[10px] font-bold px-2 py-0.5 rounded-full">👧 Perempuan</span>'
      : '<span class="bg-blue-100 text-blue-700 text-[10px] font-bold px-2 py-0.5 rounded-full">👦 Laki-laki</span>';

    const isEditing = (window.__editingChildId === c.id);
    const cleanDefaultName = String(c.fullName || "").startsWith("Calon Peserta - ") ? "" : c.fullName;
    const cleanDefaultNick = String(c.nickname || "").includes("Calon Peserta") ? "" : c.nickname;
    const cleanDefaultAge = c.ageString === "Sesuai Kategori Kelas" ? "" : c.ageString;

    html += `
      <div class="bg-white rounded-2xl p-4 border border-gray-200 shadow-sm hover:border-sky-300 transition-all space-y-3">
        <div class="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div class="flex items-start gap-3.5">
            <div class="w-10 h-10 rounded-2xl bg-sky-100 text-sky-700 flex items-center justify-center font-extrabold text-sm shrink-0 border border-sky-200">
              #${index + 1}
            </div>
            <div class="space-y-1">
              <div class="flex flex-wrap items-center gap-2">
                <h4 class="font-bold text-gray-900 text-sm sm:text-base">${c.fullName}</h4>
                <span class="text-xs text-gray-500 font-medium">(${c.nickname})</span>
                ${genderBadge}
                <span class="bg-sky-50 text-sky-700 text-[10px] font-bold px-2 py-0.5 rounded-full border border-sky-200">${c.ageString}</span>
              </div>
              <div class="flex flex-wrap items-center gap-2 text-xs text-gray-600">
                <span class="font-bold text-sky-700">${c.className}</span>
                <span>•</span>
                <span class="font-medium text-gray-700">${c.duration}</span>
              </div>
              ${c.specialNotes && c.specialNotes !== "Tidak ada catatan alergi / khusus" ? `
                <div class="text-[11px] text-amber-800 bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200 inline-flex items-center gap-1.5 mt-1">
                  <i data-lucide="alert-circle" class="w-3 h-3 text-amber-600 shrink-0"></i>
                  <span>${c.specialNotes}</span>
                </div>
              ` : ""}
            </div>
          </div>

          <div class="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto pt-2 sm:pt-0 border-t sm:border-t-0 border-gray-100 gap-2 shrink-0">
            <div class="text-right">
              <span class="text-[10px] text-gray-400 uppercase font-semibold block sm:inline">Biaya Paket:</span>
              <span class="text-sm sm:text-base font-extrabold text-gray-900 font-bubble">${formatRupiah(c.price)}</span>
              <span class="text-[10px] text-gray-500 block">/ Bulan</span>
            </div>
            <div class="flex items-center gap-1.5">
              <button onclick="toggleEditChildInline('${c.id}')" 
                      class="inline-flex items-center gap-1 text-xs text-sky-700 bg-sky-50 hover:bg-sky-100 px-2.5 py-1 rounded-lg font-semibold transition-all" 
                      title="Isi atau ubah nama & data anak">
                <span>✏️ Isi / Ubah Anak</span>
              </button>
              <button onclick="removeChildFromCart('${c.id}')" 
                      class="inline-flex items-center gap-1 text-xs text-rose-600 hover:text-rose-800 hover:bg-rose-50 px-2.5 py-1 rounded-lg transition-all" 
                      title="Hapus anak dari keranjang">
                <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
                <span>Hapus</span>
              </button>
            </div>
          </div>
        </div>

        ${isEditing ? `
          <div class="bg-sky-50/70 border border-sky-200 rounded-2xl p-3.5 space-y-3">
            <div class="text-xs font-bold text-sky-900">Isi Data Anak untuk #${index + 1}</div>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div>
                <label class="block text-[11px] font-bold text-gray-700 mb-1">Nama Lengkap Anak *</label>
                <input id="editChildName_${c.id}" type="text" value="${cleanDefaultName}" placeholder="Contoh: Raka Pratama"
                       class="w-full text-xs px-3 py-2 rounded-xl border border-gray-300 bg-white outline-none focus:ring-2 focus:ring-sky-400">
              </div>
              <div>
                <label class="block text-[11px] font-bold text-gray-700 mb-1">Nama Panggilan</label>
                <input id="editChildNick_${c.id}" type="text" value="${cleanDefaultNick}" placeholder="Contoh: Raka"
                       class="w-full text-xs px-3 py-2 rounded-xl border border-gray-300 bg-white outline-none focus:ring-2 focus:ring-sky-400">
              </div>
              <div>
                <label class="block text-[11px] font-bold text-gray-700 mb-1">Usia Anak</label>
                <input id="editChildAge_${c.id}" type="text" value="${cleanDefaultAge}" placeholder="Contoh: 2 Tahun"
                       class="w-full text-xs px-3 py-2 rounded-xl border border-gray-300 bg-white outline-none focus:ring-2 focus:ring-sky-400">
              </div>
            </div>
            <div class="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              <div>
                <label class="block text-[11px] font-bold text-gray-700 mb-1">Jenis Kelamin</label>
                <select id="editChildGender_${c.id}" class="w-full text-xs px-3 py-2 rounded-xl border border-gray-300 bg-white outline-none">
                  <option value="Laki-laki" ${c.gender === "Laki-laki" ? "selected" : ""}>👦 Laki-laki</option>
                  <option value="Perempuan" ${c.gender === "Perempuan" ? "selected" : ""}>👧 Perempuan</option>
                </select>
              </div>
              <div>
                <label class="block text-[11px] font-bold text-gray-700 mb-1">Paket Durasi</label>
                <select id="editChildDuration_${c.id}" class="w-full text-xs px-3 py-2 rounded-xl border border-gray-300 bg-white outline-none">
                  <option value="Full Day (07.00 - 18.00)" ${String(c.duration).includes("Full") ? "selected" : ""}>Full Day (07.00 - 18.00)</option>
                  <option value="Half Day (07.00 - 13.00)" ${String(c.duration).includes("Half") ? "selected" : ""}>Half Day (07.00 - 13.00)</option>
                </select>
              </div>
              <div>
                <label class="block text-[11px] font-bold text-gray-700 mb-1">Catatan / Alergi</label>
                <input id="editChildNotes_${c.id}" type="text" value="${c.specialNotes || ""}" placeholder="Opsional"
                       class="w-full text-xs px-3 py-2 rounded-xl border border-gray-300 bg-white outline-none focus:ring-2 focus:ring-sky-400">
              </div>
            </div>
            <div class="flex justify-end gap-2">
              <button onclick="toggleEditChildInline('${c.id}')" class="px-3 py-1.5 rounded-xl text-xs font-bold text-gray-600 hover:bg-white transition-all">Batal</button>
              <button onclick="saveEditedChildInline('${c.id}')" class="px-4 py-1.5 rounded-xl text-xs font-bold bg-sky-600 hover:bg-sky-700 text-white transition-all">Simpan Data Anak</button>
            </div>
          </div>
        ` : ""}
      </div>
    `;
  });

  container.innerHTML = html;

  // Render totals
  const totalCountEl = document.getElementById("cartSummaryTotalChildren");
  const subtotalEl = document.getElementById("cartSummarySubtotal");
  const discountRow = document.getElementById("cartSummaryDiscountRow");
  const discountEl = document.getElementById("cartSummaryDiscount");
  const grandTotalEl = document.getElementById("cartSummaryGrandTotal");

  if (totalCountEl) totalCountEl.innerText = `${totals.count} Anak`;
  if (subtotalEl) subtotalEl.innerText = formatRupiah(totals.subtotal);
  
  if (totals.discountAmount > 0) {
    if (discountRow) discountRow.classList.remove("hidden");
    if (discountEl) discountEl.innerText = `-${formatRupiah(totals.discountAmount)} (10%)`;
  } else {
    if (discountRow) discountRow.classList.add("hidden");
  }

  if (grandTotalEl) grandTotalEl.innerText = formatRupiah(totals.total) + " / Bulan";

  // Update live preview
  if (livePreview) {
    livePreview.innerText = generateRegistrationTemplate();
  }

  try { if (window.lucide && typeof window.lucide.createIcons === "function") window.lucide.createIcons(); } catch (err) {}
}

/**
 * Inject UI Elements (Floating Cart Button & Modals) jika belum ada di HTML
 */
function injectModalsAndFloatingCart() {
  if (document.getElementById("registrationCartModal")) return;

  const wrapper = document.createElement("div");
  wrapper.id = "cartSystemInjectedContainer";
  wrapper.innerHTML = `
    <!-- Floating Cart Quick Button -->
    <div id="floatingCartButton" class="fixed bottom-6 right-6 z-40">
      <button onclick="openCartModal()" 
              class="group flex items-center gap-2.5 bg-gradient-to-r from-sky-500 via-sky-600 to-blue-600 hover:from-sky-600 hover:to-blue-700 text-white px-4 py-3 rounded-2xl shadow-xl shadow-sky-500/30 border-2 border-white/70 active:scale-95 transition-all">
        <div class="relative">
          <i data-lucide="shopping-bag" class="w-5 h-5 group-hover:scale-110 transition-transform"></i>
          <span id="floatingCartBadge" class="cart-badge-count absolute -top-2.5 -right-2.5 bg-amber-400 text-gray-900 text-[10px] font-black w-5 h-5 rounded-full flex items-center justify-center border-2 border-white shadow-sm">0</span>
        </div>
        <div class="text-left hidden sm:block">
          <div class="text-[10px] text-sky-100 font-semibold uppercase tracking-wider">Keranjang Pendaftaran</div>
          <div class="text-xs font-bold" id="floatingCartText">0 Anak Didaftarkan</div>
        </div>
      </button>
    </div>

    <!-- MODAL 1: Tambah Anak ke Keranjang -->
    <div id="addChildModal" class="hidden fixed inset-0 z-50 bg-gray-900/60 backdrop-blur-sm items-center justify-center p-4 overflow-y-auto">
      <div class="bg-white w-full max-w-lg rounded-3xl shadow-2xl border border-gray-100 overflow-hidden flex flex-col my-auto animate-in fade-in zoom-in-95 duration-200">
        
        <!-- Header Modal Tambah Anak -->
        <div class="bg-gradient-to-r from-sky-500 to-blue-600 p-5 text-white flex items-center justify-between">
          <div class="flex items-center gap-2.5">
            <div class="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center backdrop-blur-sm">
              <i data-lucide="user-plus" class="w-5 h-5 text-white"></i>
            </div>
            <div>
              <h3 class="font-bubble text-lg font-bold">Masukkan Anak ke Keranjang</h3>
              <p class="text-xs text-sky-100">Daftarkan anak Anda ke kelas pilihan yang sesuai</p>
            </div>
          </div>
          <button onclick="closeAddChildModal()" class="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center text-white transition-all">
            <i data-lucide="x" class="w-4 h-4"></i>
          </button>
        </div>

        <!-- Form Tambah Anak -->
        <form id="addChildForm" onsubmit="handleAddChildFormSubmit(event)" class="p-5 sm:p-6 space-y-4 max-h-[75vh] overflow-y-auto">
          <div>
            <label class="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">Nama Lengkap Anak *</label>
            <input type="text" id="newChildFullName" required placeholder="Contoh: Kevin Pratama Putra" 
                   class="w-full text-sm px-3.5 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-sky-400 focus:border-sky-500 outline-none">
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">Nama Panggilan</label>
              <input type="text" id="newChildNickname" placeholder="Contoh: Kevin" 
                     class="w-full text-sm px-3.5 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-sky-400 focus:border-sky-500 outline-none">
            </div>
            <div>
              <label class="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">Usia Si Kecil *</label>
              <input type="text" id="newChildAge" required placeholder="Contoh: 8 Bulan / 2 Tahun" 
                     class="w-full text-sm px-3.5 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-sky-400 focus:border-sky-500 outline-none">
            </div>
          </div>

          <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label class="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">Tanggal Lahir (Opsional)</label>
              <input type="date" id="newChildBirthDate" 
                     class="w-full text-sm px-3 py-2 rounded-xl border border-gray-300 focus:ring-2 focus:ring-sky-400 focus:border-sky-500 outline-none">
            </div>
            <div>
              <label class="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">Jenis Kelamin</label>
              <div class="flex gap-2">
                <label class="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border border-gray-200 text-xs font-semibold cursor-pointer has-[:checked]:bg-sky-50 has-[:checked]:border-sky-500 has-[:checked]:text-sky-700">
                  <input type="radio" name="newChildGender" value="Laki-laki" checked class="hidden">
                  <span>👦 Laki-laki</span>
                </label>
                <label class="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 rounded-xl border border-gray-200 text-xs font-semibold cursor-pointer has-[:checked]:bg-pink-50 has-[:checked]:border-pink-500 has-[:checked]:text-pink-700">
                  <input type="radio" name="newChildGender" value="Perempuan" class="hidden">
                  <span>👧 Perempuan</span>
                </label>
              </div>
            </div>
          </div>

          <div>
            <label class="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">Pilihan Kelas / Program *</label>
            <select id="newChildClassKey" class="w-full text-sm px-3.5 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-sky-400 focus:border-sky-500 outline-none bg-white font-medium">
              <option value="infant">Infant Care (Bayi 3 - 18 Bulan)</option>
              <option value="toddler">Toddler Class (Batita 1.5 - 3 Tahun)</option>
              <option value="preschool">Preschool & Playgroup (3 - 5 Tahun)</option>
              <option value="afterschool">After School Care (5 - 7 Tahun)</option>
            </select>
          </div>

          <div>
            <label class="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">Pilihan Paket Durasi *</label>
            <select id="newChildDuration" class="w-full text-sm px-3.5 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-sky-400 focus:border-sky-500 outline-none bg-white font-medium">
              <option value="Full Day (07.00 - 18.00)">Full Day Care (07.00 - 18.00 WIB)</option>
              <option value="Half Day (07.00 - 13.00)">Half Day Care (07.00 - 13.00 WIB)</option>
            </select>
          </div>

          <div>
            <label class="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1.5">Catatan Khusus / Riwayat Alergi (Opsional)</label>
            <textarea id="newChildNotes" rows="2" placeholder="Contoh: Alergi susu sapi, sedang belajar toilet training, atau menyusu ASI perah" 
                      class="w-full text-xs sm:text-sm px-3.5 py-2 rounded-xl border border-gray-300 focus:ring-2 focus:ring-sky-400 focus:border-sky-500 outline-none"></textarea>
          </div>

          <div class="pt-2 flex items-center justify-end gap-2 border-t border-gray-100">
            <button type="button" onclick="closeAddChildModal()" class="px-4 py-2.5 rounded-xl text-xs font-bold text-gray-600 hover:bg-gray-100 transition-all">
              Batal
            </button>
            <button type="submit" class="px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold bg-gradient-to-r from-sky-500 to-blue-600 hover:from-sky-600 hover:to-blue-700 text-white shadow-md active:scale-95 transition-all flex items-center gap-2">
              <i data-lucide="check" class="w-4 h-4"></i>
              <span>Simpan ke Keranjang</span>
            </button>
          </div>
        </form>

      </div>
    </div>

    <!-- MODAL 2: Keranjang Pendaftaran Utama & Template Formulir -->
    <div id="registrationCartModal" class="hidden fixed inset-0 z-50 bg-gray-900/60 backdrop-blur-sm items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div class="bg-[#FAF9F5] w-full max-w-4xl rounded-3xl shadow-2xl border border-gray-200 overflow-hidden flex flex-col my-auto max-h-[92vh] animate-in fade-in zoom-in-95 duration-200">
        
        <!-- Header Keranjang -->
        <div class="bg-white border-b border-gray-200 px-5 sm:px-6 py-4 flex items-center justify-between shrink-0">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-2xl bg-sky-100 text-sky-700 flex items-center justify-center shadow-sm">
              <i data-lucide="shopping-cart" class="w-5 h-5"></i>
            </div>
            <div>
              <h2 class="font-bubble text-lg sm:text-xl font-bold text-gray-900">
                Keranjang Pendaftaran Si Kecil
              </h2>
              <p class="text-xs text-gray-500">Daftarkan 1 atau beberapa anak ke kelas daycare yang berbeda</p>
            </div>
          </div>
          <button onclick="closeCartModal()" class="p-2 rounded-xl bg-gray-100 text-gray-600 hover:bg-gray-200 transition-all" aria-label="Tutup Keranjang">
            <i data-lucide="x" class="w-5 h-5"></i>
          </button>
        </div>

        <!-- Body Scrollable -->
        <div class="p-5 sm:p-6 overflow-y-auto space-y-6">

          <!-- Empty State -->
          <div id="cartEmptyState" class="hidden text-center py-12 px-4 bg-white rounded-3xl border border-dashed border-gray-300">
            <div class="w-16 h-16 rounded-full bg-sky-50 text-sky-500 mx-auto flex items-center justify-center mb-3">
              <i data-lucide="shopping-bag" class="w-8 h-8"></i>
            </div>
            <h3 class="font-bubble text-lg font-bold text-gray-800">Keranjang Pendaftaran Masih Kosong</h3>
            <p class="text-xs text-gray-500 max-w-sm mx-auto mt-1 mb-5">
              Anda belum menambahkan data anak ke dalam keranjang pendaftaran. Pilih kelas anak Anda untuk memulai.
            </p>
            <div class="flex flex-wrap justify-center gap-2">
              <button onclick="closeCartModal(); openAddChildModal('infant');" class="px-3.5 py-2 bg-purple-100 text-purple-700 hover:bg-purple-200 text-xs font-bold rounded-xl transition-all">
                + Kelas Bayi (Infant)
              </button>
              <button onclick="closeCartModal(); openAddChildModal('toddler');" class="px-3.5 py-2 bg-amber-100 text-amber-800 hover:bg-amber-200 text-xs font-bold rounded-xl transition-all">
                + Kelas Toddler (Batita)
              </button>
              <button onclick="closeCartModal(); openAddChildModal('preschool');" class="px-3.5 py-2 bg-teal-100 text-teal-800 hover:bg-teal-200 text-xs font-bold rounded-xl transition-all">
                + Kelas Preschool
              </button>
              <button onclick="closeCartModal(); openAddChildModal('afterschool');" class="px-3.5 py-2 bg-indigo-100 text-indigo-700 hover:bg-indigo-200 text-xs font-bold rounded-xl transition-all">
                + After School
              </button>
            </div>
          </div>

          <!-- Section Ada Item di Keranjang -->
          <div id="cartHasItemsSection" class="space-y-6">
            
            <!-- 1. Daftar Anak Terdaftar -->
            <div class="space-y-3">
              <div class="flex items-center justify-between">
                <h3 class="font-bubble text-base font-bold text-gray-900 flex items-center gap-2">
                  <span>Daftar Anak yang Didaftarkan</span>
                  <span id="cartSummaryTotalChildren" class="text-xs font-normal bg-sky-100 text-sky-700 px-2.5 py-0.5 rounded-full font-sans font-bold">0 Anak</span>
                </h3>
                <button onclick="openAddChildModal()" 
                        class="inline-flex items-center gap-1.5 bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200 px-3 py-1.5 rounded-xl text-xs font-bold transition-all active:scale-95">
                  <i data-lucide="user-plus" class="w-3.5 h-3.5"></i>
                  <span>+ Tambah Anak Lain (Bisa Beda Kelas)</span>
                </button>
              </div>

              <!-- List Container -->
              <div id="cartChildrenList" class="space-y-3">
                <!-- Diisi dinamis oleh JS -->
              </div>
            </div>

            <!-- 2. Data Orang Tua / Kontak Pendaftar -->
            <div class="bg-white rounded-3xl p-5 sm:p-6 border border-gray-200 space-y-4 shadow-sm">
              <h3 class="font-bubble text-base font-bold text-gray-900 flex items-center gap-2 border-b border-gray-100 pb-3">
                <i data-lucide="user-check" class="w-4 h-4 text-sky-600"></i>
                <span>Data Orang Tua / Kontak Pendaftar</span>
              </h3>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label class="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">Nama Orang Tua (Ayah / Ibu) *</label>
                  <input type="text" id="cartParentName" oninput="renderCartModalContent()" placeholder="Contoh: Budi Santoso / Ibu Ratna" 
                         class="w-full text-xs sm:text-sm px-3.5 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-sky-400 outline-none">
                </div>
                <div>
                  <label class="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">No. WhatsApp Aktif *</label>
                  <input type="tel" id="cartParentPhone" oninput="renderCartModalContent()" placeholder="Contoh: 0812-3456-7890" 
                         class="w-full text-xs sm:text-sm px-3.5 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-sky-400 outline-none">
                </div>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label class="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">Alamat Domisili Tempat Tinggal</label>
                  <input type="text" id="cartParentAddress" oninput="renderCartModalContent()" placeholder="Contoh: Jl. Fatmawati No. 12, Jakarta Selatan" 
                         class="w-full text-xs sm:text-sm px-3.5 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-sky-400 outline-none">
                </div>
                <div>
                  <label class="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">Rencana Tanggal Mulai Masuk</label>
                  <input type="date" id="cartStartDate" oninput="renderCartModalContent()" 
                         class="w-full text-xs sm:text-sm px-3.5 py-2 rounded-xl border border-gray-300 focus:ring-2 focus:ring-sky-400 outline-none">
                </div>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label class="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">Jadwal Survey / Trial Class 1 Hari</label>
                  <input type="date" id="cartSurveyDate" oninput="renderCartModalContent()" 
                         class="w-full text-xs sm:text-sm px-3.5 py-2 rounded-xl border border-gray-300 focus:ring-2 focus:ring-sky-400 outline-none">
                </div>
                <div>
                  <label class="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">Catatan Tambahan untuk Day Care</label>
                  <input type="text" id="cartGeneralNotes" oninput="renderCartModalContent()" placeholder="Contoh: Ingin survey lokasi bersama si kecil" 
                         class="w-full text-xs sm:text-sm px-3.5 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-sky-400 outline-none">
                </div>
              </div>
            </div>

            <!-- 3. Rincian Biaya & Diskon Sibling -->
            <div class="bg-gradient-to-br from-sky-50 via-blue-50 to-indigo-50/40 rounded-3xl p-5 border border-sky-200">
              <div class="space-y-2 text-xs sm:text-sm">
                <div class="flex items-center justify-between text-gray-600">
                  <span>Subtotal Biaya Seluruh Anak:</span>
                  <span id="cartSummarySubtotal" class="font-bold text-gray-900 font-mono">Rp 0</span>
                </div>
                <div id="cartSummaryDiscountRow" class="hidden flex items-center justify-between text-emerald-700 bg-emerald-100/70 px-3 py-1.5 rounded-xl border border-emerald-200">
                  <span class="flex items-center gap-1 font-semibold">
                    <i data-lucide="tag" class="w-3.5 h-3.5"></i>
                    <span>Promo Diskon Sibling (Pendaftaran 2+ Anak):</span>
                  </span>
                  <span id="cartSummaryDiscount" class="font-extrabold font-mono">-Rp 0</span>
                </div>
                <div class="pt-2 border-t border-sky-200 flex items-center justify-between">
                  <div>
                    <span class="font-bold text-gray-900 block">Total Estimasi Biaya Bulanan:</span>
                    <span class="text-[11px] text-gray-500">Termasuk makan gizi seimbang, sanitasi HEPA & CCTV 24 Jam</span>
                  </div>
                  <div id="cartSummaryGrandTotal" class="text-xl sm:text-2xl font-bubble font-black text-sky-700">
                    Rp 0 / Bulan
                  </div>
                </div>
              </div>
            </div>

          </div>

        </div>

        <!-- Footer Modal Keranjang -->
        <div class="bg-white border-t border-gray-200 px-5 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
          <div class="text-xs text-gray-500 flex items-center gap-1.5">
            <i data-lucide="shield-check" class="w-4 h-4 text-emerald-600"></i>
            <span>Nomor WhatsApp Resmi Day Care: <strong>0813-2503-4250</strong></span>
          </div>
          <div class="flex items-center gap-2.5 w-full sm:w-auto">
            <button onclick="closeCartModal()" class="w-full sm:w-auto px-4 py-2.5 rounded-xl text-xs font-bold text-gray-600 hover:bg-gray-100 transition-all">
              Tutup
            </button>
            <button onclick="sendRegistrationToWhatsApp()" 
                    class="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-bold text-xs sm:text-sm px-6 py-2.5 rounded-xl shadow-lg shadow-emerald-600/25 transition-all">
              <i data-lucide="send" class="w-4 h-4"></i>
              <span>Kirim Pendaftaran via WhatsApp</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  `;

  document.body.appendChild(wrapper);
  try { if (window.lucide && typeof window.lucide.createIcons === "function") window.lucide.createIcons(); } catch (err) {}
}

// Inisialisasi saat halaman dimuat
document.addEventListener("DOMContentLoaded", () => {
  injectModalsAndFloatingCart();
  updateCartBadges();
  
  // Pastikan form date picker tidak crash
  const today = new Date().toISOString().split("T")[0];
  const birthEl = document.getElementById("newChildBirthDate");
  if (birthEl) birthEl.max = today;
});


// Pastikan fungsi utama tersedia di window secara eksplisit
window.addChildToCart = addChildToCart;
window.removeChildFromCart = removeChildFromCart;
window.openAddChildModal = openAddChildModal;
window.closeAddChildModal = closeAddChildModal;
window.openCartModal = openCartModal;
window.closeCartModal = closeCartModal;
window.sendRegistrationToWhatsApp = sendRegistrationToWhatsApp;
window.injectModalsAndFloatingCart = injectModalsAndFloatingCart;


window.__editingChildId = window.__editingChildId || null;

window.toggleEditChildInline = function (childId) {
  window.__editingChildId = (window.__editingChildId === childId) ? null : childId;
  renderCartModalContent();
};

window.saveEditedChildInline = function (childId) {
  const cart = getRegistrationCart();
  if (!cart.children) return;

  const idx = cart.children.findIndex(c => c.id === childId);
  if (idx === -1) return;

  const nameInput = document.getElementById("editChildName_" + childId);
  const nickInput = document.getElementById("editChildNick_" + childId);
  const ageInput = document.getElementById("editChildAge_" + childId);
  const genderSelect = document.getElementById("editChildGender_" + childId);
  const durationSelect = document.getElementById("editChildDuration_" + childId);
  const notesInput = document.getElementById("editChildNotes_" + childId);

  const current = cart.children[idx];
  const cls = DAYCARE_CLASSES[current.classKey] || DAYCARE_CLASSES.toddler;

  const newFullName = nameInput ? nameInput.value.trim() : current.fullName;
  const newNick = nickInput && nickInput.value.trim()
    ? nickInput.value.trim()
    : (newFullName ? newFullName.split(" ")[0] : current.nickname);
  const newAge = ageInput ? ageInput.value.trim() : current.ageString;
  const newGender = genderSelect ? genderSelect.value : current.gender;
  const newDuration = durationSelect ? durationSelect.value : current.duration;
  const newNotes = notesInput ? notesInput.value.trim() : current.specialNotes;

  const isFullDay = String(newDuration).includes("Full");
  const newPrice = isFullDay ? cls.fullDayPrice : cls.halfDayPrice;

  cart.children[idx] = {
    ...current,
    fullName: newFullName || current.fullName,
    nickname: newNick || current.nickname,
    ageString: newAge || current.ageString,
    gender: newGender,
    duration: newDuration,
    specialNotes: newNotes || "Tidak ada catatan alergi / khusus",
    price: newPrice
  };

  window.__editingChildId = null;
  saveRegistrationCart(cart);
  showCartToast("✏️ Data anak berhasil diperbarui!");
  renderCartModalContent();
};
