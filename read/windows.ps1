# Reads: maker and model, processor, memory, main drive, and how it starts.
# It does not read your name, your files or any serial number, and it sends nothing.
$q = if (Get-Command Get-CimInstance -ErrorAction SilentlyContinue) { 'Get-CimInstance' } else { 'Get-WmiObject' }
$pc = & $q Win32_ComputerSystem
$cpu = & $q Win32_Processor | Select-Object -First 1
$sticks = @(& $q Win32_PhysicalMemory)
$board = & $q Win32_PhysicalMemoryArray | Select-Object -First 1
$system = (& $q Win32_OperatingSystem).SystemDrive
$part = & $q -Query "ASSOCIATORS OF {Win32_LogicalDisk.DeviceID='$system'} WHERE AssocClass=Win32_LogicalDiskToPartition" | Select-Object -First 1
$disk = & $q Win32_DiskDrive | Where-Object { $_.Index -eq $part.DiskIndex } | Select-Object -First 1
$kind = (& $q MSFT_PhysicalDisk -Namespace root\Microsoft\Windows\Storage -ErrorAction SilentlyContinue | Where-Object { $_.DeviceId -eq $disk.Index }).MediaType
$ram = [math]::Round(($sticks | Measure-Object Capacity -Sum).Sum / 1GB)
if (-not $ram) { $ram = [math]::Round($pc.TotalPhysicalMemory / 1GB) }
$name = if ($pc.Manufacturer -match 'lenovo') { 'Lenovo ' + (& $q Win32_ComputerSystemProduct).Version } else { "$($pc.Manufacturer) $($pc.Model)" }
$ssd = if ($kind -eq 4) { 1 } elseif ($kind -eq 3) { 0 } else { '' }
$uefi = if ($env:firmware_type -eq 'UEFI') { 1 } elseif ($env:firmware_type) { 0 } else { '' }
$out = @(
  @('model', $name), @('cpu', $cpu.Name), @('bits', $cpu.DataWidth), @('cores', $cpu.NumberOfCores),
  @('ram', $ram), @('maxram', [math]::Round($board.MaxCapacity / 1MB)), @('slots', $board.MemoryDevices), @('used', $sticks.Count),
  @('disk', [math]::Round($disk.Size / 1e9)), @('ssd', $ssd), @('uefi', $uefi)
)
$code = ($out | Where-Object { "$($_[1])" } | ForEach-Object { $_[0] + '=' + [uri]::EscapeDataString("$($_[1])".Trim()) }) -join '&'
Write-Host "`n$code`n"
Start-Process "SITE#$code"
