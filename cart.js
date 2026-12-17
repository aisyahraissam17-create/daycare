/**
 * Baby Grow Day Care - Sistem Keranjang Pendaftaran Multi-Anak (Registration Cart)
 * Fitur:
 * - Form Nama & Data Anak LANGSUNG TERLIHAT di setiap kartu kelas di dalam keranjang
 * - Form Data Orang Tua / Kontak Pendaftar
 * - Tambah beberapa anak sekaligus (diskon otomatis 10% untuk 2+ anak)
 * - Penyimpanan LocalStorage + cadangan memori sesi (tidak hilang saat pindah halaman)
 * - Kirim pendaftaran rapi langsung ke WhatsApp (0813-2503-4250)
 * - Cetak / Simpan PDF Formulir Pendaftaran
 */

const DAYCARE_WA_NUMBER = "6281325034250"; // 0813-2503-4250

// Data Master Kelas & Program
const DAYCARE_CLASSES = {
  infant: {
    key: "infant",
    name: "Infant Care (Bayi 3 - 18 Bulan)",
    packageName: "Paket Bayi Sehat & Ceria",
    badge: "👶 3 - 18 Bulan",
    fullDayPrice: 2450000,
    halfDayPrice: 1750000,
    description: "Stimulasi sensori, tummy time, perawatan steril & perawat bersertifikasi."
  },
  toddler: {
    key: "toddler",
    name: "Toddler Class (Batita 1.5 - 3 Tahun)",
    packageName: "Paket Toddler Eksplorasi Aktif",
    badge: "🧸 1.5 - 3 Tahun",
    fullDayPrice: 2250000,
    halfDayPrice: 1550000,
    description: "Montessori sensory, motorik aktif, toilet training & sosialisasi ceria."
  },
  preschool: {
    key: "preschool",
    name: "Preschool & Playgroup (3 - 5 Tahun)",
    packageName: "Paket Preschool Mandiri & Kreatif",
    badge: "🎨 3 - 5 Tahun",
    fullDayPrice: 1950000,
    halfDayPrice: 1350000,
    description: "Kesiapan sekolah, stimulasi kognitif, seni kreasi & kemandirian."
  },
  afterschool: {
    key: "afterschool",
    name: "After School Care (5 - 7 Tahun)",
    packageName: "Paket Transit & Pendampingan",
    badge: "📚 5 - 7 Tahun",
    fullDayPrice: 1450000,
    halfDayPrice: 950000,
    description: "Penjemputan sekolah, istirahat siang, pendampingan PR & kegiatan positif."
  }
};

// State Keranjang (LocalStorage + Memory Fallback)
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
  return "Rp " + Number(num || 0).toLocaleString("id-ID");
}

/**
 * Update Badges di Navbar & Floating Button
 */
function updateCartBadges() {
  const cart = getRegistrationCart();
  const count = cart.children ? cart.children.length : 0;

  document.querySelectorAll(".cart-badge-count").forEach(el => {
    el.innerText = count;
    if (count > 0) {
      el.classList.remove("hidden");
    } else {
      el.innerText = "0";
    }
  });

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
  }, 3200);
}

/**
 * Tambah Anak ke Keranjang
 */
function addChildToCart(childData) {
  const cart = getRegistrationCart();
  if (!cart.children) cart.children = [];

  const cls = DAYCARE_CLASSES[childData.classKey] || DAYCARE_CLASSES.toddler;
  const duration = childData.duration || "Full Day (07.00 - 18.00)";
  const isFullDay = String(duration).includes("Full");

  const newChild = {
    id: "child_" + Date.now() + "_" + Math.floor(Math.random() * 10000),
    fullName: (childData.fullName || "").trim(),
    nickname: (childData.nickname || "").trim(),
    gender: childData.gender || "Laki-laki",
    birthDate: childData.birthDate || "",
    ageString: (childData.ageString || "").trim(),
    classKey: cls.key,
    className: cls.name,
    packageName: cls.packageName,
    duration: duration,
    specialNotes: childData.specialNotes ? childData.specialNotes.trim() : "",
    price: isFullDay ? cls.fullDayPrice : cls.halfDayPrice
  };

  cart.children.push(newChild);
  saveRegistrationCart(cart);
  const qb = document.getElementById('cartQuickNamesBanner'); if (qb && typeof renderCartModalContent === 'function') { /* synced */ }

  showCartToast(`✅ Kelas ${cls.name} berhasil masuk ke keranjang!`);
  renderCartModalContent();
}

/**
 * Update langsung data anak dari input di dalam kartu (tanpa perlu klik simpan lagi)
 */
window.updateChildFieldDirect = function (childId, field, value) {
  const cart = getRegistrationCart();
  if (!cart.children) return;
  const idx = cart.children.findIndex(c => c.id === childId);
  if (idx === -1) return;

  const child = cart.children[idx];
  child[field] = value;

  if (field === "classKey") {
    const cls = DAYCARE_CLASSES[value] || DAYCARE_CLASSES.toddler;
    child.classKey = cls.key;
    child.className = cls.name;
    child.packageName = cls.packageName;
    const isFullDay = String(child.duration || "").includes("Full");
    child.price = isFullDay ? cls.fullDayPrice : cls.halfDayPrice;
  }

  if (field === "duration") {
    const cls = DAYCARE_CLASSES[child.classKey] || DAYCARE_CLASSES.toddler;
    const isFullDay = String(value || "").includes("Full");
    child.price = isFullDay ? cls.fullDayPrice : cls.halfDayPrice;
  }

  saveRegistrationCart(cart);

  if (field === "classKey" || field === "duration") {
    renderCartModalContent();
  }
};

/**
 * Hapus Anak dari Keranjang
 */
function removeChildFromCart(childId) {
  const cart = getRegistrationCart();
  const child = cart.children.find(c => c.id === childId);
  const label = child && child.fullName ? child.fullName : (child ? child.className : "Kelas");

  cart.children = cart.children.filter(c => c.id !== childId);
  saveRegistrationCart(cart);

  showCartToast(`🗑️ ${label} dihapus dari keranjang.`, false);
  renderCartModalContent();
}

/**
 * Hitung Total & Diskon Multi-Anak / Sibling (10% untuk 2+ anak)
 */
function calculateCartTotals(cart) {
  const count = cart.children ? cart.children.length : 0;
  let subtotal = 0;

  if (cart.children) {
    cart.children.forEach(c => {
      subtotal += Number(c.price) || 0;
    });
  }

  const discountRate = count >= 2 ? 0.10 : 0;
  const discountAmount = Math.round(subtotal * discountRate);
  const total = subtotal - discountAmount;

  return { count, subtotal, discountRate, discountAmount, total };
}

/**
 * Simpan data Orang Tua dari input
 */
function saveParentDetailsFromInput() {
  const cart = getRegistrationCart();
  if (!cart.parent) cart.parent = {};

  const pName = document.getElementById("cartParentName")?.value.trim();
  const pPhone = document.getElementById("cartParentPhone")?.value.trim();
  const pAddr = document.getElementById("cartParentAddress")?.value.trim();
  const pStart = document.getElementById("cartStartDate")?.value;
  const pSurvey = document.getElementById("cartSurveyDate")?.value;
  const pNotes = document.getElementById("cartGeneralNotes")?.value.trim();

  if (pName !== undefined) cart.parent.name = pName;
  if (pPhone !== undefined) cart.parent.phone = pPhone;
  if (pAddr !== undefined) cart.parent.address = pAddr;
  if (pStart !== undefined) cart.parent.startDate = pStart;
  if (pSurvey !== undefined) cart.parent.surveyDate = pSurvey;
  if (pNotes !== undefined) cart.parent.notes = pNotes;

  saveRegistrationCart(cart);
}

/**
 * Generate Template Pendaftaran Resmi (WhatsApp)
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

  let text = `*FORMULIR PENDAFTARAN BABY GROW DAY CARE*\n`;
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
    text += `• Catatan Tambahan: ${generalNotes}\n`;
  }
  text += `\n`;

  text += `👶 *DAFTAR ANAK YANG DIDAFTARKAN (${totals.count} ANAK):*\n`;
  text += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;

  if (cart.children && cart.children.length > 0) {
    cart.children.forEach((c, idx) => {
      const fName = c.fullName ? c.fullName : "(Belum diisi)";
      const nName = c.nickname ? c.nickname : (c.fullName ? c.fullName.split(" ")[0] : "-");
      const age = c.ageString ? c.ageString : "-";
      const notes = c.specialNotes ? c.specialNotes : "Tidak ada catatan alergi / khusus";

      text += `*[ANAK KE-${idx + 1}]*\n`;
      text += `• Nama Lengkap: ${fName}\n`;
      text += `• Nama Panggilan: ${nName} (${c.gender || "Laki-laki"})\n`;
      text += `• Usia: ${age}\n`;
      text += `• Program / Kelas: *${c.className}*\n`;
      text += `• Paket Durasi: ${c.duration}\n`;
      text += `• Riwayat Alergi / Catatan: ${notes}\n`;
      text += `• Estimasi Biaya: ${formatRupiah(c.price)} / bln\n\n`;
    });
  } else {
    text += `(Belum ada anak di keranjang)\n\n`;
  }

  text += `💰 *RINGKASAN BIAYA PENDAFTARAN:*\n`;
  text += `• Total Anak: ${totals.count} Anak\n`;
  text += `• Subtotal Biaya: ${formatRupiah(totals.subtotal)}\n`;
  if (totals.discountAmount > 0) {
    text += `• Diskon Sibling / Multi-Anak (10%): -${formatRupiah(totals.discountAmount)}\n`;
  }
  text += `• *TOTAL ESTIMASI BULANAN: ${formatRupiah(totals.total)} / Bulan*\n`;
  text += `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n`;
  text += `Halo Admin Baby Grow Day Care, saya ingin mendaftarkan anak saya dengan data di atas. Mohon info ketersediaan slot kelas & langkah selanjutnya. Terima kasih! 🙏`;

  return text;
}

/**
 * Kirim Pendaftaran via WhatsApp
 */
function sendRegistrationToWhatsApp() {
  saveParentDetailsFromInput();
  const cart = getRegistrationCart();
  if (!cart.children || cart.children.length === 0) {
    alert("⚠️ Keranjang masih kosong. Silakan pilih minimal 1 kelas terlebih dahulu.");
    return;
  }

  const missingChild = cart.children.find(c => !c.fullName || !c.fullName.trim());
  if (missingChild) {
    alert("⚠️ Mohon isi Nama Lengkap Anak terlebih dahulu di dalam kartu kelas.");
    return;
  }

  const parentName = document.getElementById("cartParentName")?.value.trim() || cart.parent?.name || "";
  if (!parentName) {
    alert("⚠️ Mohon isi Nama Orang Tua terlebih dahulu.");
    return;
  }

  const formattedText = generateRegistrationTemplate();
  const waUrl = `https://wa.me/${DAYCARE_WA_NUMBER}?text=${encodeURIComponent(formattedText)}`;
  window.open(waUrl, "_blank");
}

/**
 * Buka Modal Keranjang Utama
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
 * Buka Modal Tambah Anak (dipakai tombol "+ Tambah Anak Lain")
 */
function openAddChildModal(classKey = "toddler") {
  addChildToCart({
    fullName: "",
    nickname: "",
    ageString: "",
    gender: "Laki-laki",
    classKey: classKey || "toddler",
    duration: "Full Day (07.00 - 18.00)",
    specialNotes: ""
  });
  openCartModal();
}

function closeAddChildModal() {
  closeCartModal();
}

/**
 * Render Konten Modal Keranjang (Form Nama Anak LANGSUNG TERLIHAT)
 */
function renderCartModalContent() {
  const cart = getRegistrationCart();
  const totals = calculateCartTotals(cart);
  const container = document.getElementById("cartChildrenList");
  const emptyState = document.getElementById("cartEmptyState");
  const hasItemsSection = document.getElementById("cartHasItemsSection");

  if (!container) return;

  // Isi ulang data orang tua jika sudah pernah diketik
  if (cart.parent) {
    const map = [
      ["cartParentName", cart.parent.name],
      ["cartParentPhone", cart.parent.phone],
      ["cartParentAddress", cart.parent.address],
      ["cartStartDate", cart.parent.startDate],
      ["cartSurveyDate", cart.parent.surveyDate],
      ["cartGeneralNotes", cart.parent.notes]
    ];
    map.forEach(([id, val]) => {
      const el = document.getElementById(id);
      if (el && val && document.activeElement !== el) el.value = val;
    });
  }

  if (!cart.children || cart.children.length === 0) {
    if (emptyState) emptyState.classList.remove("hidden");
    if (hasItemsSection) hasItemsSection.classList.add("hidden");
    container.innerHTML = "";
    return;
  }

  if (emptyState) emptyState.classList.add("hidden");
  if (hasItemsSection) {
    hasItemsSection.classList.remove("hidden");
    hasItemsSection.style.display = "block";
  }

  let html = "";
  cart.children.forEach((c, index) => {
    const cleanName = String(c.fullName || "").startsWith("Calon Peserta - ") ? "" : (c.fullName || "");
    const cleanNick = String(c.nickname || "").includes("Calon Peserta") ? "" : (c.nickname || "");
    const cleanAge = c.ageString === "Sesuai Kategori Kelas" ? "" : (c.ageString || "");

    html += `
      <div class="bg-white rounded-3xl p-4 sm:p-5 border border-sky-200 shadow-sm space-y-4">
        <div class="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-3">
          <div class="flex items-center gap-2.5">
            <div class="w-9 h-9 rounded-2xl bg-sky-100 text-sky-700 flex items-center justify-center font-extrabold text-sm shrink-0 border border-sky-200">
              #${index + 1}
            </div>
            <div>
              <h4 class="font-bold text-gray-900 text-sm sm:text-base">${c.className}</h4>
              <p class="text-[11px] text-sky-700 font-semibold">${formatRupiah(c.price)} / Bulan</p>
            </div>
          </div>
          <button onclick="removeChildFromCart('${c.id}')"
                  class="inline-flex items-center gap-1 text-xs text-rose-600 hover:text-rose-800 hover:bg-rose-50 px-3 py-1.5 rounded-xl font-bold transition-all"
                  title="Hapus anak dari keranjang">
            <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
            <span>Hapus</span>
          </button>
        </div>

        <!-- Form Data Anak LANGSUNG TERLIHAT -->
        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="block text-[11px] font-bold text-gray-700 uppercase tracking-wider mb-1">Nama Lengkap Anak *</label>
            <input type="text"
                   value="${cleanName.replace(/"/g, '&quot;')}"
                   oninput="updateChildFieldDirect('${c.id}', 'fullName', this.value)"
                   placeholder="Contoh: Kevin Pratama Putra"
                   class="w-full text-xs sm:text-sm px-3.5 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-sky-400 outline-none bg-sky-50/30">
          </div>
          <div>
            <label class="block text-[11px] font-bold text-gray-700 uppercase tracking-wider mb-1">Nama Panggilan Anak</label>
            <input type="text"
                   value="${cleanNick.replace(/"/g, '&quot;')}"
                   oninput="updateChildFieldDirect('${c.id}', 'nickname', this.value)"
                   placeholder="Contoh: Kevin"
                   class="w-full text-xs sm:text-sm px-3.5 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-sky-400 outline-none bg-sky-50/30">
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label class="block text-[11px] font-bold text-gray-700 uppercase tracking-wider mb-1">Usia Si Kecil</label>
            <input type="text"
                   value="${cleanAge.replace(/"/g, '&quot;')}"
                   oninput="updateChildFieldDirect('${c.id}', 'ageString', this.value)"
                   placeholder="Contoh: 2 Tahun"
                   class="w-full text-xs sm:text-sm px-3.5 py-2 rounded-xl border border-gray-300 focus:ring-2 focus:ring-sky-400 outline-none">
          </div>
          <div>
            <label class="block text-[11px] font-bold text-gray-700 uppercase tracking-wider mb-1">Jenis Kelamin</label>
            <select onchange="updateChildFieldDirect('${c.id}', 'gender', this.value)"
                    class="w-full text-xs sm:text-sm px-3 py-2 rounded-xl border border-gray-300 bg-white outline-none">
              <option value="Laki-laki" ${c.gender !== "Perempuan" ? "selected" : ""}>👦 Laki-laki</option>
              <option value="Perempuan" ${c.gender === "Perempuan" ? "selected" : ""}>👧 Perempuan</option>
            </select>
          </div>
          <div>
            <label class="block text-[11px] font-bold text-gray-700 uppercase tracking-wider mb-1">Paket Durasi</label>
            <select onchange="updateChildFieldDirect('${c.id}', 'duration', this.value)"
                    class="w-full text-xs sm:text-sm px-3 py-2 rounded-xl border border-gray-300 bg-white outline-none">
              <option value="Full Day (07.00 - 18.00)" ${String(c.duration).includes("Full") ? "selected" : ""}>Full Day (07.00 - 18.00)</option>
              <option value="Half Day (07.00 - 13.00)" ${String(c.duration).includes("Half") ? "selected" : ""}>Half Day (07.00 - 13.00)</option>
            </select>
          </div>
        </div>

        <div class="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label class="block text-[11px] font-bold text-gray-700 uppercase tracking-wider mb-1">Pilihan Kelas / Program</label>
            <select onchange="updateChildFieldDirect('${c.id}', 'classKey', this.value)"
                    class="w-full text-xs sm:text-sm px-3 py-2 rounded-xl border border-gray-300 bg-white outline-none font-medium">
              <option value="infant" ${c.classKey === "infant" ? "selected" : ""}>Infant Care (Bayi 3 - 18 Bulan)</option>
              <option value="toddler" ${c.classKey === "toddler" ? "selected" : ""}>Toddler Class (Batita 1.5 - 3 Tahun)</option>
              <option value="preschool" ${c.classKey === "preschool" ? "selected" : ""}>Preschool & Playgroup (3 - 5 Tahun)</option>
              <option value="afterschool" ${c.classKey === "afterschool" ? "selected" : ""}>After School Care (5 - 7 Tahun)</option>
            </select>
          </div>
          <div>
            <label class="block text-[11px] font-bold text-gray-700 uppercase tracking-wider mb-1">Catatan Khusus / Alergi</label>
            <input type="text"
                   value="${String(c.specialNotes || "").replace(/"/g, '&quot;')}"
                   oninput="updateChildFieldDirect('${c.id}', 'specialNotes', this.value)"
                   placeholder="Opsional (mis. alergi susu sapi)"
                   class="w-full text-xs sm:text-sm px-3.5 py-2 rounded-xl border border-gray-300 focus:ring-2 focus:ring-sky-400 outline-none">
          </div>
        </div>
      </div>
    `;
  });


  // Banner ringkasan cepat Nama Anak & Nama Orang Tua di dalam keranjang
  let quickBanner = document.getElementById("cartQuickNamesBanner");
  if (!quickBanner && container && container.parentElement) {
    quickBanner = document.createElement("div");
    quickBanner.id = "cartQuickNamesBanner";
    quickBanner.className = "bg-amber-50/90 border border-amber-200 rounded-2xl p-3.5 text-xs text-gray-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2";
    container.parentElement.insertBefore(quickBanner, container);
  }
  if (quickBanner) {
    const childNamesText = cart.children.map((ch, i) => {
      const n = (ch.fullName || "").trim() || (ch.nickname || "").trim() || ("Anak #" + (i + 1) + " belum dinamai");
      return `#${i + 1}: ${n}`;
    }).join(" • ");
    const pNameText = (document.getElementById("cartParentName")?.value || cart.parent?.name || "").trim() || "Belum diisi";
    quickBanner.innerHTML = `
      <div><span class="font-bold text-amber-900">👶 Nama Anak:</span> <span>${childNamesText}</span></div>
      <div><span class="font-bold text-amber-900">👤 Nama Orang Tua:</span> <span>${pNameText}</span></div>
    `;
  }

  container.innerHTML = html;

  // Render ringkasan biaya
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

  try { if (window.lucide && typeof window.lucide.createIcons === "function") window.lucide.createIcons(); } catch (err) {}
}

/**
 * Inject UI Floating Button & Modal Keranjang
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
          <div class="text-xs font-bold" id="floatingCartText">Belum Ada Anak</div>
        </div>
      </button>
    </div>

    <!-- MODAL: Keranjang Pendaftaran Utama -->
    <div id="registrationCartModal" class="hidden fixed inset-0 z-50 bg-gray-900/60 backdrop-blur-sm items-center justify-center p-3 sm:p-4 overflow-y-auto">
      <div class="bg-[#FAF9F5] w-full max-w-4xl rounded-3xl shadow-2xl border border-gray-200 overflow-hidden flex flex-col my-auto max-h-[92vh]">

        <!-- Header -->
        <div class="bg-white border-b border-gray-200 px-5 sm:px-6 py-4 flex items-center justify-between shrink-0">
          <div class="flex items-center gap-3">
            <div class="w-10 h-10 rounded-2xl bg-sky-100 text-sky-700 flex items-center justify-center shadow-sm">
              <i data-lucide="shopping-cart" class="w-5 h-5"></i>
            </div>
            <div>
              <h2 class="font-bubble text-lg sm:text-xl font-bold text-gray-900">Keranjang Pendaftaran Si Kecil</h2>
              <p class="text-xs text-gray-500">Isi data anak dan data orang tua lalu kirim ke WhatsApp</p>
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
              Pilih kelas di bawah ini untuk langsung mengisi nama anak & data orang tua.
            </p>
            <div class="flex flex-wrap justify-center gap-2">
              <button onclick="openAddChildModal('infant')" class="px-3.5 py-2 bg-purple-100 text-purple-700 hover:bg-purple-200 text-xs font-bold rounded-xl transition-all">+ Kelas Bayi (Infant)</button>
              <button onclick="openAddChildModal('toddler')" class="px-3.5 py-2 bg-amber-100 text-amber-800 hover:bg-amber-200 text-xs font-bold rounded-xl transition-all">+ Kelas Toddler (Batita)</button>
              <button onclick="openAddChildModal('preschool')" class="px-3.5 py-2 bg-teal-100 text-teal-800 hover:bg-teal-200 text-xs font-bold rounded-xl transition-all">+ Kelas Preschool</button>
              <button onclick="openAddChildModal('afterschool')" class="px-3.5 py-2 bg-indigo-100 text-indigo-700 hover:bg-indigo-200 text-xs font-bold rounded-xl transition-all">+ After School</button>
            </div>
          </div>

          <!-- Section Ada Item -->
          <div id="cartHasItemsSection" class="space-y-6">

            <!-- 1. Data Anak -->
            <div class="space-y-3">
              <div class="flex flex-wrap items-center justify-between gap-2">
                <h3 class="font-bubble text-base font-bold text-gray-900 flex items-center gap-2">
                  <span>1. Data Anak yang Didaftarkan</span>
                  <span id="cartSummaryTotalChildren" class="text-xs font-bold bg-sky-100 text-sky-700 px-2.5 py-0.5 rounded-full font-sans">0 Anak</span>
                </h3>
                <button onclick="openAddChildModal('toddler')"
                        class="inline-flex items-center gap-1.5 bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200 px-3 py-1.5 rounded-xl text-xs font-bold transition-all active:scale-95">
                  <i data-lucide="user-plus" class="w-3.5 h-3.5"></i>
                  <span>+ Tambah Anak Lain</span>
                </button>
              </div>
              <div id="cartChildrenList" class="space-y-4"></div>
            </div>

            <!-- 2. Data Orang Tua -->
            <div class="bg-white rounded-3xl p-5 sm:p-6 border border-gray-200 space-y-4 shadow-sm">
              <h3 class="font-bubble text-base font-bold text-gray-900 flex items-center gap-2 border-b border-gray-100 pb-3">
                <i data-lucide="user-check" class="w-4 h-4 text-sky-600"></i>
                <span>2. Data Orang Tua / Kontak Pendaftar</span>
              </h3>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label class="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">Nama Orang Tua (Ayah / Ibu) *</label>
                  <input type="text" id="cartParentName" oninput="saveParentDetailsFromInput()" placeholder="Contoh: Budi Santoso / Ibu Ratna"
                         class="w-full text-xs sm:text-sm px-3.5 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-sky-400 outline-none">
                </div>
                <div>
                  <label class="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">No. WhatsApp Aktif *</label>
                  <input type="tel" id="cartParentPhone" oninput="saveParentDetailsFromInput()" placeholder="Contoh: 0812-3456-7890"
                         class="w-full text-xs sm:text-sm px-3.5 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-sky-400 outline-none">
                </div>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label class="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">Alamat Domisili</label>
                  <input type="text" id="cartParentAddress" oninput="saveParentDetailsFromInput()" placeholder="Contoh: Jl. Fatmawati No. 12"
                         class="w-full text-xs sm:text-sm px-3.5 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-sky-400 outline-none">
                </div>
                <div>
                  <label class="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">Rencana Tanggal Mulai Masuk</label>
                  <input type="date" id="cartStartDate" oninput="saveParentDetailsFromInput()"
                         class="w-full text-xs sm:text-sm px-3.5 py-2 rounded-xl border border-gray-300 focus:ring-2 focus:ring-sky-400 outline-none">
                </div>
              </div>

              <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label class="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">Jadwal Survey / Trial Class</label>
                  <input type="date" id="cartSurveyDate" oninput="saveParentDetailsFromInput()"
                         class="w-full text-xs sm:text-sm px-3.5 py-2 rounded-xl border border-gray-300 focus:ring-2 focus:ring-sky-400 outline-none">
                </div>
                <div>
                  <label class="block text-xs font-bold text-gray-700 uppercase tracking-wider mb-1">Catatan Tambahan</label>
                  <input type="text" id="cartGeneralNotes" oninput="saveParentDetailsFromInput()" placeholder="Contoh: Ingin survey lokasi dulu"
                         class="w-full text-xs sm:text-sm px-3.5 py-2.5 rounded-xl border border-gray-300 focus:ring-2 focus:ring-sky-400 outline-none">
                </div>
              </div>
            </div>

            <!-- 3. Rincian Biaya -->
            <div class="bg-gradient-to-br from-sky-50 via-blue-50 to-indigo-50/40 rounded-3xl p-5 border border-sky-200">
              <div class="space-y-2 text-xs sm:text-sm">
                <div class="flex items-center justify-between text-gray-600">
                  <span>Subtotal Biaya Seluruh Anak:</span>
                  <span id="cartSummarySubtotal" class="font-bold text-gray-900 font-mono">Rp 0</span>
                </div>
                <div id="cartSummaryDiscountRow" class="hidden flex items-center justify-between text-emerald-700 bg-emerald-100/70 px-3 py-1.5 rounded-xl border border-emerald-200">
                  <span class="flex items-center gap-1 font-semibold">
                    <i data-lucide="tag" class="w-3.5 h-3.5"></i>
                    <span>Promo Diskon Sibling (2+ Anak):</span>
                  </span>
                  <span id="cartSummaryDiscount" class="font-extrabold font-mono">-Rp 0</span>
                </div>
                <div class="pt-2 border-t border-sky-200 flex items-center justify-between">
                  <div>
                    <span class="font-bold text-gray-900 block">Total Estimasi Biaya Bulanan:</span>
                    <span class="text-[11px] text-gray-500">Termasuk makan gizi seimbang, sanitasi HEPA & CCTV 24 Jam</span>
                  </div>
                  <div id="cartSummaryGrandTotal" class="text-xl sm:text-2xl font-bubble font-black text-sky-700">Rp 0 / Bulan</div>
                </div>
              </div>
            </div>

          </div>
        </div>

        <!-- Footer -->
        <div class="bg-white border-t border-gray-200 px-5 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-3 shrink-0">
          <div class="text-xs text-gray-500 flex items-center gap-1.5">
            <i data-lucide="shield-check" class="w-4 h-4 text-emerald-600"></i>
            <span>WhatsApp Resmi: <strong>0813-2503-4250</strong></span>
          </div>
          <div class="flex items-center gap-2.5 w-full sm:w-auto">
            <button onclick="closeCartModal()" class="w-full sm:w-auto px-4 py-2.5 rounded-xl text-xs font-bold text-gray-600 hover:bg-gray-100 transition-all">Tutup</button>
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

// Fungsi cepat untuk tombol "Masukkan Kelas" di index.html & page3.html
window.pilihProgram = function (namaProgram, harga, classKey) {
  let resolvedKey = classKey || "toddler";
  const lower = String(namaProgram || "").toLowerCase();
  if (!classKey) {
    if (lower.includes("infant") || lower.includes("bayi")) resolvedKey = "infant";
    else if (lower.includes("toddler")) resolvedKey = "toddler";
    else if (lower.includes("preschool") || lower.includes("playgroup")) resolvedKey = "preschool";
    else if (lower.includes("after school")) resolvedKey = "afterschool";
  }

  injectModalsAndFloatingCart();
  addChildToCart({
    fullName: "",
    nickname: "",
    ageString: "",
    gender: "Laki-laki",
    classKey: resolvedKey,
    duration: "Full Day (07.00 - 18.00)",
    specialNotes: ""
  });
  openCartModal();
};

// Ekspos semua fungsi ke window
window.addChildToCart = addChildToCart;
window.removeChildFromCart = removeChildFromCart;
window.openAddChildModal = openAddChildModal;
window.closeAddChildModal = closeAddChildModal;
window.openCartModal = openCartModal;
window.closeCartModal = closeCartModal;
window.sendRegistrationToWhatsApp = sendRegistrationToWhatsApp;
window.injectModalsAndFloatingCart = injectModalsAndFloatingCart;
window.renderCartModalContent = renderCartModalContent;
window.saveParentDetailsFromInput = saveParentDetailsFromInput;

// Inisialisasi saat halaman dimuat
document.addEventListener("DOMContentLoaded", () => {
  injectModalsAndFloatingCart();
  updateCartBadges();
});
