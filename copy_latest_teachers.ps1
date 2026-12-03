$img1 = "C:\Users\LENOVO\.gemini\antigravity\brain\8a1aefa6-b19b-442a-8c64-9dc51b9d4cb4\.user_uploaded\media_1795152935892_0896b108.jpg"
$img2 = "C:\Users\LENOVO\.gemini\antigravity\brain\8a1aefa6-b19b-442a-8c64-9dc51b9d4cb4\.user_uploaded\media_1795152921392_6632ead4.jpg"
$img3 = "C:\Users\LENOVO\.gemini\antigravity\brain\8a1aefa6-b19b-442a-8c64-9dc51b9d4cb4\.user_uploaded\media_1795152909842_110fa9ba.jpg"

Copy-Item $img1 "C:\Users\LENOVO\.gemini\antigravity\scratch\little-steps-daycare\assets\images\teacher-1.jpg" -Force
Copy-Item $img2 "C:\Users\LENOVO\.gemini\antigravity\scratch\little-steps-daycare\assets\images\teacher-2.jpg" -Force
Copy-Item $img3 "C:\Users\LENOVO\.gemini\antigravity\scratch\little-steps-daycare\assets\images\teacher-3.jpg" -Force

Copy-Item $img1 "C:\Users\LENOVO\.gemini\antigravity\scratch\little-steps-daycare\images\teacher-1.jpg" -Force
Copy-Item $img2 "C:\Users\LENOVO\.gemini\antigravity\scratch\little-steps-daycare\images\teacher-2.jpg" -Force
Copy-Item $img3 "C:\Users\LENOVO\.gemini\antigravity\scratch\little-steps-daycare\images\teacher-3.jpg" -Force

Write-Output "Teachers 1, 2, 3 copied successfully!"
