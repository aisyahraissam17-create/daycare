/**
 * Little Steps Day Care - Interactive Logic
 * Handles: Tabs, WhatsApp Template Auto-Messaging, Teacher Consultation, Modals, FAQ
 */

// Teacher Direct Consultation Data (Nomor khusus konsultasi guru: 081325034250)
const TEACHER_CONTACTS = {
  alya: {
    name: "Bunda Alya Maharani, S.Pd., Gr.",
    role: "Lead Early Childhood Educator & Montessori Specialist",
    phone: "6281325034250",
    displayPhone: "0813-2503-4250",
    specialty: "Kurikulum Montessori, Stimulasi Sensori & Kesiapan Masuk Sekolah",
    template: (parentName = "") => 
      `Halo Bunda Alya, saya ${parentName || "orang tua"} ingin berkonsultasi mengenai program edukasi & stimulasi tumbuh kembang anak saya di Baby Grow Day Care. Bisakah saya berdiskusi mengenai jadwal dan metode belajarnya? Terima kasih.`
  },
  sarah: {
    name: "Bunda Sarah Nabila, M.Psi., Psikolog",
    role: "Konsultan Psikologi Anak & Tumbuh Kembang",
    phone: "6281325034250",
    displayPhone: "0813-2503-4250",
    specialty: "Observasi Perilaku Anak, Separation Anxiety, & Emotional Support",
    template: (parentName = "") => 
      `Halo Bunda Sarah, saya ${parentName || "orang tua"} ingin menjadwalkan sesi konsultasi psikologi anak & adaptasi si kecil saat transisi ke daycare di Baby Grow Day Care. Mohon info waktu yang tersedia ya Bunda. Terima kasih.`
  },
  citra: {
    name: "Ns. Citra Lestari, S.Kep.",
    role: "Koordinator Kesehatan, Nutrisi & Perawat Anak",
    phone: "6281325034250",
    displayPhone: "0813-2503-4250",
    specialty: "SOP Sanitasi, Penanganan Alergi, Menu Gizi Sehat & Pertolongan Pertama (First Aid)",
    template: (parentName = "") => 
      `Halo Ns. Citra, saya ${parentName || "orang tua"} ingin berkonsultasi terkait protokol kesehatan, penyesuaian menu makan/alergi si kecil, dan standar kebersihan di Baby Grow Day Care. Terima kasih.`
  }
};

// General Admissions / Daycare Booking WhatsApp (Nomor resmi pendaftaran & konsultasi: 081325034250)
const ADMISSIONS_PHONE = "6281325034250"; 

// Package Templates
const PACKAGE_TEMPLATES = {
  infant: {
    categoryName: "Infant & Baby (Usia 3 - 18 Bulan)",
    packageName: "Paket Bayi Sehat Ceria (Infant Care)",
    defaultPrice: "Rp 2.450.000 / Bulan",
    ratio: "Rasio 1 Pengasuh : 2 Bayi"
  },
  toddler: {
    categoryName: "Toddler / Batita (Usia 1.5 - 3 Tahun)",
    packageName: "Paket Toddler Eksplorasi Aktif",
    defaultPrice: "Rp 2.250.000 / Bulan",
    ratio: "Rasio 1 Guru : 3-4 Anak"
  },
  preschool: {
    categoryName: "Preschool & Playgroup (Usia 3 - 5 Tahun)",
    packageName: "Paket Preschool Mandiri & Kreatif",
    defaultPrice: "Rp 1.950.000 / Bulan",
    ratio: "Rasio 1 Guru : 5 Anak"
  },
  afterschool: {
    categoryName: "After School Care (Usia 5 - 7 Tahun)",
    packageName: "Paket After School Transit & Pendampingan",
    defaultPrice: "Rp 1.450.000 / Bulan",
    ratio: "Rasio 1 Pembimbing : 6 Anak"
  }
};

document.addEventListener("DOMContentLoaded", () => {
  initTabs();
  initFaq();
  initMobileMenu();
});

/**
 * Tab Switching Functionality for Age Categories
 */
function initTabs() {
  const tabButtons = document.querySelectorAll(".tab-btn");
  const tabPanes = document.querySelectorAll(".tab-pane");

  tabButtons.forEach(button => {
    button.addEventListener("click", () => {
      const targetCategory = button.getAttribute("data-tab");

      // Update button styles
      tabButtons.forEach(btn => {
        btn.classList.remove("active");
        btn.setAttribute("aria-selected", "false");
      });
      button.classList.add("active");
      button.setAttribute("aria-selected", "true");

      // Update tab pane visibility
      tabPanes.forEach(pane => {
        if (pane.id === `tab-${targetCategory}`) {
          pane.classList.add("active");
        } else {
          pane.classList.remove("active");
        }
      });
    });
  });
}

/**
 * Instant WhatsApp Auto-Message for Package Booking
 * Direct trigger with pre-filled message template
 */
function directBookPackage(categoryKey, packageType = "Full Day Care") {
  const pkg = PACKAGE_TEMPLATES[categoryKey] || PACKAGE_TEMPLATES.toddler;
  
  const templateText = 
`Halo Admin Little Steps Day Care! 👋
Saya tertarik dan ingin melakukan booking / pendaftaran daycare untuk si kecil:

📌 *Kategori Usia:* ${pkg.categoryName}
📦 *Paket Layanan:* ${pkg.packageName} (${packageType})
🏷 *Estimasi Biaya:* ${pkg.defaultPrice}

--- Form Data Pendaftaran ---
👶 *Nama Lengkap Anak:* 
🗓 *Tanggal Lahir / Usia:* 
⏰ *Pilihan Durasi:* ${packageType} (Full Day / Half Day)
📅 *Rencana Mulai Masuk:* 
📍 *Rencana Survey Lokasi:* 
👤 *Nama Orang Tua (Ayah/Ibu):* 
📱 *No. WhatsApp:* 

Mohon informasi ketersediaan slot (kuota terbatas) dan panduan langkah pendaftaran selanjutnya. Terima kasih! 🙏`;

  const encodedMessage = encodeURIComponent(templateText);
  const waUrl = `https://wa.me/${ADMISSIONS_PHONE}?text=${encodedMessage}`;
  
  window.open(waUrl, "_blank");
}

/**
 * Open Interactive Booking Modal (Allows parents to preview and customize template)
 */
let currentBookingKey = "toddler";

function openBookingModal(categoryKey = "toddler", packageName = "") {
  currentBookingKey = categoryKey;
  const pkg = PACKAGE_TEMPLATES[categoryKey] || PACKAGE_TEMPLATES.toddler;
  const modal = document.getElementById("bookingModal");
  
  if (!modal) return;

  // Set modal fields
  document.getElementById("modalCategoryName").innerText = pkg.categoryName;
  document.getElementById("modalPackageTitle").innerText = packageName || pkg.packageName;
  document.getElementById("modalPriceTag").innerText = pkg.defaultPrice;
  document.getElementById("modalRatioBadge").innerText = pkg.ratio;
  
  // Update live preview template
  updateTemplatePreview();

  modal.classList.remove("hidden");
  modal.classList.add("flex");
  document.body.style.overflow = "hidden";
}

function closeBookingModal() {
  const modal = document.getElementById("bookingModal");
  if (!modal) return;
  modal.classList.add("hidden");
  modal.classList.remove("flex");
  document.body.style.overflow = "auto";
}

function updateTemplatePreview() {
  const pkg = PACKAGE_TEMPLATES[currentBookingKey] || PACKAGE_TEMPLATES.toddler;
  const childName = document.getElementById("inputChildName")?.value.trim() || "[Nama Si Kecil]";
  const childAge = document.getElementById("inputChildAge")?.value.trim() || "[Usia Anak]";
  const duration = document.getElementById("selectDuration")?.value || "Full Day (07.00 - 18.00)";
  const startDate = document.getElementById("inputStartDate")?.value || "[Tanggal Masuk]";
  const parentName = document.getElementById("inputParentName")?.value.trim() || "[Nama Orang Tua]";

  const preview = 
`Halo Admin Little Steps Day Care! 👋
Saya ingin mendaftar / booking paket daycare:

📌 *Kategori Usia:* ${pkg.categoryName}
📦 *Paket:* ${pkg.packageName}
⏰ *Pilihan Durasi:* ${duration}
👶 *Nama Anak:* ${childName}
🗓 *Usia Anak:* ${childAge}
📅 *Rencana Masuk:* ${startDate}
👤 *Orang Tua:* ${parentName}

Mohon info ketersediaan slot dan jadwal survey lokasi. Terima kasih!`;

  const previewElement = document.getElementById("liveTemplatePreview");
  if (previewElement) {
    previewElement.innerText = preview;
  }
}

function submitBookingViaWA() {
  const previewElement = document.getElementById("liveTemplatePreview");
  const textToSend = previewElement ? previewElement.innerText : "";
  const waUrl = `https://wa.me/${ADMISSIONS_PHONE}?text=${encodeURIComponent(textToSend)}`;
  window.open(waUrl, "_blank");
  closeBookingModal();
}

function copyTemplateToClipboard() {
  const previewElement = document.getElementById("liveTemplatePreview");
  if (previewElement) {
    navigator.clipboard.writeText(previewElement.innerText).then(() => {
      alert("✅ Template pesan berhasil disalin ke clipboard!");
    });
  }
}

/**
 * Teacher Direct Consultation (Nomor khusus hanya untuk guru)
 */
function consultTeacher(teacherKey) {
  const teacher = TEACHER_CONTACTS[teacherKey];
  if (!teacher) return;

  const message = teacher.template();
  const waUrl = `https://wa.me/${teacher.phone}?text=${encodeURIComponent(message)}`;
  window.open(waUrl, "_blank");
}

/**
 * Mobile Navigation Drawer
 */
function initMobileMenu() {
  const toggleBtn = document.getElementById("mobileMenuToggle");
  const mobileMenu = document.getElementById("mobileMenuDrawer");
  const closeBtn = document.getElementById("closeMobileMenu");
  const menuLinks = document.querySelectorAll(".mobile-nav-link");

  if (!toggleBtn || !mobileMenu) return;

  toggleBtn.addEventListener("click", () => {
    mobileMenu.classList.toggle("hidden");
  });

  if (closeBtn) {
    closeBtn.addEventListener("click", () => {
      mobileMenu.classList.add("hidden");
    });
  }

  menuLinks.forEach(link => {
    link.addEventListener("click", () => {
      mobileMenu.classList.add("hidden");
    });
  });
}

/**
 * FAQ Accordion
 */
function initFaq() {
  const faqItems = document.querySelectorAll(".faq-item");

  faqItems.forEach(item => {
    const questionBtn = item.querySelector(".faq-question");
    const answer = item.querySelector(".faq-answer");
    const icon = item.querySelector(".faq-icon");

    if (questionBtn && answer) {
      questionBtn.addEventListener("click", () => {
        const isOpen = !answer.classList.contains("hidden");

        // Close other FAQs
        document.querySelectorAll(".faq-answer").forEach(ans => ans.classList.add("hidden"));
        document.querySelectorAll(".faq-icon").forEach(ic => ic.style.transform = "rotate(0deg)");

        if (!isOpen) {
          answer.classList.remove("hidden");
          if (icon) icon.style.transform = "rotate(180deg)";
        }
      });
    }
  });
}
