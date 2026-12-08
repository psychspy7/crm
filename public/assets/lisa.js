'use strict';
(() => {
  const panel = $('#kitty-chat');
  const feed = panel.querySelector('.k-feed');
  const form = panel.querySelector('form');
  const input = $('#lisa-question');
  const send = form.querySelector('[type="submit"]');
  const launcher = $('.k-top-actions [data-k-open]');
  const reset = panel.querySelector('[data-k-reset]');
  const cloudTab = panel.querySelector('[data-mode="cloud"]');
  const modeStatus = panel.querySelector('.k-mode-status');
  const mark = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M12 2 14.7 9.3 22 12 14.7 14.7 12 22 9.3 14.7 2 12 9.3 9.3Z"/></svg>';
  const prompts = {
    workspace: [
      ['What does KittyCorp build?', 'brief'],
      ['Which deals need attention?', 'flag'],
      ['Pipeline ka forecast batao', 'chart'],
      ['Give me a sales performance brief', 'note']
    ],
    cloud: [
      ['Write a friendly discovery call agenda.', 'brief'],
      ['How do I improve sales handoffs?', 'pipeline'],
      ['Explain sales forecasting in Hinglish.', 'chart']
    ]
  };
  let mode = 'workspace';
  let threads = { workspace: [], cloud: [] };
  let focus = null;
  let returnFocus = null;
  let policy = null;
  let busyRequest = null;
  let error = '';
  let announcement = '';
  let speech = null;

  function sources(list) {
    return list.map(({ label, url, deal, page }) => {
      if (url && new URL(url).protocol === 'https:') {
        return '<a class="k-source" target="_blank" rel="noopener noreferrer" href="'+esc(url)+'">'+esc(label)+' ↗</a>';
      }
      return '<button type="button" class="k-source" '+(deal?'data-k-deal="'+esc(deal)+'"':'data-k-page="'+esc(page)+'"')+'>'+esc(label)+'</button>';
    }).join('');
  }

  function welcome() {
    const text = mode === 'cloud' ? 'Talk through a sales idea or get help writing.' : 'Ask about sales, KittyCorp or a LISA skill.';
    return '<div class="k-welcome"><div class="k-emblem">'+mark+'</div><h3>Hey, I’m LISA.</h3><p>'+text+'</p></div><div class="k-questions">'
      +prompts[mode].map(([question, glyph])=>'<button type="button" data-k-question="'+esc(question)+'"><span class="k-prompt-icon">'+icon(glyph)+'</span><span>'+esc(question)+'</span><span aria-hidden="true">↗</span></button>').join('')+'</div>';
  }

  function consent() {
    return '<div class="k-consent"><h3>Connect to LISA Cloud</h3><p>Questions you type here go to Kitty Labs’ LISA gateway and its AI providers. The gateway records your consent and device ID. Keep customer details and other private information in Workspace.</p>'
      +(policy ? '<a target="_blank" rel="noopener noreferrer" href="'+esc(policy.url)+'">Read the LISA Beta Data Policy ↗</a><div class="k-consent-actions"><button type="button" data-mode="workspace">Stay in Workspace</button><button type="button" class="k-send" data-k-action="connect" '+(busyRequest?'disabled':'')+'>Agree and connect</button></div>'
        : busyRequest?'':'<button type="button" class="k-send" data-k-action="policy">Load policy</button>')
      +'</div>';
  }

  function transcript(turns) {
    return turns.map((turn,index) => {
      if (turn.role === 'user') return '<div class="k-user"><span>You</span><p>'+esc(turn.text)+'</p></div>';
      const audio = 'speechSynthesis' in window && /[A-Za-z\p{Script=Devanagari}]/u.test(turn.text)
        ? '<button type="button" data-k-read="'+index+'">Read aloud</button>' : '';
      const next = index === turns.length - 1 && turn.followups?.length
        ? '<div class="k-next">'+turn.followups.map(question=>'<button type="button" data-k-question="'+esc(question)+'">'+esc(question)+' <span aria-hidden="true">↗</span></button>').join('')+'</div>' : '';
      return '<article class="k-response"><div class="k-byline">'+mark+'<strong>LISA</strong></div><p>'+esc(turn.text)+'</p><div class="k-sources">'+sources(turn.sources||[])+'</div>'
        +'<div class="k-message-actions">'+audio+('<button type="button" data-k-copy="'+index+'">Copy</button>')+'</div>'+next+'</article>';
    }).join('');
  }

  function paint() {
    const turns = threads[mode];
    const cloud = mode === 'cloud';
    const ready = !cloud || LisaCloud.connected();
    cloudTab.hidden = !LisaCloud.available();
    panel.querySelectorAll('.k-modes [data-mode]').forEach(tab=>{
      tab.setAttribute('aria-pressed', String(tab.dataset.mode===mode));
    });
    modeStatus.textContent = cloud ? 'General chat with your LISA AI. Workspace records stay here.' : 'CRM records, KittyCorp facts and local tools.';
    feed.innerHTML = ready ? (turns.length ? transcript(turns) : welcome()) : consent();
    if (error) feed.insertAdjacentHTML('beforeend','<p class="k-error" role="status">'+esc(error)+'</p>');
    if (busyRequest) feed.insertAdjacentHTML('beforeend','<div class="k-wait" role="status">LISA is working…</div>');
    input.placeholder = cloud ? 'Ask a general question…' : 'Ask about your pipeline or KittyCorp…';
    form.hidden = !ready;
    input.disabled = !ready || Boolean(busyRequest);
    send.disabled = input.disabled;
    reset.disabled = Boolean(busyRequest) || !turns.length;
    panel.querySelector('[data-k-action="withdraw"]').hidden = !cloud || !LisaCloud.connected();
    panel.querySelector('[data-k-action="withdraw"]').disabled = Boolean(busyRequest);
    panel.querySelector('.k-announcement').textContent = announcement;
    feed.scrollTop = feed.scrollHeight;
  }

  function stopAudio() {
    if (speech) window.speechSynthesis.cancel();
    speech = null;
  }

  function stopRequest() {
    busyRequest?.abort();
    busyRequest = null;
  }

  async function run(update) {
    if (busyRequest) return;
    error = '';
    const controller = new AbortController();
    busyRequest = controller;
    paint();
    try {
      await update(controller.signal);
    } catch (failure) {
      if (!controller.signal.aborted) {
        error = failure.message;
        if (failure.code === 'LISA_RECONNECT_REQUIRED') policy = null;
      }
    } finally {
      if (busyRequest === controller) {
        busyRequest = null;
        paint();
        if (!panel.hidden && !form.hidden) input.focus();
      }
    }
  }

  function workspaceAnswer(question) {
    const query = LisaSkills.adaptQuery(question);
    const fact = LisaSkills.clock(query) || LisaSkills.math(query) || LisaSkills.directory(query);
    if (fact) return fact;
    const answer = lisaSalesInsights(query) || LisaKnowledge.respond(query, focus);
    if (answer.focus) focus = answer.focus;
    return LisaSkills.localize(question, query, answer);
  }

  function ask(raw) {
    const question = String(raw).trim().slice(0,1200);
    if (!question || busyRequest) return;
    input.value = '';
    stopAudio();
    if (mode === 'workspace') {
      threads.workspace.push({ role:'user',text:question },{ role:'assistant',...workspaceAnswer(question) });
      threads.workspace = threads.workspace.slice(-40);
      paint();
      input.focus();
      return;
    }
    if (!LisaCloud.connected()) return;
    const previous = threads.cloud.slice(-8).map(turn=>({ role:turn.role, content:turn.text.slice(0,2500) }));
    const userTurn = { role:'user',text:question };
    threads.cloud.push(userTurn);
    run(async signal=>{
      try {
        const text = await LisaCloud.chat([...previous,{ role:'user',content:question }], signal);
        if (!signal.aborted) {
          threads.cloud.push({ role:'assistant',text });
          threads.cloud = threads.cloud.slice(-40);
        }
      } catch (failure) {
        if (threads.cloud.at(-1) === userTurn) {
          threads.cloud.pop();
          if (!signal.aborted) input.value = question;
        }
        throw failure;
      }
    });
  }

  function setMode(next) {
    if (next !== 'workspace' && (next !== 'cloud' || !LisaCloud.available())) return;
    if (mode !== next) {
      stopRequest();
      stopAudio();
      mode = next;
      error = '';
      input.value = '';
    }
    paint();
    if (mode === 'cloud' && !LisaCloud.connected() && !policy) run(async signal=>{policy = await LisaCloud.policy(signal)});
    else if (!form.hidden) input.focus();
  }

  function close(restore = true) {
    stopAudio();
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
    if (question) {
      setMode('workspace');
      ask(question);
    } else {
      paint();
      if (!form.hidden) input.focus();
      else cloudTab.focus();
    }
  }

  function audioOrCopy(trigger) {
    const index = Number(trigger.dataset.kRead ?? trigger.dataset.kCopy);
    const turn = threads[mode][index];
    if (!turn || turn.role !== 'assistant') return;
    if (trigger.hasAttribute('data-k-copy')) {
      if (!navigator.clipboard) {
        announcement = 'Clipboard is unavailable in this browser.';
        panel.querySelector('.k-announcement').textContent = announcement;
        return;
      }
      navigator.clipboard.writeText(turn.text).then(()=>{
        announcement = 'Copied answer.';
        panel.querySelector('.k-announcement').textContent = announcement;
        trigger.textContent = 'Copied';
      }).catch(()=>{
        panel.querySelector('.k-announcement').textContent = 'Clipboard blocked. You can select and copy the answer.';
      });
      return;
    }
    stopAudio();
    const language = /\p{Script=Devanagari}/u.test(turn.text) ? 'hi-IN' : 'en-IN';
    const voices = window.speechSynthesis.getVoices().filter(voice => voice.localService);
    const voice = voices.find(option => option.lang === language)
      || voices.find(option => option.lang.toLowerCase().startsWith(language.slice(0,2)));
    if (!voice) {
      panel.querySelector('.k-announcement').textContent = 'A local voice for this language is unavailable on this device.';
      return;
    }
    speech = new SpeechSynthesisUtterance(turn.text);
    speech.voice = voice;
    speech.lang = voice.lang;
    window.speechSynthesis.speak(speech);
  }

  form.addEventListener('submit',event=>{event.preventDefault();ask(input.value)});
  input.addEventListener('keydown',event=>{
    if(event.key==='Enter'&&!event.shiftKey&&!event.isComposing){event.preventDefault();ask(input.value)}
  });
  document.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&!panel.hidden&&!$('#dialog').open&&!$('#login-dialog').open){event.preventDefault();close()}
  });
  document.addEventListener('click',event=>{
    const trigger=event.target.closest('[data-k-open],[data-k-question],[data-k-close],[data-k-reset],[data-k-deal],[data-k-page],#kitty-chat [data-mode],#kitty-chat [data-k-action],#kitty-chat [data-k-copy],#kitty-chat [data-k-read]');
    if(!trigger)return;
    if(trigger.hasAttribute('data-k-open')){open(trigger.dataset.kOpen);return}
    if(trigger.hasAttribute('data-k-close')){close();return}
    if(trigger.dataset.mode){setMode(trigger.dataset.mode);return}
    if(trigger.dataset.kAction==='policy'){setMode('cloud');return}
    if(trigger.dataset.kAction==='connect'&&policy){run(async signal=>{await LisaCloud.connect(policy.version,signal)});return}
    if(trigger.dataset.kAction==='withdraw'){
      run(async signal=>{
        await LisaCloud.withdraw(signal);
        threads.cloud=[];
        policy=null;
        mode='workspace';
        announcement='LISA Cloud consent withdrawn.';
      });
      return;
    }
    if(trigger.hasAttribute('data-k-copy')||trigger.hasAttribute('data-k-read')){audioOrCopy(trigger);return}
    if(trigger.hasAttribute('data-k-question')){ask(trigger.dataset.kQuestion);return}
    if(trigger.hasAttribute('data-k-reset')){
      stopAudio();threads[mode]=[];if(mode==='workspace')focus=null;paint();input.focus();return
    }
    if(trigger.dataset.kDeal){close(false);dealDialog(trigger.dataset.kDeal)}
    if(trigger.dataset.kPage){close();nav(trigger.dataset.kPage)}
  });
  window.addEventListener('workspace-changed',()=>{
    stopRequest();stopAudio();
    threads={workspace:[],cloud:[]};focus=null;policy=null;error='';mode='workspace';input.value='';paint();
  });
  paint();
})();

