{
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)];
const ic=(d,w=1.8)=>`<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${d}"/></svg>`;
const P={check:'m5 12.5 4.5 4.5L19 7',book:'M4 5.5C4 4.7 4.7 4 5.5 4H11v16H5.5A1.5 1.5 0 0 1 4 18.5zM20 5.5c0-.8-.7-1.5-1.5-1.5H13v16h5.5c.8 0 1.5-.7 1.5-1.5z',
  play:'M8 5v14l11-7z',audio:'M4 14v-2a8 8 0 0 1 16 0v2M4 14h3v6H4zM17 14h3v6h-3z',phone:'M8 3h8a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1zM11 18h2',
  cap:'M2 9.5 12 5l10 4.5-10 4.5zM6 11.3V16c0 1.4 2.7 3 6 3s6-1.6 6-3v-4.7M22 9.5v5',card:'M3 6h18v12H3zM3 10h18M7 15h4',chat:'M21 11.5a8.5 8.5 0 0 1-12.4 7.6L3 20.5l1.4-5A8.5 8.5 0 1 1 21 11.5zM9 10h6M9 13.5h4',
  user:'M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM5 20a7 7 0 0 1 14 0',wv:'M4 10v4M8 7v10M12 4v16M16 8v8M20 11v2',mic:'M12 3a3 3 0 0 1 3 3v6a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3zM5 11a7 7 0 0 0 14 0M12 18v3',
  bell:'M6 16V11a6 6 0 0 1 12 0v5l2 2H4zM10 20a2 2 0 0 0 4 0',globe:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c2.5 2.5 3.5 5.5 3.5 9s-1 6.5-3.5 9c-2.5-2.5-3.5-5.5-3.5-9s1-6.5 3.5-9z',
  shield:'M12 3 4 6v6c0 4.5 3.4 8 8 9 4.6-1 8-4.5 8-9V6z',star:'M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z',plus:'M12 5v14M5 12h14',clock:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zm0 4v5l3 2',
  arrow:'M5 12h14M13 6l6 6-6 6',lock:'M6 11h12v10H6zM8.5 11V7.5a3.5 3.5 0 0 1 7 0V11',home:'M4 11 12 4l8 7v9h-5v-6H9v6H4z',out:'M15 4h4v16h-4M10 8l-4 4 4 4M6 12h11',
  receipt:'M6 3h12v18l-3-2-3 2-3-2-3 2zM9 8h6M9 12h6',send:'M4 12 20 4l-4.5 16-4-6.5zM11.5 13.5 20 4',trash:'M4 7h16M9 7V4h6v3M6 7l1 14h10l1-14',
  notes:'M6 3h9l4 4v14H6zM14 3v5h5M9 13h7M9 17h5',help:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM9.5 9a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6v.6M12 17h.01',info:'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM12 11v5M12 8h.01',
  pause:'M8 5v14M16 5v14',x:'M6 6l12 12M18 6 6 18',chev:'m9 6 6 6-6 6',cal:'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4'};
const PL=s=>`<svg class="ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 5v14l11-7z" fill="currentColor"/></svg>`;
const esc=x=>String(x??'').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
const pad=n=>String(n).padStart(2,'0');

/* ---------- sample data (frontend only) ---------- */
const COL={fiqh:'#0859DF',tasawwuf:'#178A63',tahseen:'#0E7490',qasas:'#6D4AE0'};
const C={
  fiqh:{en:'Fiqh',ml:'ഫിഖ്ഹ്',img:'cov-fiqh.jpg',kind:'Video class',day:'Monday',free:false,done:6,unit:'Lesson',about:'Weekly recorded classes on the Fiqh kitab, with a live session for questions.'},
  tasawwuf:{en:'Tasawwuf',ml:'തസവ്വുഫ്',img:'cov-tasawwuf.jpg',kind:'Video class',day:'Wednesday',free:false,done:5,unit:'Lesson',about:'Weekly recorded classes on the Tasawwuf kitab, with a live session for questions.'},
  tahseen:{en:'Tahseen al-Qira’ah',ml:'തഹ്സീനുൽ ഖിറാഅ',img:'cov-tahseen.jpg',kind:'Video',day:'Saturday',free:true,done:8,unit:'Lesson',about:'Learn to read the Qur’an well, one short lesson at a time.'},
  qasas:{en:'Qasas al-Nabiyyin',ml:'ഖസസുന്നബിയ്യീൻ',img:'cov-qasas.jpg',kind:'Audio book',day:'Friday',free:true,audio:true,done:3,unit:'Part',about:'Listen to the stories of the prophets, part by part.'}};
const IDS=['fiqh','tasawwuf','tahseen','qasas'],FREE=['tahseen','qasas'],N=30,LEN=1500,PREV=180;
const PROG={men:{t:'Men’s course',d:'1 year',cls:''},women:{t:'Women’s course',d:'2 years · private to women students and permitted staff',cls:'wm'}};
const PLANS={'3':{t:'Every 3 months',p:50000,reg:50000,k:4},'6':{t:'Every 6 months',p:89900,reg:100000,k:2,best:1},'12':{t:'Full year',p:169900,reg:200000,k:1}}; /* paise, sample */
const inr=p=>'₹'+(p/100).toLocaleString('en-IN');
const STATES=['Andhra Pradesh','Arunachal Pradesh','Assam','Bihar','Chhattisgarh','Goa','Gujarat','Haryana','Himachal Pradesh','Jharkhand','Karnataka','Kerala','Madhya Pradesh','Maharashtra','Manipur','Meghalaya','Mizoram','Nagaland','Odisha','Punjab','Rajasthan','Sikkim','Tamil Nadu','Telangana','Tripura','Uttar Pradesh','Uttarakhand','West Bengal','Andaman and Nicobar Islands','Chandigarh','Dadra and Nagar Haveli and Daman and Diu','Delhi','Jammu and Kashmir','Ladakh','Lakshadweep','Puducherry'];
const KERALA=['Thiruvananthapuram','Kollam','Pathanamthitta','Alappuzha','Kottayam','Idukki','Ernakulam','Thrissur','Palakkad','Malappuram','Kozhikode','Wayanad','Kannur','Kasaragod'];
const POLICY="__POLICY__";

/* ---------- state ---------- */
const hot=window.claude?.hot;
const S=Object.assign({stage:'guest',name:'Ahmed',prog:'men',plan:'6',method:'wa',cc:'+91',phone:'',email:'',agree:false,gender:'',place:'',state:'Kerala',district:'',
  pay:'upi',payRes:'ok',after:'',chats:{},unread:{},alerts:[],otpErr:false,doneMark:{},ustad:'fiqh'},hot?.data||{});
hot?.snapshot(()=>S);
let playing=false,pos=0,typing={},stt=false,rec=null,recS=0,draft='',timer;
const signed=()=>S.stage!=='guest',enr=()=>S.stage==='enrolled';
const open=(id,n)=>C[id].free?signed():enr();

/* ---------- helpers ---------- */
const pat='<svg class="pat" aria-hidden="true"><rect width="100%" height="100%" fill="url(#star)"/></svg>';
const wave='<svg class="wv" viewBox="0 0 1440 90" preserveAspectRatio="none" aria-hidden="true"><path d="M0 30C240 80 480 0 760 36S1200 80 1440 20V90H0Z" fill="url(#wg)" opacity=".35"/><path d="M0 54C260 92 520 20 800 54S1220 86 1440 46V90H0Z" style="fill:var(--bg)"/></svg>';
const crumb=a=>`<nav class="crumb" aria-label="Breadcrumb"><a href="#home">Home</a>${a.map(([t,h])=>`<span>›</span>${h?`<a href="#${h}">${t}</a>`:`<span>${t}</span>`}`).join('')}</nav>`;
const hero=(t,sub,cr=[],side='',x='')=>`<section class="ph">${pat}<div class="wrap ${side?'phg':''}"><div>${crumb(cr)}<h1>${t}</h1>${sub?`<p>${sub}</p>`:''}${x}</div>${side}</div>${wave}</section>`;
const note=t=>`<p class="note">${ic(P.info)}${t}</p>`;
const lessonHref=(id,n)=>`#lesson-${id}-${n}`;
const lessonRow=(id,n,cur)=>{const c=C[id],o=open(id,n),pv=!o&&n===1,dn=o&&(n<=c.done||S.doneMark[id+n]);
  return `<a class="les${cur?' on':''}" href="${o||pv?lessonHref(id,n):signed()?'#programme-'+S.prog:'#signin'}"><span class="th"><img src="img/${c.img}" alt=""><b>${pad(n)}</b></span><span class="t"><b>${c.unit} ${pad(n)}</b><small>${pv?(c.audio?'Listen to a 3 minute preview':'Watch a 3 minute preview'):c.audio?'Audio · 25 min':'Video · 25 min'}</small></span>${dn?`<span class="ls ok">${ic(P.check,2)} Done</span>`:o?`<span class="ls">Open</span>`:pv?'<span class="ls">Preview</span>':`<span class="ls lk">${ic(P.lock)}</span>`}</a>`};
const subjTile=id=>`<a class="mc" href="#course-${id}"><span class="cv"><img src="img/${C[id].img}" alt="">${signed()&&(C[id].free||enr())?`<span class="pg"><i style="width:${C[id].done/N*100}%"></i></span>`:''}<span class="tg" style="background:${C[id].free?'#48C099;color:#03231a':COL[id]}">${C[id].free?(enr()?'INCLUDED':'FREE'):enr()?'ENROLLED':'IN THE COURSE'}</span></span><div class="b"><b>${C[id].en}</b><small>${C[id].kind} · ${C[id].day}${signed()&&(C[id].free||enr())?` · ${C[id].done} of ${N} done`:''}</small></div></a>`;
const uav=(id,s=46)=>`<span class="uav" style="background:${COL[id]};width:${s}px;height:${s}px">${ic(P.user)}</span>`;
const need=(to,ok)=>{if(ok)return false;S.after=to;location.hash='signin';return true};

/* ---------- pages ---------- */
const V={
home(){return $('#tHome').innerHTML},

courses(){return hero('Courses','Two courses free for everyone, and one full course with every subject included.',[['Courses']])+`
<section class="sec"><div class="wrap">
  <h2>Free for everyone</h2><p class="lead" style="margin-bottom:24px">Guests watch the first 3 minutes. Sign in to keep learning, free for life.</p>
  <div class="grid2">${FREE.map(id=>`<a class="fc" href="#course-${id}"><div class="cv"><img src="img/${C[id].img}" alt=""><span class="tag">${enr()?'INCLUDED':'FREE'}</span><span class="kd">${ic(C[id].audio?P.audio:P.play)}${C[id].kind}</span></div><div class="bd"><h3 style="font-size:22px">${C[id].en}</h3><span class="ml" lang="ml">${C[id].ml}</span><p class="muted">${C[id].about}</p><div class="row"><span>${N} ${C[id].audio?'audio parts':'video lessons'}</span><span class="btn p">Open course</span></div></div></a>`).join('')}</div>
</div></section>
<section class="sec" style="padding-top:0"><div class="wrap">
  <h2>The full dars course</h2><p class="lead" style="margin-bottom:24px">Choose the Men’s or the Women’s course. All four subjects are included for one fee.</p>
  <div class="pgrid">${Object.entries(PROG).map(([k,p])=>`<a class="pc ${p.cls}" href="#programme-${k}">${pat}<span class="ci">${ic(P.cap)}</span><h3 style="font-size:24px">${p.t}</h3><p>${p.d}</p><span class="subj">${IDS.map(id=>`<i>${C[id].en}</i>`).join('')}</span><span class="btn w">See the course ${ic(P.arrow,2)}</span></a>`).join('')}</div>
  <div class="box" style="margin-top:24px;overflow-x:auto"><table class="cmpt"><thead><tr><th></th><th>Free courses</th><th>Full course</th></tr></thead><tbody>
  ${[['Tahseen and Qasas','Free for life','Included'],['Fiqh and Tasawwuf','3 minute preview','Included'],['Live classes','—','Every week'],['Ask your ustad','—','Chat with 4 ustads'],['Fee','Free','One fee, plans below']].map(r=>`<tr><td><b>${r[0]}</b></td><td class="muted">${r[1]}</td><td>${r[2]}</td></tr>`).join('')}</tbody></table></div>
</div></section>`},

course(id){const c=C[id];if(!c)return V.nf();
  const next=Math.min(N,c.done+1),o=open(id,next);
  const cta=o?`<a class="btn w" href="${lessonHref(id,signed()?next:1)}">${PL()} ${signed()&&c.done?`Continue ${c.unit.toLowerCase()} ${pad(next)}`:'Start '+c.unit.toLowerCase()+' 01'}</a>`
    :c.free?`<a class="btn w" href="${lessonHref(id,1)}">${PL()} Watch 3 min free</a><a class="btn g" href="#signin">Sign in to continue</a>`
    :`<a class="btn w" href="${lessonHref(id,1)}">${PL()} Watch 3 min preview</a><a class="btn g" href="#programme-${S.prog}">Join the course</a>`;
  return hero(c.en,c.about,[['Courses','courses'],[c.en]],`<img class="cvr" src="img/${c.img}" alt="">`,`<span class="chips"><span>${ic(c.audio?P.audio:P.play)}${c.kind}</span><span>${ic(P.book)}${N} ${c.unit.toLowerCase()}s</span><span>${ic(P.cal)}${c.day}s</span><span>${ic(P.check,2)}${c.free?'Free for life':enr()?'Enrolled':'In the full course'}</span></span><div class="ctas">${cta}</div>`)+`
<section class="sec"><div class="wrap split">
  <div><h2>${c.audio?'Parts':'Lessons'}</h2><p class="lead" style="margin-bottom:20px">${signed()&&(c.free||enr())?`${c.done} of ${N} done. Pick up where you left off.`:c.free?'Sign in to open every lesson, free.':'Lesson 01 has a free 3 minute preview. Join the course to open them all.'}</p>
  <div class="lessons">${Array.from({length:N},(_,i)=>lessonRow(id,i+1)).join('')}</div></div>
  <aside class="side"><div class="box"><h3>${c.en}</h3><p class="muted" lang="ml" style="margin-top:2px">${c.ml}</p>
    <div style="margin-top:12px">${[['Format',c.kind],['New class','Every '+c.day],['Length','About 25 minutes'],['Taught by','An approved ustad'],['Access',c.free?'Free for life':'Men’s or Women’s course']].map(([a,b])=>`<div class="kv"><span>${a}</span><b>${b}</b></div>`).join('')}</div>
    ${enr()?`<a class="btn o full" href="#doubts" data-ustad="${id}">${ic(P.chat)} Ask the ustad for ${c.en}</a>`:c.free?'':`<a class="btn p full" href="#programme-${S.prog}">Join the course</a>`}</div>
    ${note('Kitab notes and the lesson list come from the academic team.')}</aside>
</div></section>`},

programme(k){const p=PROG[k];if(!p)return V.nf();
  return hero(p.t,`${p.d}. Fiqh, Tasawwuf, Tahseen al-Qira’ah and Qasas al-Nabiyyin, all included for one fee.`,[['Courses','courses'],[p.t]],'',`<span class="chips"><span>${ic(P.check,2)}All 4 subjects included</span><span>${ic(P.book)}120 classes</span><span>${ic(P.cal)}Classes begin 1 Ramadan 1448 · about 8 Feb 2027</span></span><div class="ctas">${enr()&&S.prog===k?`<a class="btn w" href="#my">Go to my classes</a>`:`<a class="btn w" href="#checkout" data-plan="6">Join the ${p.t}</a><a class="btn g" href="#fees">See fees</a>`}</div>`)+`
<section class="sec"><div class="wrap">
  <h2>Subjects in this course</h2><p class="lead" style="margin-bottom:24px">Every subject is included. There is nothing extra to choose or pay for.</p>
  <div class="cg4">${IDS.map(subjTile).join('')}</div>
</div></section>
<section class="sec" style="padding-top:0"><div class="wrap split">
  <div class="box"><h2 style="font-size:28px">What you get</h2><div class="feat">${[[P.play,'Weekly recorded classes','Watch at any time, as often as you like.'],[P.cal,'Live sessions','Join live and ask in person, or watch the recording.'],[P.chat,'Chat with 4 ustads','One ustad for each subject answers your doubts.'],[P.receipt,'Progress and receipts','Track every class and find every receipt in one place.']].map(([i,b,s])=>`<div><i>${ic(i)}</i><span><b>${b}</b><span>${s}</span></span></div>`).join('')}</div></div>
  <aside class="side"><div class="box"><h3>Fees</h3>${Object.entries(PLANS).map(([n,x])=>`<div class="kv"><span>${x.t}</span><b>${inr(x.p)}</b></div>`).join('')}<a class="btn p full" href="#checkout" data-plan="6">Choose a plan</a>${note('Sample prices. SUFFA confirms the final fees.')}</div>
  ${k==='women'?`<div class="box">${ic(P.shield)}<p style="margin-top:8px"><b>A private course.</b> <span class="muted">Classes, students and doubts in the Women’s course are visible only to women students and permitted staff.</span></p></div>`:''}</aside>
</div></section>`},

fees(){return hero('Fees','One fee covers the whole course: all four subjects, live classes and doubts.',[['Fees']])+`
<section class="sec"><div class="wrap">
  <div class="seg" style="max-width:420px;margin-bottom:28px">${Object.entries(PROG).map(([k,p])=>`<button data-prog="${k}" class="${S.prog===k?'on':''}">${p.t}</button>`).join('')}</div>
  <div class="plans">${Object.entries(PLANS).map(([n,x])=>`<div class="plan${x.best?' best':''}">${x.best?'<span class="bdg">Most chosen</span>':''}<h3>${x.t}</h3><div class="pr">${inr(x.p)} <small>${x.k>1?`× ${x.k} in a year`:'once'}</small></div>${x.reg>x.p?`<span><s>${inr(x.reg)}</s> <span class="sv">Save ${inr(x.reg-x.p)}</span></span>`:'<span class="muted" style="font-size:15px">Pay as you go</span>'}<ul>${['All 4 subjects','Live classes and doubts','Receipts in your account'].map(y=>`<li>${ic(P.check,2)}${y}</li>`).join('')}</ul><a class="btn ${x.best?'p':'o'}" href="#checkout" data-plan="${n}">Choose this plan</a></div>`).join('')}</div>
  ${note('Sample prices for this prototype. SUFFA confirms the final fees.')}
  <div class="cards3" style="margin-top:40px">${[[P.card,'Pay your way','UPI, debit or credit card, or net banking.'],[P.receipt,'A receipt every time','Each payment adds a PDF receipt to your account.'],[P.bell,'Reminders before renewal','We remind you 5 days before the next payment is due.']].map(([i,b,s])=>`<div class="box"><span class="ri" style="display:grid;place-items:center;width:44px;height:44px;border-radius:14px;background:var(--tb);color:var(--blue-t)">${ic(i)}</span><h3 style="margin-top:14px">${b}</h3><p class="muted" style="margin-top:4px">${s}</p></div>`).join('')}</div>
</div></section>`},

checkout(){if(need('checkout',signed()))return '';if(enr())return hero('You are already enrolled','Your course is active.',[['Fees','fees'],['Checkout']],'',`<div class="ctas"><a class="btn w" href="#my">Go to my classes</a></div>`);
  const x=PLANS[S.plan],p=PROG[S.prog];
  return hero('Checkout','Check your plan and choose how to pay.',[['Fees','fees'],['Checkout']])+`
<section class="sec"><div class="wrap split"><form class="box" id="payf">
  <h2 style="font-size:26px">Your plan</h2>
  <div class="seg" style="margin-top:14px">${Object.entries(PROG).map(([k,q])=>`<button type="button" data-prog="${k}" class="${S.prog===k?'on':''}">${q.t}</button>`).join('')}</div>
  <div class="opts">${Object.entries(PLANS).map(([n,y])=>`<label class="opt"><input type="radio" name="plan" id="plan-${n}" value="${n}" ${S.plan===n?'checked':''}><span class="t"><b>${y.t}</b><small>${y.k>1?`${y.k} payments in a year`:'One payment for the year'}${y.reg>y.p?` · save ${inr(y.reg-y.p)}`:''}</small></span><b class="pr">${inr(y.p)}</b></label>`).join('')}</div>
  <h2 style="font-size:26px;margin-top:32px">Pay with</h2>
  <div class="opts">${[['upi','UPI','Google Pay, PhonePe, Paytm or any UPI app'],['card','Debit or credit card','Visa, Mastercard, RuPay'],['nb','Net banking','All major Indian banks']].map(([k,t,s])=>`<label class="opt"><input type="radio" name="pay" id="pay-${k}" value="${k}" ${S.pay===k?'checked':''}><span class="t"><b>${t}</b><small>${s}</small></span></label>`).join('')}</div>
  <label class="field"><span>Email for receipts (optional)</span><input class="inp" id="email" name="email" type="email" value="${esc(S.email)}" placeholder="you@example.com"></label>
  <button class="btn p full" type="submit">Pay ${inr(x.p)} securely</button>
  ${note('Demo: no money is taken. The real payment status comes from the payment provider, not from this page.')}
</form>
<aside class="side"><div class="box"><h3>Summary</h3>
  ${[['Course',p.t],['Subjects','All 4 included'],['Plan',x.t],['Starts','1 Ramadan 1448 · about 8 Feb 2027']].map(([a,b])=>`<div class="kv"><span>${a}</span><b>${b}</b></div>`).join('')}
  ${x.reg>x.p?`<div class="kv"><span>Discount</span><b style="color:var(--green-t)">− ${inr(x.reg-x.p)}</b></div>`:''}
  <div class="kv"><span>Pay today</span><b class="big">${inr(x.p)}</b></div></div>
  <div class="box"><b>Paying for someone else?</b><p class="muted" style="margin-top:4px;font-size:15px">Sign in with the student’s phone number, so the course opens on their account.</p></div></aside>
</div></section>`},

payment(){if(need('fees',signed()))return '';const r=S.payRes,x=PLANS[S.plan];
  const D={ok:['#178A63',P.check,'Payment received','Welcome to Batch 1448. Your course is open.'],pending:['#A86A00',P.clock,'Payment pending','Your bank has not confirmed yet. We will update you as soon as it does. Do not pay again.'],failed:['#C23B3B',P.x,'Payment failed','No money was taken. You can try again.']}[r];
  return hero('Payment','',[['Fees','fees'],['Payment']])+`<section class="sec"><div class="wrap"><div class="box res"><span class="ri" style="background:${D[0]}">${ic(D[1],2.2)}</span><h2 style="font-size:30px">${D[2]}</h2><p class="muted" style="margin-top:8px">${D[3]}</p>
  <div style="margin:20px 0;text-align:start">${[['Course',PROG[S.prog].t],['Plan',x.t],['Amount',inr(x.p)],['Reference','SUFFA-1448-0193']].map(([a,b])=>`<div class="kv"><span>${a}</span><b>${b}</b></div>`).join('')}</div>
  <div class="ctas" style="justify-content:center">${r==='ok'?`<a class="btn p" href="#my">Go to my classes</a><button class="btn o" data-t="Demo: the PDF receipt would open.">Download receipt</button>`:r==='failed'?`<a class="btn p" href="#checkout">Try again</a><a class="btn o" href="#help">Get help</a>`:`<a class="btn p" href="#my">Go to my account</a><button class="btn o" data-res="ok">Check again</button>`}</div>
  <p class="muted" style="margin-top:18px;font-size:14px">Demo result: <button class="lk" data-res="ok">received</button> · <button class="lk" data-res="pending">pending</button> · <button class="lk" data-res="failed">failed</button></p></div></div></section>`},

signin(){if(signed())return V.my();
  const m=S.method;
  return `<section class="ph" style="padding-bottom:140px">${pat}<div class="wrap">${crumb([['Sign in']])}<h1>Sign in to SUFFA</h1><p>Use your phone number or email. We send you a one-time code.</p></div>${wave}</section>
<section style="padding-bottom:72px"><div class="wrap"><div class="auth">
  <div class="art">${pat}<img src="img/icon.png" alt=""><h2>Your classes, on every device</h2><p>Progress, doubts and receipts stay with your account on the website and in the app.</p></div>
  <form class="fm" id="login"><div class="seg">${[['wa','WhatsApp'],['sms','SMS'],['email','Email']].map(([k,t])=>`<button type="button" data-method="${k}" class="${m===k?'on':''}">${t}</button>`).join('')}</div>
  ${m==='email'?`<label class="field"><span>Email</span><input class="inp" id="em" name="em" type="email" required placeholder="you@example.com" value="${esc(S.email)}"></label>`
  :`<label class="field"><span>${m==='wa'?'WhatsApp number':'Phone number'}</span><span class="prow"><select class="inp" id="cc" name="cc">${['+91','+971','+966','+974','+968','+965','+973','+44','+1'].map(c=>`<option ${S.cc===c?'selected':''}>${c}</option>`).join('')}</select><input class="inp" id="ph" name="ph" inputmode="tel" required placeholder="98765 43210" value="${esc(S.phone)}"></span></label>`}
  <label class="chk"><input type="checkbox" id="agree" name="agree" ${S.agree?'checked':''}><span>I agree to the <a class="lk" href="#privacy">Privacy Policy</a></span></label>
  <button class="btn p full" type="submit" id="sendc" ${S.agree?'':'disabled'}>Send code</button>
  <p class="alt">or</p><button type="button" class="btn o full" style="margin-top:14px" data-t="Demo: Google sign-in would open here.">Continue with Google</button>
  </form></div></div></section>`},

verify(){if(signed())return V.my();const to=S.method==='email'?S.email.replace(/^(.).*(@.*)$/,'$1•••$2'):`${S.cc} ••• ••${S.phone.replace(/\D/g,'').slice(-2)}`;
  return hero('Enter the code',`We sent a 6-digit code to ${esc(to)} on ${S.method==='wa'?'WhatsApp':S.method==='sms'?'SMS':'email'}.`,[['Sign in','signin'],['Verify']])+`
<section class="sec"><div class="wrap"><form class="box" id="otp" style="max-width:520px;margin-top:-100px;position:relative;z-index:2">
  <h3>Verification code</h3><div class="otp">${Array.from({length:6},(_,i)=>`<input id="o${i}" inputmode="numeric" maxlength="1" aria-label="Digit ${i+1}" autocomplete="one-time-code">`).join('')}</div>
  ${S.otpErr?'<p class="err">That code is not right. Check it and try again.</p>':''}
  <button class="btn p full" type="submit">Verify</button>
  <p class="muted" style="margin-top:14px;font-size:14px">Demo: any 6 digits work; 000000 shows the error. <a class="lk" href="#signin">Change number</a></p></form></div></section>`},

details(){if(signed())return V.my();
  return hero('A few quick questions','So we can open the right course for you.',[['Sign in','signin'],['Your details']])+`
<section class="sec"><div class="wrap"><form class="box" id="setup" style="max-width:640px;margin-top:-100px;position:relative;z-index:2">
  <label class="field"><span>Full name</span><input class="inp" id="nm" name="nm" required placeholder="Your name" value="${esc(S.name==='Ahmed'?'':S.name)}"></label>
  <div class="field"><span>Gender</span><div class="seg">${['Male','Female'].map(g=>`<button type="button" data-gender="${g}" class="${S.gender===g?'on':''}">${g}</button>`).join('')}</div></div>
  <label class="field"><span>Place</span><input class="inp" id="place" name="place" placeholder="Your town or village" value="${esc(S.place)}"></label>
  <label class="field"><span>State</span><select class="inp" id="st" name="st">${STATES.map(s=>`<option ${S.state===s?'selected':''}>${s}</option>`).join('')}</select></label>
  <label class="field" id="distf"><span>District</span>${distField()}</label>
  <button class="btn p full" type="submit">Continue</button></form></div></section>`},

my(){if(need('my',signed()))return '';const tot=enr()?IDS:FREE,done=tot.reduce((a,k)=>a+C[k].done,0),all=tot.length*N,cid=enr()?'fiqh':'tahseen',c=C[cid];
  return hero(`Assalamu alaikum, ${esc(S.name)}`,enr()?`${PROG[S.prog].t} · Year 1 · Batch 1448`:'Free account · Tahseen and Qasas are open',[['My classes']])+`
<section class="sec"><div class="wrap" style="margin-top:-60px;position:relative;z-index:2">
  <div class="stats">${[['Completed',done,`of ${all} classes`,done/all*100],['This week','2','classes watched'],['Next live class','Mon 21','Fiqh · 9:30 PM IST'],['Open doubts',Object.values(S.chats).filter(m=>m.length).length,'chats with your ustads']].map(([a,b,s,bar])=>`<div class="stat"><small>${a}</small><b>${b}</b><small>${s}</small>${bar!=null?`<span class="bar"><i style="width:${bar}%"></i></span>`:''}</div>`).join('')}</div>
  <h2 style="margin:40px 0 16px;font-size:28px">Continue</h2>
  <a class="contc" href="${lessonHref(cid,c.done+1)}"><span class="img"><img src="img/${c.img}" alt=""><b>${PL()}</b></span><span class="bd"><span>${c.en}</span><h3 style="font-size:24px">${c.unit} ${pad(c.done+1)}</h3><span>14 minutes left</span><span class="pbar"><i style="width:44%"></i></span><span class="btn w" style="align-self:flex-start">Continue the class</span></span></a>
  <h2 style="margin:40px 0 16px;font-size:28px">${enr()?'My subjects':'My free courses'}</h2>
  <div class="cg4">${(enr()?IDS:FREE).map(subjTile).join('')}</div>
  ${enr()?'':`<div class="joinb" style="margin-top:24px"><div><h3>Join the full course</h3><p class="muted">Add Fiqh and Tasawwuf, live classes and your ustads. Admissions are open.</p></div><a class="btn p" href="#programme-${S.prog}">See the ${PROG[S.prog].t}</a></div>`}
  <div class="cards3" style="margin-top:40px">${[['#doubts',P.chat,'Ask a doubt','Chat with the ustad for each subject'],['#timetable',P.cal,'Timetable','This week’s classes'],['#account',P.receipt,'Account','Profile, payments and receipts']].map(([h,i,b,s])=>`<a class="box" href="${h}" style="display:flex;gap:14px;align-items:center"><span style="display:grid;place-items:center;width:48px;height:48px;border-radius:14px;background:var(--tb);color:var(--blue-t);flex:none">${ic(i)}</span><span style="flex:1"><b style="display:block">${b}</b><span class="muted" style="font-size:14.5px">${s}</span></span>${ic(P.chev)}</a>`).join('')}</div>
  ${note('Sample progress for this prototype.')}
</div></section>`},

lesson(id,n){const c=C[id];if(!c||!(n>=1&&n<=N))return V.nf();const o=open(id,n),pv=!o&&n===1;
  if(!o&&!pv){setTimeout(()=>{location.hash=signed()?'programme-'+S.prog:'signin'},0);return ''}
  const lim=pv?PREV:LEN;
  return `<section class="ph" style="padding-bottom:70px">${pat}<div class="wrap">${crumb([['Courses','courses'],[c.en,'course-'+id],[`${c.unit} ${pad(n)}`]])}<h1 style="font-size:clamp(28px,3.6vw,40px)">${c.en} · ${c.unit} ${pad(n)}</h1></div>${wave}</section>
<section style="padding-bottom:72px"><div class="wrap split">
  <div><div class="player" id="player"><img src="img/${c.img}" alt="">${c.audio?'':'<span class="shade"></span>'}<span class="tg2">${pv?(c.audio?'3 minute preview':'3 minute preview'):c.audio?'Audio book':'Video'} · no video connected in this prototype</span>
    <button class="pl" id="pl" aria-label="Play">${PL()}</button>
    <div class="ctl"><span id="tm">0:00</span><span class="trk"><i id="prg" style="width:0"></i>${pv?`<span class="lim" style="left:${PREV/LEN*100}%"></span>`:''}</span><span>25:00</span></div></div>
    <div id="gate">${pv?`<div class="gate"><span><b>${signed()?'This is a 3 minute preview':'Enjoying the lesson?'}</b><span class="muted">${c.free?'Sign in to keep watching, free for life.':signed()?'Join the course to watch every lesson.':'Sign in, then join the course to watch every lesson.'}</span></span><a class="btn p" href="${signed()?'#programme-'+S.prog:'#signin'}" data-after="lesson-${id}-${n}">${signed()?'Join the course':'Sign in'}</a></div>`:''}</div>
    <div class="acts"><button class="btn o" data-t="Speeds: 0.75×, 1×, 1.25×, 1.5×, 2×">${ic(P.clock)} Speed 1×</button><button class="btn o" data-t="Kitab notes for each lesson come from the academic team.">${ic(P.notes)} Notes</button>${enr()?`<a class="btn o" href="#doubts" data-ustad="${id}">${ic(P.mic)} Ask a doubt</a>`:''}${o?`<button class="btn ${S.doneMark[id+n]||n<=c.done?'p':'o'}" data-done="${id},${n}">${ic(P.check,2)} ${S.doneMark[id+n]||n<=c.done?'Done':'Mark done'}</button>`:''}</div>
    <div class="ctas" style="margin-top:24px;justify-content:space-between">${n>1&&open(id,n-1)?`<a class="btn o" href="${lessonHref(id,n-1)}">← ${c.unit} ${pad(n-1)}</a>`:'<span></span>'}${n<N&&open(id,n+1)?`<a class="btn p" href="${lessonHref(id,n+1)}">${c.unit} ${pad(n+1)} →</a>`:''}</div></div>
  <aside class="side"><div class="box" style="padding:14px"><h3 style="margin:6px 6px 12px">${c.audio?'Parts':'Lessons'}</h3><div class="lessons" style="max-height:520px;overflow:auto">${Array.from({length:N},(_,i)=>lessonRow(id,i+1,i+1===n)).join('')}</div></div></aside>
</div></section>`},

doubts(){const head=hero('Ask a doubt','Choose the ustad for your subject and ask in a chat. The reply comes in the same chat.',[['Ask a doubt']]);
  if(!enr())return head+`<section class="sec"><div class="wrap"><div class="box empty" style="max-width:640px;margin:-100px auto 0;position:relative;z-index:2"><span class="ri">${ic(P.chat)}</span><h2 style="font-size:28px">Ask your ustad</h2><p class="muted" style="margin:8px auto 20px;max-width:46ch">${signed()?'Join the Men’s or Women’s course to chat with the ustad for each subject. Free lessons stay open.':'Sign in and join the course to chat with the ustad for each subject.'}</p><a class="btn p" href="${signed()?'#programme-'+S.prog:'#signin'}" data-after="doubts">${signed()?'See the course':'Sign in'}</a></div></div></section>`;
  const id=S.ustad,m=S.chats[id]||[];
  return head+`<section class="sec"><div class="wrap dlay" style="margin-top:-90px;position:relative;z-index:2">
  <div class="ulist">${IDS.map(k=>{const mm=S.chats[k]||[],l=mm[mm.length-1];return `<button class="uitem${k===id?' on':''}" data-ustad="${k}">${uav(k)}<span class="t"><b>Ustad for ${C[k].en}</b><small>${typing[k]?'Typing…':l?(l.v?'Voice message':esc(l.t)):'Available · tap to chat'}</small></span>${S.unread[k]?`<span class="ub">${S.unread[k]}</span>`:''}</button>`}).join('')}
    ${note('Sample ustads. Names and photos come from SUFFA.')}</div>
  <div class="cpanel" id="cpanel"><div class="chh">${uav(id,42)}<span><b>Ustad for ${C[id].en}</b><small>Available · replies in this chat</small></span></div>
    <div class="msgs" id="msgs"><p class="csys">Ask about a lesson in ${C[id].en}. Type, tap ${ic(P.wv)} to speak and see it as text, or tap ${ic(P.mic)} to send a voice message.</p>
    ${m.map((x,i)=>`<div class="bub ${x.me?'me':'th'}${x.v?' vo':''}">${x.v?`${PL()}<span class="wvs">${[8,14,20,11,18,22,9,16,12,19].map(h=>`<i style="height:${h}px"></i>`).join('')}</span><span>0:${pad(x.v)}</span>`:esc(x.t)}<small>${x.me?'':'<span class="smp">Sample reply</span> · '}${x.at}${x.me?' ✓':''}</small></div>`).join('')}
    ${typing[id]?'<div class="bub th typ" aria-label="Ustad is typing"><i></i><i></i><i></i></div>':''}</div>
    ${rec!==null?`<div class="cform"><button class="sb x" data-rec="x" aria-label="Delete recording">${ic(P.trash)}</button><span class="recb"><i class="dot"></i><b id="rt">0:${pad(recS)}</b><span class="wvs">${[8,14,20,11,18,22,9,16].map(h=>`<i style="height:${h}px"></i>`).join('')}</span></span><button class="sb" data-rec="send" aria-label="Send voice message">${ic(P.send)}</button></div>`
    :`<form class="cform" id="chatf"><span class="cin${stt?' lis':''}"><input id="msg" name="msg" autocomplete="off" aria-label="Your doubt" placeholder="${stt?'Listening… speak now':'Type your doubt'}" value="${esc(draft)}"><button type="button" class="rb" data-stt aria-label="Speak to type">${ic(P.wv)}</button></span><span id="sbw">${sendBtn()}</span></form>`}
  </div></div></section>`},

timetable(){const W=[['MON',21,'fiqh'],['WED',23,'tasawwuf'],['FRI',25,'qasas'],['SAT',26,'tahseen']];
  return hero('Timetable','New classes each week at 9:30 PM in India, 8:00 PM in the UAE. In your account, times follow your own time zone.',[['Timetable']])+`
<section class="sec"><div class="wrap split"><div><h2 style="font-size:28px;margin-bottom:16px">This week</h2><div class="tl">${W.map(([d,n,id])=>`<a class="tlr" href="#course-${id}"><span class="dc" style="background:${COL[id]}">${d}<b>${n}</b></span><span class="t"><b>${C[id].en}</b><small>9:30 PM IST · 8:00 PM UAE · ${C[id].kind}</small></span>${ic(P.chev)}</a>`).join('')}</div>
  ${note('Sample timetable. The real one comes from the academic team. Live join opens 15 minutes before.')}</div>
  <aside class="side"><div class="box"><h3>Class time around the world</h3>${[['India','9:30 PM'],['UAE, Oman','8:00 PM'],['Saudi Arabia, Qatar, Kuwait, Bahrain','7:00 PM'],['United Kingdom','4:00 PM']].map(([a,b])=>`<div class="kv"><span>${a}</span><b>${b}</b></div>`).join('')}</div></aside></div></section>`},

about(){return hero('About SUFFA','Online dars by the Alathurpadi Dars Students Association (ADSA), Alathurpadi Dars, Kerala.',[['About']])+`
<section class="sec"><div class="wrap ab"><div><h2>Classical dars, for students everywhere</h2><p class="abp">SUFFA Online Dars is run by the Alathurpadi Dars Students Association (ADSA), Alathurpadi Dars, Kerala. Students anywhere in the world can study classical dars kitabs with recorded and live classes.</p><div class="ctas"><a class="btn p" href="#courses">See the courses</a><a class="btn o" href="#help">Contact us</a></div></div>
  <div class="vals">${[['#0859DF',P.star,'Recognised asatid','Every class is taught by an approved ustad.'],['#178A63',P.globe,'From anywhere','Study from Kerala, the Gulf or any country.'],['#0E7490',P.shield,'Private women’s course','Seen only by women students and permitted staff.'],['#6D4AE0',P.book,'Classical kitabs','Fiqh, Tasawwuf, Tahseen and Qasas.']].map(([c,p,b,s])=>`<div><i style="background:${c}">${ic(p)}</i><b>${b}</b><span>${s}</span></div>`).join('')}</div></div></section>`},

help(){return hero('Help and support','Answers to common questions, and how to reach the SUFFA team.',[['Help']])+`
<section class="sec"><div class="wrap split"><div class="faq"><h2 style="font-size:28px">Questions</h2>${FAQ.map(([q,a])=>`<details><summary>${q}${ic(P.plus,2)}</summary><p>${a}</p></details>`).join('')}</div>
  <aside class="side"><div class="box"><h3>Contact SUFFA</h3><p class="muted" style="margin:6px 0 14px;font-size:15px">We reply on WhatsApp during office hours.</p><button class="btn p full" style="margin-top:0" data-t="The SUFFA support number is added here.">${ic(P.chat)} Message on WhatsApp</button>${note('Support hours and contact details come from SUFFA.')}</div>
  <form class="box" id="fb"><h3>Send feedback</h3><label class="field"><span>Your message</span><textarea class="inp" id="fbm" name="fbm" placeholder="Tell us what helps and what does not"></textarea></label><button class="btn o full" type="submit">Send</button></form></aside></div></section>`},

privacy(){const L=POLICY.trim().split('\n'),e=t=>esc(t).replace(/\[([^\]]+)\]/g,'<mark>[$1]</mark>');let h='',list=0,tb=0;
  const cl=()=>{if(list){h+='</ul>';list=0}if(tb){h+='</div>';tb=0}};
  L.slice(2).forEach(l=>{if(l.startsWith('## ')){cl();h+=`<h2>${e(l.slice(3))}</h2>`}else if(l.startsWith('- ')){if(!list){cl();h+='<ul>';list=1}h+=`<li>${e(l.slice(2))}</li>`}
    else if(l.startsWith('| ')){const [a,b]=l.slice(2).split(' | ');if(!tb){cl();h+='<div class="box ptab">';tb=1}h+=`<div class="kv"><span>${e(a)}</span><b>${e(b||'')}</b></div>`}
    else if(l.startsWith('> ')){cl();h+=`<p>${e(l.slice(2))}</p>`}else if(l.trim()){cl();h+=`<p>${e(l)}</p>`}});cl();
  return hero('Privacy Policy','SUFFA Online Dars · '+e(L[1]),[['Privacy Policy']])+`<section class="sec"><div class="wrap"><article class="policy" style="max-width:860px">${h}</article></div></section>`},

account(){if(need('account',signed()))return '';
  return hero('Account','Your profile, payments and settings.',[['Account']])+`
<section class="sec"><div class="wrap split"><div class="stack">
  <div class="box" style="display:flex;gap:16px;align-items:center"><span class="av" style="width:64px;height:64px;border-radius:50%;background:var(--green);color:#03231a;display:grid;place-items:center;font:700 26px Poppins">${esc(S.name[0]||'A')}</span><span><h3 style="font-size:22px">${esc(S.name)}</h3><span class="muted">${enr()?PROG[S.prog].t+' · Year 1':'Free account'}</span></span></div>
  <div class="box"><h3>Profile</h3>${[['Name',esc(S.name)],['Phone',S.phone?esc(S.cc+' ••• ••'+S.phone.replace(/\D/g,'').slice(-2)):'+91 ••• ••10'],['Place',esc(S.place||'Not added')],['State',esc(S.state)],['District',esc(S.district||'Not added')],['Course',enr()?PROG[S.prog].t:'Not joined']].map(([a,b])=>`<div class="kv"><span>${a}</span><b>${b}</b></div>`).join('')}</div>
  <div class="box"><h3>Payments and receipts</h3>${enr()?`<div class="kv"><span>Status</span><b style="color:var(--green-t)">Paid · active</b></div><div class="kv"><span>Plan</span><b>${PLANS[S.plan].t} · ${inr(PLANS[S.plan].p)}</b></div><div class="kv"><span>Next payment</span><b>8 Aug 2027</b></div>
    <button class="les" style="margin-top:12px" data-t="Demo: the PDF receipt would open."><span class="th" style="display:grid;place-items:center;background:var(--tb);color:var(--blue-t);width:48px">${ic(P.receipt)}</span><span class="t"><b>${inr(PLANS[S.plan].p)}</b><small>8 Feb 2027 · ${PROG[S.prog].t}</small></span><span class="ls">PDF</span></button>`
    :`<p class="muted" style="margin-top:8px">No payments yet. Free courses need no payment.</p><a class="btn o" style="margin-top:14px" href="#fees">See fees</a>`}${note('Sample dates and amounts.')}</div></div>
  <aside class="side"><div class="box"><h3>Settings</h3><div class="stack" style="margin-top:12px"><a class="btn o" href="#privacy">Privacy Policy</a><button class="btn o" data-out>${ic(P.out)} Sign out</button><button class="btn o" style="color:#C23B3B" data-del>${ic(P.trash)} Delete account</button></div></div></aside></div></section>`},

nf(){return hero('Page not found','The page you opened does not exist.',[['Not found']],'','<div class="ctas"><a class="btn w" href="#home">Go home</a></div>')}
};
const FAQ=[['Are Tahseen and Qasas really free?','Yes. Both are free for life. Guests can watch the first 3 minutes; sign in with your phone number to continue.'],['What does the course fee include?','One fee covers all four subjects in your course: Fiqh, Tasawwuf, Tahseen al-Qira’ah and Qasas al-Nabiyyin, with live classes and doubts.'],['How do I pay?','Choose a plan, then pay on this website with UPI, card or net banking. Your receipt appears in your account under Payments and receipts.'],['Is the Women’s course private?','Yes. Women’s course classes and doubts are visible only to women students and permitted staff.'],['I live outside India. Can I join?','Yes. Class times show in your own time zone, and you can sign in with WhatsApp, SMS or email.'],['How do I ask a doubt?','Open Ask a doubt, choose the ustad for the subject and type, speak or record your question. The reply comes in the same chat.']];
const distField=()=>S.state==='Kerala'?`<select class="inp" id="di" name="di"><option value="">Choose district</option>${KERALA.map(o=>`<option ${S.district===o?'selected':''}>${o}</option>`).join('')}</select>`:`<input class="inp" id="di" name="di" placeholder="Your district" value="${esc(S.district)}">`;
const sendBtn=()=>draft.trim()?`<button class="sb" type="submit" aria-label="Send">${ic(P.send)}</button>`:`<button class="sb" type="button" data-rec="start" aria-label="Record a voice message">${ic(P.mic)}</button>`;

/* ---------- home fill ---------- */
function fillHome(){
  const t=new Date(),today=new Date(t.getFullYear(),t.getMonth(),t.getDate()),d=Math.round((new Date(2027,1,8)-today)/864e5);
  $('#days').textContent=d>0?d:'Begun';if(d<=0)$('#days').nextElementSibling.textContent='classes have begun';
  $('.tabs').innerHTML=[P.home,P.book,P.clock,P.chat,P.user].map((p,i)=>i?ic(p):`<span class="on">${ic(p)}</span>`).join('');
  $('#freeList').innerHTML=FREE.map(k=>`<a class="fc" href="#course-${k}"><div class="cv"><img src="img/${C[k].img}" alt=""><span class="tag">FREE</span><span class="kd">${ic(C[k].audio?P.audio:P.play)}${C[k].kind}</span></div><div class="bd"><h3 style="font-size:22px">${C[k].en}</h3><span class="ml" lang="ml">${C[k].ml}</span><p style="color:var(--muted)">${C[k].about}</p><div class="row"><span>${N} ${C[k].audio?'audio parts':'video lessons'} · free for life</span><span class="btn p">Start free</span></div></div></a>`).join('');
  $('#inc').innerHTML=['All 4 subjects included','120 classes','One fee'].map(x=>`<span>${ic(P.check,2)}${x}</span>`).join('');
  $('#subj').innerHTML=IDS.map(k=>`<a class="st" href="#course-${k}"><img src="img/${C[k].img}" alt=""><div><b>${C[k].en}</b><small>${C[k].kind} · ${C[k].day}</small></div></a>`).join('');
  $('#steps').innerHTML=[['#0859DF',P.play,'Watch free','Start with Tahseen or Qasas, or a 3 minute preview of the course.','#courses'],['#178A63',P.phone,'Sign in','Get a code on WhatsApp, SMS or email. No password to remember.','#signin'],['#0E7490',P.card,'Choose a plan','Pick the Men’s or Women’s course and pay on this website.','#fees'],['#6D4AE0',P.cap,'Learn and ask','Watch weekly classes, join live sessions and ask your ustad.','#doubts']].map(([c,p,h,x,l])=>`<a class="step" href="${l}"><span class="si" style="background:${c}">${ic(p)}</span><h3>${h}</h3><p>${x}</p></a>`).join('');
  $('#feat').innerHTML=[[P.chat,'Type your doubt','Write your question and send it to the ustad for that subject.'],[P.wv,'Speak to type','Say your question and see it written, then edit and send.'],[P.mic,'Voice message','Record your question in your own voice.'],[P.bell,'Never miss a reply','A notification opens the chat as soon as your ustad replies.']].map(([p,b,s])=>`<div><i>${ic(p)}</i><span><b>${b}</b><span>${s}</span></span></div>`).join('');
  $('#us').innerHTML=IDS.map((k,i)=>`<span class="${i?'':'on'}"><i style="background:${COL[k]}">${ic(P.user)}</i>${C[k].en.split(' ')[0]}</span>`).join('');
  $('#wvs').innerHTML=[8,14,20,11,18,22,9,16,12,19,8,15].map(h=>`<i style="height:${h}px"></i>`).join('');
  $('#plans').innerHTML=Object.entries(PLANS).map(([n,x])=>`<div class="plan${x.best?' best':''}">${x.best?'<span class="bdg">Most chosen</span>':''}<h3>${x.t}</h3><div class="pr">${inr(x.p)} <small>${x.k>1?`× ${x.k} in a year`:'once'}</small></div>${x.reg>x.p?`<span><s>${inr(x.reg)}</s> <span class="sv">Save ${inr(x.reg-x.p)}</span></span>`:'<span style="color:var(--muted);font-size:15px">Pay as you go</span>'}<ul>${['All 4 subjects','Live classes and doubts','Receipts in your account'].map(y=>`<li>${ic(P.check,2)}${y}</li>`).join('')}</ul><a class="btn ${x.best?'p':'o'}" href="#checkout" data-plan="${n}">Choose this plan</a></div>`).join('');
  $('#week').innerHTML=[['Mon','fiqh'],['Tue'],['Wed','tasawwuf'],['Thu'],['Fri','qasas'],['Sat','tahseen'],['Sun']].map(([dd,k])=>k?`<a class="day has" href="#course-${k}" style="background:${COL[k]}"><em>${dd}</em><b>${C[k].en}</b><small>9:30 PM IST</small></a>`:`<div class="day off"><em>${dd}</em><small>No class</small></div>`).join('');
  $('#vals').innerHTML=[['#0859DF',P.star,'Recognised asatid','Every class is taught by an approved ustad.'],['#178A63',P.globe,'From anywhere','Study from Kerala, the Gulf or any country.'],['#0E7490',P.shield,'Private women’s course','Seen only by women students and permitted staff.'],['#6D4AE0',P.book,'Classical kitabs','Fiqh, Tasawwuf, Tahseen and Qasas.']].map(([c,p,b,s])=>`<div><i style="background:${c}">${ic(p)}</i><b>${b}</b><span>${s}</span></div>`).join('');
  $('#faqs').innerHTML=FAQ.map(([q,a])=>`<details><summary>${q}${ic(P.plus,2)}</summary><p>${a}</p></details>`).join('');
  if(signed()){$('#hcta').innerHTML=`<a class="btn w" href="#my">Go to my classes ${ic(P.arrow,2)}</a><a class="btn g" href="#courses">All courses</a>`}
}

/* ---------- header ---------- */
const NAV=[['courses','Courses'],['timetable','Timetable'],['doubts','Ask a doubt'],['fees','Fees'],['about','About'],['help','Help']];
function header(r){
  $('#links').innerHTML=NAV.map(([h,t])=>`<a href="#${h}" class="${r===h||(h==='courses'&&/^(course|programme|lesson)/.test(r))?'cur':''}">${t}</a>`).join('')+(signed()?'':`<a href="#signin">Sign in</a>`);
  const n=S.alerts.filter(a=>!a.read).length;
  $('#tr').innerHTML=signed()?`<button class="ibtn" id="bell" aria-label="Notifications" aria-expanded="false">${ic(P.bell)}${n?`<span class="bd">${n}</span>`:''}</button><button class="acct" id="me" aria-expanded="false"><span class="av">${esc(S.name[0]||'A')}</span><span>${esc(S.name)}</span></button>`
    :`<a class="btn g signin" href="#signin">Sign in</a><a class="btn w" href="#fees">Join now</a>`;
}
function dropHTML(k){if(k==='bell'){const L=[...S.alerts.map(a=>`<a href="#doubts" data-ustad="${a.id}"><span class="ni" style="background:${COL[a.id]}">${ic(P.chat)}</span><span><b>Ustad for ${C[a.id].en} replied</b><small>Your doubt has a reply · ${a.at}</small></span>${a.read?'':'<span class="new">New</span>'}</a>`),
    `<a href="#timetable"><span class="ni" style="background:#0E7490">${ic(P.cal)}</span><span><b>Live class on Monday</b><small>Fiqh · 9:30 PM IST</small></span></a>`,enr()?`<a href="#course-fiqh"><span class="ni" style="background:#0859DF">${ic(P.book)}</span><span><b>New lesson</b><small>Fiqh · Lesson 08 is open</small></span></a>`:''];
  return `<h4>Notifications</h4>${L.join('')}<p class="muted" style="font-size:13px;padding:6px 10px">Sample notifications.</p>`}
  return `<a href="#my">${ic(P.home)} My classes</a><a href="#doubts">${ic(P.chat)} Ask a doubt</a><a href="#account">${ic(P.user)} Account</a><button data-out>${ic(P.out)} Sign out</button>`}

/* ---------- router ---------- */
function parse(){const h=location.hash.slice(1)||'home';let m;
  if(m=h.match(/^course-(\w+)$/))return ['course',[m[1]]];
  if(m=h.match(/^programme-(\w+)$/))return ['programme',[m[1]]];
  if(m=h.match(/^lesson-(\w+)-(\d+)$/))return ['lesson',[m[1],+m[2]]];
  return [V[h]&&!['course','programme','lesson','nf'].includes(h)?h:'nf',[]]}
let route='';
function render(keep){const [r,a]=parse();clearInterval(timer);playing=false;
  if(r!=='doubts'){rec=null;stt=false}
  const html=V[r](...a);if(html==='')return;route=r;
  $('#view').innerHTML=html;header(location.hash.slice(1)||'home');$('#drop').classList.remove('open');
  document.title=r==='home'?'SUFFA Online Dars website':`${($('#view h1')||{}).textContent||'SUFFA'} · SUFFA Online Dars`;
  if(r==='home')fillHome();
  if(r==='doubts'){const m=$('#msgs');if(m)m.scrollTop=m.scrollHeight}
  if(!keep)scrollTo(0,0);onS();demo()}
addEventListener('hashchange',()=>render());

/* ---------- demo stage switch ---------- */
function demo(){$('#demo').innerHTML=`<span>Prototype</span>${[['guest','Guest'],['signed','Signed in'],['enrolled','Enrolled']].map(([k,t])=>`<button data-stage="${k}" class="${S.stage===k?'on':''}">${t}</button>`).join('')}`}

/* ---------- chat ---------- */
const now=()=>new Date().toLocaleTimeString('en-IN',{hour:'numeric',minute:'2-digit'});
function rerenderChat(){if(route==='doubts'){const y=scrollY;render(true);scrollTo(0,y)}}
function sendMsg(x){const id=S.ustad;(S.chats[id]=S.chats[id]||[]).push(Object.assign({me:true,at:now()},x));
  setTimeout(()=>{typing[id]=true;rerenderChat()},1200);
  setTimeout(()=>{typing[id]=false;S.chats[id].push({t:'Sample reply. Your ustad’s real answer appears here.',at:now()});
    if(route==='doubts'&&S.ustad===id){rerenderChat();return}
    S.unread[id]=(S.unread[id]||0)+1;S.alerts.unshift({id,read:false,at:now()});header(location.hash.slice(1)||'home');rerenderChat();
    toast(`Ustad for ${C[id].en} replied. Tap to open the chat.`,id)},5000)}

/* ---------- toast ---------- */
let tt;function toast(m,chat){const el=$('#toast');el.textContent=m;el.className='toast on'+(chat?' tlink':'');el.dataset.chat=chat||'';clearTimeout(tt);tt=setTimeout(()=>el.className='toast',chat?6000:3200)}
$('#toast').addEventListener('click',e=>{const c=e.currentTarget.dataset.chat;if(c){S.ustad=c;e.currentTarget.className='toast';if(location.hash==='#doubts')openU(c);else location.hash='doubts'}});
function openU(k){S.ustad=k;S.unread[k]=0;S.alerts.forEach(a=>{if(a.id===k)a.read=true});draft='';rec=null;stt=false}

/* ---------- events ---------- */
const hd=$('#hd'),onS=()=>hd.classList.toggle('on',scrollY>20);addEventListener('scroll',onS,{passive:true});
$('#menu').addEventListener('click',()=>{const o=$('#links').classList.toggle('open');$('#menu').setAttribute('aria-expanded',o)});
document.addEventListener('click',e=>{const b=e.target.closest('a,button,[data-t]');
  if(!e.target.closest('#drop,#bell,#me'))$('#drop').classList.remove('open');
  if(e.target.closest('#links a')){$('#links').classList.remove('open');$('#menu').setAttribute('aria-expanded','false')}
  if(!b)return;const d=b.dataset;
  if(b.id==='bell'||b.id==='me'){const dr=$('#drop'),k=b.id,on=dr.classList.contains('open')&&dr.dataset.k===k;dr.dataset.k=k;dr.innerHTML=dropHTML(k);dr.classList.toggle('open',!on);b.setAttribute('aria-expanded',!on);return}
  if(d.t){toast(d.t);return}
  if(d.stage){S.stage=d.stage;if(d.stage==='guest'){S.chats={};S.alerts=[]}render(true);return}
  if(d.plan)S.plan=d.plan;
  if(d.after)S.after=d.after;
  if(d.ustad){openU(d.ustad);if(location.hash==='#doubts'&&b.tagName!=='A'){e.preventDefault();rerenderChat();const p=$('#cpanel');if(p&&innerWidth<860)p.scrollIntoView({behavior:'smooth'})}else if(location.hash==='#doubts'){e.preventDefault();rerenderChat()}return}
  if(d.prog){S.prog=d.prog;render(true);return}
  if(d.method){S.method=d.method;render(true);return}
  if(d.gender){S.gender=d.gender;$$('[data-gender]').forEach(x=>x.classList.toggle('on',x.dataset.gender===S.gender));return}
  if(d.res){S.payRes=d.res;if(d.res==='ok')S.stage='enrolled';render(true);return}
  if(d.done!=null&&d.done!==undefined&&d.done!==''){S.doneMark[d.done.replace(',','')]=true;toast('Marked as done.');render(true);return}
  if('out' in d){S.stage='guest';S.chats={};S.alerts=[];toast('You are signed out.');location.hash='home';render();return}
  if('del' in d){$('#modal').innerHTML=`<div class="modal" id="mdl"><div class="box" role="dialog" aria-modal="true" aria-label="Delete your account"><h3>Delete your account?</h3><p class="muted" style="margin-top:8px">Your account, progress and details are removed. Receipts are kept as the law requires. This cannot be undone.</p><div class="ctas"><button class="btn p" style="background:#C23B3B" data-delok>Delete account</button><button class="btn o" data-delx>Cancel</button></div></div></div>`;return}
  if('delx' in d){$('#modal').innerHTML='';return}
  if('delok' in d){$('#modal').innerHTML='';S.stage='guest';S.chats={};S.alerts=[];toast('Demo: the account would be deleted.');location.hash='home';render();return}
  if(b.id==='pl'){playing=!playing;b.innerHTML=playing?ic(P.pause,2.4):PL();b.setAttribute('aria-label',playing?'Pause':'Play');clearInterval(timer);
    if(playing){const [,a]=parse(),pv=!open(a[0],a[1]);timer=setInterval(()=>{pos=Math.min(pv?PREV:LEN,pos+20);$('#prg').style.width=pos/LEN*100+'%';$('#tm').textContent=`${Math.floor(pos/60)}:${pad(pos%60)}`;if(pv&&pos>=PREV){clearInterval(timer);playing=false;$('#pl').innerHTML=PL();toast('The 3 minute preview has ended.')}},1000)}return}
  if('stt' in d){if(stt)return;stt=true;rerenderChat();setTimeout(()=>{if(!stt)return;stt=false;draft=(draft.trim()?draft.trim()+' ':'')+'Demo: your spoken words appear here as text.';rerenderChat();const i=$('#msg');if(i){i.focus({preventScroll:true});i.setSelectionRange(i.value.length,i.value.length)}},2600);return}
  if(d.rec==='start'){rec=Date.now();recS=0;rerenderChat();clearInterval(timer);timer=setInterval(()=>{recS=Math.min(59,recS+1);const r=$('#rt');if(r)r.textContent='0:'+pad(recS)},1000);return}
  if(d.rec==='x'){rec=null;clearInterval(timer);rerenderChat();return}
  if(d.rec==='send'){const s=Math.max(1,recS);rec=null;clearInterval(timer);sendMsg({v:s});rerenderChat();return}
});
document.addEventListener('input',e=>{const g=e.target;
  if(g.id==='msg'){const had=!!draft.trim();draft=g.value;if(had!==!!draft.trim())$('#sbw').innerHTML=sendBtn();return}
  if(g.id==='ph')S.phone=g.value.replace(/[^\d ]/g,'');if(g.id==='em'||g.id==='email')S.email=g.value;if(g.id==='nm')S.name=g.value;if(g.id==='place')S.place=g.value;if(g.id==='di')S.district=g.value;
  if(/^o\d$/.test(g.id)){g.value=g.value.replace(/\D/g,'').slice(-1);if(g.value&&g.nextElementSibling)g.nextElementSibling.focus()}});
document.addEventListener('keydown',e=>{const g=e.target;if(e.key==='Backspace'&&/^o\d$/.test(g.id)&&!g.value&&g.previousElementSibling)g.previousElementSibling.focus();if(e.key==='Escape'){$('#drop').classList.remove('open');$('#modal').innerHTML=''}});
document.addEventListener('change',e=>{const g=e.target;
  if(g.id==='agree'){S.agree=g.checked;$('#sendc').disabled=!g.checked}
  if(g.id==='cc')S.cc=g.value;if(g.id==='di')S.district=g.value;
  if(g.id==='st'){S.state=g.value;S.district='';$('#distf').innerHTML='<span>District</span>'+distField()}
  if(g.name==='plan'){S.plan=g.value;render(true)}if(g.name==='pay')S.pay=g.value});
document.addEventListener('submit',e=>{e.preventDefault();const f=e.target;
  if(f.id==='login'){if(!S.agree)return;S.otpErr=false;location.hash='verify';return}
  if(f.id==='otp'){const c=$$('.otp input').map(i=>i.value).join('');if(c.length<6){toast('Type all 6 digits of the code.');return}if(c==='000000'){S.otpErr=true;render(true);return}S.otpErr=false;location.hash='details';return}
  if(f.id==='setup'){if(!S.name.trim()){toast('Add your name to continue.');return}if(!S.gender){toast('Choose gender to continue.');return}
    S.name=S.name.trim().split(/\s+/)[0].slice(0,14);S.prog=S.gender==='Female'?'women':'men';S.stage='signed';const a=S.after;S.after='';toast('Signed in. Welcome to SUFFA.');location.hash=a||'my';return}
  if(f.id==='payf'){S.payRes='ok';S.stage='enrolled';location.hash='payment';return}
  if(f.id==='chatf'){const v=draft.trim();if(!v)return;draft='';stt=false;sendMsg({t:v});rerenderChat();const i=$('#msg');if(i)i.focus({preventScroll:true});return}
  if(f.id==='fb'){toast('Thank you. Your feedback was sent (demo).');f.reset();return}});

render();
}
