"""Build the website prototype into ../index.html. Run from anywhere:  python3 build.py"""
import pathlib
here=pathlib.Path(__file__).parent
import re,json
s=open(here/'home.src.html',encoding='utf-8').read()
head=s[:s.index('</style>')]
head=re.sub(r'<meta name="claude:search" content="[^"]*">','<meta name="claude:search" content="Full website prototype for SUFFA Online Dars with every page: home, courses, course and lesson pages, Men’s and Women’s course pages, fees, checkout and payment result, sign in with a code, student details, a my classes dashboard, lesson player, ask a doubt chat with four ustads, timetable, about, help and privacy policy. Same deep blue and green theme as the SUFFA app, light and dark.">',head)
head+=open(here/'extra.css',encoding='utf-8').read()+'\n</style>\n</head>\n<body>\n'
body=s[s.index('<body>')+6:]
defs=body[:body.index('</defs></svg>')+13]
home=body[body.index('<section class="hero">'):body.index('</main>')]
home=home.replace('<div class="ctas">','<div class="ctas" id="hcta">',1)
home=home.replace('href="#free">Start free','href="#course-tahseen">Start free').replace('href="#course">See the course','href="#programme-men">See the course')
home=home.replace('<a class="btn o" href="#app">Get the app</a>','<a class="btn o" href="#courses">All courses</a>')
for a,b in [('id="free"','id="h-free"'),('id="course"','id="h-course"'),('id="how"','id="h-how"'),('id="doubts"','id="h-doubts"'),('id="fees"','id="h-fees"'),('id="schedule"','id="h-schedule"'),('id="about"','id="h-about"'),('id="faq"','id="h-faq"'),('<section id="app">','<section id="h-app">')]:
    assert a in home,a; home=home.replace(a,b)
home=home.replace('<div class="tabs"><span class="on" id="tabs"></span></div>','<div class="tabs"></div>')
home=home.replace('Payment is made safely on the SUFFA website.</p></div></div>','Payment is made safely on the SUFFA website.</p></div><a class="btn o" href="#fees">Fee details</a></div>')
home=home.replace('Times follow your own time zone in the app.</p></div></div>','Times follow your own time zone in the app.</p></div><a class="btn o" href="#timetable">Full timetable</a></div>')
home=home.replace('<h2 style="margin-bottom:12px">Questions</h2>','<div class="sh" style="margin-bottom:12px"><h2>Questions</h2><a class="btn o" href="#help">Help and support</a></div>')
home=home.replace('<div class="feat" id="feat"></div>','<div class="feat" id="feat"></div><a class="btn p" href="#doubts" style="margin-top:24px">Ask a doubt</a>')
footer=open(here/'footer.html',encoding='utf-8').read()
hdr=open(here/'header.html',encoding='utf-8').read()
out=head+defs+'\n'+hdr+'\n<main id="view"></main>\n<template id="tHome">'+home+'</template>\n'+footer+'\n<div class="toast" id="toast" role="status"></div>\n<div id="modal"></div>\n<div class="demo" id="demo"></div>\n<script>\n'+open(here/'app.js',encoding='utf-8').read()+'\n</script>\n</body>\n</html>\n'
open(here/'index.src.html','w',encoding='utf-8').write(out)
open(here/'../index.html','w',encoding='utf-8').write(out.replace('"__POLICY__"',json.dumps(open(here/'../../../content/privacy-policy.txt',encoding='utf-8').read())))
print(len(out))
