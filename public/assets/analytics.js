'use strict';

function shiftDay(date, days) {
  const copy = new Date(date + 'T00:00:00Z');
  copy.setUTCDate(copy.getUTCDate() + days);
  return copy.toISOString().slice(0, 10);
}

function reportDate(date, withYear = false) {
  return new Intl.DateTimeFormat('en-US', {
    month: 'short', day: 'numeric', ...(withYear ? { year: 'numeric' } : {}), timeZone: 'UTC'
  }).format(new Date(date + 'T00:00:00Z'));
}

function reportingWindow(count = period, cutoff = asOf) {
  const [year, month, day] = cutoff.split('-').map(Number);
  return {
    start: new Date(Date.UTC(year, month - count, 1)).toISOString().slice(0, 10),
    end: cutoff,
    previousStart: new Date(Date.UTC(year, month - count * 2, 1)).toISOString().slice(0, 10),
    previousEnd: new Date(Date.UTC(year, month - count - 1, Math.min(day, new Date(Date.UTC(year, month - count, 0)).getUTCDate()))).toISOString().slice(0, 10)
  };
}

function reportOutcomes(deals, start, end) {
  const won = [];
  const lost = [];
  for (const deal of deals) {
    if (deal.stage === 4 && deal.date >= start && deal.date <= end && validDate(deal.date)) won.push(deal);
    if (deal.stage === 5 && deal.closedOn >= start && deal.closedOn <= end && validDate(deal.closedOn)) lost.push(deal);
  }
  return { won, lost, rate: won.length + lost.length ? won.length / (won.length + lost.length) : null };
}

function needsAttention(deals = openDeals(), cutoff = asOf) {
  const week = shiftDay(cutoff, 7);
  return deals.filter(deal => deal.reason || (validDate(deal.nextDate) && deal.nextDate <= week))
    .map(deal => ({
      deal,
      category: validDate(deal.nextDate) && deal.nextDate < cutoff ? 'Overdue'
        : deal.nextDate === cutoff ? 'Due today'
        : deal.reason ? 'Needs review' : 'Due soon'
    }))
    .sort((a, b) => {
      const rank = ['Overdue', 'Due today', 'Needs review', 'Due soon'];
      const priority = rank.indexOf(a.category) - rank.indexOf(b.category);
      return priority || (a.deal.nextDate || '9999').localeCompare(b.deal.nextDate || '9999') || b.deal.amount - a.deal.amount;
    });
}

function validDate(date) {
  return typeof date === 'string' && /^\d{4}-\d{2}-\d{2}$/u.test(date) && Number.isFinite(Date.parse(date));
}

function periodControls(extra = '') {
  return '<div class="header-actions"><label class="period-select">'+icon('clock')
    +'<select id="period" aria-label="Revenue reporting period">'+[3,6,12].map(count=>'<option value="'+count+'" '+(count===period?'selected':'')+'>Last '+count+' months</option>').join('')
    +'</select></label>'+extra+'</div>';
}

function priorityPanel() {
  const priorities = needsAttention();
  const entries = priorities.slice(0,4).map(({deal,category}) => {
    const date = validDate(deal.nextDate) && category !== 'Needs review' ? reportDate(deal.nextDate) : deal.reason;
    return '<button class="priority-row" data-act="'+(category==='Needs review'?'review':'deal')+':'+esc(deal.id)+'">'
      + badge(deal) + '<span class="priority-name"><strong>'+esc(deal.company)+'</strong><small>'+esc(date||'Follow-up')+'</small></span>'
      + '<span class="priority-status" data-priority="'+esc(category)+'">'+esc(category)+'</span></button>';
  }).join('');
  return '<section class="analytics-card priority-panel">'+phead('Needs attention','Follow-ups and conversations to review',priorities.length?'<span class="priority-count">'+priorities.length+'</span>':'')
    +(entries||'<div class="empty">You’re caught up for the next 7 days.</div>')
    +'<div class="priority-footer">'+link('View all priorities','attention')
    +'<button type="button" class="plain-lisa" data-k-open="What should I do next?"><span aria-hidden="true">✧</span> Ask Lisa</button></div></section>';
}

function reportMetrics(months) {
  const range = reportingWindow();
  const current = reportOutcomes(db.deals, range.start, range.end);
  const prior = reportOutcomes(db.deals, range.previousStart, range.previousEnd);
  const won = sum(current.won);
  const prev = sum(prior.won);
  const difference = prev ? Math.round((won - prev) / prev * 100) : null;
  const revenueNote = difference === null ? current.won.length+' won' : (difference > 0 ? '+' : '')+difference+'% vs prior period';
  const values = [
    ['Won revenue', money(won), revenueNote, 'chart', 'revenueall'],
    ['Win rate',current.rate===null?'—':Math.round(current.rate*100)+'%',current.won.length+' won · '+current.lost.length+' lost','target','outcomes:all'],
    ['Average win',current.won.length?money(won/current.won.length):'—', 'Across '+current.won.length+' won deals', 'wallet','revenueall'],
    ['Target attainment', Math.round(won / Math.max(1, months.reduce((n, m)=>n+m.target,0)) * 100)+'%', 'Against the full period target', 'flag','revenueall']
  ];
  return '<div class="metric-strip report-metrics">'+values.map(([label,value,note,glyph,action])=>'<button class="metric" data-act="'+action+'"><span class="metric-label">'+icon(glyph)+label+'</span><span class="metric-value">'+value+'</span><span class="metric-note">'+note+'</span></button>').join('')+'</div>';
}

function outcomeGroups(deals, range) {
  return ['Email','WhatsApp'].map(channel=>{
    const all = deals.filter(deal=>deal.channel===channel);
    const active = all.filter(deal=>deal.stage<4);
    const closed = reportOutcomes(all, range.start, range.end);
    return {channel, active, ...closed};
  });
}

function outcomesTable(range) {
  const channels = outcomeGroups(db.deals, range);
  return '<section class="analytics-card">'+phead('Performance by source','Open pipeline today · outcomes in the selected period')
    +'<div class="deal-table outcome-table"><table><thead><tr><th>Source</th><th>Open pipeline</th><th>Weighted forecast</th><th>Won revenue</th><th>Win rate</th></tr></thead><tbody>'
    +channels.map(group=>'<tr><td><button class="account-link" data-act="outcome-channel:'+group.channel+'">'+icon(group.channel==='Email'?'mail':'whatsapp')+group.channel+'</button></td><td>'+money(sum(group.active))+'</td><td>'+money(forecast(group.active))+'</td><td>'+money(sum(group.won))+'</td><td>'+(group.rate===null?'—':Math.round(group.rate*100)+'%')+'</td></tr>').join('')
    +'</tbody></table></div></section>';
}

function outcomePanel(range) {
  const { won, lost } = reportOutcomes(db.deals, range.start, range.end);
  const total = won.length + lost.length;
  const value = total ? Math.round(won.length / total * 100) : 0;
  const undated = db.deals.filter(deal => deal.stage === 5 && !validDate(deal.closedOn)).length;
  return '<section class="analytics-card outcomes-card">'+phead('Closed outcomes',reportDate(range.start)+' – '+reportDate(range.end,true))
    +'<div class="outcome-total"><strong>'+total+'</strong><span>Deals closed</span></div>'
    +'<div class="outcome-track" aria-hidden="true">'+(total?'<span style="width:'+value+'%"></span><i style="width:'+(100-value)+'%"></i>':'')+'</div>'
    +'<div class="outcome-legend"><button data-act="outcomes:won"><i></i><span>Won</span><b>'+won.length+'</b></button><button data-act="outcomes:lost"><i></i><span>Lost</span><b>'+lost.length+'</b></button></div>'
    +(undated?'<p class="report-note">'+undated+' older lost '+(undated===1?'deal lacks':'deals lack')+' a close date and are outside this report.</p>':'')
    +'</section>';
}

function analyticsPage() {
  const months = revenueMonths();
  const range = reportingWindow();
  return analyticsHead('Sales analytics','Measure revenue, win rate and the channels driving your pipeline.',
    periodControls('<button type="button" class="btn primary" data-k-open="Give me a sales performance brief">✧ Analyze with Lisa</button>'))
    +reportMetrics(months)
    +'<div class="hero-grid">'+revenuePanel(months)+outcomePanel(range)+'</div>'
    +outcomesTable(range)
    +'<div class="insight-grid analytics-details">'+cohortPanel()+mixPanel()+'</div>';
}

function lisaSalesInsights(question) {
  const q = question.toLowerCase();
  const range = reportingWindow();
  const sources = [{label:'Sales analytics',page:'Analytics'}];
  const ranked = openDeals().filter(deal=>deal.stage>0).sort((a,b)=>b.amount*weight[b.stage]-a.amount*weight[a.stage]);
  const ref = deal => ({label:deal.company,deal:deal.id});
  if (/\b(?:win rate|close rate|won vs lost|closed outcomes|sales performance brief|sales performance|revenue brief|target attainment)\b/u.test(q)) {
    const { won,lost,rate } = reportOutcomes(db.deals,range.start,range.end);
    const target = targetValue*period;
    const booked = sum(won);
    const remaining = target - booked;
    const lines = [
      'From '+reportDate(range.start)+' through '+reportDate(range.end)+', you booked '+money(booked)+' across '+won.length+' won deals.',
      rate===null?'There are no dated wins or losses in this window.':Math.round(rate*100)+'% win rate across '+(won.length+lost.length)+' dated closures.',
      remaining>0?money(remaining)+' remains against the full-period target.':(remaining===0?'You met the period target.':'You’re '+money(-remaining)+' above the period target.')
    ];
    return {text:lines.join('\n\n'),sources,followups:['What drives our weighted forecast?','What should I do next?']};
  }
  if (/\b(?:what should i do next|what needs attention|overdue follow.?ups|weekly priorit(?:y|ies)|follow.?ups? due)\b/u.test(q)&&!db.deals.some(deal=>q.includes(deal.company.toLowerCase()))) {
    const priorities = needsAttention().filter(({category})=>!q.includes('overdue')||category==='Overdue');
    const lines = priorities.slice(0,4).map(({deal,category})=>deal.company+' · '+category+' · '+money(deal.amount));
    return {
      text: lines.length ? 'Start with these '+lines.length+' opportunities:\n\n'+lines.join('\n') : 'I don’t see matching follow-ups or reviews in the workspace.',
      sources:[{label:'Review desk',page:'Review desk'},...priorities.slice(0,4).map(({deal})=>ref(deal))],
      focus:priorities[0]?.deal.id,followups:lines.length?['Draft a follow-up for this deal','Give me a sales performance brief']:['Give me a sales performance brief']
    };
  }
  if (/\b(?:what drives our weighted forecast|biggest forecast drivers|what drives (?:the|our) forecast|forecast concentration)\b/u.test(q)) {
    const total=forecast(openDeals());
    const leads=ranked.slice(0,3);
    const topShare=total?Math.round(forecast(leads)*100/total):0;
    return {text:leads.length?'The top '+leads.length+' opportunities account for '+topShare+'% of the '+money(total)+' weighted forecast.\n\n'+leads.map(deal=>deal.company+' · '+money(deal.amount*weight[deal.stage])+' weighted').join('\n'):'There are no qualified opportunities contributing to the forecast yet.',sources:[...sources,...leads.map(ref)],focus:leads[0]?.id,followups:['What should I do next?','Give me a sales performance brief']};
  }
  return null;
}

