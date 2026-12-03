Add-Type -AssemblyName System.Drawing
$folder = "C:\Users\LENOVO\.gemini\antigravity\scratch\little-steps-daycare\images"
Get-ChildItem -Path $folder -Filter "*.jpg" | ForEach-Object {
    $img = [System.Drawing.Image]::FromFile($_.FullName)
    Write-Output "$($_.Name) => $($img.Width)x$($img.Height)"
    $img.Dispose()
}
