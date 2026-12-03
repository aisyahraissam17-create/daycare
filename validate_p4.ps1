$p4 = "C:\Users\LENOVO\.gemini\antigravity\scratch\little-steps-daycare\page4.html"
$c4 = Get-Content -Raw -Path $p4
[PSCustomObject]@{
  File = "page4.html"
  Size = (Get-Item $p4).Length
  HasExactInstagramUrl = $c4.Contains("https://www.instagram.com/littlesteps.daycare_?bqrl=MTN6eXRxejNta2F6Yw==")
  HasInstagramHandle = $c4.Contains("@littlesteps.daycare_")
  HasPhone = $c4.Contains("0813-2503-4250")
  HasLogo = $c4.Contains("assets/images/baby-grow-logo.jpg")
  HasGallery = $c4.Contains("assets/images/gallery-1-perfect.jpg")
}
