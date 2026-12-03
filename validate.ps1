$html = Get-Content 'C:\Users\LENOVO\.gemini\antigravity\scratch\little-steps-daycare\index.html' -Raw
Write-Output "Total Characters: $($html.Length)"
Write-Output "Has Tabs: $($html -match 'tab-toddler' -and $html -match 'tab-infant')"
Write-Output "Has Teacher 1 Consult: $($html -match '0812-8899-1001')"
Write-Output "Has Teacher 2 Consult: $($html -match '0821-4455-2002')"
Write-Output "Has Teacher 3 Consult: $($html -match '0857-7788-3003')"
Write-Output "Has Instagram Section: $($html -match 'littlesteps.daycare')"
Write-Output "Has Auto-WA Booking: $($html -match 'directBookPackage')"
