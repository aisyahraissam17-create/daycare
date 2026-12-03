Add-Type -AssemblyName System.Drawing
$t1 = [System.Drawing.Image]::FromFile("C:\Users\LENOVO\.gemini\antigravity\scratch\little-steps-daycare\assets\images\teacher-1.jpg")
$t2 = [System.Drawing.Image]::FromFile("C:\Users\LENOVO\.gemini\antigravity\scratch\little-steps-daycare\assets\images\teacher-2.jpg")
$t3 = [System.Drawing.Image]::FromFile("C:\Users\LENOVO\.gemini\antigravity\scratch\little-steps-daycare\assets\images\teacher-3.jpg")

Write-Output "Teacher 1: $($t1.Width)x$($t1.Height)"
Write-Output "Teacher 2: $($t2.Width)x$($t2.Height)"
Write-Output "Teacher 3: $($t3.Width)x$($t3.Height)"

$t1.Dispose()
$t2.Dispose()
$t3.Dispose()
