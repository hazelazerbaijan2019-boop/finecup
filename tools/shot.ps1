# Bir Chrome ilə (localhost CDP) ekran şəkli çəkir. İstifadə: powershell -File shot.ps1 -Plan plan.json -Out outdir
param([string]$Plan,[string]$Out)
$ErrorActionPreference='Stop'
$chrome='C:\Program Files\Google\Chrome\Application\chrome.exe'
$port=9333
$prof=Join-Path $env:TEMP 'fc-chrome'
$p=Start-Process $chrome -PassThru -ArgumentList "--headless=new","--remote-debugging-port=$port","--user-data-dir=$prof","--hide-scrollbars","--mute-audio","--no-first-run","--window-size=1440,900","about:blank"
try{
 $ok=$false;for($i=0;$i -lt 40;$i++){try{$v=Invoke-RestMethod "http://127.0.0.1:$port/json/version";$ok=$true;break}catch{Start-Sleep -Milliseconds 300}}
 if(-not $ok){throw 'chrome cdp yoxdur'}
 $items=Get-Content $Plan -Raw -Encoding UTF8 | ConvertFrom-Json
 $script:id=0
 function Send($ws,$method,$params){
  $script:id++;$myid=$script:id
  $msg=@{id=$myid;method=$method;params=$params}|ConvertTo-Json -Depth 10 -Compress
  $b=[Text.Encoding]::UTF8.GetBytes($msg)
  $ws.SendAsync([ArraySegment[byte]]::new($b),'Text',$true,[Threading.CancellationToken]::None).Wait()
  $buf=New-Object byte[] 1048576
  while($true){
   $ms=New-Object IO.MemoryStream
   do{$r=$ws.ReceiveAsync([ArraySegment[byte]]::new($buf),[Threading.CancellationToken]::None).Result;$ms.Write($buf,0,$r.Count)}while(-not $r.EndOfMessage)
   $t=[Text.Encoding]::UTF8.GetString($ms.ToArray())
   if($t -match "^\{`"id`":$myid[,}]"){return ($t|ConvertFrom-Json)}
  }
 }
 foreach($it in $items){
  $tgt=Invoke-RestMethod -Method Put "http://127.0.0.1:$port/json/new?about:blank"
  $ws=New-Object Net.WebSockets.ClientWebSocket
  $ws.ConnectAsync([Uri]$tgt.webSocketDebuggerUrl,[Threading.CancellationToken]::None).Wait()
  $mobile=($it.w -lt 700)
  $dpr=1; if($it.dpr){$dpr=[int]$it.dpr}; $q=72; if($it.q){$q=[int]$it.q}
  [void](Send $ws 'Emulation.setDeviceMetricsOverride' @{width=[int]$it.w;height=[int]$it.h;deviceScaleFactor=$dpr;mobile=$mobile})
  if($it.cpu){[void](Send $ws 'Emulation.setCPUThrottlingRate' @{rate=[int]$it.cpu})}
  if($mobile){[void](Send $ws 'Emulation.setTouchEmulationEnabled' @{enabled=$true})}
  if($it.reduce){[void](Send $ws 'Emulation.setEmulatedMedia' @{features=@(@{name='prefers-reduced-motion';value='reduce'})})}
  [void](Send $ws 'Runtime.enable' @{})
  [void](Send $ws 'Page.enable' @{})
  [void](Send $ws 'Page.navigate' @{url=$it.url})
  $load=1800; if($it.load){$load=[int]$it.load}; Start-Sleep -Milliseconds $load
  if($it.js){$r=Send $ws 'Runtime.evaluate' @{expression=$it.js;awaitPromise=$true;returnByValue=$true}; if($r.result.exceptionDetails){Write-Output ("JSERR "+$it.name+": "+($r.result.exceptionDetails|ConvertTo-Json -Depth 5 -Compress))} elseif($null -ne $r.result.result.value){Write-Output ("JS "+$it.name+": "+($r.result.result.value|ConvertTo-Json -Depth 6 -Compress))}}
  $wait=600; if($it.wait){$wait=[int]$it.wait}; Start-Sleep -Milliseconds $wait
  # Real klik: `click` = CSS selector (ASCII), kiçik ekranda toxunuş, enlidə siçan; `after` = klikdən sonra yoxlanan JS
  if($it.click){
   [void](Send $ws 'Runtime.evaluate' @{expression="(function(){var e=document.querySelector('"+$it.click+"');if(e)e.scrollIntoView({block:'center'})})()";returnByValue=$true})
   Start-Sleep -Milliseconds 700
   $c=(Send $ws 'Runtime.evaluate' @{expression="(function(){var e=document.querySelector('"+$it.click+"');if(!e)return '';var r=e.getBoundingClientRect();return (r.left+r.width/2)+','+(r.top+r.height/2)})()";returnByValue=$true}).result.result.value
   if($c){
    $xy=$c.Split(',');$x=[double]$xy[0];$y=[double]$xy[1]
    if($mobile){
     [void](Send $ws 'Input.dispatchTouchEvent' @{type='touchStart';touchPoints=@(@{x=$x;y=$y})}); Start-Sleep -Milliseconds 60
     [void](Send $ws 'Input.dispatchTouchEvent' @{type='touchEnd';touchPoints=@()})
    } else {
     [void](Send $ws 'Input.dispatchMouseEvent' @{type='mouseMoved';x=$x;y=$y})
     [void](Send $ws 'Input.dispatchMouseEvent' @{type='mousePressed';x=$x;y=$y;button='left';buttons=1;clickCount=1}); Start-Sleep -Milliseconds 60
     [void](Send $ws 'Input.dispatchMouseEvent' @{type='mouseReleased';x=$x;y=$y;button='left';buttons=0;clickCount=1})
    }
    $cw=1500; if($it.cwait){$cw=[int]$it.cwait}; Start-Sleep -Milliseconds $cw
    if($it.after){$r2=Send $ws 'Runtime.evaluate' @{expression=$it.after;returnByValue=$true}; Write-Output ("AFTER "+$it.name+": "+$r2.result.result.value)}
   } else { Write-Output ("NOCLICK "+$it.name) }
  }
  $e=Send $ws 'Runtime.evaluate' @{expression='JSON.stringify(window.__errs||[])';returnByValue=$true}
  if($e.result.result.value -and $e.result.result.value -ne '[]'){Write-Output ("ERRS "+$it.name+": "+$e.result.result.value)}
  $s=Send $ws 'Page.captureScreenshot' @{format='jpeg';quality=$q}
  [IO.File]::WriteAllBytes((Join-Path $Out ($it.name+'.jpg')),[Convert]::FromBase64String($s.result.data))
  Write-Output ("ok "+$it.name)
  $ws.Dispose()
  [void](Invoke-RestMethod "http://127.0.0.1:$port/json/close/$($tgt.id)")
 }
}finally{ try{Stop-Process -Id $p.Id -Force}catch{}; Get-Process chrome -ErrorAction SilentlyContinue | Where-Object {$_.Path -eq $chrome -and $_.CommandLine -match 'fc-chrome'} | Stop-Process -Force -ErrorAction SilentlyContinue }
