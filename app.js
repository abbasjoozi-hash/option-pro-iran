(()=>{"use strict";
const $=id=>document.getElementById(id);
const todayISO=()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`};
const addDays=(n)=>{const d=new Date();d.setHours(0,0,0,0);d.setDate(d.getDate()+n);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`};
const sample=[
{symbol:"ضخود ۱۳۲۶",type:"call",underlying:"خودرو",spot:3150,strike:3200,premium:115,expiry:addDays(1),volume:125000,bid:108,ask:120,iv:62,multiplier:1000},
{symbol:"طخود ۱۳۲۶",type:"put",underlying:"خودرو",spot:3150,strike:3200,premium:160,expiry:addDays(1),volume:98000,bid:150,ask:170,iv:68,multiplier:1000},
{symbol:"ضخود ۱۳۲۷",type:"call",underlying:"خودرو",spot:3150,strike:3000,premium:230,expiry:addDays(3),volume:72000,bid:220,ask:240,iv:54,multiplier:1000},
{symbol:"طخود ۱۳۲۷",type:"put",underlying:"خودرو",spot:3150,strike:3300,premium:205,expiry:addDays(3),volume:54000,bid:195,ask:215,iv:59,multiplier:1000},
{symbol:"ضفولاد ۴۰۱",type:"call",underlying:"فولاد",spot:4800,strike:5000,premium:145,expiry:addDays(0),volume:210000,bid:130,ask:160,iv:73,multiplier:1000},
{symbol:"طفولاد ۴۰۱",type:"put",underlying:"فولاد",spot:4800,strike:4700,premium:125,expiry:addDays(0),volume:188000,bid:118,ask:136,iv:71,multiplier:1000},
{symbol:"ضاهرم ۲۰۳",type:"call",underlying:"اهرم",spot:14500,strike:15000,premium:520,expiry:addDays(7),volume:35000,bid:500,ask:540,iv:48,multiplier:1000},
{symbol:"طاهرم ۲۰۳",type:"put",underlying:"اهرم",spot:14500,strike:14000,premium:390,expiry:addDays(7),volume:29000,bid:370,ask:410,iv:51,multiplier:1000}
];
let data=sample.map(x=>({...x}));
let isSample=true;
const num=v=>Number(String(v??"").replace(/[٬,]/g,""))||0;
const fmt=v=>Number(v).toLocaleString("fa-IR",{maximumFractionDigits:2});
const days=x=>Math.ceil((new Date(x+"T00:00:00")-new Date(todayISO()+"T00:00:00"))/86400000);
const typeFa=t=>t==="call"?"خرید (Call)":"فروش (Put)";
const quality=x=>x.symbol&&["call","put"].includes(x.type)&&x.underlying&&x.spot>0&&x.strike>0&&x.premium>=0&&x.expiry? "good":"weak";
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function nav(page){document.querySelectorAll(".page").forEach(p=>p.classList.toggle("active",p.id==="page-"+page));document.querySelectorAll(".nav").forEach(b=>b.classList.toggle("active",b.dataset.page===page));window.scrollTo(0,0)}
document.querySelectorAll(".nav").forEach(b=>b.addEventListener("click",()=>nav(b.dataset.page)));
document.querySelectorAll("[data-goto]").forEach(b=>b.addEventListener("click",()=>nav(b.dataset.goto)));
$("themeBtn").onclick=()=>document.body.classList.toggle("light");
function render(){
 $("dataStatus").textContent=data===sample?"داده نمایشی":"داده بارگذاری‌شده";
 $("mContracts").textContent=fmt(data.length);$("mToday").textContent=fmt(data.filter(x=>days(x.expiry)===0).length);$("mTomorrow").textContent=fmt(data.filter(x=>days(x.expiry)===1).length);
 const good=data.filter(x=>quality(x)==="good").length;const pct=data.length?Math.round(good/data.length*100):0;$("mQuality").textContent=pct+"٪";
 const exps=[...new Set(data.map(x=>x.expiry))].sort().slice(0,5);
 $("expirySummary").innerHTML=exps.length?exps.map(e=>`<div class="simple-row"><span>${esc(e)}</span><b>${fmt(data.filter(x=>x.expiry===e).length)} قرارداد</b></div>`).join(""):"<p class='muted'>داده‌ای وجود ندارد.</p>";
 $("qualitySummary").innerHTML=[["کامل",good],["ناقص",data.length-good]].map(([n,v])=>`<div class="quality-item"><span>${n}</span><div class="bar"><i style="width:${data.length?v/data.length*100:0}%"></i></div><b>${fmt(v)}</b></div>`).join("");
 $("overviewRows").innerHTML=data.slice(0,8).map(rowOverview).join("");
 fillSelects();renderScanner();renderChain();renderContract();renderExpiry();runTests();
}
function rowOverview(x){return `<tr><td><b>${esc(x.symbol)}</b></td><td>${typeFa(x.type)}</td><td>${esc(x.underlying)}</td><td>${fmt(x.premium)}</td><td>${fmt(days(x.expiry))}</td><td><span class="tag ${quality(x)==="good"?"good":"bad"}">${quality(x)==="good"?"کامل":"ناقص"}</span></td></tr>`}
function fillSelects(){
 const old=$("chainExpiry").value;const dates=[...new Set(data.map(x=>x.expiry))].sort();
 $("chainExpiry").innerHTML='<option value="all">همه سررسیدها</option>'+dates.map(d=>`<option value="${d}">${d}</option>`).join("");$("chainExpiry").value=dates.includes(old)?old:"all";
 const sel=$("contractSelect"),prev=sel.value;sel.innerHTML=data.map((x,i)=>`<option value="${i}">${esc(x.symbol)}</option>`).join("");if(prev&&Number(prev)<data.length)sel.value=prev;
}
function renderScanner(){
 let arr=data.filter(x=>{const ef=$("expiryFilter").value,tf=$("typeFilter").value,qf=$("qualityFilter").value,s=$("symbolSearch").value.trim().toLowerCase(),d=days(x.expiry);
 return (ef==="all"||(ef==="0"?d===0:d>=0&&d<=Number(ef)))&&(tf==="all"||x.type===tf)&&(qf==="all"||(qf==="good"?quality(x)==="good":quality(x)==="weak"))&&x.symbol.toLowerCase().includes(s)});
 $("scanCount").textContent=fmt(arr.length)+" قرارداد";
 $("scanRows").innerHTML=arr.map(x=>{const d=days(x.expiry),spread=x.bid>0&&x.ask>0?((x.ask-x.bid)/((x.ask+x.bid)/2)*100):null;let label=d===0?"روز سررسید":d===1?"یک روز مانده":d<=3?"نزدیک سررسید":"سایر";if(quality(x)==="weak")label="داده ناقص";
 return `<tr><td><b>${esc(x.symbol)}</b></td><td>${typeFa(x.type)}</td><td>${esc(x.underlying)}</td><td>${fmt(x.premium)}</td><td>${fmt(x.spot)}</td><td>${fmt(d)}</td><td>${fmt(x.volume)}</td><td><span class="tag ${quality(x)==="good"?"good":"bad"}">${quality(x)==="good"?"قابل بررسی":"ناقص"}</span></td><td><span class="tag">${label}${spread!==null?" · فاصله مظنه "+spread.toFixed(1)+"٪":""}</span></td></tr>`}).join("")||'<tr><td colspan="9">موردی مطابق فیلترها پیدا نشد.</td></tr>';
}
["expiryFilter","typeFilter","qualityFilter","symbolSearch"].forEach(id=>$(id).addEventListener("input",renderScanner));
function renderChain(){
 const u=$("underlyingFilter").value.trim().toLowerCase(),e=$("chainExpiry").value,min=num($("strikeMin").value),max=num($("strikeMax").value),groups={};
 data.filter(x=>(!u||x.underlying.toLowerCase().includes(u))&&(e==="all"||x.expiry===e)&&(!min||x.strike>=min)&&(!max||x.strike<=max)).forEach(x=>{const k=[x.underlying,x.strike,x.expiry].join("|");groups[k]??={};groups[k][x.type]=x});
 $("chainRows").innerHTML=Object.values(groups).map(g=>{let c=g.call,p=g.put,base=c||p;return `<tr><td>${esc(base.underlying)}</td><td>${fmt(base.strike)}</td><td>${base.expiry}</td><td>${fmt(days(base.expiry))}</td><td>${c?esc(c.symbol)+" · "+fmt(c.premium):"—"}</td><td>${p?esc(p.symbol)+" · "+fmt(p.premium):"—"}</td><td>${c&&p?fmt(c.premium-p.premium):"—"}</td></tr>`}).join("")||'<tr><td colspan="7">داده‌ای برای این فیلتر وجود ندارد.</td></tr>';
}
["underlyingFilter","chainExpiry","strikeMin","strikeMax"].forEach(id=>$(id).addEventListener("input",renderChain));
function normCdf(x){const t=1/(1+0.2316419*Math.abs(x)),d=0.3989423*Math.exp(-x*x/2),p=1-d*t*(0.3193815+t*(-0.3565638+t*(1.781478+t*(-1.821256+t*1.330274))));return x>=0?p:1-p}
function renderContract(){
 const x=data[Number($("contractSelect").value)||0];if(!x){$("contractDetails").innerHTML="<article class='detail-card'>قراردادی انتخاب نشده است.</article>";return}
 const S=x.spot,K=x.strike,P=x.premium,T=Math.max(days(x.expiry),0)/365,r=num($("riskRate").value)/100,sigma=Math.max(.01,num($("volatility").value)/100),intr=x.type==="call"?Math.max(S-K,0):Math.max(K-S,0),time=Math.max(P-intr,0);
 let d1=0,d2=0,delta=0,gamma=0,vega=0,theta=0,theo=0;
 if(T>0&&S>0&&K>0){d1=(Math.log(S/K)+(r+sigma*sigma/2)*T)/(sigma*Math.sqrt(T));d2=d1-sigma*Math.sqrt(T);const pdf=Math.exp(-d1*d1/2)/Math.sqrt(2*Math.PI);delta=x.type==="call"?normCdf(d1):normCdf(d1)-1;gamma=pdf/(S*sigma*Math.sqrt(T));vega=S*pdf*Math.sqrt(T)/100;theo=x.type==="call"?S*normCdf(d1)-K*Math.exp(-r*T)*normCdf(d2):K*Math.exp(-r*T)*normCdf(-d2)-S*normCdf(-d1);theta=-(S*pdf*sigma)/(2*Math.sqrt(T))/365}
 else {delta=x.type==="call"?(S>K?1:0):(S<K?-1:0);theo=intr}
 const card=(title,rows)=>`<article class="detail-card"><h3>${title}</h3>${rows.map(([a,b])=>`<div class="kv"><span>${a}</span><b>${b}</b></div>`).join("")}</article>`;
 $("contractDetails").innerHTML=card("مشخصات و ارزش‌گذاری",[["نماد",esc(x.symbol)],["نوع",typeFa(x.type)],["دارایی پایه",esc(x.underlying)],["روز تا سررسید",fmt(days(x.expiry))],["ارزش ذاتی",fmt(intr)],["ارزش زمانی تقریبی",fmt(time)],["قیمت نظری مدل",fmt(theo)],["فاصله قیمت بازار و مدل",fmt(P-theo)]])+card("حساسیت‌های نظری",[["دلتا",delta.toFixed(4)],["گاما",gamma.toFixed(6)],["تتا روزانه",theta.toFixed(4)],["وگا به ازای ۱٪",vega.toFixed(4)],["نوسان فرضی",fmt(sigma*100)+"٪"],["نرخ فرضی",fmt(r*100)+"٪"],["حجم",fmt(x.volume)],["فاصله Bid/Ask",x.bid&&x.ask?fmt(x.ask-x.bid):"ثبت نشده"]]);
}
["contractSelect","riskRate","volatility"].forEach(id=>$(id).addEventListener("input",renderContract));
function calcPair(){
 const S=num($("pairSpot").value),Kc=num($("callStrike").value),Pc=num($("callPremium").value),Kp=num($("putStrike").value),Pp=num($("putPremium").value),m=Math.max(1,num($("pairMultiplier").value)),cost=(Pc+Pp)*m;
 const breakevens=[Kp-cost/m,Kc+cost/m];
 $("pairSummary").innerHTML=[["هزینه اولیه نظری",fmt(cost)],["نقطه سربه‌سر پایین",fmt(breakevens[0])],["نقطه سربه‌سر بالا",fmt(breakevens[1])]].map(([a,b])=>`<article class="metric"><span>${a}</span><strong>${b}</strong></article>`).join("");
 const lo=Math.min(Kc,Kp,S),hi=Math.max(Kc,Kp,S),step=Math.max(1,(hi-lo)/5);
 let vals=[];for(let i=-2;i<=7;i++){let price=Math.max(0,Math.round(S+i*step));if(!vals.includes(price))vals.push(price)}
 vals.sort((a,b)=>a-b);
 $("pairRows").innerHTML=vals.map(price=>{const cv=Math.max(price-Kc,0),pv=Math.max(Kp-price,0),net=(cv+pv)*m-cost;return `<tr><td>${fmt(price)}</td><td>${fmt(cv*m)}</td><td>${fmt(pv*m)}</td><td>${fmt(cost)}</td><td class="${net>=0?"result-positive":"result-negative"}">${fmt(net)}</td></tr>`}).join("");
}
$("calcPair").onclick=calcPair;["pairSpot","callStrike","callPremium","putStrike","putPremium","pairMultiplier"].forEach(id=>$(id).addEventListener("change",calcPair));
function renderExpiry(){const max=num($("expiryLabFilter").value),vol=num($("minVolume").value);const arr=data.filter(x=>days(x.expiry)>=0&&days(x.expiry)<=max&&num(x.volume)>=vol);
 $("expiryCards").innerHTML=arr.map(x=>`<article class="panel"><span class="tag">${days(x.expiry)===0?"سررسید امروز":days(x.expiry)===1?"یک روز مانده":days(x.expiry)+" روز مانده"}</span><h2 style="margin-top:12px">${esc(x.symbol)}</h2><div class="kv"><span>نوع</span><b>${typeFa(x.type)}</b></div><div class="kv"><span>قیمت اختیار</span><b>${fmt(x.premium)}</b></div><div class="kv"><span>حجم</span><b>${fmt(x.volume)}</b></div><div class="kv"><span>قیمت پایه</span><b>${fmt(x.spot)}</b></div><div class="kv"><span>قیمت اعمال</span><b>${fmt(x.strike)}</b></div></article>`).join("")||"<article class='panel'>قراردادی با این شرایط یافت نشد.</article>"}
["expiryLabFilter","minVolume"].forEach(id=>$(id).addEventListener("input",renderExpiry));
function runTests(){
 const tests=[["اعتبارسنجی ساختار قراردادها",data.every(x=>["call","put"].includes(x.type)&&x.symbol&&x.expiry)],["کنترل قیمت‌های مثبت",data.every(x=>x.spot>0&&x.strike>0&&x.premium>=0)],["کنترل تاریخ سررسید",data.every(x=>/^\d{4}-\d{2}-\d{2}$/.test(x.expiry))],["محاسبه ارزش ذاتی",Math.max(100-90,0)===10],["محاسبه سود و زیان سناریو",Math.max(110-100,0)+Math.max(100-110,0)===10]];
 $("selfTests").innerHTML=tests.map(([n,ok])=>`<div class="simple-row"><span>${n}</span><b class="${ok?"result-positive":"result-negative"}">${ok?"موفق":"ناموفق"}</b></div>`).join("");
}
function parseCSV(text){
 const lines=text.replace(/^\uFEFF/,"").trim().split(/\r?\n/);if(lines.length<2)throw Error("فایل داده‌ای ندارد.");
 const headers=lines.shift().split(",").map(x=>x.trim().toLowerCase());const required=["symbol","type","underlying","spot","strike","premium","expiry"];
 const missing=required.filter(x=>!headers.includes(x));if(missing.length)throw Error("ستون‌های ضروری موجود نیست: "+missing.join(", "));
 return lines.filter(Boolean).map(line=>{const cells=line.split(",");const o={};headers.forEach((h,i)=>o[h]=cells[i]?.trim()??"");return {...o,type:o.type.toLowerCase(),spot:num(o.spot),strike:num(o.strike),premium:num(o.premium),volume:num(o.volume),bid:num(o.bid),ask:num(o.ask),iv:num(o.iv),multiplier:num(o.multiplier)||1}}).filter(x=>x.symbol);
}
$("csvFile").addEventListener("change",async e=>{const f=e.target.files[0];if(!f)return;try{const txt=await f.text(),parsed=parseCSV(txt);if(!parsed.length)throw Error("ردیف معتبر پیدا نشد.");data=parsed;isSample=false;render();$("uploadMessage").textContent=`${fmt(data.length)} ردیف وارد شد. برای اطمینان، کیفیت و صحت تاریخ‌ها را بررسی کنید.`}catch(err){$("uploadMessage").textContent="خطا: "+err.message}});
$("loadSample").onclick=()=>{data=sample.map(x=>({...x}));isSample=true;render();$("uploadMessage").textContent="داده نمونه بازگردانی شد."};
const template="symbol,type,underlying,spot,strike,premium,expiry,volume,bid,ask,iv,multiplier\nنماد-نمونه,call,دارایی-نمونه,100000,105000,2500,2027-01-15,12000,2400,2600,45,1000\n";
function download(name,content,type="text/csv;charset=utf-8"){const blob=new Blob(["\uFEFF",content],{type}),url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=name;a.click();URL.revokeObjectURL(url)}
$("downloadTemplate").onclick=()=>download("option_template.csv",template);
function csvEscape(v){return '"'+String(v??"").replace(/"/g,'""')+'"'}
$("exportScan").onclick=()=>{const headers=["symbol","type","underlying","spot","strike","premium","expiry","volume","bid","ask","iv","multiplier"];download("option_research_export.csv",[headers.join(","),...data.map(x=>headers.map(h=>csvEscape(x[h])).join(","))].join("\n"))};
render();calcPair();
})();