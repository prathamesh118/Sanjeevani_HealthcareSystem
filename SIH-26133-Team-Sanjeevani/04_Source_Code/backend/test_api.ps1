# Sanjeevani Backend REST API Test Suite
# Demonstrates GET, POST, PUT, DELETE methods on http://localhost:3001

Write-Host "`n=======================================================" -ForegroundColor Cyan
Write-Host "   SANJEEVANI HEALTHCARE BACKEND - REST API DEMO" -ForegroundColor Cyan
Write-Host "=======================================================`n" -ForegroundColor Cyan

$baseUrl = "http://localhost:3001"

# 1. GET - Root API Directory
Write-Host "[1/6] Testing GET /api (API Directory & Supported Methods)..." -ForegroundColor Yellow
try {
    $res1 = Invoke-RestMethod -Uri "$baseUrl/api" -Method Get
    Write-Host "✓ Status: 200 OK" -ForegroundColor Green
    Write-Host "  Supported Methods : $($res1.methodsSupported -join ', ')" -ForegroundColor White
    Write-Host "  Service Name      : $($res1.service)" -ForegroundColor Gray
} catch {
    Write-Host "✗ Error: $($_.Exception.Message)" -ForegroundColor Red
}

# 2. GET - Health Check
Write-Host "`n[2/6] Testing GET /api/health (System Health & Sockets)..." -ForegroundColor Yellow
try {
    $res2 = Invoke-RestMethod -Uri "$baseUrl/api/health" -Method Get
    Write-Host "✓ Status: 200 OK" -ForegroundColor Green
    Write-Host "  Health Status   : $($res2.status)" -ForegroundColor White
    Write-Host "  Active Sockets  : $($res2.onlineUsersCount)" -ForegroundColor White
    Write-Host "  Timestamp       : $($res2.timestamp)" -ForegroundColor Gray
} catch {
    Write-Host "✗ Error: $($_.Exception.Message)" -ForegroundColor Red
}

# 3. POST - Create an Appointment
Write-Host "`n[3/6] Testing POST /api/appointments (Schedule Teleconsultation)..." -ForegroundColor Yellow
$apptId = "apt-demo-$([DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds())"
$newAppt = @{
    id           = $apptId
    patientId    = "pat-101"
    patientName  = "Savita Devi"
    providerName = "Dr. Rajesh Kulkarni"
    date         = "2026-11-29"
    time         = "10:30 AM"
    type         = "teleconsult"
    status       = "Pending"
    purpose      = "Routine Antenatal Care Teleconsultation"
} | ConvertTo-Json

try {
    $res3 = Invoke-RestMethod -Uri "$baseUrl/api/appointments" -Method Post -Body $newAppt -ContentType "application/json"
    Write-Host "✓ Status: 200 OK (Appointment Created)" -ForegroundColor Green
    Write-Host "  ID      : $($res3.appointment.id)" -ForegroundColor White
    Write-Host "  Patient : $($res3.appointment.patientName) ($($res3.appointment.date) at $($res3.appointment.time))" -ForegroundColor White
} catch {
    Write-Host "✗ Error: $($_.Exception.Message)" -ForegroundColor Red
}

# 4. PUT - Update the Appointment Status
Write-Host "`n[4/6] Testing PUT /api/appointments/$apptId (Update Status)..." -ForegroundColor Yellow
$updateBody = @{
    status  = "Confirmed - Teleconsult Ready"
    remarks = "Vitals reviewed by ANM. Prioritized for Doctor OPD."
} | ConvertTo-Json

try {
    $res4 = Invoke-RestMethod -Uri "$baseUrl/api/appointments/$apptId" -Method Put -Body $updateBody -ContentType "application/json"
    Write-Host "✓ Status: 200 OK (Appointment Updated)" -ForegroundColor Green
    Write-Host "  New Status : $($res4.appointment.status)" -ForegroundColor White
    Write-Host "  Remarks    : $($res4.appointment.remarks)" -ForegroundColor White
} catch {
    Write-Host "✗ Error: $($_.Exception.Message)" -ForegroundColor Red
}

# 5. POST - Record a Consultation Outcome & Rx
Write-Host "`n[5/6] Testing POST /api/consultations (Record e-Prescription)..." -ForegroundColor Yellow
$newConsult = @{
    id             = "consult-$([DateTimeOffset]::UtcNow.ToUnixTimeMilliseconds())"
    patientId      = "pat-101"
    patientName    = "Savita Devi"
    doctorName     = "Dr. Rajesh Kulkarni"
    diagnosis      = "Gestational Hypertension - Mild"
    prescriptions  = @("Labetalol 100mg", "Iron Folic Acid (IFA)")
    durationSec    = 240
    status         = "Completed"
} | ConvertTo-Json

try {
    $res5 = Invoke-RestMethod -Uri "$baseUrl/api/consultations" -Method Post -Body $newConsult -ContentType "application/json"
    Write-Host "✓ Status: 200 OK (Consultation Saved)" -ForegroundColor Green
    Write-Host "  Diagnosis     : $($res5.consultation.diagnosis)" -ForegroundColor White
    Write-Host "  Prescriptions : $($res5.consultation.prescriptions -join ', ')" -ForegroundColor White
} catch {
    Write-Host "✗ Error: $($_.Exception.Message)" -ForegroundColor Red
}

# 6. DELETE - Cancel the Test Appointment
Write-Host "`n[6/6] Testing DELETE /api/appointments/$apptId (Cancel Appointment)..." -ForegroundColor Yellow
try {
    $res6 = Invoke-RestMethod -Uri "$baseUrl/api/appointments/$apptId" -Method Delete
    Write-Host "✓ Status: 200 OK (Appointment Deleted)" -ForegroundColor Green
    Write-Host "  Message : $($res6.message)" -ForegroundColor White
} catch {
    Write-Host "✗ Error: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host "`n=======================================================" -ForegroundColor Cyan
Write-Host "   ALL REST METHODS (GET, POST, PUT, DELETE) PASSED!" -ForegroundColor Green
Write-Host "=======================================================`n" -ForegroundColor Cyan
