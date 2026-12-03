Add-Type -AssemblyName System.Drawing
$images = @{
  "program-infant-new.jpg" = "C:\Users\LENOVO\.gemini\antigravity\brain\8a1aefa6-b19b-442a-8c64-9dc51b9d4cb4\.user_uploaded\media_1795327141708_bfbe746b.jpg"
  "program-toddler-new.jpg" = "C:\Users\LENOVO\.gemini\antigravity\brain\8a1aefa6-b19b-442a-8c64-9dc51b9d4cb4\.user_uploaded\media_1795327123372_6f8b3095.jpg"
  "program-preschool-new.jpg" = "C:\Users\LENOVO\.gemini\antigravity\brain\8a1aefa6-b19b-442a-8c64-9dc51b9d4cb4\.user_uploaded\media_1795327113174_14f96d24.jpg"
  "program-afterschool-new.jpg" = "C:\Users\LENOVO\.gemini\antigravity\brain\8a1aefa6-b19b-442a-8c64-9dc51b9d4cb4\.user_uploaded\media_1795327105337_16897817.jpg"
}

$destDir = "C:\Users\LENOVO\.gemini\antigravity\scratch\little-steps-daycare\assets\images"
foreach ($k in $images.Keys) {
  $src = $images[$k]
  $dest = Join-Path $destDir $k
  Copy-Item -Path $src -Destination $dest -Force
  $bmp = [System.Drawing.Bitmap]::FromFile($dest)
  [PSCustomObject]@{
    Name = $k
    Width = $bmp.Width
    Height = $bmp.Height
    Ratio = [Math]::Round($bmp.Width / $bmp.Height, 2)
    FileSizeKB = [Math]::Round((Get-Item $dest).Length / 1024, 1)
  }
  $bmp.Dispose()
}
