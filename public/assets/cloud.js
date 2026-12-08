const firebaseVersion = '12.12.1';
const firebaseBase = 'https://www.gstatic.com/firebasejs/'+firebaseVersion+'/';
// Firebase web configuration identifies the project. Firestore rules grant record access.
const config = {
  apiKey: 'AIzaSyAgg131fEL-rTr44RKgR-gs_bOr3-FcPVU',
  authDomain: 'kittycorp-crm.firebaseapp.com',
  projectId: 'kittycorp-crm',
  appId: '1:173497059641:web:742c7b90bc4c85d75d80e8'
};
const root = ['workspaces','sales'];
const rememberedEmail = 'kittycorp-email-link';
const login = document.querySelector('#login-dialog');
const form = document.querySelector('#login-form');
const email = document.querySelector('#work-email');
const submit = document.querySelector('#login-submit');
const account = document.querySelector('#workspace-account');
const status = document.querySelector('#login-status');
let sdkPromise;
let connectedUser;
let currentSession;
let generation = 0;

function syncState(state,text) {
  const indicator=document.querySelector('#sync-status');
  indicator.dataset.state=state;
  indicator.lastElementChild.textContent=text;
}

function firebase() {
  if(!sdkPromise){
    sdkPromise=Promise.all(['app','auth'].map(part=>import(firebaseBase+'firebase-'+part+'.js')))
      .then(([core,auth])=>{
        const app=core.initializeApp(config);
        return {app,auth,login:auth.getAuth(app)};
      }).catch(error=>{sdkPromise=null;throw error});
  }
  return sdkPromise;
}

function paintAccount(user) {
  account.querySelector('strong').textContent=user?user.email:'Team sign-in';
  account.querySelector('small').textContent=user?'Sign out':'Open shared workspace';
  account.setAttribute('aria-label',user?'Sign out of the team workspace':'Open team sign-in');
}

function forgetLink() {
  try { localStorage.removeItem(rememberedEmail) } catch {}
  history.replaceState({},'',location.pathname+location.hash);
  document.querySelector('#login-description').textContent='Enter your invited email address to receive a secure sign-in link.';
  submit.textContent='Email me a sign-in link';
}

function stateFrom(data) {
  return {
    deals:[...data.deals.values()].map(({record})=>record.deal).sort((a,b)=>(b.createdAt||0)-(a.createdAt||0)||a.company.localeCompare(b.company)),
    events:[...data.events.values()].map(({record})=>record.entry).sort((a,b)=>b.loggedAt-a.loggedAt),
    runs:[...data.runs.values()].map(({record})=>record.entry).sort((a,b)=>b.loggedAt-a.loggedAt),
    drafts:Object.fromEntries([...data.deals].filter(([,v])=>v.record.draft).map(([id,v])=>[id,v.record.draft])),
    draftChannels:Object.fromEntries([...data.deals].filter(([,v])=>v.record.draft).map(([id,v])=>[id,v.record.draftChannel]))
  };
}

function localRecords(previous,next) {
  const records=[];
  const before=new Map(previous.deals.map(d=>[d.id,d]));
  for(const d of next.deals) {
    const deal={deal:d,draft:next.drafts[d.id]||'',draftChannel:next.draftChannels[d.id]||''};
    const old=before.get(d.id);
    const prev=old?{deal:old,draft:previous.drafts[d.id]||'',draftChannel:previous.draftChannels[d.id]||''}:null;
    if(JSON.stringify(deal)!==JSON.stringify(prev))records.push({kind:'deals',id:d.id,record:deal});
  }
  for(const kind of ['events','runs']) {
    for(const entry of next[kind].filter(event=>!event.entryId)) {
      entry.entryId=crypto.randomUUID();
      entry.loggedAt=Date.now();
      records.push({kind,id:entry.entryId,record:{entry,createdAt:entry.loggedAt}});
    }
  }
  return records;
}

async function connect(service,user,token) {
  const fs=await import(firebaseBase+'firebase-firestore.js');
  const database=fs.getFirestore(service.app);
  const member=fs.doc(database,...root,'members',user.email.toLowerCase());
  const workspace=fs.doc(database,...root);
  const membership=await fs.getDocFromServer(member);
  if(!membership.data()?.active)throw Error('membership');
  const settings=await fs.getDocFromServer(workspace);
  const collections={
    deals:fs.collection(database,...root,'deals'),
    events:fs.query(fs.collection(database,...root,'events'),fs.orderBy('createdAt','desc'),fs.limit(100)),
    runs:fs.query(fs.collection(database,...root,'runs'),fs.orderBy('createdAt','desc'),fs.limit(100))
  };
  const snapshotDocs=snapshot=>new Map(snapshot.docs.map(d=>{
    const {revision,...record}=d.data();
    return [d.id,{revision,record}];
  }));
  const data=Object.fromEntries(await Promise.all(Object.entries(collections).map(async ([kind,query])=>[kind,snapshotDocs(await fs.getDocsFromServer(query))])));
  let savedState=stateFrom(data);
  let pending=0;
  const queuedRevisions=new Map();
  let stopped=false;
  let queue=Promise.resolve();
  const listeners=[];
  function notify(message,state='ready') {
    if(stopped||token!==generation)return;
    syncState(state,message);
  }
  function redraw() {
    if(stopped||pending||token!==generation)return;
    savedState=stateFrom(data);
    window.KittyWorkspace.redraw(structuredClone(savedState));
  }
  function fail(error) {
    if(stopped||token!==generation)return;
    if(error.code==='permission-denied'){
      generation++;
      session.stop();
      currentSession=null;
      LisaCloud.setIdentity(null);
      window.KittyWorkspace.activate(null);
      paintAccount(null);
      syncState('error','Access ended');
      service.auth.signOut(service.login).catch(()=>{});
      return;
    }
    notify('Connection interrupted','error');
  }
  for(const [kind,query] of Object.entries(collections)){
    listeners.push(fs.onSnapshot(query,{includeMetadataChanges:true},snapshot=>{
      if(stopped||snapshot.metadata.fromCache||snapshot.metadata.hasPendingWrites)return;
      const incoming=snapshotDocs(snapshot);
      for(const [id,value] of incoming) {
        if((data[kind].get(id)?.revision||0)>value.revision)incoming.set(id,data[kind].get(id));
      }
      data[kind]=incoming;
      redraw();
    },fail));
  }
  listeners.push(fs.onSnapshot(member,snapshot=>{
    if(!snapshot.metadata.fromCache&&!snapshot.data()?.active)fail({code:'permission-denied'});
  },fail));

  const session={
    target:Number(settings.data()?.monthlyTarget)||48000,
    current:()=>structuredClone(savedState),
    stop(){stopped=true;listeners.forEach(unsubscribe=>unsubscribe())},
    save(next) {
      const changes=structuredClone(localRecords(savedState,next));
      savedState=structuredClone(next);
      if(!changes.length||stopped)return;
      const expected=changes.map(change=>{
        const key=change.kind+'/'+change.id;
        const revision=queuedRevisions.get(key)??data[change.kind].get(change.id)?.revision??0;
        queuedRevisions.set(key,revision+1);
        return revision;
      });
      pending++;
      notify('Saving changes…');
      queue=queue.then(async()=>{
        if(stopped)return;
        const refs=changes.map(change=>fs.doc(database,...root,change.kind,change.id));
        try {
          const revisions=await fs.runTransaction(database,async transaction=>{
            const before=await Promise.all(refs.map(ref=>transaction.get(ref)));
            return changes.map((change,index)=>{
              const actual=before[index].data()?.revision||0;
              if(actual!==expected[index])throw Error('concurrent-edit');
              const revision=actual+1;
              transaction.set(refs[index],{...change.record,revision});
              return revision;
            });
          });
          changes.forEach((change,index)=>data[change.kind].set(change.id,{record:change.record,revision:revisions[index]}));
          if(pending===1)notify('Synced to Firebase');
        } catch(error) {
          fail(error);
          if(!stopped&&token===generation){
            notify('Changes could not sync','error');
            window.KittyWorkspace.error(error.message==='concurrent-edit'?'Someone updated this record. Latest shared version restored.':'Changes were not saved. Check your connection and try again.');
            await Promise.allSettled([...new Set(changes.map(change=>change.kind))].map(async kind=>{
              data[kind]=snapshotDocs(await fs.getDocsFromServer(collections[kind]));
            }));
          }
        }
      }).finally(()=>{pending--;if(!pending)queuedRevisions.clear();redraw()});
    }
  };
  return session;
}

function signInMessage(error) {
  switch(error?.code){
    case 'auth/invalid-action-code': return 'This link expired or was used. Request a fresh sign-in link.';
    case 'auth/invalid-email': return 'Enter the email address used to request this link.';
    case 'auth/too-many-requests': return 'Too many requests. Try again later.';
    case 'auth/network-request-failed': return 'Unable to reach Firebase. Check your connection and try again.';
    default: return 'Sign-in is temporarily unavailable. Try again shortly.';
  }
}

async function begin() {
  const service=await firebase();
  const completing=service.auth.isSignInWithEmailLink(service.login,location.href);
  service.auth.onAuthStateChanged(service.login,async user=>{
    const token=++generation;
    currentSession?.stop();
    currentSession=null;
    const wasSignedIn=!!connectedUser;
    connectedUser=user;
    if(!user){
      paintAccount(null);
      LisaCloud.setIdentity(null);
      if(wasSignedIn)window.KittyWorkspace.activate(null);
      syncState('demo','Demo mode');
      return;
    }
    syncState('ready','Connecting…');
    try {
      if(!user.emailVerified||!user.email)throw Error('membership');
      const session=await connect(service,user,token);
      if(token!==generation){session.stop();return}
      currentSession=session;
      LisaCloud.setIdentity({uid:user.uid,getToken:()=>user.getIdToken()});
      window.KittyWorkspace.activate(session);
      paintAccount(user);
      if(login.open)login.close();
      forgetLink();
      syncState('ready','Synced to Firebase');
    } catch(error) {
      if(token!==generation)return;
      await service.auth.signOut(service.login);
      if(!login.open)login.showModal();
      status.textContent=error.message==='membership'||error.code==='permission-denied'
        ?'This address has no team invitation. Ask your workspace owner for access.'
        :'Unable to open the team workspace. Please try again.';
    }
  });
  if(completing){
    try { email.value=localStorage.getItem(rememberedEmail)||'' } catch {}
    document.querySelector('#login-description').textContent='Confirm your invited email to finish signing in.';
    submit.textContent='Open team workspace';
    login.showModal();
    if(email.value)form.requestSubmit();
  }
  return service;
}

let start;
function ready(){
  if(!start)start=begin().catch(error=>{start=null;throw error});
  return start;
}

document.querySelector('#close-login').addEventListener('click',()=>{
  if(location.search)forgetLink();
  login.close();
});
account.addEventListener('click',async()=>{
  if(connectedUser){
    try {const service=await ready();await service.auth.signOut(service.login)}
    catch {status.textContent='Could not sign out. Try again.'}
    return;
  }
  status.textContent='';
  if(!login.open)login.showModal();
  email.focus();
});
form.addEventListener('submit',async event=>{
  event.preventDefault();
  if(!form.reportValidity()||submit.disabled)return;
  submit.disabled=true;
  status.textContent='';
  try {
    const service=await ready();
    const address=email.value.trim().toLowerCase();
    if(service.auth.isSignInWithEmailLink(service.login,location.href)){
      await service.auth.signInWithEmailLink(service.login,address,location.href);
      forgetLink();
    } else {
      const url=location.protocol==='https:'?location.origin:'https://crm.thekittycorp.com';
      await service.auth.sendSignInLinkToEmail(service.login,address,{url,handleCodeInApp:true});
      try {localStorage.setItem(rememberedEmail,address)}catch{}
      status.textContent='Check your inbox for the sign-in link.';
    }
  } catch(error) {
    status.textContent=signInMessage(error);
    if(error?.code==='auth/invalid-action-code'){
      forgetLink();
      submit.textContent='Email me a sign-in link';
    }
  } finally {submit.disabled=false}
});
if(location.protocol==='https:')ready().catch(()=>syncState('error','Team connection unavailable'));

