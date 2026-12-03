$img1 = "C:\Users\LENOVO\.gemini\antigravity\brain\8a1aefa6-b19b-442a-8c64-9dc51b9d4cb4\.user_uploaded\media_1795151778184_ac4838e1.jpg"
$img2 = "C:\Users\LENOVO\.gemini\antigravity\brain\8a1aefa6-b19b-442a-8c64-9dc51b9d4cb4\.user_uploaded\media_1795151921743_dae3bd4a.jpg"
$img3 = "C:\Users\LENOVO\.gemini\antigravity\brain\8a1aefa6-b19b-442a-8c64-9dc51b9d4cb4\.user_uploaded\media_1795151949659_c6c3cd62.jpg"

Copy-Item $img1 "C:\Users\LENOVO\.gemini\antigravity\scratch\little-steps-daycare\assets\images\teacher-1.jpg" -Force
Copy-Item $img2 "C:\Users\LENOVO\.gemini\antigravity\scratch\little-steps-daycare\assets\images\teacher-2.jpg" -Force
Copy-Item $img3 "C:\Users\LENOVO\.gemini\antigravity\scratch\little-steps-daycare\assets\images\teacher-3.jpg" -Force

Copy-Item $img1 "C:\Users\LENOVO\.gemini\antigravity\scratch\little-steps-daycare\images\teacher-1.jpg" -Force
Copy-Item $img2 "C:\Users\LENOVO\.gemini\antigravity\scratch\little-steps-daycare\images\teacher-2.jpg" -Force
Copy-Item $img3 "C:\Users\LENOVO\.gemini\antigravity\scratch\little-steps-daycare\images\teacher-3.jpg" -Force

Write-Output "Successfully copied 3 new teacher photos!"
