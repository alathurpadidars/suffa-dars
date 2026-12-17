# Build the website prototype into ../index.html, the same as build.py, for PCs without Python.
# Run:  powershell -ExecutionPolicy Bypass -File design/prototypes/website/src/build.ps1
param([string]$Src = $PSScriptRoot, [string]$Dest = '')
$ErrorActionPreference = 'Stop'
$enc = New-Object System.Text.UTF8Encoding($false)
# same escaping as Python json.dumps (ensure_ascii)
function PyJson([string]$t){ $q=[char]34; $bs=[char]92; $sb=New-Object System.Text.StringBuilder; [void]$sb.Append($q)
  foreach($ch in $t.ToCharArray()){ $c=[int]$ch
    if($ch -eq $q){[void]$sb.Append("$bs$q")} elseif($ch -eq $bs){[void]$sb.Append("$bs$bs")} elseif($c -eq 10){[void]$sb.Append("${bs}n")} elseif($c -eq 13){[void]$sb.Append("${bs}r")} elseif($c -eq 9){[void]$sb.Append("${bs}t")} elseif($c -lt 32 -or $c -gt 126){[void]$sb.Append("${bs}u"+$c.ToString('x4'))} else {[void]$sb.Append($ch)} }
  [void]$sb.Append($q); $sb.ToString() }
function RF($p){ [System.IO.File]::ReadAllText($p, $enc) }
function Rep1([string]$s,[string]$a,[string]$b){ $i=$s.IndexOf($a,[StringComparison]::Ordinal); if($i -lt 0){return $s}; $s.Substring(0,$i)+$b+$s.Substring($i+$a.Length) }
$s = RF "$Src\home.src.html"
$head = $s.Substring(0, $s.IndexOf('</style>',[StringComparison]::Ordinal))
$search = 'Full website prototype for SUFFA Online Dars with every page: home, courses, course and lesson pages, Men' + [char]0x2019 + 's and Women' + [char]0x2019 + 's course pages, fees, checkout and payment result, sign in with a code, student details, a my classes dashboard, lesson player, ask a doubt chat with four ustads, timetable, about, help and privacy policy. Same deep blue and green theme as the SUFFA app, light and dark.'
$head = [regex]::Replace($head, '<meta name="claude:search" content="[^"]*">', { param($m) '<meta name="claude:search" content="' + $search + '">' })
$head += (RF "$Src\extra.css") + "`n</style>`n</head>`n<body>`n"
$body = $s.Substring($s.IndexOf('<body>',[StringComparison]::Ordinal)+6)
$defs = $body.Substring(0, $body.IndexOf('</defs></svg>',[StringComparison]::Ordinal)+13)
$a0 = $body.IndexOf('<section class="hero">',[StringComparison]::Ordinal); $a1 = $body.IndexOf('</main>',[StringComparison]::Ordinal)
$hm = $body.Substring($a0, $a1-$a0)
$hm = Rep1 $hm '<div class="ctas">' '<div class="ctas" id="hcta">'
$hm = $hm.Replace('href="#free">Start free','href="#course-tahseen">Start free').Replace('href="#course">See the course','href="#programme-men">See the course')
$hm = $hm.Replace('<a class="btn o" href="#app">Get the app</a>','<a class="btn o" href="#courses">All courses</a>')
foreach($p in @(@('id="free"','id="h-free"'),@('id="course"','id="h-course"'),@('id="how"','id="h-how"'),@('id="doubts"','id="h-doubts"'),@('id="fees"','id="h-fees"'),@('id="schedule"','id="h-schedule"'),@('id="about"','id="h-about"'),@('id="faq"','id="h-faq"'),@('<section id="app">','<section id="h-app">'))){
  if(-not $hm.Contains($p[0])){ throw "missing $($p[0])" }; $hm = $hm.Replace($p[0],$p[1]) }
$hm = $hm.Replace('<div class="tabs"><span class="on" id="tabs"></span></div>','<div class="tabs"></div>')
$hm = $hm.Replace('Payment is made safely on the SUFFA website.</p></div></div>','Payment is made safely on the SUFFA website.</p></div><a class="btn o" href="#fees">Fee details</a></div>')
$hm = $hm.Replace('Times follow your own time zone in the app.</p></div></div>','Times follow your own time zone in the app.</p></div><a class="btn o" href="#timetable">Full timetable</a></div>')
$hm = $hm.Replace('<h2 style="margin-bottom:12px">Questions</h2>','<div class="sh" style="margin-bottom:12px"><h2>Questions</h2><a class="btn o" href="#help">Help and support</a></div>')
$hm = $hm.Replace('<div class="feat" id="feat"></div>','<div class="feat" id="feat"></div><a class="btn p" href="#doubts" style="margin-top:24px">Ask a doubt</a>')
$footer = RF "$Src\footer.html"; $hdr = RF "$Src\header.html"
$out = $head+$defs+"`n"+$hdr+"`n<main id=`"view`"></main>`n<template id=`"tHome`">"+$hm+"</template>`n"+$footer+"`n<div class=`"toast`" id=`"toast`" role=`"status`"></div>`n<div id=`"modal`"></div>`n<script>`n"+(RF "$Src\app.js")+"`n</script>`n</body>`n</html>`n"
[System.IO.File]::WriteAllText("$Src\index.src.html", $out, $enc)
$pol = RF "$Src\..\..\..\content\privacy-policy.txt"
$json = PyJson ($pol.Replace("`r`n","`n"))
if(-not $Dest){ $Dest = "$Src\..\index.html" }
[System.IO.File]::WriteAllText($Dest, $out.Replace('"__POLICY__"', $json), $enc)
"wrote $($out.Length) chars"
