Add-Type -AssemblyName System.Drawing

$img = [System.Drawing.Bitmap]::FromFile("C:\Users\LENOVO\.gemini\antigravity\scratch\little-steps-daycare\aset\ASET.png")

# Let's inspect where teacher card 1, 2, 3 are located vertically
# The teachers section is around y=2400..5500
# Let's crop a small thumbnail downscaled to check
$thumb = New-Object System.Drawing.Bitmap(384, 2806)
$g = [System.Drawing.Graphics]::FromImage($thumb)
$g.InterpolationMode = [System.Drawing.Drawing2D.InterpolationMode]::HighQualityBicubic
$g.DrawImage($img, (New-Object System.Drawing.Rectangle(0, 0, 384, 2806)), (New-Object System.Drawing.Rectangle(0, 0, 1920, 14032)), [System.Drawing.GraphicsUnit]::Pixel)
$g.Dispose()
$img.Dispose()

$thumb.Save("C:\Users\LENOVO\.gemini\antigravity\scratch\little-steps-daycare\overview_thumb.jpg", [System.Drawing.Imaging.ImageFormat]::Jpeg)
$thumb.Dispose()
Write-Output "Thumb saved!"
