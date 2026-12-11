/**
 * Handler & Modal Formulir Keluhan Orang Tua - Baby Grow Day Care Center
 * Mengirimkan detail keluhan (jam, harga/biaya, kategori, dll.) ke WhatsApp Admin: 0813-2503-4250.
 */
(function () {
  const WA_ADMIN_NUMBER = '6281325034250';

  function buildWhatsAppMessage(form) {
    const getVal = (name) => {
      const el = form.querySelector(`[name="${name}"]`);
      return el ? el.value.trim() : '';
    };

    const namaOrtu = getVal('namaOrtu');
    const waOrtu = getVal('waOrtu') || '-';
    const namaAnak = getVal('namaAnak') || '-';
    const kelasProgram = getVal('kelasProgram') || '-';
    const kategori = getVal('kategoriKeluhan');
    const tanggal = getVal('tanggalKejadian') || '-';
    const jam = getVal('jamKejadian') || '-';
    const biaya = getVal('biayaTerkait') || '-';
    const urgensi = getVal('tingkatUrgensi') || 'Normal';
    const detail = getVal('detailKeluhan');
    const harapan = getVal('harapanSolusi') || '-';

    const lines = [
      '*KELUHAN & MASUKAN ORANG TUA - BABY GROW DAY CARE*',
      '----------------------------------------',
      `Nama Orang Tua/Wali: ${namaOrtu}`,
      `No. WhatsApp Ortu: ${waOrtu}`,
      `Nama Anak: ${namaAnak} (${kelasProgram})`,
      '',
      `Kategori Keluhan: ${kategori}`,
      `Tingkat Urgensi: ${urgensi}`,
      `Tanggal Kejadian: ${tanggal}`,
      `Jam Terkait: ${jam}`,
      `Harga / Biaya Terkait: ${biaya}`,
      '',
      'Detail Keluhan:',
      detail,
      '',
      'Harapan / Solusi yang Diinginkan:',
      harapan,
      '----------------------------------------',
      'Mohon tindak lanjutnya dari tim Baby Grow Day Care Center. Terima kasih.'
    ];

    return lines.join('\n');
  }

  function bindKeluhanForm(form) {
    if (!form || form.dataset.keluhanBound === 'true') return;
    form.dataset.keluhanBound = 'true';

    const today = new Date().toISOString().split('T')[0];
    const dateInput = form.querySelector('[name="tanggalKejadian"]');
    if (dateInput && !dateInput.value) {
      dateInput.value = today;
    }

    const statusBox = form.querySelector('[data-keluhan-status]');
    const directLink = form.querySelector('[data-keluhan-walink]');

    form.addEventListener('submit', (event) => {
      event.preventDefault();
      if (!form.reportValidity()) return;

      const message = buildWhatsAppMessage(form);
      const waUrl = `https://wa.me/${WA_ADMIN_NUMBER}?text=${encodeURIComponent(message)}`;

      if (directLink) {
        directLink.href = waUrl;
      }
      if (statusBox) {
        statusBox.classList.remove('hidden');
      }

      window.open(waUrl, '_blank', 'noopener,noreferrer');
    });
  }

  function createKeluhanModal() {
    if (document.getElementById('keluhanModalOverlay')) return;

    const modalHtml = `
      <div id="keluhanModalOverlay" class="hidden fixed inset-0 z-[70] bg-gray-900/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto" role="dialog" aria-modal="true" aria-labelledby="keluhanModalTitle">
        <div class="relative w-full max-w-2xl bg-white rounded-3xl shadow-2xl border border-rose-100 my-8 overflow-hidden">
          <div class="bg-gradient-to-r from-rose-600 to-purple-700 text-white px-6 py-4 flex items-center justify-between">
            <div>
              <h3 id="keluhanModalTitle" class="font-bubble text-lg sm:text-xl font-bold">Formulir Keluhan Orang Tua</h3>
              <p class="text-[11px] text-rose-100">Kirim langsung kendala jam, harga/biaya, atau layanan ke WA 0813-2503-4250</p>
            </div>
            <button type="button" id="closeKeluhanModalBtn" class="p-1.5 rounded-xl bg-white/15 hover:bg-white/25 text-white transition-all" aria-label="Tutup Formulir Keluhan">
              <i data-lucide="x" class="w-5 h-5"></i>
            </button>
          </div>

          <form data-keluhan-form class="p-5 sm:p-6 space-y-4 max-h-[80vh] overflow-y-auto">
            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label class="block text-xs font-bold text-gray-700 mb-1">Nama Orang Tua / Wali <span class="text-rose-500">*</span></label>
                <input name="namaOrtu" type="text" required placeholder="Contoh: Ibu Rina / Bapak Andi" class="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm focus:border-sky-500 focus:ring-2 focus:ring-sky-200 outline-none">
              </div>
              <div>
                <label class="block text-xs font-bold text-gray-700 mb-1">No. WhatsApp Orang Tua <span class="text-rose-500">*</span></label>
                <input name="waOrtu" type="tel" required placeholder="Contoh: 0812xxxxxxxx" class="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm focus:border-sky-500 focus:ring-2 focus:ring-sky-200 outline-none">
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label class="block text-xs font-bold text-gray-700 mb-1">Nama Anak</label>
                <input name="namaAnak" type="text" placeholder="Contoh: Kenzo" class="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm focus:border-sky-500 focus:ring-2 focus:ring-sky-200 outline-none">
              </div>
              <div>
                <label class="block text-xs font-bold text-gray-700 mb-1">Kelompok Usia / Kelas</label>
                <select name="kelasProgram" class="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm bg-white focus:border-sky-500 focus:ring-2 focus:ring-sky-200 outline-none">
                  <option value="Infant & Bayi Care (3 - 18 Bulan)">Infant &amp; Bayi Care (3 - 18 Bulan)</option>
                  <option value="Toddler Eksplorasi (1.5 - 3 Tahun)">Toddler Eksplorasi (1.5 - 3 Tahun)</option>
                  <option value="Preschool & Playgroup (3 - 5 Tahun)">Preschool &amp; Playgroup (3 - 5 Tahun)</option>
                  <option value="After School Transit (5 - 7 Tahun)">After School Transit (5 - 7 Tahun)</option>
                  <option value="Belum Terdaftar / Calon Orang Tua">Belum Terdaftar / Calon Orang Tua</option>
                </select>
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label class="block text-xs font-bold text-gray-700 mb-1">Kategori Keluhan Utama <span class="text-rose-500">*</span></label>
                <select name="kategoriKeluhan" required class="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm bg-white focus:border-sky-500 focus:ring-2 focus:ring-sky-200 outline-none">
                  <option value="Jam Operasional & Jadwal">Jam Operasional &amp; Jadwal</option>
                  <option value="Harga, Biaya & Tagihan">Harga, Biaya &amp; Tagihan</option>
                  <option value="Pelayanan Pengasuh & Komunikasi">Pelayanan Pengasuh &amp; Komunikasi</option>
                  <option value="Fasilitas, Kebersihan & CCTV">Fasilitas, Kebersihan &amp; CCTV</option>
                  <option value="Nutrisi, Menu Makan & Kesehatan">Nutrisi, Menu Makan &amp; Kesehatan</option>
                  <option value="Lainnya">Lainnya</option>
                </select>
              </div>
              <div>
                <label class="block text-xs font-bold text-gray-700 mb-1">Tingkat Urgensi</label>
                <select name="tingkatUrgensi" class="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm bg-white focus:border-sky-500 focus:ring-2 focus:ring-sky-200 outline-none">
                  <option value="Biasa / Masukan">Biasa / Masukan</option>
                  <option value="Perlu Tindak Lanjut Cepat">Perlu Tindak Lanjut Cepat</option>
                  <option value="Mendesak (Hari Ini)">Mendesak (Hari Ini)</option>
                </select>
              </div>
            </div>

            <div class="grid grid-cols-1 sm:grid-cols-3 gap-3 bg-amber-50/70 p-3.5 rounded-2xl border border-amber-200/80">
              <div>
                <label class="block text-xs font-bold text-gray-700 mb-1">Tanggal Kejadian</label>
                <input name="tanggalKejadian" type="date" class="w-full rounded-xl border border-gray-300 bg-white px-3 py-2 text-xs sm:text-sm focus:border-sky-500 outline-none">
              </div>
              <div>
                <label class="block text-xs font-bold text-gray-700 mb-1">Jam Terkait</label>
                <input name="jamKejadian" type="text" placeholder="Misal: 17.30 WIB" class="w-full rounded-xl border border-gray-300 bg-white px-3 py-2 text-xs sm:text-sm focus:border-sky-500 outline-none">
              </div>
              <div>
                <label class="block text-xs font-bold text-gray-700 mb-1">Harga / Biaya Terkait</label>
                <input name="biayaTerkait" type="text" placeholder="Misal: Paket / Overtime" class="w-full rounded-xl border border-gray-300 bg-white px-3 py-2 text-xs sm:text-sm focus:border-sky-500 outline-none">
              </div>
            </div>

            <div>
              <label class="block text-xs font-bold text-gray-700 mb-1">Uraian Keluhan Orang Tua <span class="text-rose-500">*</span></label>
              <textarea name="detailKeluhan" rows="3" required placeholder="Jelaskan keluhan terkait jam, harga/biaya, fasilitas, atau pelayanan..." class="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm focus:border-sky-500 focus:ring-2 focus:ring-sky-200 outline-none"></textarea>
            </div>

            <div>
              <label class="block text-xs font-bold text-gray-700 mb-1">Harapan / Solusi yang Diinginkan</label>
              <textarea name="harapanSolusi" rows="2" placeholder="Opsional: tulis solusi yang Anda harapkan..." class="w-full rounded-xl border border-gray-300 px-3 py-2 text-sm focus:border-sky-500 focus:ring-2 focus:ring-sky-200 outline-none"></textarea>
            </div>

            <div class="pt-1 flex flex-col sm:flex-row items-center justify-between gap-3">
              <span class="text-[11px] text-gray-500">Tujuan WhatsApp: <strong class="text-gray-800">0813-2503-4250</strong></span>
              <button type="submit" class="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-700 active:scale-95 text-white font-bold text-sm px-5 py-2.5 rounded-xl shadow-md transition-all">
                <i data-lucide="send" class="w-4 h-4"></i>
                <span>Kirim Keluhan via WA</span>
              </button>
            </div>

            <div data-keluhan-status class="hidden bg-emerald-50 border border-emerald-200 rounded-2xl p-3.5 text-xs text-emerald-900 space-y-2">
              <p class="font-bold">Pesan keluhan telah disiapkan untuk WhatsApp 0813-2503-4250.</p>
              <a data-keluhan-walink href="https://wa.me/6281325034250" target="_blank" rel="noopener noreferrer" class="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-700 text-white font-bold px-3.5 py-2 rounded-lg">
                <i data-lucide="message-circle" class="w-4 h-4"></i>
                <span>Buka WhatsApp Sekarang</span>
              </a>
            </div>
          </form>
        </div>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', modalHtml);
    const overlay = document.getElementById('keluhanModalOverlay');
    const closeBtn = document.getElementById('closeKeluhanModalBtn');
    const modalForm = overlay.querySelector('[data-keluhan-form]');

    bindKeluhanForm(modalForm);

    if (closeBtn) {
      closeBtn.addEventListener('click', window.closeKeluhanModal);
    }
    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) {
        window.closeKeluhanModal();
      }
    });
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && !overlay.classList.contains('hidden')) {
        window.closeKeluhanModal();
      }
    });

    if (window.lucide && typeof window.lucide.createIcons === 'function') {
      window.lucide.createIcons();
    }
  }

  window.openKeluhanModal = function () {
    createKeluhanModal();
    const overlay = document.getElementById('keluhanModalOverlay');
    if (overlay) {
      overlay.classList.remove('hidden');
      document.body.style.overflow = 'hidden';
    }
  };

  window.closeKeluhanModal = function () {
    const overlay = document.getElementById('keluhanModalOverlay');
    if (overlay) {
      overlay.classList.add('hidden');
      document.body.style.overflow = '';
    }
  };

  function initAll() {
    document.querySelectorAll('[data-keluhan-form]').forEach(bindKeluhanForm);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initAll);
  } else {
    initAll();
  }
})();
