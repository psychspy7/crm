'use strict';
const $=s=>document.querySelector(s);
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const paths={overview:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',pipeline:'M3 4h5v16H3z M10 4h5v11h-5z M17 4h4v6h-4z',inbox:'M3 5h18v14H3z M3 6l9 7 9-7',automation:'M6 7a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z M22 5a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z M22 18a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0z M6 7h3c3 0 3-2 5-2h3 M9 7c3 0 2 11 6 11h2',agent:'M7 7h10a3 3 0 0 1 3 3v7a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3v-7a3 3 0 0 1 3-3z M12 3v4 M8.5 12v2 M15.5 12v2 M9 17h6',search:'M16 16l5 5 M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0z',play:'M7 4l13 8-13 8z',close:'M6 6l12 12 M18 6L6 18',wallet:'M3 6h17v13H3z M3 6l13-3v3 M15 11h6v5h-6z',users:'M15 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0z M4 21v-3a7 7 0 0 1 14 0v3 M18 5q5 3 1 7 M20 15q3 2 3 5',target:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z M17 12a5 5 0 1 1-10 0 5 5 0 0 1 10 0z M12 12h.1',clock:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0z M12 6v6l4 2',whatsapp:'M3 21l1-5A9 9 0 1 1 8 20z M8 8q1-2 2 1l-1 1q1 3 4 4l1-1q3 1 2 2-2 3-6-1T8 8z',check:'M4 12l5 5L20 6',menu:'M3 6h18 M3 12h18 M3 18h18',plus:'M12 4v16 M4 12h16',brief:'M3 7h18v14H3z M8 7V4h8v3 M3 12q9 4 18 0',flag:'M5 21V3q4-2 8 0t8 0v10q-4 2-8 0t-8 0',mail:'M3 5h18v14H3z M3 6l9 7 9-7',checklist:'M3 5l2 2 4-4 M12 5h9 M3 13l2 2 4-4 M12 13h9 M12 20h9',chart:'M3 3v17h18 M6 15l5-6 4 3 6-8',note:'M5 3h10l4 4v14H5z M8 11h8 M8 15h6'};
function icon(n){return '<svg class="ic" aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[n]+'"/></svg>'}
const navItems=[['Overview','overview'],['Analytics','chart'],['Pipeline','pipeline'],['Contacts','users'],['Inbox','inbox'],['Automations','automation'],['Review desk','agent']];
const stages=['New lead','Qualified','Discovery','Proposal','Won','Lost'],colors=['#7b8ba6','#8b67f0','#3262eb','#e39124','#198662','#c75c68'];
const demoDate='2026-12-08',today=()=>new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Kolkata'});
let asOf=demoDate;
const key='kittycorp-studio-demo-3',money=n=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD',maximumFractionDigits:0}).format(n);
const short=n=>n>=1000?'$'+(n/1000).toLocaleString('en-US',{maximumFractionDigits:1})+'k':money(n);
const rows=[
['Northline','Olivia Chen',48000,3,'Email','Proposal feedback','Our team is ready to review the revised scope. Could you send the implementation timeline?'],
['Forma Studio','Theo Park',32000,2,'WhatsApp','Meeting request','We can meet on Thursday to map the handoff. Can you confirm a time?'],
['Meridian Labs','Maya Singh',64000,3,'Email','Buying signal','Procurement has approved the budget. Please share the next steps for signature.'],
['Arc & Field','Noah Reed',28000,1,'WhatsApp','','We have budget for a new pipeline. We would like a walkthrough this month.'],
['Aster Goods','Leah Shah',36000,2,'Email','','Can we see how leads move between our sales teams?'],
['Offset Works','Luca Ortiz',18000,0,'Email','','We are looking into CRM options for our support team.'],
['Cedar House','Amara Bell',24000,1,'WhatsApp','','Could you share how WhatsApp follow-ups work?'],
['Onda Group','Eli Wong',52000,3,'Email','','The proposal is with our operations lead for review.'],
['Fieldnote','Sofia Lane',12000,0,'WhatsApp','','We want to track inbound enquiries in one place.'],
['Westward','Sam Ellis',42000,2,'Email','','We would like email and WhatsApp in a single inbox.'],
['Hearth Co.','Daniel Kim',21000,1,'Email','','Our new sales team is evaluating CRM options.'],
['Morrow','Iris Holt',16000,0,'WhatsApp','','Could you send a short overview of the onboarding process?']];
const closed=[['Atlas Supply',18000,'07-09'],['Grove Office',22000,'07-27'],['Kite Retail',26000,'08-12'],['Fig & Finch',18000,'08-25'],['Tenfold',36000,'09-08'],['Noon Studio',21000,'09-24'],['Terra Design',41000,'10-11'],['Oakline',26000,'10-28'],['Flint Systems',44000,'11-07'],['Cove Brands',38000,'11-23'],['Slate & Co.',24000,'12-04'],['Folio Works',32000,'12-07']];
function seed(){let deals=rows.map(([company,person,amount,stage,channel,reason,msg],i)=>({id:'d'+i,company,person,amount,stage,channel,reason,i,messages:[{out:false,text:msg,time:['09:42','09:31','09:18','09:05'][i%4],channel}],notes:[]}));deals[0].nextDate='2026-12-07';deals[1].nextDate='2026-12-08';deals[4].nextDate='2026-12-12';closed.forEach(([company,amount,day],i)=>deals.push({id:'w'+i,company,person:'Account team',amount,stage:4,channel:i%3===2?'WhatsApp':'Email',reason:'',i:i+12,date:'2026-'+day,messages:[],notes:[]}));[['Sage Junction',24000,'10-14'],['Blue Grove',33000,'11-09'],['Lattice Point',15500,'12-03']].forEach(([company,amount,day],i)=>deals.push({id:'l'+i,company,person:'Account team',amount,stage:5,channel:i%2?'WhatsApp':'Email',reason:'',i:i+24,closedOn:'2026-'+day,reached:[0,1,2,3,5],messages:[],notes:[]}));return {deals,runs:[{flow:0,company:'Cedar House',id:'d6',time:'09:10',steps:['Received WhatsApp enquiry','Matched company and contact','Qualified for discovery','Updated the pipeline','Prepared an email follow-up']},{flow:1,company:'Onda Group',id:'d7',time:'08:52',steps:['Read deal context','Prepared proposal check-in','Queued draft for review']},{flow:2,company:'Arc & Field',id:'d3',time:'08:36',steps:['Read discovery notes','Assigned sales owner','Added handoff to deal timeline']}],events:[{title:'Inbound enquiry qualified',company:'Cedar House',time:'09:10',ico:'agent',id:'d6'},{title:'Proposal follow-up drafted',company:'Onda Group',time:'08:52',ico:'mail',id:'d7'},{title:'Discovery handoff prepared',company:'Arc & Field',time:'08:36',ico:'pipeline',id:'d3'}],drafts:{d7:'Hi Eli, has your operations lead had a chance to review the proposal? I can walk through the implementation scope with your team.'},draftChannels:{d7:'Email'},seq:0}}
function emptyDb(){return {deals:[],events:[],runs:[],drafts:{},draftChannels:{}}}
function loadDemo(){
  try {
    const saved=JSON.parse(localStorage.getItem(key));
    if(Array.isArray(saved?.deals)&&saved.drafts)return {...emptyDb(),...saved,draftChannels:saved.draftChannels??{d7:'Email'}};
  } catch {}
  return seed();
}
let db=loadDemo(),cloudSession=null;
let targetValue=48000;
function redrawCloud(next){
  db=next;
  if($('#reply')===document.activeElement||$('#contact-query')===document.activeElement||$('#dialog').open){return}
  render();
}
window.KittyWorkspace={
  activate(session){
    closeDialog();
    window.dispatchEvent(new Event('workspace-changed'));
    cloudSession=session;
    db=session?.current()||loadDemo();
    asOf=session?today():demoDate;
    targetValue=session?session.target:48000;
    activeId='';
    $('#workspace-mode').textContent=session?'Shared workspace':'Sample data';
    $('#footer-mode').textContent=session?'Private team workspace':'Sample workspace';
    render();
  },
  redraw:redrawCloud,
  error:toast
};
let page='Overview',period=6,inboxFilter='All',activeId='d0',stageFilter='All stages',draftChannel='',busy=false,lastFocus=null;
const names=['Inbound qualification','Proposal follow-up','Discovery handoff'];
const stepsFor=[['Capture enquiry','Match contact','Assess fit','Update deal stage','Draft follow-up'],['Read proposal context','Compose check-in','Queue for review'],['Collect deal context','Assign sales owner','Log the handoff']];
const descriptions=['Route a WhatsApp or email enquiry through qualification and into the pipeline.','Prepare a contextual email for a proposal awaiting a decision.','Give the sales owner the context for the next discovery call.'];
const el=(n,attrs,inner)=>'<'+n+' '+attrs+'>'+inner+'</'+n+'>';
function save(){if(cloudSession){cloudSession.save(db);return}try{localStorage.setItem(key,JSON.stringify(db))}catch{toast('Browser storage unavailable. Changes last for this session.')} }
function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('show');clearTimeout(toast.timer);toast.timer=setTimeout(()=>e.classList.remove('show'),2700)}
function find(id){return db.deals.find(d=>d.id===id)}
function queue(){return db.deals.filter(d=>d.reason&&d.stage<4)}
function openDeals(){return db.deals.filter(d=>d.stage<4)}
function sum(ds){return ds.reduce((n,d)=>n+d.amount,0)}
function badge(d){return '<span class="tile t'+(d.i%5)+'" aria-hidden="true">'+esc(d.company.split(/\s+/).filter(w=>w!=='&').slice(0,2).map(w=>w[0]).join('').toUpperCase())+'</span>'}
function btn(label,action,cl='',ico=''){return '<button class="btn '+cl+'" data-act="'+action+'">'+(ico?icon(ico):'')+esc(label)+'</button>'}
function link(label,action){return '<button class="link" data-act="'+action+'">'+esc(label)+'</button>'}
function head(title,sub,action=''){return '<div class="pagehead"><div><div class="eyebrow">Sales workspace</div><h1>'+title+'</h1><p class="sub">'+sub+'</p></div>'+action+'</div>'}
function phead(title,sub,right=''){return '<div class="p-head"><div><h2>'+title+'</h2><p class="muted">'+sub+'</p></div>'+right+'</div>'}
function clock(){return new Date().toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'})}
function log(d,title,ico){db.events.unshift({id:d.id,company:d.company,title,ico,time:clock()});d.notes.unshift(title);d.notes.length=Math.min(200,d.notes.length)}
function showDialog(title,body){const dlg=$('#dialog');dlg.classList.remove('wide-dialog');if(!dlg.open)lastFocus=document.activeElement;dlg.innerHTML='<div class="dialog-head"><h2>'+esc(title)+'</h2><button class="icon-btn" aria-label="Close dialog" data-act="close">'+icon('close')+'</button></div><div class="dialog-body">'+body+'</div>';dlg.setAttribute('aria-label',title);if(!dlg.open)dlg.showModal()}
function closeDialog(){if($('#dialog').open)$('#dialog').close()}
const routes=Object.fromEntries(navItems.map(([name])=>[name.toLowerCase().replaceAll(' ','-'),name]));
function nav(p,updateUrl=true){
  if(!navItems.some(([name])=>name===p))return;
  page=p;
  document.body.classList.remove('open-menu');
  $('#menu').setAttribute('aria-expanded','false');
  closeDialog();
  if(updateUrl)window.history.pushState({},'', '#'+p.toLowerCase().replaceAll(' ','-'));
  render();
  window.scrollTo(0,0);
}
function route(){
  const fragment=location.hash.slice(1).toLowerCase();
  if(fragment==='main')return;
  nav(routes[fragment]||'Overview',false);
}
window.addEventListener('popstate',route);
window.addEventListener('hashchange',route);
function render(){document.title=page+' · KittyCorp CRM';$('#crumb').textContent=page;$('#nav').innerHTML=navItems.map(([n,i])=>'<button data-act="nav:'+n+'" '+(page===n?'class="active" aria-current="page"':'')+' aria-label="'+n+'">'+icon(i)+'<span>'+n+'</span>'+(n==='Inbox'?'<em>'+db.deals.filter(d=>d.messages.length).length+'</em>':'')+'</button>').join('');$('#main').innerHTML=({Overview:overview,Analytics:analyticsPage,Pipeline:pipeline,Contacts:contacts,Inbox:inbox,Automations:automations,'Review desk':agent})[page]()}
db.draftChannels??={d7:'Email'};

function item(d,action='deal',tag=''){return '<button class="queue-item" data-act="'+action+':'+d.id+'">'+badge(d)+'<span class="row-text"><strong>'+esc(d.company)+'</strong><small>'+esc(d.person)+' · '+esc(d.channel)+'</small></span>'+(tag?'<span class="chip warm">'+esc(tag)+'</span>':'')+'</button>'}
function activity(e){return '<button class="activity" style="width:100%;text-align:left;padding:0" data-act="deal:'+e.id+'"><span class="activity-icon">'+icon(e.ico)+'</span><span><strong>'+esc(e.title)+'</strong><small>'+esc(e.company)+'</small></span><time>'+esc(e.time)+'</time></button>'}
function pipeline(){const shown=stages.map((s,i)=>[s,i]).filter(([s])=>stageFilter==='All stages'||stageFilter===s);return head('Deal pipeline','Track each opportunity from first contact to close.',btn('Add deal','newdeal','primary','plus'))+'<div class="toolbar"><div><strong>'+money(sum(openDeals()))+'</strong> <span class="muted"> across '+openDeals().length+' open opportunities</span></div><div class="header-actions">'+btn('Export CSV','export','small','note')+'<select class="filter" id="stageFilter" aria-label="Filter pipeline by stage">'+['All stages',...stages].map(s=>'<option '+(s===stageFilter?'selected':'')+'>'+s+'</option>').join('')+'</select></div></div><div class="board">'+shown.map(([s,i])=>{const ds=db.deals.filter(d=>d.stage===i);return '<section class="column" data-stage="'+i+'" style="--c:'+colors[i]+'"><div class="col-head"><div class="split"><strong>'+s+'</strong><span class="chip">'+ds.length+'</span></div><small>'+money(sum(ds))+'</small></div>'+ds.map(d=>'<button class="deal" draggable="true" data-id="'+d.id+'" data-act="deal:'+d.id+'"><strong>'+esc(d.company)+'</strong><small>'+esc(d.person)+'</small><span class="split"><b>'+money(d.amount)+'</b>'+icon(d.channel==='Email'?'mail':'whatsapp')+'</span></button>').join('')+'</section>'}).join('')+'</div>'}
function channels(){return '<div class="seg" aria-label="Inbox channels">'+['All','Email','WhatsApp'].map(s=>'<button class="'+(inboxFilter===s?'sel':'')+'" data-act="filter:'+s+'">'+s+'</button>').join('')+'</div>'}
function draftFor(d){return 'Hi '+d.person.split(' ')[0]+', '+(d.stage===3?'thanks for reviewing the proposal. I can walk you through the implementation schedule and answer any questions before signature.':d.stage===2?'I can help plan your discovery session. Which two workflows would you like us to focus on?':d.stage===1?'thanks for sharing your requirements. Would you be available for a short discovery call to map your team’s workflow?':'thanks for reaching out. Could you share your budget range and when you would like to get started?')}
function inbox(){const ds=db.deals.filter(d=>d.messages.length&&(inboxFilter==='All'||d.messages.some(m=>m.channel===inboxFilter)||(db.drafts[d.id]&&inboxFilter===(db.draftChannels?.[d.id]||'Email'))));if(!ds.some(d=>d.id===activeId))activeId=ds[0]?.id||'';const d=find(activeId);let right='<div class="empty">Select a conversation.</div>';
if(d){const ch=inboxFilter!=='All'?inboxFilter:(draftChannel||(db.drafts[d.id]?(db.draftChannels?.[d.id]||'Email'):d.channel));right='<div class="conv-head split"><div class="detail-title">'+badge(d)+'<div class="row-text"><strong>'+esc(d.person)+'</strong><small>'+esc(d.company)+' · '+stages[d.stage]+'</small></div></div>'+link('View deal','deal:'+d.id)+'</div><div class="messages">'+d.messages.filter(m=>inboxFilter==='All'||m.channel===inboxFilter).map(m=>'<div class="message '+(m.out?'out':'')+'">'+esc(m.text)+'<small>'+esc(m.channel)+' · '+esc(m.time)+(m.out?' · Saved reply':'')+'</small></div>').join('')+'</div><form class="compose" id="replyForm"><label class="fieldlabel" for="reply">Reply via '+esc(ch)+'</label><textarea id="reply" maxlength="3000" required placeholder="Write a reply…">'+esc((db.draftChannels?.[d.id]||'Email')===ch?db.drafts[d.id]||'':'')+'</textarea><div class="split">'+btn('Suggest reply','draft:'+d.id,'small','agent')+btn('Save draft','savedraft:'+d.id,'small')+'<button class="btn primary small" type="submit">Save reply</button></div></form>'}
return head('Conversation inbox','Review conversations and save replies for your team.')+'<div class="toolbar">'+channels()+'<span class="meta">'+ds.length+' conversations</span></div><section class="inbox"><div class="threads">'+(ds.map(a=>'<button class="thread '+(a.id===activeId?'selected':'')+'" data-act="thread:'+a.id+'">'+badge(a)+'<span class="row-text"><strong>'+esc(a.company)+'</strong><small>'+esc(a.person)+' · '+esc(a.channel)+'</small></span></button>').join('')||'<div class="empty">No conversations in this channel.</div>')+'</div><div class="conversation">'+right+'</div></section>'}
function automations(){
 const i=selectedFlow,icons=['inbox','users','agent','pipeline','mail'];
 const records=db.runs.map((r,idx)=>({r,idx})).filter(entry=>entry.r.flow===i);
 return analyticsHead('Workflow operations','Run qualification, draft follow-ups and review workflow history.')+
 '<section class="analytics-card"><div class="flow-tabs">'+names.map((n,j)=>'<button class="'+(j===i?'selected':'')+'" data-act="flowtab:'+j+'">'+esc(n)+'</button>').join('')+'</div><div class="flow-canvas" aria-label="Workflow sequence">'+stepsFor[i].map((s,j)=>'<div class="flow-node"><span class="node-box">'+icon(i===0?icons[j]:['brief','agent','checklist'][j])+'</span><span>'+esc(s)+'</span></div>').join('')+'</div><div class="flow-tools"><p>'+descriptions[i]+'</p>'+btn('Workflow details','workflow:'+i,'small')+'</div></section><div class="ledger-head">Execution history</div><section class="analytics-card">'+(records.map(({r,idx})=>'<button class="work-row" data-act="run:'+idx+'"><span class="stepicon">'+icon('check')+'</span><span class="row-text"><strong>'+esc(r.company)+'</strong><small>'+r.steps.length+' steps · '+esc(r.time)+'</small></span><span class="chip green">Completed</span></button>').join('')||'<p class="empty">No executions for this workflow.</p>')+'</section>'
}
function agent(){const q=queue();return head('Review desk','Review buying signals, check the evidence, and approve a next step.')+'<div class="k-desk-intro"><div><strong>Ask Lisa</strong><small>Get a company briefing or explore the next move on a deal.</small></div><button type="button" data-k-open="" class="btn primary">Open chat</button></div>'+'<div class="grid"><section class="panel">'+phead('Needs your review','Each decision links to its original conversation.','<span class="chip">'+q.length+' open</span>')+(q.map(d=>item(d,'review',d.reason)).join('')||'<div class="empty">All conversations reviewed.</div>')+'</section><section class="panel">'+phead('Agent brief','Inbound qualification policy.')+'<p class="brief">Qualify inbound leads. Keep the sales rep in control of outreach.</p><div class="callout">A stated budget of at least $10,000 and a buying timeline of 90 days or less qualify an enquiry. Other enquiries stay in New lead for a rep to review.</div><h3 class="subhead">Pending drafts</h3>'+((Object.entries(db.drafts).filter(([id,t])=>t.trim()&&find(id)).map(([id])=>item(find(id),'opendraft','Draft')).join(''))||'<div class="empty">No pending drafts.</div>')+'</section></div>'}


const accent='#3559ee',stageColors=colors;
const monthNames=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const weight=[0.10,0.35,0.60,0.80,1,0];
let revenueMode='Monthly',selectedFlow=0;
function forecast(ds){return ds.reduce((v,d)=>v+d.amount*weight[d.stage],0)}
function dealStageHistory(d){return d.reached||Array.from({length:Math.min(d.stage,4)+1},(_,i)=>i)}
function revenueMonths(){
  const [year,month]=asOf.split('-').map(Number);
  const buckets=new Map();
  for(const deal of db.deals){
    if(deal.stage!==4||!deal.date||deal.date>asOf)continue;
    const prefix=deal.date.slice(0,7);
    if(!buckets.has(prefix))buckets.set(prefix,[]);
    buckets.get(prefix).push(deal);
  }
  return Array.from({length:period},(_,i)=>{
    const date=new Date(Date.UTC(year,month-period+i,1));
    const prefix=date.toISOString().slice(0,7);
    const deals=buckets.get(prefix)||[];
    return {name:monthNames[date.getUTCMonth()],prefix,deals,value:sum(deals),target:targetValue,partial:prefix===asOf.slice(0,7)};
  });
}
function analyticsHead(title,subtitle,control=''){
  return '<div class="analytic-head"><div><div class="section-tag"><span class="rule"></span> Revenue operations</div><h1>'+title+'</h1><p>'+subtitle+'</p></div>'+control+'</div>'
}
function micro(values,color){
  let max=Math.max(1,...values);
  return '<svg viewBox="0 0 75 29" class="micro" aria-hidden="true">'+values.map((v,i)=>'<rect x="'+(i*(75/values.length))+'" y="'+(28-25*v/max)+'" width="'+Math.max(2,75/values.length-3)+'" height="'+(1+25*v/max)+'" rx="1.4" fill="'+color+'" opacity="'+(.38+i*.62/Math.max(1,values.length-1))+'"/>').join('')+'</svg>'
}
function metrics(months){
 const ds=openDeals(),st=stages.slice(0,4).map((_,i)=>ds.filter(d=>d.stage===i));
 const data=[
 ['Won revenue',money(months.reduce((a,m)=>a+m.value,0)),months.reduce((a,m)=>a+m.deals.length,0)+' wins · '+months[0].name+'–'+months.at(-1).name,months.map(m=>m.value),accent,'chart'],
 ['Open pipeline',money(sum(ds)),ds.length+' open opportunities',st.map(sum),stageColors[2],'pipeline'],
 ['Weighted forecast',money(forecast(ds)),'Based on stage probability',st.map(forecast),stageColors[1],'target'],
 ['Needs attention',String(needsAttention(ds).length),'Follow-ups and reviews',st.map(g=>needsAttention(g).length),'#d89735','flag']];
 return '<div class="metric-strip">'+data.map(([label,num,detail,vals,c,ico],i)=>'<button class="metric" data-act="'+['revenueall','nav:Pipeline','weights','attention'][i]+'"><span class="metric-label"><span class="metric-glyph">'+icon(ico)+'</span>'+label+'</span><span class="metric-value">'+num+'</span><span class="metric-note">'+detail+'</span>'+micro(vals,c)+'</button>').join('')+'</div>'
}
function priceSeries(months){
 let booked=0,quota=0;
 return months.map(m=>{booked+=m.value;quota+=m.target;return {...m,booked:revenueMode==='Monthly'?m.value:booked,quota:revenueMode==='Monthly'?m.target:quota}})
}
function smooth(points){return points.reduce((p,xy,i)=>{if(!i)return 'M'+xy.join(' ');let [a,b]=points[i-1],[x,y]=xy,mid=(x+a)/2;return p+' C'+[mid,b,mid,y,x,y].join(' ')},'')}
function revenuePanel(months){
 const series=priceSeries(months),peak=Math.max(1,...series.flatMap(p=>[p.booked,p.quota])),unit=peak>200000?50000:peak>60000?25000:10000,top=Math.ceil(peak/unit)*unit;
 const compact=typeof matchMedia==='function'&&matchMedia('(max-width: 520px)').matches,w=compact?390:720,h=211,left=compact?43:54,right=w-25,bottom=175,y=v=>bottom-v/top*151,x=i=>left+(right-left)*i/(series.length-1);
 const pts=series.map((p,i)=>[x(i),y(p.booked)]),actual=smooth(pts),target=smooth(series.map((p,i)=>[x(i),y(p.quota)]));
 const ticks=Array.from({length:5},(_,i)=>{let value=top*i/4;return '<line x1="'+left+'" x2="'+right+'" y1="'+y(value)+'" y2="'+y(value)+'" stroke="#e2e8f2" stroke-dasharray="2 5"/><text x="0" y="'+(y(value)+4)+'">'+short(value)+'</text>'}).join('');
 let dots=series.map((p,i)=>'<g class="plot-point" tabindex="0" focusable="true" role="button" data-act="month:'+p.prefix+'" data-month="'+i+'" aria-label="'+p.name+' booked '+money(p.booked)+', target '+money(p.quota)+'. View won deals."><rect x="'+Math.max(left-12,x(i)-(right-left)/(series.length-1)/2)+'" y="0" width="'+Math.min((right-left)/(series.length-1),(i===0||i===series.length-1)?(right-left)/(series.length-1)/2+12:999)+'" height="182" fill="transparent"/><line class="cursor-line" x1="'+x(i)+'" x2="'+x(i)+'" y1="15" y2="'+bottom+'" stroke="#8a9cc7" stroke-dasharray="3 4"/><circle cx="'+x(i)+'" cy="'+y(p.booked)+'" r="4.5" fill="'+accent+'" stroke="#ffffff" stroke-width="2"/><text x="'+x(i)+'" y="199" text-anchor="middle">'+p.name+(p.partial?'*':'')+'</text></g>').join('');
 return '<section class="analytics-card performance"><div class="card-top"><div><h2>Revenue performance</h2><p>Closed-won value against sales target</p></div><div class="chart-switch">'+['Monthly','Cumulative'].map(v=>'<button data-act="mode:'+v+'" aria-pressed="'+(v===revenueMode)+'">'+v+'</button>').join('')+'</div></div><div class="chart-legend"><span><i class="line-key"></i>Won revenue</span><span><i class="target-key"></i>Target</span></div><svg class="revenue-plot" viewBox="0 0 '+w+' '+h+'" role="group" aria-label="Interactive revenue chart"><defs><linearGradient id="revenueArea" x1="0" x2="0" y1="0" y2="1"><stop stop-color="'+accent+'" stop-opacity=".20"/><stop offset="1" stop-color="'+accent+'" stop-opacity=".015"/></linearGradient></defs>'+ticks+'<path d="'+actual+' L'+right+' '+bottom+' L'+left+' '+bottom+'Z" fill="url(#revenueArea)"/><path d="'+target+'" fill="none" stroke="#8393af" stroke-width="2" stroke-dasharray="6 6"/><path d="'+actual+'" fill="none" stroke="'+accent+'" stroke-width="3.5"/>'+dots+'</svg><div class="plot-readout" id="plotReadout">'+readout(series.at(-1))+'</div></section>'
}
function readout(p){return '<strong>'+p.name+(p.partial?' 1–'+Number(asOf.slice(-2)):' '+p.prefix.slice(0,4))+'</strong><span>'+money(p.booked)+' won</span><span>'+money(p.quota)+' '+(revenueMode==='Monthly'?'monthly':'cumulative')+' target</span>'}
function mixPanel(){
 const ds=openDeals(),total=sum(ds),groups=stages.slice(0,4).map((name,i)=>({name,i,deals:ds.filter(d=>d.stage===i)}));
 let pos=0;
 const arcs=groups.map(g=>{const pct=total?sum(g.deals)*100/total:0,start=pos;pos+=pct;if(!pct)return '';return '<circle cx="90" cy="90" r="68" fill="none" stroke="'+stageColors[g.i]+'" stroke-width="15" pathLength="100" stroke-dasharray="'+Math.max(.01,pct-1.2)+' '+(100-Math.max(.01,pct-1.2))+'" stroke-dashoffset="'+(-start)+'" transform="rotate(-90 90 90)"><title>'+g.name+' · '+money(sum(g.deals))+'</title></circle>'}).join('');
 const ticks=Array.from({length:72},(_,i)=>'<line x1="90" y1="5" x2="90" y2="'+(i%6===0?11:8)+'" transform="rotate('+i*5+' 90 90)" stroke="#dfe7f4"/>').join('');
 return '<section class="analytics-card mix-card"><div class="card-top"><div><h2>Pipeline mix</h2><p>Open value by stage</p></div>'+icon('pipeline')+'</div><div class="mix-body"><svg viewBox="0 0 180 180" class="mix-ring" role="img" aria-label="Open pipeline '+money(total)+'">'+ticks+'<circle cx="90" cy="90" r="68" fill="none" stroke="#e9eef8" stroke-width="15"/>'+arcs+'<text x="90" y="89" text-anchor="middle" class="ring-num">'+short(total)+'</text><text x="90" y="108" text-anchor="middle" class="ring-label">OPEN VALUE</text></svg><div class="mix-legend">'+groups.map(g=>'<button data-act="stageview:'+g.i+'"><span><i style="background:'+stageColors[g.i]+'"></i>'+g.name+'</span><b>'+Math.round(total?sum(g.deals)/total*100:0)+'%</b></button>').join('')+'</div></div></section>'
}
function cohortPanel(){
 const cohort=db.deals,cohortTotal=cohort.length;
 return '<section class="analytics-card"><div class="card-top"><div><h2>Stage conversion</h2><p>Share of all opportunities that reached each stage</p></div>'+icon('pipeline')+'</div><div class="cohort">'+stages.map((s,i)=>{const n=cohort.filter(d=>dealStageHistory(d).includes(i)).length,pct=cohortTotal?n*100/cohortTotal:0;return '<button data-act="cohort:'+i+'"><span>'+s+'</span><span class="cohort-track"><i style="width:'+pct+'%;background:'+stageColors[i]+'"></i></span><b>'+n+'</b><small>'+Math.round(pct)+'%</small></button>'}).join('')+'</div></section>'
}
function channelPanel(){
 const ds=openDeals(),groups=['Email','WhatsApp'].map(name=>({name,ds:ds.filter(d=>d.channel===name)})),max=Math.max(1,...groups.map(g=>sum(g.ds)));
 return '<section class="analytics-card"><div class="card-top"><div><h2>Channel performance</h2><p>Pipeline and forecast by source</p></div>'+icon('inbox')+'</div><div class="channel-rows">'+groups.map(g=>'<button data-act="channel:'+g.name+'"><span class="channel-title">'+icon(g.name==='Email'?'mail':'whatsapp')+g.name+'<small>'+g.ds.length+' opportunities</small></span><span class="dual-bars"><i style="width:'+sum(g.ds)/max*100+'%"></i><i style="width:'+forecast(g.ds)/max*100+'%"></i></span><span class="channel-totals"><b>'+short(sum(g.ds))+'</b> pipeline · <b>'+short(forecast(g.ds))+'</b> forecast</span></button>').join('')+'</div></section>'
}
function opportunityTable(ds){return ds.length?'<div class="deal-table"><table><thead><tr><th>Account</th><th>Stage</th><th>Source</th><th>Deal value</th></tr></thead><tbody>'+ds.map(d=>'<tr><td><button class="account-link" data-act="deal:'+d.id+'">'+badge(d)+'<span>'+esc(d.company)+'<small>'+esc(d.person)+'</small></span></button></td><td><span class="stage-pill"><i style="background:'+stageColors[d.stage]+'"></i>'+stages[d.stage]+'</span></td><td>'+esc(d.channel)+'</td><td>'+money(d.amount)+'</td></tr>').join('')+'</tbody></table></div>':'<div class="empty">No matching opportunities.</div>'}
function overview(){
 const months=revenueMonths();
 return analyticsHead('Sales overview','Track revenue, open deals and the follow-ups that need you.',
   periodControls(btn('Add deal','newdeal','primary','plus')))
   +metrics(months)
   +'<div class="hero-grid overview-grid">'+revenuePanel(months)+priorityPanel()+'</div>'
   +'<div class="overview-bottom"><section class="analytics-card">'
   +phead('Top opportunities','Largest open deals by value',link('View pipeline','nav:Pipeline'))
   +opportunityTable([...openDeals()].sort((a,b)=>b.amount-a.amount).slice(0,5))
   +'</section>'+mixPanel()+'</div>';
}
function listReport(title,ds,description){showDialog(title,'<p class="muted">'+esc(description)+'</p>'+opportunityTable(ds));$('#dialog').classList.add('wide-dialog')}
function handleAnalytics(a,id){
 switch(a){
 case 'attention':listReport('Needs attention',needsAttention().map(({deal})=>deal),'Open deals with follow-ups due within 7 days and conversations awaiting review.');break;
 case 'outcome-channel':{
   const group=outcomeGroups(db.deals,reportingWindow()).find(item=>item.channel===id);
   if(group)listReport(group.channel+' performance',[...group.active,...group.won,...group.lost],money(sum(group.active))+' open · '+money(sum(group.won))+' won in the selected period');
   break;
 }
 case 'outcomes':{
   const range=reportingWindow();
   const {won,lost}=reportOutcomes(db.deals,range.start,range.end);
   const records=id==='won'?won:id==='lost'?lost:[...won,...lost];
   listReport(id==='won'?'Won deals':id==='lost'?'Lost deals':'Closed outcomes',records,reportDate(range.start)+' – '+reportDate(range.end,true));
   break;
 }
 case 'mode': revenueMode=id;render();break;
 case 'month':{const months=revenueMonths();const m=months.find(p=>p.prefix===id);if(m){const ds=revenueMode==='Monthly'?m.deals:months.filter(p=>p.prefix<=id).flatMap(p=>p.deals);listReport(m.name+' revenue',ds,money(sum(ds))+' booked · '+(revenueMode==='Monthly'?'Monthly':'Cumulative')+' detail')}break}
 case 'cohort':listReport(stages[+id]+' conversion',db.deals.filter(d=>dealStageHistory(d).includes(+id)),'Opportunities that have reached this stage.');break;
 case 'channel':{const deals=openDeals().filter(d=>d.channel===id);listReport(id+' pipeline',deals,money(sum(deals))+' open · '+money(forecast(deals))+' weighted');break}
 case 'revenueall':listReport('Won revenue',revenueMonths().flatMap(m=>m.deals),'Closed opportunities in the selected reporting period.');break;
 case 'weights':showDialog('Forecast assumptions','<p>Each open deal contributes its value multiplied by its stage probability.</p>'+stages.slice(0,4).map((s,i)=>'<div class="weight-row"><span>'+s+' · '+weight[i]*100+'%</span><b>'+money(forecast(openDeals().filter(d=>d.stage===i)))+'</b></div>').join('')+'<div class="weight-row"><strong>Weighted forecast</strong><b>'+money(forecast(openDeals()))+'</b></div>');break;
 case 'flowtab':selectedFlow=+id;render();break;
 }
}
function highlightMonth(e){
 const point=e.target.closest?.('[data-month]');if(!point)return;
 const p=priceSeries(revenueMonths())[Number(point.dataset.month)];if(p)$('#plotReadout').innerHTML=readout(p)
}
document.addEventListener('pointerover',highlightMonth);
document.addEventListener('focusin',highlightMonth);
document.addEventListener('keydown',e=>{const b=e.target.closest?.('.plot-point');if(b&&['Enter',' '].includes(e.key)){e.preventDefault();handleAnalytics('month',b.dataset.act.split(':')[1])}});

if(typeof matchMedia==='function')matchMedia('(max-width: 520px)').addEventListener?.('change',()=>{if(page==='Overview'||page==='Analytics')render()});

function dealDialog(id){const d=find(id);if(!d)return;showDialog(d.company,'<div class="detail-title">'+badge(d)+'<div class="row-text"><strong>'+esc(d.person)+'</strong><small>'+esc(d.channel)+''+(d.owner?' · '+esc(d.owner):'')+'</small></div></div><div class="detail-grid"><div class="fact"><small>Deal value</small>'+money(d.amount)+'</div><div class="fact"><small>Weighted value</small>'+money(d.amount*weight[d.stage])+'</div></div><label for="editStage" class="fieldlabel">Pipeline stage</label><select id="editStage" data-id="'+id+'" class="filter">'+stages.map((s,i)=>'<option value="'+i+'" '+(d.stage===i?'selected':'')+'>'+s+'</option>').join('')+'</select>'+(d.nextDate?'<div class="followup-callout"><span>'+icon('clock')+' Follow-up · '+esc(d.nextDate)+'</span>'+btn('Mark complete','finish-follow-up:'+id,'small','check')+'</div>':'')+'<div class="actionrow">'+btn('Edit deal','edit:'+id,'','note')+'</div><h3 class="subhead">Account timeline</h3>'+(d.notes.length?d.notes.slice(0,5).map(n=>'<p class="callout">'+esc(n)+'</p>').join(''):'<p class="muted">'+(d.date?'Closed on '+esc(d.date):'Opportunity recorded in the '+esc(stages[d.stage].toLowerCase())+' stage.')+'</p>')+'<div class="k-deal-link"><button type="button" class="k-launch" data-k-open="'+esc('Brief me on '+d.company)+'">Ask Lisa about this deal</button></div>'+(d.messages.length?'<div class="actionrow">'+btn('Open conversation','openchat:'+id,'primary','inbox')+'</div>':''))}
function move(id,stage){const d=find(id);if(!d||!Number.isInteger(stage)||!stages[stage]||d.stage===stage)return;let old=d.stage;d.reached=[...new Set([...dealStageHistory(d),stage])];d.stage=stage;if(stage===4){d.date=cloudSession?today():asOf;d.reason=''}else delete d.date;if(stage===5){d.closedOn=cloudSession?today():asOf;d.reason=''}else delete d.closedOn;log(d,'Moved from '+stages[old]+' to '+stages[stage],'pipeline');save();render();toast('Deal moved to '+stages[stage])}
function review(id){let d=find(id);if(!d)return;const msg=[...d.messages].reverse().find(m=>!m.out);const why={'Proposal feedback':'The buyer asked for an implementation timeline before reviewing the revised scope.','Meeting request':'The buyer proposed a discovery meeting and needs the rep to confirm availability.','Buying signal':'The buyer confirmed budget approval and requested signature instructions.','Qualification review':'The enquiry falls outside the qualification policy. Ask about budget and timing before advancing it.'};const response=d.reason==='Proposal feedback'?'I’ll send the implementation timeline alongside the revised scope. Is there a launch date we should plan around?':d.reason==='Meeting request'?'Thursday works for a discovery call. Which time and timezone work best for your team?':d.reason==='Buying signal'?'I’ll prepare the signature steps and confirm the procurement contact with you.':null;const suggestion=response?'Hi '+d.person.split(' ')[0]+', '+response:draftFor(d);
showDialog('Review conversation','<div class="detail-title">'+badge(d)+'<div class="row-text"><strong>'+esc(d.company)+'</strong><small>'+esc(d.person)+' · '+esc(d.channel)+'</small></div></div><h3 class="subhead">Customer message</h3><div class="callout">'+esc(msg?.text||'No inbound message.')+'</div><h3 class="subhead">'+esc(d.reason||'Suggested next step')+'</h3><p>'+esc(why[d.reason]||'Review the latest message before replying.')+'</p><label class="fieldlabel" for="approvalText">Suggested reply</label><textarea id="approvalText" class="field" rows="4" maxlength="3000">'+esc(suggestion)+'</textarea><div class="actionrow">'+btn('Approve draft','approve:'+id,'primary','check')+btn('View deal','deal:'+id)+'</div>')}
function steps(list,done=list.length){return '<ol class="flow">'+list.map((s,i)=>'<li class="step '+(i<done?'done':'')+'"><span class="stepicon">'+icon(i<done?'check':['inbox','users','agent','pipeline','mail'][i%5])+'</span><span><strong>'+esc(typeof s==='string'?s:s[0])+'</strong>'+(Array.isArray(s)?'<small>'+esc(s[1])+'</small>':'')+'</span></li>').join('')+'</ol>'}
function runDetail(idx){const r=db.runs[idx];if(!r)return;showDialog(names[r.flow],'<span class="chip green">Completed workflow</span><p><strong>'+esc(r.company)+'</strong> · '+esc(r.time)+'</p>'+steps(r.steps)+'<div class="actionrow">'+btn('View deal','deal:'+r.id,'primary')+(r.flow!==2?btn('Open conversation','openchat:'+r.id):'')+'</div>')}
function workflow(i){const eligible=db.deals.filter(d=>i===1?d.stage===3:d.stage===2);showDialog(names[i],'<p>'+descriptions[i]+'</p>'+steps(stepsFor[i],0)+(i===0?'<div class="callout">Starts when an opportunity is added. Budget and buying timeline determine qualification.</div>':'<label class="fieldlabel" for="workflowDeal">Opportunity</label><select class="field" id="workflowDeal">'+eligible.map(d=>'<option value="'+d.id+'">'+esc(d.company)+'</option>').join('')+'</select>'+(i===2&&eligible.length?'<label class="fieldlabel" for="workflowOwner">Assign to</label><input class="field" id="workflowOwner" placeholder="Sales owner" maxlength="65">':'')+'<div class="actionrow">'+(eligible.length?btn(i===1?'Prepare follow-up':'Assign handoff','runflow:'+i,'primary'):'<p class="muted">No eligible deals in this stage.</p>')+'</div>'))}
function completeRun(d,i,list){db.runs.unshift({flow:i,company:d.company,id:d.id,time:clock(),steps:list});save();render();runDetail(0)}
function newDeal(){showDialog('Add opportunity','<form id="dealForm">'+[['company','Company','text'],['person','Contact name','text'],['amount','Deal value (USD)','number']].map(([id,label,type])=>'<label for="'+id+'" class="fieldlabel">'+label+'</label><input class="field" id="'+id+'" type="'+type+'" '+(type==='number'?'min="1" max="99999999"':'maxlength="65"')+' required>').join('')+'<label for="contactEmail" class="fieldlabel">Contact email</label><input class="field" id="contactEmail" type="email" autocomplete="off" maxlength="254" placeholder="Optional"><label for="timeline" class="fieldlabel">Buying timeline in days</label><input class="field" id="timeline" type="number" min="1" max="1800" placeholder="Unknown"><label for="ch" class="fieldlabel">Inbound channel</label><select class="field" id="ch"><option>Email</option><option>WhatsApp</option></select><label for="enquiry" class="fieldlabel">Enquiry message</label><textarea class="field" id="enquiry" rows="2" maxlength="3000" placeholder="Optional"></textarea><div class="actionrow"><button class="btn primary">Create deal</button></div></form>')}
function searchRows(v){const term=v.toLowerCase().trim();let res=navItems.filter(n=>n[0].toLowerCase().includes(term)).map(([n,i])=>'<button data-act="nav:'+n+'">'+icon(i)+'<span>'+n+'</span></button>');res=res.concat(db.deals.filter(d=>(d.company+' '+d.person).toLowerCase().includes(term)).slice(0,12).map(d=>item(d)));$('#results').innerHTML=res.join('')||'<div class="empty">No matches.</div>'}
function search(){showDialog('Search workspace','<input id="query" class="field" aria-label="Search pages, companies, or contacts" placeholder="Search pages, companies, or contacts…"><div id="results" class="results"></div>');searchRows('');$('#query').focus()}
function selectChat(id,draft=false){if(!find(id))return;activeId=id;inboxFilter=draft?(db.draftChannels[id]||'Email'):'All';draftChannel=draft?inboxFilter:'';nav('Inbox')}
document.addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b||busy)return;e.preventDefault();const [a,id]=b.dataset.act.split(':');const d=find(id);handleAnalytics(a,id);switch(a){case 'nav':if(id==='Pipeline')stageFilter='All stages';nav(id);break;case 'close':closeDialog();break;case 'review':review(id);break;case 'deal':dealDialog(id);break;case 'edit':editDeal(id);break;case 'finish-follow-up':{if(!d?.nextDate)break;delete d.nextDate;log(d,'Completed scheduled follow-up','check');save();render();dealDialog(id);break;}case 'export':exportPipeline();break;case 'savedraft':saveDraft(id);break;case 'newdeal':newDeal();break;case 'workflow':workflow(+id);break;case 'run':runDetail(+id);break;case 'runflow':{const target=find($('#workflowDeal').value);if(!target)return;let list;if(+id===1){db.draftChannels[target.id]='Email';db.drafts[target.id]=draftFor(target);list=['Read proposal for '+target.company,'Drafted email check-in','Queued reply for review'];log(target,'Proposal follow-up drafted','mail')}else{const owner=$('#workflowOwner').value.trim()||target.owner;if(!owner){toast('Enter the sales owner');return}target.owner=owner;list=['Read discovery context','Assigned '+owner,'Logged discovery handoff'];log(target,'Discovery handoff assigned to '+owner,'brief')}completeRun(target,+id,list);break}case 'stageview':stageFilter=stages[+id];nav('Pipeline');break;case 'approve':{const t=$('#approvalText').value.trim();if(!t){toast('Enter a reply to approve');break}db.draftChannels[id]=d.channel;db.drafts[id]=t;d.reason='';log(d,'Agent draft approved','checklist');save();selectChat(id,true);toast('Approved draft ready in the inbox');break}case 'openchat':selectChat(id);break;case 'opendraft':selectChat(id,true);break;case 'filter':inboxFilter=id;draftChannel='';render();break;case 'thread':activeId=id;draftChannel='';render();break;case 'draft':db.draftChannels[id]=inboxFilter==='All'?(draftChannel||d.channel):inboxFilter;db.drafts[id]=draftFor(d);save();render();$('#reply').focus();break}});
document.addEventListener('change',e=>{if(e.target.id==='period'){period=+e.target.value;render()}if(e.target.id==='stageFilter'){stageFilter=e.target.value;render()}if(e.target.id==='editStage'){const id=e.target.dataset.id;move(id,+e.target.value);dealDialog(id)}});
document.addEventListener('input',e=>{if(e.target.id==='query')searchRows(e.target.value);if(e.target.id==='contact-query')renderContacts(e.target.value);});
document.addEventListener('submit',e=>{e.preventDefault();if(busy)return;if(e.target.id==='edit-form'){applyEdit(e.target);return}if(e.target.id==='dealForm'){const company=$('#company').value.trim(),person=$('#person').value.trim();if(!company||!person){toast('Enter a company and contact');return}const d={id:'d'+(globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2)),createdAt:Date.now(),company,person,email:$('#contactEmail').value.trim(),amount:+$('#amount').value,stage:0,channel:$('#ch').value,reason:'',i:db.deals.length,messages:[],notes:[]};const days=Number($('#timeline').value),qualified=days>0&&days<=90&&d.amount>=10000;
d.stage=qualified?1:0;d.reached=qualified?[0,1]:[0];d.reason=qualified?'':'Qualification review';
d.messages.push({out:false,channel:d.channel,time:clock(),text:$('#enquiry').value.trim()||('Inbound enquiry recorded with a budget of '+money(d.amount)+(days?' and a buying timeline of '+days+' days.':'. Buying timeline awaiting confirmation.'))});
db.deals.unshift(d);db.drafts[d.id]=draftFor(d);db.draftChannels[d.id]='Email';
db.runs.unshift({flow:0,company:d.company,id:d.id,time:clock(),steps:['Captured '+d.channel+' enquiry','Created account record',qualified?'Budget and timeline qualified':'Rep review required','Recorded in '+stages[d.stage], 'Prepared email follow-up']});
log(d,'Opportunity created','pipeline');log(d,qualified?'Inbound enquiry qualified':'Qualification review requested','agent');log(d,'Email follow-up drafted','mail');save();stageFilter='All stages';nav('Pipeline');dealDialog(d.id)}if(e.target.id==='replyForm'){const d=find(activeId),t=$('#reply').value.trim();if(!t||!d)return;if(d.messages.length>=200){toast('This conversation has reached its 200-message limit. Keep the new reply as a draft.');return}const channel=inboxFilter==='All'?(draftChannel||db.draftChannels[d.id]||d.channel):inboxFilter;d.messages.push({out:true,text:t,channel,time:clock()});delete db.drafts[d.id];delete db.draftChannels[d.id];d.reason='';log(d,channel+' reply saved','inbox');save();render();toast('Reply saved to the conversation')}});
document.addEventListener('dragstart',e=>{let d=e.target.closest('.deal');if(d)e.dataTransfer.setData('text/plain',d.dataset.id)});document.addEventListener('dragover',e=>{let c=e.target.closest('.column');if(c){e.preventDefault();c.classList.add('over')}});document.addEventListener('dragleave',e=>{let c=e.target.closest('.column');if(c&&!c.contains(e.relatedTarget))c.classList.remove('over')});document.addEventListener('drop',e=>{let c=e.target.closest('.column');if(c){e.preventDefault();c.classList.remove('over');move(e.dataTransfer.getData('text/plain'),+c.dataset.stage)}});
$('#menu').innerHTML=icon('menu');$('#menu').onclick=()=>$('#menu').setAttribute('aria-expanded',String(document.body.classList.toggle('open-menu')));$('#shade').onclick=()=>{$('#menu').setAttribute('aria-expanded','false');document.body.classList.remove('open-menu')};$('#search').innerHTML=icon('search')+'<span>Search workspace</span><kbd>Ctrl K</kbd>';$('#search').setAttribute('aria-label','Search workspace');$('#search').onclick=search;
$('#dialog').addEventListener('cancel',e=>{if(busy)e.preventDefault()});$('#dialog').addEventListener('close',()=>{if(lastFocus?.isConnected)lastFocus.focus()});document.addEventListener('keydown',e=>{if(!busy&&(e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();search()}if(e.key==='Escape')document.body.classList.remove('open-menu')});route();
