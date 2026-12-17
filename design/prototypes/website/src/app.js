{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const ic=(d,w=1.8)=>`<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const P={back10:'M4 12a8 8 0 1 0 2.4-5.7M4 4v4.5h4.5',fwd10:'M20 12a8 8 0 1 1-2.4-5.7M20 4v4.5h-4.5',dots:'M5 12h.01M12 12h.01M19 12h.01',check:'m5 12.5 4.5 4.5L19 7',book:'M4 5.5C4 4.7 4.7 4 5.5 4H11v16H5.5A1.5 1.5 0 0 1 4 18.5zM20 5.5c0-.8-.7-1.5-1.5-1.5H13v16h5.5c.8 0 1.5-.7 1.5-1.5z',
  play:'M8 5v14l11-7z',audio:'M4 14v-2a8 8 0 0 1 16 0v2M4 14h3v6H4zM17 14h3v6h-3z',phone:'M8 3h8a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM11 18h2',
  cap:'M2 9.5 12 5l10 4.5-10 4.5zM6 11.3V16c0 1.4 2.7 3 6 3s6-1.6 6-3v-4.7M22 9.5v5',card:'M3 6h18v12H3zM3 10h18M7 15h4',chat:'M21 11.5a8.5 8.5 0 0 1-12.4 7.6L3 20.5l1.4-5A8.5 8.5 0 1 1 21 11.5zM9 10h6M9 13.5h4',
  user:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM5 20a7 7 0 0 1 14 0',wv:'M4 10v4M8 7v10M12 4v16M16 8v8M20 11v2',mic:'M12 3a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM5 11a7 7 0 0 0 14 0M12 18v3',
  bell:'M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 20a2 2 0 0 0 4 0',globe:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c2.5 2.5 3.5 5.5 3.5 9s-1 6.5-3.5 9c-2.5-2.5-3.5-5.5-3.5-9s1-6.5 3.5-9z',
  shield:'M12 3 4 6v6c0 4.5 3.4 8 8 9 4.6-1 8-4.5 8-9V6z',star:'M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z',plus:'M12 5v14M5 12h14',clock:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm0 4v5l3 2',
  arrow:'M5 12h14M13 6l6 6-6 6',lock:'M6 11h12v10H6zM8.5 11V7.5a3.5 3.5 0 0 1 7 0V11',home:'M4 11 12 4l8 7v9h-5v-6H9v6H4z',out:'M15 4h4v16h-4M10 8l-4 4 4 4M6 12h11',
  receipt:'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6',send:'M4 12 20 4l-4.5 16-4-6.5zM11.5 13.5 20 4',trash:'M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14',
  notes:'M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h5',help:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 17h.01',info:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 11v5M12 8h.01',
  pause:'M8 5v14M16 5v14',x:'M6 6l12 12M18 6 6 18',chev:'m9 6 6 6-6 6',cal:'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',mail:'M3 6h18v12H3zM3 7l9 6 9-6',edit:'M4 20h4L19 9l-4-4L4 16zM13 7l4 4',
  film:'M4 5h16v14H4zM8 5v14M16 5v14M4 9h4M4 15h4M16 9h4M16 15h4'};
const PL=()=>`<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>`;
const esc=x=>String(x??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
const pad=n=>String(n).padStart(2,'0');
const inr=p=>'₹'+(p/100).toLocaleString('en-IN');   // money is integer paise
const STATES=['Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chhattisgarh','Goa','Gujarat','Haryana','Himachal Pradesh','Jharkhand','Karnataka','Kerala','Madhya Pradesh','Maharashtra','Manipur','Meghalaya','Mizoram','Nagaland','Odisha','Punjab','Rajasthan','Sikkim','Tamil Nadu','Telangana','Tripura','Uttar Pradesh','Uttarakhand','West Bengal','Andaman and Nicobar Islands','Chandigarh','Dadra and Nagar Haveli and Daman and Diu','Delhi','Jammu and Kashmir','Ladakh','Lakshadweep','Puducherry'];
const KERALA=['Thiruvananthapuram','Kollam','Pathanamthitta','Alappuzha','Kottayam','Idukki','Ernakulam','Thrissur','Palakkad','Malappuram','Kozhikode','Wayanad','Kannur','Kasaragod'];
const POLICY="__POLICY__";
const WEEK=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
const NUMW=['no','one','two','three','four','five','six','seven','eight','nine','ten'];

/* ---------- data: everything shown comes from the shared store ----------
   ../shared/suffa-store.js holds subjects, lessons, fees, settings, FAQ, students, payments,
   doubts and notices. The admin panel changes it; this page re-renders when it changes.
   In the real apps the API (apps/api) is the source of truth. */
const ST=window.SuffaStore;
const D=()=>ST.get();
const SET=()=>D().settings;
const flagOn=k=>D().flags[k]!==false;
const ids=()=>{const s=D().subjects;return [...ST.SUBJ_IDS.filter(k=>s[k]),...Object.keys(s).filter(k=>!ST.SUBJ_IDS.includes(k))]};
const sub=id=>D().subjects[id];
const isAud=id=>sub(id).format==='audio';
const freeIds=()=>ids().filter(k=>sub(k).free),paidIds=()=>ids().filter(k=>!sub(k).free);
const PLANS=()=>D().plans,PROG=()=>D().programmes;
const progCls=k=>k==='women'?'wm':'';
const bestPlan=()=>{const p=PLANS();return Object.keys(p).find(k=>p[k].best)||Object.keys(p)[0]};
const PREV=()=>Number(SET().previewSecs)||180;
const pvm=()=>{const s=PREV();return s%60?`${fmt(s)} minute`:`${s/60} minute`};
const pubs=id=>ST.lessonsOf(id);
const lessonOf=(id,n)=>pubs(id).find(l=>l.n===n)||null;
const planned=id=>Math.max(Number(sub(id).planned)||0,pubs(id).length);
const totalPlanned=()=>ids().reduce((a,k)=>a+planned(k),0);
const names=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' and '+a[a.length-1];
const nw=n=>NUMW[n]||String(n);
const unitW=(id,many)=>{const u=(sub(id).unit||'Lesson').toLowerCase();return many?u+'s':u};
const fmt=s=>{s=Math.max(0,Math.floor(s||0));const h=Math.floor(s/3600),m=Math.floor(s%3600/60);return h?`${h}:${pad(m)}:${pad(s%60)}`:`${m}:${pad(s%60)}`};
const isoDate=t=>{const m=/^(\d{4})-(\d\d)-(\d\d)$/.exec(t||'');return m?new Date(+m[1],+m[2]-1,+m[3]):null};
const nice=d=>d?d.toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'}):'';
const startText=()=>{const s=SET(),d=isoDate(s.batchStartDate);return [s.batchStartHijri,d?'about '+nice(d):''].filter(Boolean).join(' · ')};
const ustadOf=id=>sub(id).ustad||('Ustad for '+sub(id).en);

/* ---------- this browser's visitor ---------- */
const hot=window.claude?.hot;
const S=Object.assign({stage:'guest',name:'',prog:'men',plan:'',method:'wa',cc:'+91',phone:'',email:'',agree:false,gender:'',place:'',state:'Kerala',district:'',
  pay:'upi',after:'',chats:{},unread:{},alerts:[],otpErr:false,ustad:'fiqh',rate:1,lastPay:'',paying:false},hot?.data||{});
hot?.snapshot(()=>S);
function fromStore(){const d=D(),me=ST.me();
  if(!PLANS()[S.plan])S.plan=bestPlan();
  if(!sub(S.ustad))S.ustad=ids()[0];
  if(me){S.stage=me.st==='active'||me.st==='due'?'enrolled':'signed';S.name=(me.n||'').trim().split(/\s+/)[0]||'Student';S.prog=me.tr==='women'?'women':'men';if(me.plan&&PLANS()[me.plan])S.plan=me.plan;S.chats=d.chats[me.id]||{}}
  else{S.stage='guest';S.chats={}}}
// writes that must not re-render the page (lesson progress, reading notices)
let quiet=0;function qUpdate(fn){quiet++;try{ST.update(fn)}finally{quiet--}}
// the student signed in on this browser; made when someone finishes signing in
function ensureMe(){if(ST.me())return;const digits=S.phone.replace(/\D/g,'');
  ST.update(d=>{const id='U-'+(2000+(d.seq=(d.seq||0)+1));
    d.students.unshift({id,n:S.fullName||S.name||'Student',tr:S.prog,pl:S.place||S.district||S.state,state:S.state,district:S.district,
      ph:S.method==='google'?'Google sign-in':S.method==='email'?(S.email||'Email sign-in'):`${S.cc} ••• ••${digits.slice(-2)||'00'}`,plan:'',st:'new',joined:ST.day()});
    d.me=id;d.chats[id]={}})}
// payment confirmed. In the real app only the payment provider's verified webhook does this.
function markPaid(){ensureMe();const pl=S.plan,amt=PLANS()[pl].p,m={upi:'UPI',card:'Card',nb:'Net banking'}[S.pay]||'UPI';let ref='';
  ST.update(d=>{const s=d.students.find(x=>x.id===d.me);s.st='active';s.plan=pl;ref=ST.nextId('pay_9');
    d.payments.unshift({ref,sid:s.id,plan:pl,amt,m,st:'captured',d:ST.day()})});
  S.lastPay=ref;return ref}
fromStore();
const signed=()=>S.stage!=='guest',enr=()=>S.stage==='enrolled';
const open=id=>sub(id).free?signed():enr();
const previewable=(id,n)=>!open(id)&&(sub(id).free||n===pubs(id)[0]?.n);
const progOf=()=>{const me=ST.me();return me?(D().progress[me.id]||{}):{}};
const isDone=(id,n)=>!!(signed()&&open(id)&&progOf()[id+'-'+n]?.done);
const doneCount=id=>pubs(id).filter(l=>isDone(id,l.n)).length;
const myIds=()=>enr()?ids():freeIds();

/* ---------- helpers ---------- */
const pat='<svg class="pat" aria-hidden="true"><rect width="100%" height="100%" fill="url(#star)"/></svg>';
const wave='<svg class="wv" viewBox="0 0 1440 90" preserveAspectRatio="none" aria-hidden="true"><path d="M0 30C240 80 480 0 760 36S1200 80 1440 20V90H0Z" fill="url(#wg)" opacity=".35"/><path d="M0 54C260 92 520 20 800 54S1220 86 1440 46V90H0Z" style="fill:var(--bg)"/></svg>';
const crumb=a=>`<nav class="crumb" aria-label="Breadcrumb"><a href="#home">Home</a>${a.map(([t,h])=>`<span>›</span>${h?`<a href="#${h}">${t}</a>`:`<span>${t}</span>`}`).join('')}</nav>`;
const hero=(t,sub,cr=[],side='',x='')=>`<section class="ph">${pat}<div class="wrap ${side?'phg':''}"><div>${crumb(cr)}<h1>${t}</h1>${sub?`<p>${sub}</p>`:''}${x}</div>${side}</div>${wave}</section>`;
const note=t=>`<p class="note">${ic(P.info)}${t}</p>`;
const lessonHref=(id,n)=>`#lesson-${id}-${n}`;
const mins=l=>l&&l.dur?`${Math.max(1,Math.round(l.dur/60))} min`:'';
const lessonRow=(id,l,cur)=>{const s=sub(id),n=l.n,o=open(id),pv=previewable(id,n),dn=isDone(id,n);
  return `<a class="les${cur?' on':''}" href="${o||pv?lessonHref(id,n):signed()?'#programme-'+S.prog:'#signin'}"${!o&&!pv?` data-after="${lessonHref(id,n).slice(1)}"`:''}><span class="th"><img src="img/${s.img}" alt=""><b>${pad(n)}</b></span><span class="t"><b>${esc(l.title||s.unit+' '+pad(n))}</b><small>${pv?(isAud(id)?`Listen to a ${pvm()} preview`:`Watch a ${pvm()} preview`):[isAud(id)?'Audio':'Video',mins(l)].filter(Boolean).join(' · ')}</small></span>${dn?`<span class="ls ok">${ic(P.check,2)} Done</span>`:o?`<span class="ls">Open</span>`:pv?'<span class="ls">Preview</span>':`<span class="ls lk">${ic(P.lock)}</span>`}</a>`};
const lessonList=(id,cur)=>{const L=pubs(id);return L.length?L.map(l=>lessonRow(id,l,l.n===cur)).join(''):`<p class="muted" style="padding:10px">The first ${unitW(id)} is being prepared.</p>`};
const subjTile=id=>{const s=sub(id),mine=signed()&&(s.free||enr()),np=pubs(id).length,dn=doneCount(id);
  return `<a class="mc" href="#course-${id}"><span class="cv"><img src="img/${s.img}" alt="">${mine&&np?`<span class="pg"><i style="width:${dn/np*100}%"></i></span>`:''}<span class="tg" style="background:${s.free?'#48C099;color:#03231a':s.color}">${s.free?(enr()?'INCLUDED':'FREE'):enr()?'ENROLLED':'IN THE COURSE'}</span></span><div class="b"><b>${esc(s.en)}</b><small>${esc(s.kind)} · ${esc(s.day)}${mine?` · ${dn} of ${np} done`:''}</small></div></a>`};
const uav=(id,s=46)=>`<span class="uav" style="background:${sub(id).color};width:${s}px;height:${s}px">${ic(P.user)}</span>`;
const need=(to,ok)=>{if(ok)return false;S.after=to;location.hash='signin';return true};
const planCard=([n,x])=>`<div class="plan${x.best?' best':''}">${x.best?'<span class="bdg">Most chosen</span>':''}<h3>${esc(x.t)}</h3><div class="pr">${inr(x.p)} <small>${x.k>1?`× ${x.k} in a year`:'once'}</small></div>${x.reg>x.p?`<span><s>${inr(x.reg)}</s> <span class="sv">Save ${inr(x.reg-x.p)}</span></span>`:'<span class="muted" style="font-size:15px">Pay as you go</span>'}<ul>${[`All ${nw(ids().length)} subjects`,'Live classes and doubts','Receipts in your account'].map(y=>`<li>${ic(P.check,2)}${y}</li>`).join('')}</ul><a class="btn ${x.best?'p':'o'}" href="#checkout" data-plan="${n}">Choose this plan</a></div>`;
const faqHTML=()=>(D().faq||[]).map(([q,a])=>`<details><summary>${esc(q)}${ic(P.plus,2)}</summary><p>${esc(a)}</p></details>`).join('');
const valsHTML=()=>[['#0859DF',P.star,'Recognised asatid','Every class is taught by an approved ustad.'],['#178A63',P.globe,'From anywhere','Study from Kerala, the Gulf or any country.'],['#0E7490',P.shield,'Private women’s course','Seen only by women students and permitted staff.'],['#6D4AE0',P.book,'Classical kitabs',names(ids().map(k=>sub(k).en))+'.']].map(([c,p,b,s])=>`<div><i style="background:${c}">${ic(p)}</i><b>${b}</b><span>${esc(s)}</span></div>`).join('');
// this week's classes, Monday to Sunday, from each subject's class day
function weekDays(){const t=new Date(),mon=new Date(t.getFullYear(),t.getMonth(),t.getDate()-(t.getDay()+6)%7);
  return WEEK.map((w,i)=>{const dt=new Date(mon.getFullYear(),mon.getMonth(),mon.getDate()+i);return {w,dt,today:dt.toDateString()===t.toDateString(),subs:ids().filter(k=>(sub(k).day||'').slice(0,3)===w)}})}
function nextLive(list){if(!flagOn('live_classes'))return null;const t=new Date();
  for(let i=0;i<7;i++){const dt=new Date(t.getFullYear(),t.getMonth(),t.getDate()+i),w=WEEK[(dt.getDay()+6)%7],k=list.find(x=>(sub(x).day||'').slice(0,3)===w);if(k)return {k,dt,w}}return null}
const waNum=()=>String(SET().supportWhatsApp||'').replace(/\D/g,'');

/* ---------- pages ---------- */
const V={
home(){return $('#tHome').innerHTML},

courses(){const F=freeIds(),Pd=paidIds();return hero('Courses',`${F.length?`${nw(F.length)[0].toUpperCase()+nw(F.length).slice(1)} course${F.length>1?'s':''} free for everyone, and o`:'O'}ne full course with every subject included.`,[['Courses']])+`
${F.length?`<section class="sec"><div class="wrap">
  <h2>Free for everyone</h2><p class="lead" style="margin-bottom:24px">Guests watch the first ${pvm()}s. Sign in to keep learning, free for life.</p>
  <div class="grid2">${F.map(id=>{const c=sub(id);return `<a class="fc" href="#course-${id}"><div class="cv"><img src="img/${c.img}" alt=""><span class="tag">${enr()?'INCLUDED':'FREE'}</span><span class="kd">${ic(isAud(id)?P.audio:P.play)}${esc(c.kind)}</span></div><div class="bd"><h3 style="font-size:22px">${esc(c.en)}</h3><span class="ml" lang="ml">${esc(c.ml)}</span><p class="muted">${esc(c.about)}</p><div class="row"><span>${pubs(id).length} of ${planned(id)} ${isAud(id)?'audio parts':'video lessons'} published</span><span class="btn p">Open course</span></div></div></a>`}).join('')}</div>
</div></section>`:''}
<section class="sec" style="padding-top:0"><div class="wrap">
  <h2>The full dars course</h2><p class="lead" style="margin-bottom:24px">Choose the Men’s or the Women’s course. All ${nw(ids().length)} subjects are included for one fee.</p>
  <div class="pgrid">${Object.entries(PROG()).map(([k,p])=>`<a class="pc ${progCls(k)}" href="#programme-${k}">${pat}<span class="ci">${ic(P.cap)}</span><h3 style="font-size:24px">${esc(p.t)}</h3><p>${esc(p.d)}</p><span class="subj">${ids().map(id=>`<i>${esc(sub(id).en)}</i>`).join('')}</span><span class="btn w">See the course ${ic(P.arrow,2)}</span></a>`).join('')}</div>
  <div class="box" style="margin-top:24px;overflow-x:auto"><table class="cmpt"><thead><tr><th></th><th>Free courses</th><th>Full course</th></tr></thead><tbody>
  ${[F.length?[names(F.map(k=>sub(k).en)),'Free for life','Included']:null,Pd.length?[names(Pd.map(k=>sub(k).en)),`${pvm()} preview`,'Included']:null,flagOn('live_classes')?['Live classes','—','Every week']:null,['Ask your ustad','—',`Chat with ${nw(ids().length)} ustads`],['Fee','Free','One fee, plans below']].filter(Boolean).map(r=>`<tr><td><b>${esc(r[0])}</b></td><td class="muted">${r[1]}</td><td>${r[2]}</td></tr>`).join('')}</tbody></table></div>
</div></section>`},

course(id){const c=sub(id);if(!c)return V.nf();
  const L=pubs(id),o=open(id),first=L[0],nxt=(signed()&&o&&L.find(l=>!isDone(id,l.n)))||first,dn=doneCount(id),u=unitW(id);
  const cta=!first?`<span class="btn g" aria-disabled="true">The first ${u} is being prepared</span>`
    :o?`<a class="btn w" href="${lessonHref(id,nxt.n)}">${PL()} ${signed()&&dn?`Continue ${u} ${pad(nxt.n)}`:`Start ${u} ${pad(first.n)}`}</a>`
    :c.free?`<a class="btn w" href="${lessonHref(id,first.n)}">${PL()} Watch ${pvm()}s free</a><a class="btn g" href="#signin" data-after="course-${id}">Sign in to continue</a>`
    :`<a class="btn w" href="${lessonHref(id,first.n)}">${PL()} Watch a ${pvm()} preview</a><a class="btn g" href="#programme-${S.prog}">Join the course</a>`;
  const avg=L.length?Math.round(L.reduce((a,l)=>a+(l.dur||0),0)/L.length/60):0;
  return hero(esc(c.en),esc(c.about),[['Courses','courses'],[esc(c.en)]],`<img class="cvr" src="img/${c.img}" alt="">`,`<span class="chips"><span>${ic(isAud(id)?P.audio:P.play)}${esc(c.kind)}</span><span>${ic(P.book)}${L.length} of ${planned(id)} ${u}s published</span><span>${ic(P.cal)}${esc(c.day)}s</span><span>${ic(P.check,2)}${c.free?'Free for life':enr()?'Enrolled':'In the full course'}</span></span><div class="ctas">${cta}</div>`)+`
<section class="sec"><div class="wrap split">
  <div><h2>${isAud(id)?'Parts':'Lessons'}</h2><p class="lead" style="margin-bottom:20px">${signed()&&o?`${dn} of ${L.length} done · ${L.length} of ${planned(id)} published.`:c.free?`${L.length} of ${planned(id)} published. Sign in to open every ${u}, free.`:`${L.length} of ${planned(id)} published. ${first?`${u[0].toUpperCase()+u.slice(1)} ${pad(first.n)} has a free ${pvm()} preview. `:''}Join the course to open them all.`}</p>
  <div class="lessons">${lessonList(id)}</div></div>
  <aside class="side"><div class="box"><h3>${esc(c.en)}</h3><p class="muted" lang="ml" style="margin-top:2px">${esc(c.ml)}</p>
    <div style="margin-top:12px">${[['Format',c.kind],['New class','Every '+c.day],['Length',avg?`About ${avg} minutes`:'—'],['Taught by',ustadOf(id)],['Access',c.free?'Free for life':'Men’s or Women’s course']].map(([a,b])=>`<div class="kv"><span>${a}</span><b>${esc(b)}</b></div>`).join('')}</div>
    ${enr()?`<a class="btn o full" href="#doubts" data-ustad="${id}">${ic(P.chat)} Ask ${esc(ustadOf(id))}</a>`:c.free?'':`<a class="btn p full" href="#programme-${S.prog}">Join the course</a>`}</div></aside>
</div></section>`},

programme(k){const p=PROG()[k];if(!p)return V.nf();
  return hero(esc(p.t),`${esc(p.d)}. ${esc(names(ids().map(x=>sub(x).en)))}, all included for one fee.`,[['Courses','courses'],[esc(p.t)]],'',`<span class="chips"><span>${ic(P.check,2)}All ${ids().length} subjects included</span><span>${ic(P.book)}${totalPlanned()} classes</span><span>${ic(P.cal)}Classes begin ${esc(startText())}</span></span><div class="ctas">${enr()&&S.prog===k?`<a class="btn w" href="#my">Go to my classes</a>`:`<a class="btn w" href="#checkout" data-plan="${bestPlan()}" data-prog="${k}" data-go>Join the ${esc(p.t)}</a><a class="btn g" href="#fees">See fees</a>`}</div>`)+`
<section class="sec"><div class="wrap">
  <h2>Subjects in this course</h2><p class="lead" style="margin-bottom:24px">Every subject is included. There is nothing extra to choose or pay for.</p>
  <div class="cg4">${ids().map(subjTile).join('')}</div>
</div></section>
<section class="sec" style="padding-top:0"><div class="wrap split">
  <div class="box"><h2 style="font-size:28px">What you get</h2><div class="feat">${[[P.play,'Weekly recorded classes','Watch at any time, as often as you like.'],flagOn('live_classes')?[P.cal,'Live sessions','Join live and ask in person, or watch the recording.']:null,[P.chat,`Chat with ${nw(ids().length)} ustads`,'One ustad for each subject answers your doubts.'],[P.receipt,'Progress and receipts','Track every class and find every receipt in one place.']].filter(Boolean).map(([i,b,s])=>`<div><i>${ic(i)}</i><span><b>${b}</b><span>${s}</span></span></div>`).join('')}</div></div>
  <aside class="side"><div class="box"><h3>Fees</h3>${Object.entries(PLANS()).map(([n,x])=>`<div class="kv"><span>${esc(x.t)}</span><b>${inr(x.p)}</b></div>`).join('')}<a class="btn p full" href="#checkout" data-plan="${bestPlan()}" data-prog="${k}" data-go>Choose a plan</a></div>
  ${k==='women'?`<div class="box">${ic(P.shield)}<p style="margin-top:8px"><b>A private course.</b> <span class="muted">Classes, students and doubts in the Women’s course are visible only to women students and permitted staff.</span></p></div>`:''}</aside>
</div></section>`},

fees(){return hero('Fees',`One fee covers the whole course: all ${nw(ids().length)} subjects, live classes and doubts.`,[['Fees']])+`
<section class="sec"><div class="wrap">
  <div class="seg" style="max-width:420px;margin-bottom:28px">${Object.entries(PROG()).map(([k,p])=>`<button data-prog="${k}" class="${S.prog===k?'on':''}">${esc(p.t)}</button>`).join('')}</div>
  <div class="plans">${Object.entries(PLANS()).map(planCard).join('')}</div>
  <div class="cards3" style="margin-top:40px">${[[P.card,'Pay your way','UPI, debit or credit card, or net banking.'],[P.receipt,'A receipt every time','Each payment adds a receipt to your account.'],[P.bell,'Reminders before renewal','We remind you before the next payment is due.']].map(([i,b,s])=>`<div class="box"><span class="ri" style="display:grid;place-items:center;width:44px;height:44px;border-radius:14px;background:var(--tb);color:var(--blue-t)">${ic(i)}</span><h3 style="margin-top:14px">${b}</h3><p class="muted" style="margin-top:4px">${s}</p></div>`).join('')}</div>
</div></section>`},

checkout(){if(need('checkout',signed()))return '';if(enr())return hero('You are already enrolled','Your course is active.',[['Fees','fees'],['Checkout']],'',`<div class="ctas"><a class="btn w" href="#my">Go to my classes</a></div>`);
  const x=PLANS()[S.plan],p=PROG()[S.prog];
  return hero('Checkout','Check your plan and choose how to pay.',[['Fees','fees'],['Checkout']])+`
<section class="sec"><div class="wrap split"><form class="box" id="payf">
  <h2 style="font-size:26px">Your plan</h2><p class="muted" style="margin-top:6px">${esc(p.t)} · ${esc(p.d)}</p>
  <div class="opts">${Object.entries(PLANS()).map(([n,y])=>`<label class="opt"><input type="radio" name="plan" id="plan-${n}" value="${n}" ${S.plan===n?'checked':''}><span class="t"><b>${esc(y.t)}</b><small>${y.k>1?`${y.k} payments in a year`:'One payment for the year'}${y.reg>y.p?` · save ${inr(y.reg-y.p)}`:''}</small></span><b class="pr">${inr(y.p)}</b></label>`).join('')}</div>
  <h2 style="font-size:26px;margin-top:32px">Pay with</h2>
  <div class="opts">${[['upi','UPI','Google Pay, PhonePe, Paytm or any UPI app'],['card','Debit or credit card','Visa, Mastercard, RuPay'],['nb','Net banking','All major Indian banks']].map(([k,t,s])=>`<label class="opt"><input type="radio" name="pay" id="pay-${k}" value="${k}" ${S.pay===k?'checked':''}><span class="t"><b>${t}</b><small>${s}</small></span></label>`).join('')}</div>
  <label class="field"><span>Email for receipts (optional)</span><input class="inp" id="email" name="email" type="email" value="${esc(S.email)}" placeholder="you@example.com"></label>
  <button class="btn p full" type="submit" id="paybtn">Pay ${inr(x.p)} securely</button>
  ${note('Payments are confirmed by the payment provider. Your receipt appears in your account.')}
</form>
<aside class="side"><div class="box"><h3>Summary</h3>
  ${[['Course',p.t],['Subjects',`All ${ids().length} included`],['Plan',x.t],['Starts',startText()]].map(([a,b])=>`<div class="kv"><span>${a}</span><b>${esc(b)}</b></div>`).join('')}
  ${x.reg>x.p?`<div class="kv"><span>Discount</span><b style="color:var(--green-t)">− ${inr(x.reg-x.p)}</b></div>`:''}
  <div class="kv"><span>Pay today</span><b class="big">${inr(x.p)}</b></div></div>
  <div class="box"><b>Paying for someone else?</b><p class="muted" style="margin-top:4px;font-size:15px">Sign in with the student’s phone number, so the course opens on their account.</p></div></aside>
</div></section>`},

payment(){if(need('payment',signed()))return '';const me=ST.me(),mine=D().payments.filter(p=>p.sid===me?.id),y=mine.find(p=>p.ref===S.lastPay)||mine[0];
  if(!y)return hero('Payment','You have not made a payment yet.',[['Fees','fees'],['Payment']],'',`<div class="ctas"><a class="btn w" href="#fees">See fees</a></div>`);
  const x=PLANS()[y.plan]||{t:y.plan};
  const D2={captured:['#178A63',P.check,'Payment received',`Welcome to Batch ${esc(SET().batch)}. Your course is open.`],pending:['#A86A00',P.clock,'Payment pending','Your bank has not confirmed yet. We will update you as soon as it does. Do not pay again.'],failed:['#C23B3B',P.x,'Payment failed','No money was taken. You can try again.'],
    refund_requested:['#A86A00',P.clock,'Refund requested','Your refund is being processed.'],refunded:['#0E7490',P.check,'Payment refunded','The amount was returned to you.']}[y.st]||['#0E7490',P.info,'Payment',''];
  return hero('Payment','',[['Fees','fees'],['Payment']])+`<section class="sec"><div class="wrap"><div class="box res"><span class="ri" style="background:${D2[0]}">${ic(D2[1],2.2)}</span><h2 style="font-size:30px">${D2[2]}</h2><p class="muted" style="margin-top:8px">${D2[3]}</p>
  <div style="margin:20px 0;text-align:start">${[['Course',PROG()[me.tr==='women'?'women':'men']?.t||''],['Plan',x.t],['Amount',inr(y.amt)],['Paid with',y.m],['Date',y.d],['Reference',y.ref]].map(([a,b])=>`<div class="kv"><span>${a}</span><b>${esc(b)}</b></div>`).join('')}</div>
  <div class="ctas" style="justify-content:center">${y.st==='captured'?`<a class="btn p" href="#my">Go to my classes</a><button class="btn o" data-rcpt="${esc(y.ref)}">${ic(P.receipt)} Download receipt</button>`:y.st==='failed'?`<a class="btn p" href="#checkout">Try again</a><a class="btn o" href="#help">Get help</a>`:`<a class="btn p" href="#account">Go to my account</a>`}</div>
  <p class="muted" style="margin-top:18px;font-size:14px">Payments are confirmed by the payment provider.</p></div></div></section>`},

signin(){if(signed())return V.my();
  const m=S.method==='google'?'wa':S.method;
  return `<section class="ph" style="padding-bottom:140px">${pat}<div class="wrap">${crumb([['Sign in']])}<h1>Sign in to SUFFA</h1><p>Use your phone number or email. We send you a one-time code.</p></div>${wave}</section>
<section style="padding-bottom:72px"><div class="wrap"><div class="auth">
  <div class="art">${pat}<img src="img/icon.png" alt=""><h2>Your classes, on every device</h2><p>Progress, doubts and receipts stay with your account on the website and in the app.</p></div>
  <form class="fm" id="login"><div class="seg">${[['wa','WhatsApp'],['sms','SMS'],['email','Email']].map(([k,t])=>`<button type="button" data-method="${k}" class="${m===k?'on':''}">${t}</button>`).join('')}</div>
  ${m==='email'?`<label class="field"><span>Email</span><input class="inp" id="em" name="em" type="email" required placeholder="you@example.com" value="${esc(S.email)}"></label>`
  :`<label class="field"><span>${m==='wa'?'WhatsApp number':'Phone number'}</span><span class="prow"><select class="inp" id="cc" name="cc">${['+91','+971','+966','+974','+968','+965','+973','+44','+1'].map(c=>`<option ${S.cc===c?'selected':''}>${c}</option>`).join('')}</select><input class="inp" id="ph" name="ph" inputmode="tel" required placeholder="98765 43210" value="${esc(S.phone)}"></span></label>`}
  <label class="chk"><input type="checkbox" id="agree" name="agree" ${S.agree?'checked':''}><span>I agree to the <a class="lk" href="#privacy">Privacy Policy</a></span></label>
  <button class="btn p full" type="submit" id="sendc" ${S.agree?'':'disabled'}>Send code</button>
  <p class="alt">or</p><button type="button" class="btn o full" style="margin-top:14px" id="google" data-google>Continue with Google</button>
  </form></div></div></section>`},

verify(){if(signed())return V.my();const to=S.method==='email'?S.email.replace(/^(.).*(@.*)$/,'$1•••$2'):`${S.cc} ••• ••${S.phone.replace(/\D/g,'').slice(-2)}`;
  return hero('Enter the code',`We sent a 6-digit code to ${esc(to)} on ${S.method==='wa'?'WhatsApp':S.method==='sms'?'SMS':'email'}.`,[['Sign in','signin'],['Verify']])+`
<section class="sec"><div class="wrap"><form class="box" id="otp" style="max-width:520px;margin-top:-100px;position:relative;z-index:2">
  <h3>Verification code</h3><div class="otp">${Array.from({length:6},(_,i)=>`<input id="o${i}" inputmode="numeric" maxlength="1" aria-label="Digit ${i+1}" autocomplete="one-time-code">`).join('')}</div>
  ${S.otpErr?'<p class="err">That code is not right. Check it and try again.</p>':''}
  <button class="btn p full" type="submit">Verify</button>
  <p class="muted" style="margin-top:14px;font-size:14px">Did not get the code? <button type="button" class="lk" data-resend>Send it again</button> · <a class="lk" href="#signin">Change number</a></p></form></div></section>`},

details(){if(signed())return V.my();
  return hero('A few quick questions','So we can open the right course for you.',[['Sign in','signin'],['Your details']])+`
<section class="sec"><div class="wrap"><form class="box" id="setup" style="max-width:640px;margin-top:-100px;position:relative;z-index:2">
  <label class="field"><span>Full name</span><input class="inp" id="nm" name="nm" required placeholder="Your name" value="${esc(S.fullName||'')}"></label>
  <div class="field"><span>Gender</span><div class="seg">${['Male','Female'].map(g=>`<button type="button" data-gender="${g}" class="${S.gender===g?'on':''}">${g}</button>`).join('')}</div></div>
  <label class="field"><span>Place</span><input class="inp" id="place" name="place" placeholder="Your town or village" value="${esc(S.place)}"></label>
  <label class="field"><span>State</span><select class="inp" id="st" name="st">${STATES.map(s=>`<option ${S.state===s?'selected':''}>${s}</option>`).join('')}</select></label>
  <label class="field" id="distf"><span>District</span>${distField()}</label>
  <button class="btn p full" type="submit">Continue</button></form></div></section>`},

my(){if(need('my',signed()))return '';const mine=myIds(),pr=progOf(),me=ST.me();
  const done=mine.reduce((a,k)=>a+doneCount(k),0),all=mine.reduce((a,k)=>a+pubs(k).length,0);
  const week=Object.values(pr).filter(e=>e&&e.at&&Date.now()-e.at<7*864e5).length;
  const nl=nextLive(mine);
  const openD=Object.values(S.chats).filter(m=>m.length&&m[m.length-1].me).length;
  // continue: the last lesson watched and not finished, otherwise the next lesson to start
  let cont=null;
  const last=Object.entries(pr).filter(([key,e])=>e&&!e.done&&e.pos>0).map(([key,e])=>{const m=/^(.+)-(\d+)$/.exec(key);return m&&mine.includes(m[1])?{k:m[1],l:lessonOf(m[1],+m[2]),e}:null}).filter(x=>x&&x.l).sort((a,b)=>(b.e.at||0)-(a.e.at||0))[0];
  if(last){const len=last.e.len||last.l.dur||0;cont={k:last.k,l:last.l,left:Math.max(0,len-last.e.pos),bar:len?last.e.pos/len*100:0,go:'Continue the class'}}
  else for(const k of mine){const l=pubs(k).find(x=>!isDone(k,x.n));if(l){cont={k,l,left:l.dur||0,bar:0,go:'Start the class'};break}}
  return hero(`Welcome, ${esc(S.name)}`,enr()?`${esc(PROG()[S.prog].t)} · Batch ${esc(SET().batch)}`:`Free account · ${esc(names(freeIds().map(k=>sub(k).en)))} ${freeIds().length>1?'are':'is'} open`,[['My classes']])+`
<section class="sec"><div class="wrap" style="margin-top:-60px;position:relative;z-index:2">
  <div class="stats">${[['Completed',done,`of ${all} classes`,all?done/all*100:0],['This week',week,`class${week===1?'':'es'} watched`],['Next live class',nl?`${nl.w} ${nl.dt.getDate()}`:'—',nl?`${esc(sub(nl.k).en)} · ${esc(SET().classTime)}`:'No live class this week'],['Open doubts',openD,'waiting for a reply']].map(([a,b,s,bar])=>`<div class="stat"><small>${a}</small><b>${b}</b><small>${s}</small>${bar!=null?`<span class="bar"><i style="width:${bar}%"></i></span>`:''}</div>`).join('')}</div>
  ${cont?`<h2 style="margin:40px 0 16px;font-size:28px">Continue</h2>
  <a class="contc" href="${lessonHref(cont.k,cont.l.n)}"><span class="img"><img src="img/${sub(cont.k).img}" alt=""><b>${PL()}</b></span><span class="bd"><span>${esc(sub(cont.k).en)}</span><h3 style="font-size:24px">${esc(cont.l.title)}</h3><span>${cont.left?`${Math.max(1,Math.round(cont.left/60))} minute${Math.round(cont.left/60)===1?'':'s'} left`:'Ready to start'}</span><span class="pbar"><i style="width:${cont.bar}%"></i></span><span class="btn w" style="align-self:flex-start">${cont.go}</span></span></a>`:''}
  <h2 style="margin:40px 0 16px;font-size:28px">${enr()?'My subjects':'My free courses'}</h2>
  <div class="cg4">${mine.map(subjTile).join('')}</div>
  ${enr()?'':`<div class="joinb" style="margin-top:24px"><div><h3>Join the full course</h3><p class="muted">Add ${esc(names(paidIds().map(k=>sub(k).en)))}${flagOn('live_classes')?', live classes':''} and your ustads. Admissions are open.</p></div><a class="btn p" href="#programme-${S.prog}">See the ${esc(PROG()[S.prog].t)}</a></div>`}
  <div class="cards3" style="margin-top:40px">${[['#doubts',P.chat,'Ask a doubt','Chat with the ustad for each subject'],['#timetable',P.cal,'Timetable','This week’s classes'],['#account',P.receipt,'Account','Profile, payments and receipts']].map(([h,i,b,s])=>`<a class="box" href="${h}" style="display:flex;gap:14px;align-items:center"><span style="display:grid;place-items:center;width:48px;height:48px;border-radius:14px;background:var(--tb);color:var(--blue-t);flex:none">${ic(i)}</span><span style="flex:1"><b style="display:block">${b}</b><span class="muted" style="font-size:14.5px">${s}</span></span>${ic(P.chev)}</a>`).join('')}</div>
</div></section>`},

lesson(id,n){const c=sub(id),l=c&&lessonOf(id,n);if(!l)return V.nf();const o=open(id),pv=previewable(id,n);
  if(!o&&!pv){S.after=lessonHref(id,n).slice(1);setTimeout(()=>{location.hash=signed()?'programme-'+S.prog:'signin'},0);return ''}
  const aud=isAud(id),L=pubs(id),i=L.indexOf(l),prv=L[i-1],nxt=L[i+1],has=!!(l.media&&l.media.src),dn=isDone(id,n),len=l.dur||0;
  return `<section class="ph" style="padding-bottom:70px">${pat}<div class="wrap">${crumb([['Courses','courses'],[esc(c.en),'course-'+id],[esc(l.title)]])}<h1 style="font-size:clamp(28px,3.6vw,40px)">${esc(c.en)} · ${esc(l.title)}</h1></div>${wave}</section>
<section style="padding-bottom:72px"><div class="wrap split">
  <div><div class="player${aud?' aud':''}" id="player" data-key="${id}-${n}"><img src="img/${c.img}" alt="">${has?(aud?'<audio id="vid" preload="metadata"></audio>':`<video id="vid" preload="metadata" playsinline poster="img/${c.img}"></video>`):''}<span class="shade"></span><span class="tg2">${pv?`${pvm()} preview`:aud?'Audio book':'Video'}</span>
    ${has?`<button class="pl" id="pl" aria-label="Play">${PL()}</button>
    <div class="ctl"><button class="sk" data-skip="-10" aria-label="Back 10 seconds">${ic(P.back10)}</button><button class="sk" data-skip="10" aria-label="Forward 10 seconds">${ic(P.fwd10)}</button><span id="tm">0:00</span><span class="trk" id="trk" role="slider" tabindex="0" aria-label="Seek" aria-valuemin="0" aria-valuemax="${len}" aria-valuenow="0" aria-valuetext="0:00 of ${fmt(len)}"><i id="prg" style="width:0%"></i>${pv?`<span class="lim" id="lim" style="left:${len?Math.min(100,PREV()/len*100):100}%" title="End of the free preview"></span>`:''}<b class="knob" id="knob" style="left:0%"></b></span><span id="dur">${fmt(len)}</span></div>`:prepHTML(aud)}</div>
    <div id="gate">${pv?`<div class="gate"><span><b>${signed()?`This is a ${pvm()} preview`:'Enjoying the lesson?'}</b><span class="muted">${c.free?'Sign in to keep watching, free for life.':signed()?'Join the course to watch every lesson.':'Sign in, then join the course to watch every lesson.'}</span></span><a class="btn p" href="${signed()?'#programme-'+S.prog:'#signin'}" data-after="lesson-${id}-${n}">${signed()?'Join the course':'Sign in'}</a></div>`:''}</div>
    <div class="acts">${has?`<span class="spdw"><button class="btn o" id="spdb" aria-haspopup="true" aria-expanded="false">${ic(P.clock)} Speed <span id="spdv">${S.rate}×</span></button><span class="spdm" id="spdm" role="menu">${[0.75,1,1.25,1.5,2].map(r=>`<button role="menuitemradio" aria-checked="${S.rate===r}" data-rate="${r}">${r}×</button>`).join('')}</span></span>`:''}<button class="btn o" id="notesb" aria-expanded="false" aria-controls="lnotes">${ic(P.notes)} Notes</button>${enr()?`<a class="btn o" href="#doubts" data-ustad="${id}">${ic(P.mic)} Ask a doubt</a>`:''}${o&&signed()?`<button class="btn ${dn?'p':'o'}" id="doneb" data-done="${id}-${n}">${ic(P.check,2)} ${dn?'Done':'Mark done'}</button>`:''}</div>
    <div class="box lnotes" id="lnotes" hidden><h3>Notes</h3>${l.notes&&String(l.notes).trim()?`<p class="ntx">${esc(l.notes)}</p>`:`<p class="muted">Notes for this lesson have not been added yet.</p>`}</div>
    <div class="ctas" style="margin-top:24px;justify-content:space-between">${prv&&(o||previewable(id,prv.n))?`<a class="btn o" href="${lessonHref(id,prv.n)}">← ${esc(prv.title)}</a>`:'<span></span>'}${nxt&&(o||previewable(id,nxt.n))?`<a class="btn p" href="${lessonHref(id,nxt.n)}">${esc(nxt.title)} →</a>`:''}</div></div>
  <aside class="side"><div class="box" style="padding:14px"><h3 style="margin:6px 6px 12px">${aud?'Parts':'Lessons'}</h3><p class="muted" style="margin:0 6px 10px;font-size:14px">${L.length} of ${planned(id)} published</p><div class="lessons" style="max-height:520px;overflow:auto">${lessonList(id,n)}</div></div></aside>
</div></section>`},

doubts(){const head=hero('Ask a doubt','Choose the ustad for your subject and ask in a chat. The reply comes in the same chat.',[['Ask a doubt']]);
  if(!enr())return head+`<section class="sec"><div class="wrap"><div class="box empty" style="max-width:640px;margin:-100px auto 0;position:relative;z-index:2"><span class="ri">${ic(P.chat)}</span><h2 style="font-size:28px">Ask your ustad</h2><p class="muted" style="margin:8px auto 20px;max-width:46ch">${signed()?'Join the Men’s or Women’s course to chat with the ustad for each subject. Free lessons stay open.':'Sign in and join the course to chat with the ustad for each subject.'}</p><a class="btn p" href="${signed()?'#programme-'+S.prog:'#signin'}" data-after="doubts">${signed()?'See the course':'Sign in'}</a></div></div></section>`;
  const id=S.ustad,m=S.chats[id]||[],voice=flagOn('doubt_voice');
  return head+`<section class="sec"><div class="wrap dlay" style="margin-top:-90px;position:relative;z-index:2">
  <div class="ulist">${ids().map(k=>{const mm=S.chats[k]||[],l=mm[mm.length-1];return `<button class="uitem${k===id?' on':''}" data-ustad="${k}">${uav(k)}<span class="t"><b>${esc(ustadOf(k))}</b><small>${l?(l.v?'Voice message':esc(l.t)):`${esc(sub(k).en)} · tap to chat`}</small></span>${S.unread[k]?`<span class="ub">${S.unread[k]}</span>`:''}</button>`}).join('')}</div>
  <div class="cpanel" id="cpanel"><div class="chh">${uav(id,42)}<span><b>${esc(ustadOf(id))}</b><small>${esc(sub(id).en)} · replies in this chat</small></span></div>
    <div class="msgs" id="msgs"><p class="csys">Ask about a lesson in ${esc(sub(id).en)}. Type your doubt${SR?`, tap ${ic(P.wv)} to speak and see it as text`:''}${voice?`, or tap ${ic(P.mic)} to send a voice message`:''}.</p>
    ${m.map(x=>`<div class="bub ${x.me?'me':'th'}${x.v?' vo':''}">${x.v?`${x.audio?`<button class="vplay" data-vplay="${esc(x.audio)}" aria-label="Play voice message">${PL()}</button>`:PL()}<span class="wvs">${[8,14,20,11,18,22,9,16,12,19].map(h=>`<i style="height:${h}px"></i>`).join('')}</span><span>${fmt(x.v)}</span>`:esc(x.t)}<small>${x.me?'':`${esc(x.by||ustadOf(id))} · `}${esc(x.at)}${x.me?' ✓':''}</small></div>`).join('')}</div>
    ${rec!==null?`<div class="cform"><button class="sb x" data-rec="x" aria-label="Delete recording">${ic(P.trash)}</button><span class="recb"><i class="dot"></i><b id="rt">${fmt(recS)}</b><span class="wvs">${[8,14,20,11,18,22,9,16].map(h=>`<i style="height:${h}px"></i>`).join('')}</span></span><button class="sb" data-rec="send" aria-label="Send voice message">${ic(P.send)}</button></div>`
    :`<form class="cform" id="chatf"><span class="cin${stt?' lis':''}"><input id="msg" name="msg" autocomplete="off" aria-label="Your doubt" placeholder="${stt?'Listening… speak now':'Type your doubt'}" value="${esc(draft)}">${SR?`<button type="button" class="rb${stt?' on':''}" data-stt aria-label="${stt?'Stop listening':'Speak to type'}">${ic(P.wv)}</button>`:''}</span><span id="sbw">${sendBtn()}</span></form>`}
  </div></div></section>`},

timetable(){const W=weekDays(),s=SET(),live=flagOn('live_classes');
  return hero('Timetable',`New classes each week at ${esc(s.classTime)}. In your account, times follow your own time zone.`,[['Timetable']])+`
<section class="sec"><div class="wrap split"><div><h2 style="font-size:28px;margin-bottom:16px">This week</h2><div class="tl">${W.flatMap(d=>d.subs.map(id=>`<a class="tlr" href="#course-${id}"><span class="dc" style="background:${sub(id).color}">${d.w.toUpperCase()}<b>${d.dt.getDate()}</b></span><span class="t"><b>${esc(sub(id).en)}${d.today?' · Today':''}</b><small>${esc(s.classTime)} · ${esc(sub(id).kind)}</small></span>${ic(P.chev)}</a>`)).join('')||'<p class="muted">No classes this week.</p>'}</div>
  ${live&&s.liveJoinMins?note(`Live join opens ${Number(s.liveJoinMins)} minutes before the class.`):''}</div>
  <aside class="side"><div class="box"><h3>Class time around the world</h3>${(s.times||[]).map(([a,b])=>`<div class="kv"><span>${esc(a)}</span><b>${esc(b)}</b></div>`).join('')}</div></aside></div></section>`},

about(){return hero('About SUFFA','Online dars by the Alathurpadi Dars Students Association (ADSA), Alathurpadi Dars, Kerala.',[['About']])+`
<section class="sec"><div class="wrap ab"><div><h2>Classical dars, for students everywhere</h2><p class="abp">${esc(SET().about)}</p><div class="ctas"><a class="btn p" href="#courses">See the courses</a><a class="btn o" href="#help">Contact us</a></div></div>
  <div class="vals">${valsHTML()}</div></div></section>`},

help(){const s=SET(),wa=waNum(),em=String(s.supportEmail||'').trim(),hrs=String(s.supportHours||'').trim(),me=ST.me();
  return hero('Help and support','Answers to common questions, and how to reach the SUFFA team.',[['Help']])+`
<section class="sec"><div class="wrap split"><div class="faq"><h2 style="font-size:28px">Questions</h2>${faqHTML()}</div>
  <aside class="side"><div class="box" id="contact"><h3>Contact SUFFA</h3><p class="muted" style="margin:6px 0 14px;font-size:15px">${wa?'We reply on WhatsApp':em?'We reply by email':'Send us a message with the form below. The SUFFA team reads every message'}${hrs?` during office hours: ${esc(hrs)}.`:'.'}</p>
    ${wa?`<a class="btn p full" style="margin-top:0" id="wa" href="https://wa.me/${wa}" target="_blank" rel="noopener">${ic(P.chat)} Message on WhatsApp</a>`:''}
    ${em?`<a class="btn ${wa?'o':'p'} full" style="margin-top:${wa?10:0}px" id="mail" href="mailto:${esc(em)}">${ic(P.mail)} ${esc(em)}</a>`:''}</div>
  <form class="box" id="fb"><h3>Send feedback</h3>${me?'':`<label class="field"><span>Your name (optional)</span><input class="inp" id="fbn" name="fbn" autocomplete="name"></label>`}<label class="field"><span>Your message</span><textarea class="inp" id="fbm" name="fbm" placeholder="Tell us what helps and what does not"></textarea></label><button class="btn o full" type="submit">Send</button></form></aside></div></section>`},

privacy(){const L=POLICY.trim().split('\n'),e=t=>esc(t).replace(/\[([^\]]+)\]/g,'<mark>[$1]</mark>');let h='',list=0,tb=0;
  const cl=()=>{if(list){h+='</ul>';list=0}if(tb){h+='</div>';tb=0}};
  L.slice(2).forEach(l=>{if(l.startsWith('## ')){cl();h+=`<h2>${e(l.slice(3))}</h2>`}else if(l.startsWith('- ')){if(!list){cl();h+='<ul>';list=1}h+=`<li>${e(l.slice(2))}</li>`}
    else if(l.startsWith('| ')){const [a,b]=l.slice(2).split(' | ');if(!tb){cl();h+='<div class="box ptab">';tb=1}h+=`<div class="kv"><span>${e(a)}</span><b>${e(b||'')}</b></div>`}
    else if(l.startsWith('> ')){cl();h+=`<p>${e(l.slice(2))}</p>`}else if(l.trim()){cl();h+=`<p>${e(l)}</p>`}});cl();
  return hero('Privacy Policy','SUFFA Online Dars · '+e(L[1]),[['Privacy Policy']])+`<section class="sec"><div class="wrap"><article class="policy" style="max-width:860px">${h}</article></div></section>`},

account(){if(need('account',signed()))return '';const me=ST.me();if(!me)return '';
  const pays=D().payments.filter(p=>p.sid===me.id),pl=PLANS()[me.plan],lastOk=pays.find(p=>p.st==='captured');
  let next='';if(enr()&&lastOk){const dt=new Date(Date.parse(lastOk.d));if(!isNaN(dt)){dt.setMonth(dt.getMonth()+(Number(me.plan)||0));next=nice(dt)}}
  const stLabel={captured:'Paid',pending:'Pending',failed:'Failed',refund_requested:'Refund requested',refunded:'Refunded'};
  return hero('Account','Your profile, payments and settings.',[['Account']])+`
<section class="sec"><div class="wrap split"><div class="stack">
  <div class="box" style="display:flex;gap:16px;align-items:center"><span class="av" style="width:64px;height:64px;border-radius:50%;background:var(--green);color:#03231a;display:grid;place-items:center;font:700 26px Poppins">${esc((me.n||'S')[0])}</span><span style="flex:1"><h3 style="font-size:22px">${esc(me.n)}</h3><span class="muted">${enr()?esc(PROG()[S.prog].t)+' · Batch '+esc(SET().batch):'Free account'}</span></span><button class="btn o" data-editp>${ic(P.edit)} Edit</button></div>
  <div class="box"><h3>Profile</h3>${[['Name',me.n],['Phone or email',me.ph],['Place',me.pl||'Not added'],['State',me.state||'Not added'],['District',me.district||'Not added'],['Course',enr()?PROG()[S.prog].t:'Not joined'],['Student ID',me.id],['Joined',me.joined]].map(([a,b])=>`<div class="kv"><span>${a}</span><b>${esc(b)}</b></div>`).join('')}</div>
  <div class="box"><h3>Payments and receipts</h3>${enr()&&pl?`<div class="kv"><span>Status</span><b style="color:var(--green-t)">${me.st==='due'?'Payment due':'Paid · active'}</b></div><div class="kv"><span>Plan</span><b>${esc(pl.t)} · ${inr(pl.p)}</b></div>${next?`<div class="kv"><span>Next payment</span><b>${next}</b></div>`:''}`:''}
    ${pays.length?pays.map(p=>`<button class="les" style="margin-top:12px" data-rcpt="${esc(p.ref)}"><span class="th" style="display:grid;place-items:center;background:var(--tb);color:var(--blue-t);width:48px">${ic(P.receipt)}</span><span class="t"><b>${inr(p.amt)} · ${esc(stLabel[p.st]||p.st)}</b><small>${esc(p.d)} · ${esc((PLANS()[p.plan]||{}).t||'')} · ${esc(p.ref)}</small></span><span class="ls">Receipt</span></button>`).join('')
    :`<p class="muted" style="margin-top:8px">No payments yet. Free courses need no payment.</p><a class="btn o" style="margin-top:14px" href="#fees">See fees</a>`}</div></div>
  <aside class="side"><div class="box"><h3>Settings</h3><div class="stack" style="margin-top:12px"><a class="btn o" href="#privacy">Privacy Policy</a><button class="btn o" data-out>${ic(P.out)} Sign out</button><button class="btn o" style="color:#C23B3B" data-del>${ic(P.trash)} Delete account</button></div></div></aside></div></section>`},

nf(){return hero('Page not found','The page you opened does not exist.',[['Not found']],'','<div class="ctas"><a class="btn w" href="#home">Go home</a></div>')}
};
const prepHTML=aud=>`<div class="prep" id="prep"><span>${ic(aud?P.audio:P.film)}</span><b>${aud?'This part’s audio is being prepared.':'This lesson’s video is being prepared.'}</b><small>Please check again soon.</small></div>`;
const distField=()=>S.state==='Kerala'?`<select class="inp" id="di" name="di"><option value="">Choose district</option>${KERALA.map(o=>`<option ${S.district===o?'selected':''}>${o}</option>`).join('')}</select>`:`<input class="inp" id="di" name="di" placeholder="Your district" value="${esc(S.district)}">`;
const sendBtn=()=>draft.trim()||!flagOn('doubt_voice')?`<button class="sb" type="submit" aria-label="Send" ${draft.trim()?'':'disabled'}>${ic(P.send)}</button>`:`<button class="sb" type="button" data-rec="start" aria-label="Record a voice message">${ic(P.mic)}</button>`;

/* ---------- home fill: every text and list from the store ---------- */
function fillHome(){const s=SET(),F=freeIds(),I=ids(),set=(q,t)=>{const e=$(q);if(e)e.textContent=t};
  // newest published announcement from the admin panel, for everyone or for this student's course
  const aud=['Everyone',signed()?(S.prog==='women'?'Women’s course':'Men’s course'):''],a=D().announcements.find(x=>x.st==='published'&&aud.includes(x.aud)),an=$('#ann');
  if(an){an.hidden=!a;if(a)an.innerHTML=`<b>${esc(a.t)}</b>${esc(a.m||'')}`}
  set('.hero h1',s.heroTitle);set('.hero .sub',s.heroSub);
  const t=new Date(),today=new Date(t.getFullYear(),t.getMonth(),t.getDate()),st=isoDate(s.batchStartDate),d=st?Math.round((st-today)/864e5):0;
  $('#days').textContent=d>0?d:'Begun';$('#days').nextElementSibling.textContent=d>0?'days until classes begin':'classes have begun';
  set('#nsub',I.length);set('#nfree',F.length);set('#nfreet',`course${F.length===1?'':'s'} free for life`);
  const fc=$('#hcta a[href^="#course-"]');if(fc&&F[0])fc.setAttribute('href','#course-'+F[0]);
  $('.tabs').innerHTML=[P.home,P.book,P.clock,P.chat,P.user].map((p,i)=>i?ic(p):`<span class="on">${ic(p)}</span>`).join('');
  set('#freeH',`${F.length===1?'One course':nw(F.length)[0].toUpperCase()+nw(F.length).slice(1)+' courses'}, free for life`);
  set('#freeLead',`Watch the first ${pvm()}s as a guest. Sign in with your phone number to keep learning, at no cost.`);
  $('#freeList').innerHTML=F.map(k=>{const c=sub(k);return `<a class="fc" href="#course-${k}"><div class="cv"><img src="img/${c.img}" alt=""><span class="tag">FREE</span><span class="kd">${ic(isAud(k)?P.audio:P.play)}${esc(c.kind)}</span></div><div class="bd"><h3 style="font-size:22px">${esc(c.en)}</h3><span class="ml" lang="ml">${esc(c.ml)}</span><p style="color:var(--muted)">${esc(c.about)}</p><div class="row"><span>${pubs(k).length} of ${planned(k)} ${isAud(k)?'audio parts':'video lessons'} · free for life</span><span class="btn p">Start free</span></div></div></a>`}).join('');
  const tr=$('#tracks');if(tr)tr.innerHTML=Object.entries(PROG()).map(([k,p])=>`<div class="tr"><i>${ic(P.cap)}</i><span><b>${esc(p.t)}</b><small>${esc(p.d)}</small></span><span class="pill">Batch ${esc(s.batch)}</span></div>`).join('');
  $('#inc').innerHTML=[`All ${I.length} subjects included`,`${totalPlanned()} classes`,'One fee'].map(x=>`<span>${ic(P.check,2)}${x}</span>`).join('');
  $('#subj').innerHTML=I.map(k=>`<a class="st" href="#course-${k}"><img src="img/${sub(k).img}" alt=""><div><b>${esc(sub(k).en)}</b><small>${esc(sub(k).kind)} · ${esc(sub(k).day)}</small></div></a>`).join('');
  $('#steps').innerHTML=[['#0859DF',P.play,'Watch free',`Start with ${names(F.map(k=>sub(k).en.split(' ')[0]))||'a free course'}, or a ${pvm()} preview of the course.`,'#courses'],['#178A63',P.phone,'Sign in','Get a code on WhatsApp, SMS or email. No password to remember.','#signin'],['#0E7490',P.card,'Choose a plan','Pick the Men’s or Women’s course and pay on this website.','#fees'],['#6D4AE0',P.cap,'Learn and ask','Watch weekly classes, join live sessions and ask your ustad.','#doubts']].map(([c,p,h,x,l])=>`<a class="step" href="${l}"><span class="si" style="background:${c}">${ic(p)}</span><h3>${h}</h3><p>${esc(x)}</p></a>`).join('');
  const voice=flagOn('doubt_voice');
  $('#feat').innerHTML=[[P.chat,'Type your doubt','Write your question and send it to the ustad for that subject.'],SR?[P.wv,'Speak to type','Say your question and see it written, then edit and send.']:null,voice?[P.mic,'Voice message','Record your question in your own voice.']:null,[P.bell,'Never miss a reply','A notification opens the chat as soon as your ustad replies.']].filter(Boolean).map(([p,b,x])=>`<div><i>${ic(p)}</i><span><b>${b}</b><span>${x}</span></span></div>`).join('');
  set('#dLead',`${nw(I.length)[0].toUpperCase()+nw(I.length).slice(1)} ustads, one for each subject. Choose the one who teaches the lesson and ask in a chat. The reply comes in the same chat, with a notification if you have moved on.`);
  $('#us').innerHTML=I.map((k,i)=>`<span class="${i?'':'on'}"><i style="background:${sub(k).color}">${ic(P.user)}</i>${esc(sub(k).en.split(' ')[0])}</span>`).join('');
  // the example chat: a question and the answer the timetable gives
  const nl=nextLive(I)||{k:I[0],w:(sub(I[0]).day||'').slice(0,3)},k0=nl.k;
  set('#hq',`When is the next ${sub(k0).en} class?`);
  const ha=$('#ha');if(ha)ha.innerHTML=`On ${esc(sub(k0).day)} at ${esc(s.classTime)}. The recording opens after the class.<small>${esc(ustadOf(k0))} · 8:11 pm</small>`;
  const vo=$('#h-doubts .bub.vo');if(vo)vo.hidden=!voice;
  $('#wvs').innerHTML=[8,14,20,11,18,22,9,16,12,19,8,15].map(h=>`<i style="height:${h}px"></i>`).join('');
  $('#plans').innerHTML=Object.entries(PLANS()).map(planCard).join('');
  set('#schedLead',`New recorded classes each week at ${s.classTime}. Times follow your own time zone in the app.`);
  $('#week').innerHTML=weekDays().map(dd=>{const k=dd.subs[0];return k?`<a class="day has" href="#course-${k}" style="background:${sub(k).color}"><em>${dd.w}</em><b>${esc(sub(k).en)}</b><small>${esc(s.classTime)}</small></a>`:`<div class="day off"><em>${dd.w}</em><small>No class</small></div>`}).join('');
  set('#h-about .abp',s.about);
  $('#vals').innerHTML=valsHTML();
  $('#faqs').innerHTML=faqHTML();
  if(signed()){$('#hcta').innerHTML=`<a class="btn w" href="#my">Go to my classes ${ic(P.arrow,2)}</a><a class="btn g" href="#courses">All courses</a>`}
}

/* ---------- header ---------- */
function closeMore(){const m=$('#more');if(m&&m.classList.contains('open')){m.classList.remove('open');$('#mbtn').setAttribute('aria-expanded','false')}}
// main links stay in the bar; the rest sit in the ⋯ menu (on phones all of them show in the menu list)
const NAV=[['home','Home'],['courses','Courses'],['doubts','Ask a doubt']];
const MORE=[['timetable','Timetable',P.cal],['fees','Fees',P.card],['about','About SUFFA',P.info],['help','Help and support',P.chat],['privacy','Privacy Policy',P.shield]];
const notices=()=>{const me=ST.me();return me?(D().notices[me.id]||[]):[]};
const unreadN=()=>notices().filter(n=>!n.read).length+S.alerts.filter(a=>!a.read).length;
function header(r){const cur=h=>r===h||(h==='courses'&&/^(course|programme|lesson)/.test(r)),mo=MORE.some(([h])=>cur(h));
  $('#links').innerHTML=NAV.map(([h,t])=>`<a href="#${h}" class="${cur(h)?'cur':''}">${t}</a>`).join('')
    +`<span class="more" id="more"><button class="mbtn${mo?' cur':''}" id="mbtn" aria-label="More pages" aria-expanded="false" aria-controls="mdrop">${ic(P.dots,3)}</button><span class="mdrop" id="mdrop">${MORE.map(([h,t,i])=>`<a href="#${h}" class="${cur(h)?'cur':''}">${ic(i)}${t}</a>`).join('')}</span></span>`
    +(signed()?'':`<a href="#signin">Sign in</a>`);
  const n=unreadN();
  $('#tr').innerHTML=signed()?`<button class="ibtn" id="bell" aria-label="Notifications${n?`, ${n} new`:''}" aria-expanded="false">${ic(P.bell)}${n?`<span class="bd">${n}</span>`:''}</button><button class="acct" id="me" aria-expanded="false"><span class="av">${esc(S.name[0]||'S')}</span><span>${esc(S.name)}</span></button>`
    :`<a class="btn g signin" href="#signin">Sign in</a><a class="btn w" href="#fees">Join now</a>`;
}
const NK={reply:[P.chat,'#doubts'],lesson:[P.book,''],announce:[P.bell,'#home'],access:[P.check,'#my']};
function dropHTML(k){if(k==='bell'){
    const L=notices().map(x=>{const [i,h]=NK[x.kind]||[P.info,'#my'],s=x.subj&&sub(x.subj),href=x.kind==='lesson'?(s?'#course-'+x.subj:'#my'):h;
      return `<a href="${href}"${x.kind==='reply'&&s?` data-ustad="${x.subj}"`:''}><span class="ni" style="background:${s?s.color:'#0E7490'}">${ic(i)}</span><span><b>${esc(x.t)}</b><small>${s?esc(s.en)+' · ':''}${esc(x.at)}</small></span>${x.read?'':'<span class="new">New</span>'}</a>`});
    const A=S.alerts.map(a=>`<a href="#doubts" data-ustad="${a.id}"><span class="ni" style="background:${sub(a.id).color}">${ic(P.chat)}</span><span><b>${esc(ustadOf(a.id))} replied</b><small>Your doubt has a reply · ${esc(a.at)}</small></span>${a.read?'':'<span class="new">New</span>'}</a>`);
    const all=[...A,...L];
    return `<h4>Notifications</h4>${all.length?all.join(''):'<p class="muted" style="font-size:14px;padding:6px 10px 10px">No notifications yet.</p>'}`}
  return `<a href="#my">${ic(P.home)} My classes</a><a href="#doubts">${ic(P.chat)} Ask a doubt</a><a href="#account">${ic(P.user)} Account</a><button data-out>${ic(P.out)} Sign out</button>`}
// opening the bell marks everything in it as read
function readAll(){S.alerts.forEach(a=>a.read=true);const me=ST.me();if(me&&notices().some(n=>!n.read))qUpdate(d=>{(d.notices[me.id]||[]).forEach(n=>n.read=true)});
  const b=$('#bell .bd');if(b)b.remove();const bl=$('#bell');if(bl)bl.setAttribute('aria-label','Notifications')}

/* ---------- router ---------- */
function parse(){const h=location.hash.slice(1)||'home';let m;
  if(m=h.match(/^course-(\w+)$/))return ['course',[m[1]]];
  if(m=h.match(/^programme-(\w+)$/))return ['programme',[m[1]]];
  if(m=h.match(/^lesson-(\w+)-(\d+)$/))return ['lesson',[m[1],+m[2]]];
  return [V[h]&&!['course','programme','lesson','nf'].includes(h)?h:'nf',[]]}
let route='',lastSig='';
const lessonSig=()=>{const [r,a]=parse();if(r!=='lesson')return '';const s=sub(a[0]);return JSON.stringify([S.stage,S.prog,s,s&&pubs(a[0]),SET().previewSecs,D().flags])};
function render(keep){const [r,a]=parse();
  stopPlayer();
  if(r!=='doubts'){if(recMR)finishRec(false);rec=null;if(sttR)try{sttR.abort()}catch(e){}stt=false}
  const html=V[r](...a);if(html==='')return;route=r;
  $('#view').innerHTML=html;header(location.hash.slice(1)||'home');$('#drop').classList.remove('open');
  document.title=r==='home'?'SUFFA Online Dars':`${($('#view h1')||{}).textContent||'SUFFA'} · SUFFA Online Dars`;
  if(r==='home')fillHome();
  if(r==='doubts'){const m=$('#msgs');if(m)m.scrollTop=m.scrollHeight}
  if(r==='lesson'){lastSig=lessonSig();initPlayer(a[0],a[1])}
  if(!keep){scrollTo(0,0);reveal()}onS()}
addEventListener('hashchange',()=>{$('#modal').innerHTML='';render()});

/* ---------- scroll reveal: texts and boxes appear one by one ---------- */
const RV_SEL='h1,h2,h3,h4,p,.box,.btn,img,details,li,.st,.tlr,.day,.kv,#feat>div,#vals>div,#inc>span,#us>span,.lessons a';
let rvIO=null,rvQ=[],rvT=0;
function reveal(){
  if(rvIO)rvIO.disconnect();
  const root=$('#view');if(!root)return;
  const all=[...root.querySelectorAll(RV_SEL)];
  const set=new Set();
  // animate the outer block only: skip anything inside an element already chosen.
  // The phone picture in the hero (.stage) and the lesson player are not animated: they show as they are.
  for(const el of all){if(el.closest('.stage,.player'))continue;let p=el.parentElement,inner=false;while(p&&p!==root){if(set.has(p)){inner=true;break}p=p.parentElement}if(!inner)set.add(el)}
  if(!('IntersectionObserver' in window)||matchMedia('(prefers-reduced-motion: reduce)').matches)return;
  const LINE=60,WORD=12;   // ms: small gap between text lines and words; boxes seen together come in together
  rvIO=new IntersectionObserver(es=>{
    for(const e of es)if(e.isIntersecting){rvQ.push(e.target);rvIO.unobserve(e.target)}
    clearTimeout(rvT);rvT=setTimeout(()=>{
      rvQ.sort((a,b)=>{const x=a.getBoundingClientRect(),y=b.getBoundingClientRect();return x.top-y.top||x.left-y.left});
      for(const el of rvQ){
        if(el.classList.contains('rvt')){
          // text: group the words into visual lines, then reveal line by line, left to right
          const ws=[...el.querySelectorAll('.w')];let line=-1,top=-1e9,wi=0;
          for(const w of ws){const y=w.offsetTop;if(y>top+w.offsetHeight*.5){line++;wi=0;top=y}
            w.style.setProperty('--rd',(line*LINE+wi*WORD)+'ms');wi++}
          el.classList.add('in');
        }else{
          el.classList.add('in');
          const done=ev=>{if(ev.target!==el||ev.propertyName!=='opacity')return;el.removeEventListener('transitionend',done);el.classList.remove('rv','in');el.style.removeProperty('--rd')};
          el.addEventListener('transitionend',done)}
      }
      rvQ=[]},16)
  },{rootMargin:'0px 0px -8% 0px',threshold:.05});
  for(const el of set){
    if(el.matches('h1,h2,h3,h4,p')&&el.textContent.trim()){splitW(el);el.classList.add('rvt')}else el.classList.add('rv');
    rvIO.observe(el)}
}
// wrap every word in <span class="w"> (keeps links, bold and icons in place)
function splitW(node){
  for(const c of [...node.childNodes]){
    if(c.nodeType===3){const parts=c.textContent.split(/(\s+)/);if(parts.length===1&&!parts[0])continue;
      const f=document.createDocumentFragment();
      for(const s of parts){if(!s)continue;if(/^\s+$/.test(s))f.append(s);else{const w=document.createElement('span');w.className='w';w.textContent=s;f.append(w)}}
      c.replaceWith(f)}
    else if(c.nodeType===1){if(/^(svg|img)$/i.test(c.tagName))c.classList.add('w');else if(c.tagName!=='BR')splitW(c)}
  }
}

/* ---------- chat: text, voice messages and speak-to-type ---------- */
let typing={},stt=false,sttR=null,rec=null,recS=0,recMR=null,recStream=null,recChunks=[],recTimer=0,draft='';
const SR=window.SpeechRecognition||window.webkitSpeechRecognition||null;
function rerenderChat(){if(route==='doubts'){const y=scrollY;render(true);scrollTo(0,y)}}
// the doubt is saved in the shared store; the ustad answers from the admin panel
function sendMsg(x){const id=S.ustad,m=Object.assign({me:true,at:ST.time()},x);
  if(!ST.me())return;
  ST.update(d=>{const c=d.chats[d.me]=d.chats[d.me]||{};(c[id]=c[id]||[]).push(m)})}
async function startRec(){
  if(!navigator.mediaDevices?.getUserMedia||!window.MediaRecorder){toast('Voice messages do not work in this browser. You can type your doubt.');return}
  let st;try{st=await navigator.mediaDevices.getUserMedia({audio:true})}catch(e){toast('We could not use your microphone. Allow it in your browser, or type your doubt.');return}
  if(route!=='doubts'){st.getTracks().forEach(t=>t.stop());return}
  recStream=st;recChunks=[];try{recMR=new MediaRecorder(st)}catch(e){st.getTracks().forEach(t=>t.stop());toast('Voice messages do not work in this browser. You can type your doubt.');return}
  recMR.ondataavailable=e=>{if(e.data&&e.data.size)recChunks.push(e.data)};recMR.start();
  rec=Date.now();recS=0;rerenderChat();clearInterval(recTimer);
  recTimer=setInterval(()=>{recS=Math.floor((Date.now()-rec)/1000);const r=$('#rt');if(r)r.textContent=fmt(recS);if(recS>=120)finishRec(true)},250)}
function finishRec(send){if(!recMR)return;const mr=recMR,st=recStream,chunks=recChunks,secs=Math.max(1,Math.round((Date.now()-rec)/1000));
  clearInterval(recTimer);recMR=null;recStream=null;rec=null;
  mr.onstop=async()=>{st.getTracks().forEach(t=>t.stop());if(!send)return;
    try{const src=await ST.media.put(new Blob(chunks,{type:mr.mimeType||'audio/webm'}));sendMsg({v:secs,audio:src})}
    catch(e){toast('The voice message could not be saved. Please try again.')}};
  try{mr.stop()}catch(e){}rerenderChat()}
function startStt(lang){if(!SR)return;const r=new SR();sttR=r;r.lang=lang||'ml-IN';r.interimResults=false;r.maxAlternatives=1;
  r.onresult=e=>{const t=[...e.results].map(x=>x[0].transcript).join(' ').trim();if(t)draft=(draft.trim()?draft.trim()+' ':'')+t};
  r.onerror=e=>{if(sttR!==r)return;
    if(e.error==='language-not-supported'&&r.lang!=='en-IN'){startStt('en-IN');return}
    sttR=null;stt=false;if(e.error!=='aborted')toast(e.error==='not-allowed'||e.error==='service-not-allowed'?'Allow the microphone to speak your doubt, or type it.':e.error==='no-speech'?'We did not hear anything. Tap and try again.':'Speak to type is not working right now. Please type your doubt.');rerenderChat()};
  r.onend=()=>{if(sttR!==r)return;sttR=null;stt=false;rerenderChat();const i=$('#msg');if(i){i.focus({preventScroll:true});i.setSelectionRange(i.value.length,i.value.length)}};
  try{r.start();stt=true;rerenderChat()}catch(e){sttR=null;stt=false;toast('Speak to type is not working right now. Please type your doubt.')}}
// voice bubbles play the recording
let VA=null,VAsrc='';
async function playVoice(src,btn){
  if(VA&&VAsrc===src&&!VA.paused){VA.pause();return}
  if(VA)VA.pause();const u=await ST.media.url(src).catch(()=>'');if(!u){toast('This voice message is no longer available.');return}
  VA=new Audio(u);VAsrc=src;const set=on=>$$(`[data-vplay="${CSS.escape(src)}"]`).forEach(b=>{b.innerHTML=on?ic(P.pause,2.4):PL();b.setAttribute('aria-label',on?'Pause voice message':'Play voice message')});
  VA.onplay=()=>set(true);VA.onpause=VA.onended=()=>set(false);VA.play().catch(()=>toast('This voice message could not be played.'))}

/* ---------- store changes (from this tab or the admin panel tab) ---------- */
const replies=ch=>Object.fromEntries(ids().map(k=>[k,(ch[k]||[]).filter(x=>!x.me).length]));
let seenN=new Set(notices().map(n=>n.id));
ST.subscribe((d,local)=>{if(local&&quiet)return;
  const was=S.stage,before=replies(S.chats);fromStore();
  const fresh=notices().filter(n=>!seenN.has(n.id));seenN=new Set(notices().map(n=>n.id));
  if(!local&&was!=='guest'&&signed()){
    const nr=new Set(fresh.filter(n=>n.kind==='reply').map(n=>n.subj));
    for(const id of ids()){const n=replies(S.chats)[id]-(before[id]||0);if(n<=0)continue;
      if(route==='doubts'&&S.ustad===id)continue;
      S.unread[id]=(S.unread[id]||0)+n;if(!nr.has(id))S.alerts.unshift({id,read:false,at:ST.time()});toast(`${ustadOf(id)} replied. Tap to open the chat.`,id)}
    const other=fresh.find(n=>!n.read&&n.kind!=='reply');
    if(other)toast(other.t);
    else{const rp=fresh.find(n=>!n.read&&n.kind==='reply'&&!(replies(S.chats)[n.subj]-(before[n.subj]||0)>0));if(rp)toast(rp.t,rp.subj)}
    if(was==='enrolled'&&S.stage==='signed')toast('Your course access has ended. Contact SUFFA if this is a mistake.');
    if(was==='signed'&&S.stage==='enrolled')toast('Your course is open now.')}
  // a lesson page keeps playing unless something it shows has changed
  if(route==='lesson'&&lessonSig()===lastSig){header(location.hash.slice(1));return}
  const f=document.activeElement&&document.activeElement.id==='msg',y=scrollY;render(true);scrollTo(0,y);
  if(route==='doubts'){const m=$('#msgs');if(m)m.scrollTop=m.scrollHeight}
  if(f){const i=$('#msg');if(i){i.focus({preventScroll:true});i.setSelectionRange(i.value.length,i.value.length)}}});

/* ---------- lesson player: real media, preview limit, saved progress ----------
   Guests on a free subject, and people not in the course on a paid subject's first lesson,
   can watch and move freely inside the preview; going past it opens the sign-in window. */
let M=null,LEN=0,pos=0,curL='',ptok=0,lastSave=0,fixing=false,resumeAt=0;
const lessonNow=()=>{const [r,a]=parse();return r==='lesson'?a:null};
const isPreview=()=>{const a=lessonNow();return !!a&&!open(a[0])};
function showPos(){const g=$('#prg'),k=$('#knob'),t=$('#trk');if(!g)return;const p=LEN?Math.min(100,pos/LEN*100)+'%':'0%';g.style.width=p;k.style.left=p;$('#tm').textContent=fmt(pos);
  t.setAttribute('aria-valuenow',Math.floor(pos));t.setAttribute('aria-valuemax',Math.floor(LEN));t.setAttribute('aria-valuetext',`${fmt(pos)} of ${fmt(LEN)}`)}
function setLen(v){LEN=v;const d=$('#dur');if(d)d.textContent=fmt(LEN);const lm=$('#lim');if(lm&&LEN)lm.style.left=Math.min(100,PREV()/LEN*100)+'%';showPos()}
function prep(){M=null;const p=$('#player');if(!p)return;p.querySelectorAll('#vid,#pl,.ctl').forEach(e=>e.remove());if(!$('#prep'))p.insertAdjacentHTML('beforeend',prepHTML(p.classList.contains('aud')));const sw=$('.spdw');if(sw)sw.remove()}
function plIcon(on){const b=$('#pl'),p=$('#player');if(p)p.classList.toggle('on',on);if(!b)return;b.innerHTML=on?ic(P.pause,2.4):PL();b.setAttribute('aria-label',on?'Pause':'Play')}
async function initPlayer(id,n){const l=lessonOf(id,n),el=$('#vid'),key=id+'-'+n,tok=++ptok;M=null;
  if(curL!==key){curL=key;pos=0;const e=signed()&&open(id)?progOf()[key]:null;resumeAt=e&&!(e.done&&e.pos>=(e.len||l.dur||0)-2)?e.pos||0:0}else resumeAt=pos;
  if(isPreview())resumeAt=Math.min(resumeAt,Math.max(0,PREV()-1));
  pos=resumeAt;LEN=l&&l.dur||0;setLen(LEN);
  if(!el||!l)return;
  let u='';try{u=await ST.media.url(l.media.src)}catch(e){u=''}
  if(tok!==ptok)return;if(!u){prep();return}
  M=el;fixing=false;el.playbackRate=S.rate;
  el.addEventListener('loadedmetadata',()=>{if(!isFinite(el.duration)){fixing=true;el.currentTime=1e101;return}setLen(el.duration);if(resumeAt)el.currentTime=resumeAt});
  el.addEventListener('durationchange',()=>{if(fixing&&isFinite(el.duration)&&el.duration>0){fixing=false;setLen(el.duration);el.currentTime=resumeAt}});
  el.addEventListener('timeupdate',()=>{if(fixing||M!==el)return;pos=el.currentTime;
    if(isPreview()&&pos>=PREV()){el.pause();el.currentTime=pos=PREV();showPos();previewEnded(id);return}
    showPos();if(Date.now()-lastSave>5000)saveProg()});
  el.addEventListener('play',()=>plIcon(true));
  el.addEventListener('pause',()=>{plIcon(false);saveProg()});
  el.addEventListener('ended',()=>{plIcon(false);pos=LEN;showPos();if(signed()&&open(id)){saveProg(true);setDoneBtn(true);toast('Well done. This lesson is marked as done.')}});
  el.addEventListener('error',()=>{if(M===el)prep()});
  el.addEventListener('ratechange',()=>{S.rate=el.playbackRate;const v=$('#spdv');if(v)v.textContent=S.rate+'×'});
  el.addEventListener('click',()=>{el.paused?play():el.pause()});
  el.src=u}
function stopPlayer(){if(!M)return;const el=M;saveProg();M=null;ptok++;try{el.pause();el.removeAttribute('src');el.load()}catch(e){}}
// progress: progress[me]['subj-n'] = { pos, done, len, at }
function saveProg(done){const me=ST.me();if(!curL||!me||(!M&&done==null))return;const key=curL,id=key.replace(/-\d+$/,'');if(!sub(id)||!open(id))return;lastSave=Date.now();
  qUpdate(d=>{const p=d.progress[me.id]=d.progress[me.id]||{},e=p[key]=p[key]||{pos:0,done:false};e.pos=Math.floor(pos);if(LEN&&isFinite(LEN))e.len=Math.round(LEN);e.at=Date.now();if(done!=null)e.done=done})}
function setDoneBtn(on){const b=$('#doneb');if(!b)return;b.className='btn '+(on?'p':'o');b.innerHTML=`${ic(P.check,2)} ${on?'Done':'Mark done'}`}
function play(){const a=lessonNow();if(!a||!M)return;
  if(isPreview()&&pos>=PREV()-.3){previewEnded(a[0]);return}                 // preview already used: ask again
  if(LEN&&pos>=LEN-.2)M.currentTime=0;M.play().catch(()=>{})}
function seek(t){const a=lessonNow();if(!a||!M)return;t=Math.max(0,Math.min(LEN||0,t));
  if(isPreview()&&t>PREV()){M.pause();M.currentTime=pos=PREV();showPos();previewEnded(a[0]);return}
  M.currentTime=pos=t;showPos()}
addEventListener('pagehide',()=>saveProg());
// drag the bar with mouse or finger; arrow keys move 10 s
let drag=false;const atX=(e,t)=>{const r=t.getBoundingClientRect();return (e.clientX-r.left)/r.width*LEN};
document.addEventListener('pointerdown',e=>{const t=e.target.closest('#trk');if(!t)return;drag=true;try{t.setPointerCapture(e.pointerId)}catch(x){}seek(atX(e,t))});
document.addEventListener('pointermove',e=>{if(!drag)return;const t=$('#trk');if(!t||$('#mdl')){drag=false;return}seek(atX(e,t))});
document.addEventListener('pointerup',()=>{drag=false});
document.addEventListener('keydown',e=>{if(e.target.id!=='trk')return;if(e.key==='ArrowRight'){e.preventDefault();seek(pos+10)}if(e.key==='ArrowLeft'){e.preventDefault();seek(pos-10)}if(e.key===' '||e.key==='Enter'){e.preventDefault();M&&(M.paused?play():M.pause())}});

/* ---------- free preview ended: ask to sign in (or join the course) in a window in the middle ---------- */
function previewEnded(id){const c=sub(id),s=signed(),here=location.hash.slice(1),join=s||!c.free,pm=pvm(),len=LEN||PREV();
  // guest on a free course: sign in. Otherwise: join the course (a guest signs in first).
  const tag=join?(s?PROG()[S.prog].t:'Full course'):'Free for life';
  const h=join?'Join the course to keep watching':'Sign in to keep watching';
  const p=join?`Your ${pm} preview of ${esc(c.en)} has ended. One fee opens every lesson of all ${nw(ids().length)} subjects.`:`Your ${pm} preview has ended. Sign in with your phone number and watch every ${unitW(id)} of ${esc(c.en)}, free.`;
  const L=join?[`All ${nw(ids().length)} subjects in one fee`,`${totalPlanned()} classes with recognised asatid`,'Ask the ustad your doubts in a chat']:['Every lesson, free for life',`Carry on from ${fmt(PREV())}, where you stopped`,'Your progress saved on phone and computer'];
  const [btn,href]=!s?[join?'Sign in to join':'Sign in to continue','#signin']:['See the course','#programme-'+S.prog];
  $('#modal').innerHTML=`<div class="modal" id="mdl"><div class="pvx" role="dialog" aria-modal="true" aria-labelledby="pvh" aria-describedby="pvp">${pat}
    <button class="pvclose" data-delx aria-label="Close">${ic('M6 6l12 12M18 6 6 18',2)}</button>
    <div class="pvcv"><img src="img/${c.img}" alt=""><span class="pvpl">${PL()}</span><span class="pvbar"><i style="width:${Math.min(100,PREV()/len*100)}%"></i></span><span class="pvt">${fmt(PREV())} of ${fmt(len)} watched</span></div>
    <span class="pvtag">${ic(join?P.book:P.check,2)}${esc(tag)}</span>
    <h3 id="pvh">${h}</h3><p id="pvp">${p}</p>
    <ul class="pvl">${L.map(x=>`<li><span>${ic(P.check,2.4)}</span>${x}</li>`).join('')}</ul>
    <a class="pvgo" href="${href}" data-after="${here}">${btn}${ic(P.arrow,2.2)}</a>
    <button class="pvno" data-delx>Not now</button>
    <small class="pvsm">${s?'Fees and plans are on the course page.':'Takes less than a minute · only your phone number'}</small></div></div>`;
  const f=$('#mdl .pvgo');if(f)f.focus()}

/* ---------- receipt: a printable page built from the payment record ---------- */
function receiptDoc(p){const s=D().students.find(x=>x.id===p.sid)||{},pl=PLANS()[p.plan]||{},pr=PROG()[s.tr==='women'?'women':'men']||{},st={captured:'Paid',pending:'Pending',failed:'Failed',refund_requested:'Refund requested',refunded:'Refunded'}[p.st]||p.st;
  // TODO(lead): registered address and tax details of ADSA for receipts
  return `<div class="rc"><div class="rch"><img src="img/logo-t.png" alt="SUFFA Online Dars"><span><b>Receipt</b><small>${esc(SET().site||'SUFFA Online Dars')} · ADSA, Alathurpadi Dars, Kerala</small></span></div>
    <div class="rct">${[['Receipt for',s.n||'Student'],['Student ID',p.sid],['Course',pr.t||''],['Plan',pl.t||p.plan],['Paid with',p.m],['Date',p.d],['Reference',p.ref],['Status',st]].map(([a,b])=>`<div class="kv"><span>${a}</span><b>${esc(b)}</b></div>`).join('')}
    <div class="kv rtot"><span>Amount</span><b>${inr(p.amt)}</b></div></div>
    <p class="rcf">Payment confirmed by the payment provider. Keep this receipt for your records.</p></div>`}
function openReceipt(ref){const p=D().payments.find(x=>x.ref===ref);if(!p){toast('This receipt could not be found.');return}
  $('#modal').innerHTML=`<div class="modal" id="mdl"><div class="box rcpt" role="dialog" aria-modal="true" aria-label="Receipt ${esc(ref)}">${receiptDoc(p)}<div class="ctas"><button class="btn p" data-print="${esc(ref)}">${ic(P.receipt)} Print or save as PDF</button><button class="btn o" data-delx>Close</button></div></div></div>`}
function printReceipt(ref){const p=D().payments.find(x=>x.ref===ref);if(!p)return;const old=$('#rcfr');if(old)old.remove();
  const f=document.createElement('iframe');f.id='rcfr';f.title='Receipt';f.style.cssText='position:fixed;width:0;height:0;border:0;opacity:0';document.body.append(f);
  const css='body{font:15px/1.5 Inter,Arial,sans-serif;color:#0B1F4B;margin:40px}.rch{display:flex;gap:16px;align-items:center;border-bottom:2px solid #0859DF;padding-bottom:14px;margin-bottom:14px}.rch img{height:48px}.rch b{display:block;font-size:22px}.rch small{color:#56627a}.kv{display:flex;justify-content:space-between;gap:16px;padding:8px 0;border-bottom:1px solid #dfe6f2}.kv span{color:#56627a}.rtot b{font-size:20px}.rcf{margin-top:18px;color:#56627a;font-size:13px}';
  const doc=f.contentDocument;doc.open();doc.write(`<!DOCTYPE html><html><head><meta charset="utf-8"><title>Receipt ${esc(ref)}<\/title><base href="${esc(location.href.replace(/[^/]*$/,''))}"><style>${css}<\/style><\/head><body>${receiptDoc(p)}<\/body><\/html>`);doc.close();
  const go=()=>{try{f.contentWindow.focus();f.contentWindow.print()}catch(e){toast('Printing is not available here.')}};
  const im=doc.querySelector('img');if(im&&!im.complete){im.onload=im.onerror=go}else go()}

/* ---------- small windows ---------- */
function modalBox(label,inner){$('#modal').innerHTML=`<div class="modal" id="mdl"><div class="box" role="dialog" aria-modal="true" aria-label="${esc(label)}">${inner}</div></div>`;const f=$('#mdl input,#mdl button');if(f)f.focus()}
function editProfile(){const me=ST.me();if(!me)return;
  modalBox('Edit profile',`<form id="prof"><h3>Edit profile</h3><label class="field"><span>Full name</span><input class="inp" id="pfn" name="pfn" required value="${esc(me.n)}"></label><label class="field"><span>Place</span><input class="inp" id="pfp" name="pfp" value="${esc(me.pl||'')}"></label><div class="ctas"><button class="btn p" type="submit">Save</button><button class="btn o" type="button" data-delx>Cancel</button></div></form>`)}
function appSoon(){modalBox('The SUFFA app',`<h3>The SUFFA app is on its way</h3><p class="muted" style="margin-top:8px">It is not in the app stores yet. Everything works here on the website, and the same account will work in the app.</p><div class="ctas"><a class="btn p" href="#courses">Start learning</a><button class="btn o" data-delx>Close</button></div>`)}
// TODO(lead): add the Google Play and App Store links here when the apps are released

/* ---------- toast ---------- */
let tt;function toast(m,chat){const el=$('#toast');el.textContent=m;el.className='toast on'+(chat?' tlink':'');el.dataset.chat=chat||'';clearTimeout(tt);tt=setTimeout(()=>el.className='toast',chat?6000:3200)}
$('#toast').addEventListener('click',e=>{const c=e.currentTarget.dataset.chat;if(c){S.ustad=c;e.currentTarget.className='toast';if(location.hash==='#doubts'){openU(c);rerenderChat()}else{openU(c);location.hash='doubts'}}});
function openU(k){S.ustad=k;S.unread[k]=0;S.alerts.forEach(a=>{if(a.id===k)a.read=true});draft='';if(recMR)finishRec(false);rec=null;if(sttR)try{sttR.abort()}catch(e){}stt=false}

/* ---------- events ---------- */
const hd=$('#hd'),onS=()=>hd.classList.toggle('on',scrollY>20);addEventListener('scroll',onS,{passive:true});
$('#menu').addEventListener('click',()=>{const o=$('#links').classList.toggle('open');$('#menu').setAttribute('aria-expanded',o)});
document.addEventListener('click',e=>{const b=e.target.closest('a,button');
  if(!e.target.closest('#drop,#bell,#me'))$('#drop').classList.remove('open');
  if(!e.target.closest('.spdw')){const m=$('#spdm');if(m&&m.classList.contains('open')){m.classList.remove('open');$('#spdb').setAttribute('aria-expanded','false')}}
  if(b&&b.id==='mbtn'){const o=$('#more').classList.toggle('open');b.setAttribute('aria-expanded',o);return}   // ⋯ menu
  if(!e.target.closest('#more')||e.target.closest('#mdrop a'))closeMore();
  if(e.target.closest('#links a')){$('#links').classList.remove('open');$('#menu').setAttribute('aria-expanded','false')}
  if(e.target.classList.contains('modal')){$('#modal').innerHTML='';return}   // click outside the window closes it
  if(!b)return;const d=b.dataset;
  if(b.tagName==='A'&&b.closest('#modal'))$('#modal').innerHTML='';           // a link in the window closes it, then goes on
  if(b.id==='bell'||b.id==='me'){const dr=$('#drop'),k=b.id,on=dr.classList.contains('open')&&dr.dataset.k===k;dr.dataset.k=k;dr.innerHTML=dropHTML(k);dr.classList.toggle('open',!on);b.setAttribute('aria-expanded',!on);if(k==='bell'&&!on)readAll();return}
  if(b.classList.contains('store')){appSoon();return}
  if(d.plan)S.plan=d.plan;
  if(d.after)S.after=d.after;
  if(d.prog&&'go' in d){S.prog=d.prog;return}
  if(d.ustad){openU(d.ustad);if(location.hash==='#doubts'&&b.tagName!=='A'){e.preventDefault();rerenderChat();const p=$('#cpanel');if(p&&innerWidth<860)p.scrollIntoView({behavior:'smooth'})}else if(location.hash==='#doubts'){e.preventDefault();rerenderChat()}return}
  if(d.prog){S.prog=d.prog;render(true);return}
  if(d.method){S.method=d.method;render(true);return}
  if('google' in d){S.method='google';S.otpErr=false;location.hash='details';return}
  if('resend' in d){toast('A new code is on its way.');return}
  if(d.gender){S.gender=d.gender;$$('[data-gender]').forEach(x=>x.classList.toggle('on',x.dataset.gender===S.gender));return}
  if(d.rcpt){openReceipt(d.rcpt);return}
  if(d.print){printReceipt(d.print);return}
  if('editp' in d){editProfile();return}
  if(d.done){const on=!isDone(...d.done.split(/-(?=\d+$)/).map((x,i)=>i?+x:x));saveProg(on);setDoneBtn(on);toast(on?'Marked as done.':'Marked as not done.');return}
  if(b.id==='spdb'){const m=$('#spdm'),o=m.classList.toggle('open');b.setAttribute('aria-expanded',o);return}
  if(d.rate){const r=Number(d.rate);S.rate=r;if(M)M.playbackRate=r;$('#spdv').textContent=r+'×';$$('[data-rate]').forEach(x=>x.setAttribute('aria-checked',Number(x.dataset.rate)===r));$('#spdm').classList.remove('open');$('#spdb').setAttribute('aria-expanded','false');return}
  if(b.id==='notesb'){const n=$('#lnotes'),o=n.hidden;n.hidden=!o;b.setAttribute('aria-expanded',o);if(o)n.scrollIntoView({behavior:'smooth',block:'nearest'});return}
  if('out' in d){S.alerts=[];S.unread={};S.lastPay='';ST.update(x=>{x.me=''});toast('You are signed out.');location.hash='home';render();return}
  if('del' in d){modalBox('Delete your account',`<h3>Delete your account?</h3><p class="muted" style="margin-top:8px">Your account, progress and details are removed. Receipts are kept as the law requires. This cannot be undone.</p><div class="ctas"><button class="btn p" style="background:#C23B3B" data-delok>Delete account</button><button class="btn o" data-delx>Cancel</button></div>`);return}
  if('delx' in d){$('#modal').innerHTML='';return}
  if('delok' in d){$('#modal').innerHTML='';S.alerts=[];S.unread={};S.lastPay='';
    // account, progress and chats go; payment records stay, as receipts are kept by law
    ST.update(x=>{const id=x.me;x.students=x.students.filter(s=>s.id!==id);delete x.chats[id];delete x.progress[id];delete x.notices[id];x.me=''});toast('Your account was deleted.');location.hash='home';render();return}
  if(b.id==='pl'){if(M&&!M.paused)M.pause();else play();return}
  if(d.skip){seek(pos+Number(d.skip));return}
  if(d.vplay){playVoice(d.vplay,b);return}
  if('stt' in d){if(stt&&sttR){try{sttR.stop()}catch(x){}return}startStt('ml-IN');return}
  if(d.rec==='start'){startRec();return}
  if(d.rec==='x'){finishRec(false);return}
  if(d.rec==='send'){finishRec(true);return}
});
document.addEventListener('input',e=>{const g=e.target;
  if(g.id==='msg'){const had=!!draft.trim();draft=g.value;if(had!==!!draft.trim())$('#sbw').innerHTML=sendBtn();return}
  if(g.id==='ph')S.phone=g.value.replace(/[^\d ]/g,'');if(g.id==='em'||g.id==='email')S.email=g.value;if(g.id==='nm')S.fullName=g.value;if(g.id==='place')S.place=g.value;if(g.id==='di')S.district=g.value;
  if(/^o\d$/.test(g.id)){g.value=g.value.replace(/\D/g,'').slice(-1);if(g.value&&g.nextElementSibling)g.nextElementSibling.focus()}});
document.addEventListener('keydown',e=>{const g=e.target;if(e.key==='Backspace'&&/^o\d$/.test(g.id)&&!g.value&&g.previousElementSibling)g.previousElementSibling.focus();if(e.key==='Escape'){$('#drop').classList.remove('open');closeMore();$('#modal').innerHTML='';const m=$('#spdm');if(m)m.classList.remove('open')}});
document.addEventListener('change',e=>{const g=e.target;
  if(g.id==='agree'){S.agree=g.checked;$('#sendc').disabled=!g.checked}
  if(g.id==='cc')S.cc=g.value;if(g.id==='di')S.district=g.value;
  if(g.id==='st'){S.state=g.value;S.district='';$('#distf').innerHTML='<span>District</span>'+distField()}
  if(g.name==='plan'){S.plan=g.value;render(true)}if(g.name==='pay')S.pay=g.value});
document.addEventListener('submit',e=>{e.preventDefault();const f=e.target;
  if(f.id==='login'){if(!S.agree)return;S.otpErr=false;location.hash='verify';return}
  if(f.id==='otp'){const c=$$('.otp input').map(i=>i.value).join('');if(c.length<6){toast('Type all 6 digits of the code.');return}if(c==='000000'){S.otpErr=true;render(true);return}S.otpErr=false;location.hash='details';return}
  if(f.id==='setup'){const nm=(S.fullName||'').trim();if(!nm){toast('Add your name to continue.');return}if(!S.gender){toast('Choose gender to continue.');return}
    S.fullName=nm;S.name=nm.split(/\s+/)[0];S.prog=S.gender==='Female'?'women':'men';ensureMe();const a=S.after;S.after='';toast('Signed in. Welcome to SUFFA.');location.hash=a||'my';return}
  if(f.id==='payf'){if(S.paying)return;S.paying=true;const b=$('#paybtn');if(b){b.disabled=true;b.innerHTML='<span class="spin" aria-hidden="true"></span> Processing payment…'}
    setTimeout(()=>{S.paying=false;markPaid();location.hash='payment'},1500);return}
  if(f.id==='chatf'){const v=draft.trim();if(!v)return;draft='';if(sttR)try{sttR.abort()}catch(x){}stt=false;sendMsg({t:v});rerenderChat();const i=$('#msg');if(i)i.focus({preventScroll:true});return}
  if(f.id==='fb'){const t=($('#fbm').value||'').trim();if(!t){toast('Write your message first.');return}const me=ST.me(),nm=me?me.n:(($('#fbn')||{}).value||'').trim()||'Guest';
    ST.update(d=>{(d.feedback=d.feedback||[]).unshift({id:ST.nextId('f'),sid:me?me.id:'',name:nm,t,at:`${ST.day()} · ${ST.time()}`,st:'new'})});
    toast('Thank you. Your message reached the SUFFA team.');return}
  if(f.id==='prof'){const n=$('#pfn').value.trim(),pl=$('#pfp').value.trim();if(!n){toast('Add your name.');return}
    $('#modal').innerHTML='';ST.update(d=>{const s=d.students.find(x=>x.id===d.me);if(s){s.n=n;s.pl=pl}});toast('Your profile is saved.');return}});

render();
}
