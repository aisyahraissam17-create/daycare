$t1 = "C:\Users\LENOVO\.gemini\antigravity\brain\8a1aefa6-b19b-442a-8c64-9dc51b9d4cb4\.user_uploaded\media_1795153085525_11881d69.jpg"
$t2 = "C:\Users\LENOVO\.gemini\antigravity\brain\8a1aefa6-b19b-442a-8c64-9dc51b9d4cb4\.user_uploaded\media_1795153092331_13b52e6a.jpg"
$t3 = "C:\Users\LENOVO\.gemini\antigravity\brain\8a1aefa6-b19b-442a-8c64-9dc51b9d4cb4\.user_uploaded\media_1795153078127_19fdb0bd.jpg"

Copy-Item $t1 "C:\Users\LENOVO\.gemini\antigravity\scratch\little-steps-daycare\assets\images\teacher-1.jpg" -Force
Copy-Item $t2 "C:\Users\LENOVO\.gemini\antigravity\scratch\little-steps-daycare\assets\images\teacher-2.jpg" -Force
Copy-Item $t3 "C:\Users\LENOVO\.gemini\antigravity\scratch\little-steps-daycare\assets\images\teacher-3.jpg" -Force

Copy-Item $t1 "C:\Users\LENOVO\.gemini\antigravity\scratch\little-steps-daycare\images\teacher-1.jpg" -Force
Copy-Item $t2 "C:\Users\LENOVO\.gemini\antigravity\scratch\little-steps-daycare\images\teacher-2.jpg" -Force
Copy-Item $t3 "C:\Users\LENOVO\.gemini\antigravity\scratch\little-steps-daycare\images\teacher-3.jpg" -Force

Write-Output "Teachers 1, 2, 3 copied successfully!"
