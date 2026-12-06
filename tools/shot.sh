#!/bin/bash
# istifadə: tools/shot.sh plan.json  -> _shots/*.jpg  (server 5820-də işləməlidir)
cd "$(dirname "$0")/.."; mkdir -p _shots
W=/mnt/c/Users/User/AppData/Local/Temp/fc-shots; mkdir -p $W; rm -f $W/*.jpg; cp tools/shot.ps1 "$1" $W/
powershell.exe -NoProfile -ExecutionPolicy Bypass -File 'C:\Users\User\AppData\Local\Temp\fc-shots\shot.ps1' -Plan "C:\\Users\\User\\AppData\\Local\\Temp\\fc-shots\\$(basename $1)" -Out 'C:\Users\User\AppData\Local\Temp\fc-shots' 2>&1 | tr -d '\r'
cp $W/*.jpg _shots/ 2>/dev/null
