$sourceDir = "C:\Users\LENOVO\.gemini\antigravity\scratch\little-steps-daycare\assets\images"
$imagesDir = "C:\Users\LENOVO\.gemini\antigravity\scratch\little-steps-daycare\images"

Copy-Item "$sourceDir\program-infant-new.jpg" "$sourceDir\program-infant.jpg" -Force
Copy-Item "$sourceDir\program-toddler-new.jpg" "$sourceDir\program-toddler.jpg" -Force
Copy-Item "$sourceDir\program-preschool-new.jpg" "$sourceDir\program-preschool.jpg" -Force
Copy-Item "$sourceDir\program-afterschool-new.jpg" "$sourceDir\program-afterschool.jpg" -Force

if (Test-Path $imagesDir) {
  Copy-Item "$sourceDir\program-infant.jpg" "$imagesDir\program-infant.jpg" -Force
  Copy-Item "$sourceDir\program-toddler.jpg" "$imagesDir\program-toddler.jpg" -Force
  Copy-Item "$sourceDir\program-preschool.jpg" "$imagesDir\program-preschool.jpg" -Force
  Copy-Item "$sourceDir\program-afterschool.jpg" "$imagesDir\program-afterschool.jpg" -Force
}
Write-Output "Copied successfully to assets/images and images!"
