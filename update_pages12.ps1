$targetFiles = @(
  "C:\Users\LENOVO\.gemini\antigravity\scratch\little-steps-daycare\page1.html",
  "C:\Users\LENOVO\.gemini\antigravity\scratch\little-steps-daycare\page2.html"
)

$oldUrl = "https://instagram.com/littlesteps.daycare"
$newUrl = "https://www.instagram.com/littlesteps.daycare_?bqrl=MTN6eXRxejNta2F6Yw=="

foreach ($file in $targetFiles) {
  if (Test-Path $file) {
    $content = Get-Content -Raw -Path $file
    $updated = $content.Replace($oldUrl, $newUrl)
    $updated = $updated.Replace("index.html#instagram", "page4.html")
    $updated = $updated.Replace("@littlesteps.daycare", "@littlesteps.daycare_")
    Set-Content -Path $file -Value $updated -NoNewline
    Write-Output "Updated $file"
  }
}
