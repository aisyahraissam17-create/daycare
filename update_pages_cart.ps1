$files = @(
    "C:\Users\LENOVO\.gemini\antigravity\scratch\little-steps-daycare\index.html",
    "C:\Users\LENOVO\.gemini\antigravity\scratch\little-steps-daycare\page1.html",
    "C:\Users\LENOVO\.gemini\antigravity\scratch\little-steps-daycare\page2.html",
    "C:\Users\LENOVO\.gemini\antigravity\scratch\little-steps-daycare\page4.html",
    "C:\Users\LENOVO\.gemini\antigravity\scratch\little-steps-daycare\profil.html",
    "C:\Users\LENOVO\.gemini\antigravity\scratch\little-steps-daycare\fasilitas.html"
)

$utf8NoBom = New-Object System.Text.UTF8Encoding($false)

$headerCartBtn = @'
        <div class="flex items-center gap-2 sm:gap-3">
          <!-- Tombol Keranjang Pendaftaran (Desktop & Mobile) -->
          <button onclick="openCartModal()" class="relative inline-flex items-center gap-1.5 sm:gap-2 px-3 sm:px-3.5 py-2 rounded-xl bg-gradient-to-r from-sky-50 to-blue-50 hover:from-sky-100 hover:to-blue-100 border border-sky-300 text-sky-700 font-bold text-xs sm:text-sm shadow-sm transition-all hover:scale-105 active:scale-95" title="Buka Keranjang Pendaftaran Multi-Anak">
            <i data-lucide="shopping-bag" class="w-4 h-4 text-sky-600"></i>
            <span class="hidden sm:inline">Keranjang</span>
            <span class="cart-badge-count inline-flex items-center justify-center min-w-[20px] h-5 px-1.5 text-[11px] font-black text-white bg-rose-500 rounded-full shadow-sm">0</span>
          </button>

          <!-- Tombol Hamburger Mobile -->
          <button id="mobileMenuToggle" class="xl:hidden p-2 rounded-xl bg-gray-100 text-gray-700 hover:bg-gray-200" aria-label="Buka Menu">
            <i data-lucide="menu" class="w-6 h-6"></i>
          </button>
        </div>
'@

$drawerCartBtn = @'
            <button onclick="document.getElementById('mobileMenuDrawer').classList.add('hidden'); openCartModal();" class="p-2.5 rounded-xl text-sm font-bold bg-sky-50 text-sky-700 flex items-center justify-between border border-sky-200">
              <span class="flex items-center gap-2">
                <i data-lucide="shopping-bag" class="w-4 h-4 text-sky-600"></i>
                <span>Keranjang Pendaftaran</span>
              </span>
              <span class="cart-badge-count text-xs bg-rose-500 text-white font-bold px-2 py-0.5 rounded-full">0</span>
            </button>
          </div>
        </div>
        <div class="pt-6 border-t border-gray-100 space-y-2 mt-6">
'@

$drawerTarget = @'
          </div>
        </div>
        <div class="pt-6 border-t border-gray-100 space-y-2 mt-6">
'@

$scriptTag = @'
  <!-- Sistem Keranjang Pendaftaran Multi-Anak -->
  <script src="cart.js"></script>
</body>
'@

foreach ($filePath in $files) {
    if (-not (Test-Path $filePath)) {
        Write-Host "File not found: $filePath"
        continue
    }

    $content = [System.IO.File]::ReadAllText($filePath, [System.Text.Encoding]::UTF8)
    $modified = $false

    # 1. Update Header Button if not already updated
    if (-not $content.Contains("openCartModal()")) {
        # Check hamburger patterns
        $h1 = @"
        <!-- Tombol Hamburger Mobile -->
        <button id="mobileMenuToggle" class="xl:hidden p-2 rounded-xl bg-gray-100 text-gray-700 hover:bg-gray-200" aria-label="Buka Menu">
          <i data-lucide="menu" class="w-6 h-6"></i>
        </button>
"@
        $h2 = @"
        <!-- Mobile Menu Hamburger -->
        <button id="mobileMenuToggle" class="xl:hidden p-2 rounded-xl bg-gray-100 text-gray-700 hover:bg-gray-200" aria-label="Buka Menu">
          <i data-lucide="menu" class="w-6 h-6"></i>
        </button>
"@
        if ($content.Contains($h1)) {
            $content = $content.Replace($h1, $headerCartBtn)
            $modified = $true
            Write-Host "Header button replaced (pattern 1) in $filePath"
        } elseif ($content.Contains($h2)) {
            $content = $content.Replace($h2, $headerCartBtn)
            $modified = $true
            Write-Host "Header button replaced (pattern 2) in $filePath"
        } else {
            Write-Host "WARNING: Header pattern not matched in $filePath"
        }
    }

    # 2. Update Mobile Drawer
    if (-not $content.Contains("Keranjang Pendaftaran") -and $content.Contains($drawerTarget)) {
        $content = $content.Replace($drawerTarget, $drawerCartBtn)
        $modified = $true
        Write-Host "Drawer button replaced in $filePath"
    }

    # 3. Add cart.js before </body>
    if (-not $content.Contains("cart.js") -and $content.Contains("</body>")) {
        $content = $content.Replace("</body>", $scriptTag)
        $modified = $true
        Write-Host "cart.js script added to $filePath"
    }

    if ($modified) {
        [System.IO.File]::WriteAllText($filePath, $content, $utf8NoBom)
        Write-Host "Successfully saved $filePath"
    } else {
        Write-Host "No changes needed for $filePath"
    }
}
