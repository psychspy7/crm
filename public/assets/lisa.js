'use strict';
(() => {
  const panel = $('#kitty-chat');
  const feed = panel.querySelector('.k-feed');
  const input = $('#lisa-question');
  const launcher = $('.k-top-actions [data-k-open]');
  const reset = panel.querySelector('[data-k-reset]');
  const mark = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M12 2 14.7 9.3 22 12 14.7 14.7 12 22 9.3 14.7 2 12 9.3 9.3Z"/></svg>';
  const prompts = [
    ['What does KittyCorp build?', 'brief'],
    ['Which deals need attention?', 'flag'],
    ['What is our weighted forecast?', 'chart'],
    ['Compare email and WhatsApp', 'inbox']
  ];
  let turns = [];
  let focus = null;
  let returnFocus = null;

  function sources(list) {
    return list.map(({label, url, deal, page}) => {
      if (url && new URL(url).protocol === 'https:') {
        return '<a class="k-source" target="_blank" rel="noopener noreferrer" href="'+esc(url)+'">'+esc(label)+' ↗</a>';
      }
      return '<button type="button" class="k-source" '+(deal?'data-k-deal="'+esc(deal)+'"':'data-k-page="'+esc(page)+'"')+'>'+esc(label)+'</button>';
    }).join('');
  }

  function paint() {
    feed.innerHTML = turns.length ? turns.map(turn => turn.role === 'user'
      ? '<div class="k-user"><span>You</span><p>'+esc(turn.text)+'</p></div>'
      : '<article class="k-response"><div class="k-byline">'+mark+'<strong>Lisa</strong></div><p>'+esc(turn.text)+'</p><div class="k-sources">'+sources(turn.sources||[])+'</div></article>'
    ).join('') : '<div class="k-welcome"><div class="k-emblem">'+mark+'</div><h3>How can I help?</h3><p>Ask Lisa about the company or work through your next sales action.</p></div><div class="k-questions">'+prompts.map(([question, glyph])=>'<button type="button" data-k-question="'+esc(question)+'"><span class="k-prompt-icon">'+icon(glyph)+'</span><span>'+esc(question)+'</span><span aria-hidden="true">↗</span></button>').join('')+'</div>';
    reset.disabled = turns.length === 0;
    feed.scrollTop = feed.scrollHeight;
  }

  function ask(raw) {
    const question = String(raw).trim().slice(0,1200);
    if (!question) return;
    const result = LisaKnowledge.respond(question,focus);
    turns.push({role:'user',text:question},{role:'assistant',...result});
    turns = turns.slice(-40);
    focus = result.focus || null;
    input.value = '';
    paint();
    input.focus();
  }

  function close(restore=true) {
    panel.hidden = true;
    document.body.classList.remove('lisa-open');
    launcher.setAttribute('aria-expanded','false');
    if (restore) (returnFocus?.isConnected ? returnFocus : launcher).focus();
  }

  function open(question) {
    if (panel.hidden) returnFocus = document.activeElement;
    closeDialog();
    panel.hidden = false;
    launcher.setAttribute('aria-expanded','true');
    document.body.classList.add('lisa-open');
    paint();
    input.focus();
    if (question) ask(question);
  }

  panel.querySelector('form').addEventListener('submit',event=>{event.preventDefault();ask(input.value)});
  input.addEventListener('keydown',event=>{
    if(event.key==='Enter'&&!event.shiftKey&&!event.isComposing){event.preventDefault();ask(input.value)}
  });
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&!panel.hidden&&!$('#dialog').open&&!$('#login-dialog').open){event.preventDefault();close()}
  });
  document.addEventListener('click',event=>{
    const trigger=event.target.closest('[data-k-open],[data-k-question],[data-k-close],[data-k-reset],[data-k-deal],[data-k-page]');
    if(!trigger)return;
    if(trigger.hasAttribute('data-k-open')){open(trigger.dataset.kOpen);return}
    if(trigger.hasAttribute('data-k-close')){close();return}
    if(trigger.hasAttribute('data-k-question')){ask(trigger.dataset.kQuestion);return}
    if(trigger.hasAttribute('data-k-reset')){turns=[];focus=null;paint();input.focus();return}
    if(trigger.dataset.kDeal){close(false);dealDialog(trigger.dataset.kDeal)}
    if(trigger.dataset.kPage){close();nav(trigger.dataset.kPage)}
  });
  window.addEventListener('workspace-changed',()=>{turns=[];focus=null;input.value='';paint()});
  paint();
})();

