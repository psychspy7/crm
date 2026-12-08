/* Workspace answers are computed on demand from the same records as the charts. */
'use strict';
const LisaKnowledge = (() => {
  const profile = window.KITTY_PROFILE;
  const norm = s => String(s).toLowerCase().normalize('NFKD').replace(/[^a-z0-9]+/g,' ').trim();
  const pageRef = (label, page) => ({label, page});
  const dealRef = d => ({label:d.company, deal:d.id});
  const website = (label, url) => ({label,url});
  const companySources = [website('Company website',profile.website)];
  const answer = (text, sources=[], focus=null) => ({text,sources,focus});
  const biggest = ds => [...ds].sort((a,b)=>b.amount-a.amount||a.company.localeCompare(b.company));
  function withFacts(text, sources=companySources){return answer(text,sources)}
  function next(d){
    if(d.stage===5)return 'Record why the opportunity was lost and decide whether to revisit it later.';
    if(d.stage===4)return 'Confirm the onboarding owner and the first delivery milestone.';
    if(d.reason==='Buying signal')return 'Confirm the signature contact and agree on the next approval step.';
    if(d.reason==='Meeting request')return 'Confirm the meeting time and timezone, then share a discovery agenda.';
    if(d.reason==='Proposal feedback')return 'Answer the scope question and confirm the target launch date.';
    if(d.reason==='Qualification review')return 'Confirm budget and timing before advancing the opportunity.';
    return ['Ask about budget, stakeholders, and buying timeline.','Arrange a discovery call and identify a decision-maker.','Confirm success criteria and use them to scope a proposal.','Confirm the outstanding decision and who owns it.'][d.stage]
  }
  function account(q,d){
    const record=[dealRef(d)],inbound=[...d.messages].reverse().find(m=>!m.out);
    if(/draft|write|compose/.test(q))return answer('Suggested reply for '+d.person+'\n\n'+(db.drafts[d.id]?.trim()||(d.stage===4?'Thank you for moving forward with us. Who should join the kickoff, and which outcome would you like to prioritise first?':draftFor(d)))+'\n\nReview the wording before sharing it.',record,d.id);
    if(/latest|last message|what did|what.*say/.test(q))return answer(inbound?'Latest inbound '+inbound.channel+' message from '+d.person+':\n\n“'+inbound.text+'”':'There is no inbound message on this record.',record,d.id);
    if(/what next|next step|should.*do|recommend|follow up/.test(q))return answer(d.company+' is in '+stages[d.stage]+'. '+next(d),record,d.id);
    return answer(d.company+' is a '+money(d.amount)+' opportunity in '+stages[d.stage]+'. '+d.person+' is the listed contact, and the source is '+d.channel+'.'+(d.stage<4?' At the '+Math.round(weight[d.stage]*100)+'% stage probability, it contributes '+money(d.amount*weight[d.stage])+' to the forecast.':' The recorded close date is '+(d.date||'unspecified')+'.')+'\n\nNext step: '+next(d),record,d.id)
  }
  function respond(input,focus){
    const q=norm(input),ds=openDeals(),ranked=biggest(ds),queueDeals=biggest(queue());
    const accounts=db.deals.filter(d=>(' '+q+' ').includes(' '+norm(d.company)+' ')||((' '+q+' ').includes(' '+norm(d.person)+' ')&&d.person!=='Account team'));
    if(accounts.length>1&&/compare|versus|\bvs\b|difference/.test(q)){
      return answer(accounts.map(d=>d.company+' — '+money(d.amount)+' · '+stages[d.stage]+' · '+d.channel).join('\n')+'\n\n'+biggest(accounts)[0].company+' has the largest recorded deal value in this comparison.',accounts.slice(0,5).map(dealRef))
    }
    if(accounts[0])return account(q,accounts[0]);
    if(focus&&find(focus)&&/^(what about (it|them)|what next|what should (we|i) do|who is the contact|what is the next|what s the next|draft|write (a|the) reply|how much is (it|that)|tell me more|latest message|what did they|which stage is it)/.test(q))return account(q,find(focus));
    if(/\b(pric(e|es|ing)|cost|fees|rates|quote|charge)\b/.test(q)&&!/deal value/.test(q))return withFacts(profile.pricing,[website('Project enquiries',profile.contactUrl)]);
    if(/who are you|what is your name|what s your name|introduce yourself/.test(q))return answer('I’m Lisa, the assistant in this KITTY CORP workspace. I can explain the company’s services, brief you on an opportunity, suggest a follow-up, or calculate a sales metric from the records here.');
    if(/when.*(found|start|establish)|founding date/.test(q))return withFacts(profile.description,[website('Company profile',profile.companyUrl)]);
    if(/founder|founded|owner of kitty|leadership|who runs|who leads|who started|\b(ceo|cmo|cfo|cto|team members|leadership team)\b/.test(q))return withFacts(profile.team,[website('Company leadership',profile.teamUrl)]);
    if(/case stud|customer reference|real clients|real customers|actual clients|who are your clients|real revenue/.test(q)||/revenue|sales figures/.test(q)&&/company|kitty corp/.test(q)&&!/generate|earn money|business model/.test(q))return withFacts(profile.caseStudies+' Actual company financial figures are not supplied in this workspace.',[website('Company profile',profile.companyUrl)]);
    if(/business model|generat.*revenue|make money|earn money|fund.*research/.test(q))return withFacts(profile.studio,[website('Company profile',profile.companyUrl)]);
    if(/business website|studio website|website address|your website/.test(q))return withFacts('For the company and its initiatives, visit the main KITTY CORP website. For business enquiries, you can also use the studio address supplied by KITTY CORP.',[website('Company website',profile.website),website('Business website',profile.businessWebsite)]);
    if(/contact|reach you|email address|phone number|press|support email/.test(q))return withFacts(profile.contact,[website('Company contact',profile.contactUrl)]);
    if(/where.*(based|located)|country|headquarters/.test(q))return withFacts('KITTY CORP describes itself as an independent engineering venture based in India. The company profile does not specify a street address.');
    if(/implementation.*(time|long)|how long.*(take|implement|launch)|delivery timeline/.test(q))return withFacts(profile.implementationTimeline,[website('Project enquiries',profile.contactUrl)]);
    if(/agriyaan|urjayaan|robot|solar|agricultur|research|kitty buddy|initiatives/.test(q))return withFacts(profile.research);
    if(/company|who (are|is) (you|kitty|we)|what (do|does) (you|we|kitty|the kitty)|what.*(offer|build)|about (us|you|kitty)|\bservices?\b|business do|studio|pitch|introduce/.test(q))return withFacts(profile.description+'\n\n'+profile.studio);
    if(/integration|production|real messages|connected|live sending|firebase|n8n|automation|workflow/.test(q))return answer(profile.delivery+'\n\nThe workflow directory contains '+names.join(', ')+'.',[pageRef('Workflow operations','Automations')]);
    if(/qualif.*(rule|mean|policy|criteria|lead)|qualifies|budget threshold/.test(q))return answer(profile.faq[1].answer,[pageRef('Qualification policy','Review desk')]);
    for(const f of profile.faq){if(f.questions.some(s=>norm(s)===q))return withFacts(f.answer,f.url?[website('Source',f.url)]:[pageRef('Review desk','Review desk')])}
    if(/channel|whatsapp|\bemail\b/.test(q)&&!/draft/.test(q)){
      const groups=['Email','WhatsApp'].filter(c=>!(/only/.test(q))||q.includes(c.toLowerCase()));
      return answer(groups.map(c=>{const list=ds.filter(d=>d.channel===c);return c+' contributes '+money(sum(list))+' in open pipeline across '+list.length+' opportunities, with '+money(forecast(list))+' weighted.'}).join('\n\n'),[pageRef('Channel performance','Overview')])
    }
    if(/forecast|weighted|probabilit/.test(q))return answer('The weighted forecast is '+money(forecast(ds))+' on '+money(sum(ds))+' of open pipeline. Each deal is multiplied by its current stage probability.\n\n'+stages.slice(0,4).map((s,i)=>s+' ('+weight[i]*100+'%) · '+money(forecast(ds.filter(d=>d.stage===i)))).join('\n'),[pageRef('Forecast & assumptions','Overview')]);
    if(/revenue|booked|closed won|wins|won this|won last|sales target/.test(q)){
      const months=revenueMonths();
      const explicit=monthNames.findIndex(n=>new RegExp('\\b'+n.toLowerCase()+'[a-z]*\\b').test(q));
      const requested=/last month/.test(q)?months.at(-2):/this month/.test(q)?months.at(-1):
        explicit<0?null:months.find(m=>m.name===monthNames[explicit]);
      if(explicit>=0&&!requested)return answer('That month is outside the selected reporting window.',[pageRef('Revenue chart','Overview')]);
      if(requested)return answer(requested.name+' '+requested.prefix.slice(0,4)+' shows '+money(requested.value)+' in closed-won revenue across '+requested.deals.length+' deals.',[pageRef('Revenue chart','Overview'),...requested.deals.slice(0,3).map(dealRef)]);
      const wins=months.flatMap(m=>m.deals);
      return answer('Booked revenue is '+money(sum(wins))+' across '+wins.length+' won opportunities over the last '+months.length+' reporting months.',[pageRef('Revenue chart','Overview')]);
    }
    if(/follow ups? (due|scheduled)|due (today|this week)|overdue/.test(q)){
      const due=openDeals().filter(d=>d.nextDate&&d.nextDate<=asOf).sort((a,b)=>a.nextDate.localeCompare(b.nextDate));
      return answer(due.length?'Follow-ups due on or before '+asOf+':\n\n'+due.slice(0,8).map(d=>d.company+' · '+d.nextDate+(d.owner?' · '+d.owner:'')).join('\n'):'There are no open deals with a follow-up due on or before '+asOf+'.',due.slice(0,5).map(dealRef));
    }
    if(/priority|prioriti|attention|review|follow up|next action|focus|at risk/.test(q)){
      return answer(queueDeals.length?'Start with the '+queueDeals.length+' flagged conversations. Ranked by deal value:\n\n'+queueDeals.slice(0,4).map((d,i)=>(i+1)+'. '+d.company+' · '+money(d.amount)+' · '+d.reason+'\n'+next(d)).join('\n\n'):'The review queue is clear. Check the largest open opportunities for their next milestones.',[pageRef('Review queue','Review desk'),...queueDeals.slice(0,3).map(dealRef)],queueDeals[0]?.id)
    }
    if(/conversion|funnel/.test(q))return answer('Of '+db.deals.length+' recorded opportunities, the following have reached each stage. A record can count in more than one stage.\n\n'+stages.map((s,i)=>{const n=db.deals.filter(d=>dealStageHistory(d).includes(i)).length;return s+' · '+n+' ('+Math.round(100*n/Math.max(1,db.deals.length))+'%)'}).join('\n'),[pageRef('Stage conversion','Overview')]);
    const stage=stages.findIndex(s=>q.includes(norm(s)));
    if(stage>=0||/by stage|stage mix/.test(q)){
      const ids=stage>=0?[stage]:[0,1,2,3];return answer(ids.map(i=>{const deals=db.deals.filter(d=>d.stage===i);return stages[i]+' · '+deals.length+' opportunities · '+money(sum(deals))}).join('\n'),[pageRef('Deal board','Pipeline')])
    }
    if(/largest|biggest|top|highest|rank/.test(q)){const list=ranked.slice(0,Math.min(Number(q.match(/\b\d+\b/)?.[0]||3),10));return answer(list.length?'Largest open opportunities by deal value:\n\n'+list.map((d,i)=>(i+1)+'. '+d.company+' · '+money(d.amount)+' · '+stages[d.stage]).join('\n'):'There are no matching open opportunities.',list.slice(0,5).map(dealRef),list[0]?.id)}
    if(/pipeline|summary|brief|overview|how are we doing|how many deals/.test(q))return answer('There are '+ds.length+' open opportunities worth '+money(sum(ds))+'. The stage-weighted forecast is '+money(forecast(ds))+'.'+(ranked[0]?'\n\n'+ranked[0].company+' is the largest open deal at '+money(ranked[0].amount)+' in '+stages[ranked[0].stage]+'.':'')+' '+queueDeals.length+' conversations are awaiting review.',[pageRef('Revenue overview','Overview'),...(ranked[0]?[dealRef(ranked[0])]:[])],ranked[0]?.id);
    if(/send|move|delete|change|update/.test(q))return answer('I can brief you or suggest wording. Record changes are made in the deal board, and replies can be reviewed in the inbox.',[pageRef('Deal board','Pipeline'),pageRef('Conversation inbox','Inbox')]);
    if(/^(hi|hello|hey|help|what can you do|who are you)\b/.test(q))return answer('I’m Lisa, your workspace assistant. Ask me about KITTY CORP, a named account, won revenue, the forecast, or the next follow-up.');
    return answer('I don’t have a verified answer to that question in this workspace. Try a company topic, a deal name, or a metric, such as “What does KITTY CORP build?” or “Compare Northline and Meridian Labs.”')
  }
  return {respond};
})();
