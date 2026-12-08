'use strict';
function contacts() {
  return head('Contacts','Find people and the opportunities connected to them.')
    +'<div class="toolbar"><label class="sr-only" for="contact-query">Find contacts</label><input class="field compact-field" id="contact-query" type="search" autocomplete="off" placeholder="Search people or companies…"></div><section class="analytics-card"><div id="contact-results">'+contactRows('')+'</div></section>';
}

function contactRows(query) {
  const filter=query.trim().toLowerCase();
  const records=db.deals.filter(deal=>deal.person!=='Account team'
    && [deal.person,deal.company,deal.email,deal.channel].some(value=>value?.toLowerCase().includes(filter)));
  const group=new Map();
  for(const deal of records){
    const key=(deal.email||deal.person+'|'+deal.company).toLowerCase();
    if(!group.has(key))group.set(key,{deal,opportunities:[]});
    group.get(key).opportunities.push(deal);
  }
  const sorted=[...group.values()].sort((a,b)=>a.deal.person.localeCompare(b.deal.person));
  if(!sorted.length)return '<div class="empty">No matching contacts. Add a deal to create a contact.</div>';
  return '<div class="deal-table"><table><thead><tr><th>Contact</th><th>Channel</th><th>Opportunities</th></tr></thead><tbody>'
    +sorted.map(({deal,opportunities})=>'<tr><td><span class="account-link">'+badge(deal)+'<span><strong>'+esc(deal.person)+'</strong><small>'+esc(deal.company)+(deal.email?' · '+esc(deal.email):'')+'</small></span></span></td><td>'+esc(deal.channel)+'</td><td>'+opportunities.map(d=>'<button class="contact-deal" data-act="deal:'+esc(d.id)+'">'+esc(d.company)+' · '+esc(stages[d.stage])+'</button>').join(' ')+'</td></tr>').join('')
    +'</tbody></table></div>';
}

function renderContacts(query) {
  $('#contact-results').innerHTML=contactRows(query);
}

function editDeal(id) {
  const d=find(id);
  if(!d)return;
  const fields=[
    ['company','Company','text',65,true],
    ['person','Contact name','text',65,true],
    ['email','Contact email','email',254,false],
    ['owner','Deal owner','text',65,false],
    ['amount','Deal value (USD)','number',0,true],
    ['nextDate','Follow-up date','date',0,false]
  ];
  if(d.stage===4)fields.push(['date','Close date','date',0,true]);
  if(d.stage===5)fields.push(['closedOn','Close date','date',0,false]);
  const inputs=fields.map(([name,label,type,max,required])=>'<label class="edit-field"><span>'+label+'</span><input class="field" name="'+name+'" type="'+type+'" value="'+esc(d[name])+'" '+(required?'required ':'')+(max?'maxlength="'+max+'"':type==='number'?'min="1" max="99999999" step="1"':'')+(['date','closedOn'].includes(name)?' max="'+asOf+'"':'')+'></label>').join('');
  showDialog('Edit deal','<form id="edit-form" data-id="'+esc(id)+'"><div class="edit-grid">'+inputs+'</div><div class="actionrow"><button class="btn primary" type="submit">Save changes</button>'+btn('Cancel','deal:'+id)+'</div></form>');
}

function applyEdit(form) {
  if(!form.reportValidity())return;
  const d=find(form.dataset.id);
  if(!d)return;
  const values=Object.fromEntries(new FormData(form));
  for(const key of Object.keys(values))values[key]=values[key].trim();
  if(!values.company||!values.person){toast('Enter a company and contact');return}
  if((values.date&&d.stage!==4)||(values.closedOn&&d.stage!==5)){
    toast('The stage changed. Reopen the deal and review its close date.');
    return;
  }
  values.amount=Number(values.amount);
  Object.assign(d,values);
  log(d,'Updated deal details','note');
  save();
  render();
  dealDialog(d.id);
  if(!cloudSession)toast('Deal updated');
}

function saveDraft(id) {
  const d=find(id);
  if(!d)return;
  const message=$('#reply').value.trim();
  if(message){
    db.drafts[id]=message;
    db.draftChannels[id]=inboxFilter==='All'?(draftChannel||db.draftChannels[id]||d.channel):inboxFilter;
  } else {
    delete db.drafts[id];
    delete db.draftChannels[id];
  }
  save();
  if(!cloudSession)toast(message?'Draft saved':'Draft cleared');
}

function exportPipeline() {
  const cell=value=>{
    let text=String(value??'');
    if(/^[\s\u0000-\u001f]*[=+\-@]/.test(text)||/^[\t\r\n]/.test(text))text="'"+text;
    return '"'+text.replaceAll('"','""')+'"';
  };
  const selected=db.deals.filter(d=>stageFilter==='All stages'||stages[d.stage]===stageFilter);
  const records=[
    ['Company','Contact','Email','Owner','Stage','USD','Source','Follow-up'],
    ...selected.map(d=>[d.company,d.person,d.email,d.owner,stages[d.stage],d.amount,d.channel,d.nextDate])
  ];
  const url=URL.createObjectURL(new Blob(['\uFEFF'+records.map(row=>row.map(cell).join(',')).join('\r\n')],{type:'text/csv;charset=utf-8'}));
  const link=document.createElement('a');
  link.href=url;
  link.download='kittycorp-pipeline.csv';
  link.click();
  setTimeout(()=>URL.revokeObjectURL(url),1000);
  toast('Exported '+selected.length+' opportunities');
}

