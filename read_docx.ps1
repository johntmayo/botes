Add-Type -AssemblyName System.IO.Compression.FileSystem

$docxPath = "Feature and UX Design Guide_ Upgrading _The App of the Eternal Shield_.docx"
$outputPath = "docx_content.txt"

# Open the docx file (it's a ZIP archive)
$zip = [System.IO.Compression.ZipFile]::OpenRead($docxPath)

# Find and read the main document XML
$documentEntry = $zip.Entries | Where-Object { $_.FullName -eq "word/document.xml" }
if ($documentEntry) {
    $stream = $documentEntry.Open()
    $reader = New-Object System.IO.StreamReader($stream)
    $xmlContent = $reader.ReadToEnd()
    $reader.Close()
    $stream.Close()
    
    # Extract text from XML (remove XML tags)
    $xmlContent = $xmlContent -replace '<[^>]+>', ' '
    $xmlContent = $xmlContent -replace '\s+', ' '
    $xmlContent = $xmlContent.Trim()
    
    # Write to file
    [System.IO.File]::WriteAllText($outputPath, $xmlContent)
    Write-Host "Content extracted to $outputPath"
} else {
    Write-Host "Could not find document.xml in the docx file"
}

$zip.Dispose()

