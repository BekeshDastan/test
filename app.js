
const $ = id => document.getElementById(id);

const apiUrlEl = $('apiUrl');
const idEl = $('idInstance');
const tokenEl = $('apiTokenInstance');
const respEl = $('response');
const useProxyEl = $('useProxy');

function showResponse(obj, status){
  if (obj === undefined) return;
  try{
    if (typeof obj === 'string') respEl.value = obj;
    else respEl.value = JSON.stringify(obj, null, 2);
  } catch(e){ respEl.value = String(obj); }
  if (status) respEl.value = `HTTP ${status}\n\n` + respEl.value;
}

function setBusy(b){
  document.querySelectorAll('button').forEach(btn=>btn.disabled = b);
}

function buildPath(method){
  const apiUrl = apiUrlEl.value.trim();
  const id = idEl.value.trim();
  const token = tokenEl.value.trim();
  if (!id || !token) throw new Error('idInstance и apiTokenInstance обязательны');
  const path = `/waInstance${id}/${method}/${token}`;
  if (useProxyEl.checked) return `/proxy${path}`;
  return `${apiUrl}${path}`;
}

async function doGet(method){
  try{
    setBusy(true);
    const url = buildPath(method);
    const res = await fetch(url, {method:'GET'});
    const text = await res.text();
    let parsed;
    try{ parsed = JSON.parse(text); }catch(e){ parsed = text; }
    showResponse(parsed, res.status);
  }catch(err){ showResponse({error: err.message}); }
  finally{ setBusy(false); }
}

async function doPost(method, bodyObj){
  try{
    setBusy(true);
    const url = buildPath(method);
    const res = await fetch(url, {
      method: 'POST',
      headers: {'Content-Type':'application/json'},
      body: JSON.stringify(bodyObj)
    });
    const text = await res.text();
    let parsed;
    try{ parsed = JSON.parse(text); }catch(e){ parsed = text; }
    showResponse(parsed, res.status);
  }catch(err){ showResponse({error: err.message}); }
  finally{ setBusy(false); }
}

$('btnGetSettings').addEventListener('click', ()=>doGet('getSettings'));
$('btnGetState').addEventListener('click', ()=>doGet('getStateInstance'));

$('btnSendMessage').addEventListener('click', ()=>{
  const chatId = $('msgChatId').value.trim();
  const message = $('msgText').value;
  if (!chatId || !message) { showResponse({error:'chatId и message обязательны'}); return; }
  doPost('sendMessage', { chatId, message });
});

$('btnSendFile').addEventListener('click', ()=>{
  const chatId = $('fileChatId').value.trim();
  const urlFile = $('urlFile').value.trim();
  const fileName = $('fileName').value.trim();
  const caption = $('caption').value || undefined;
  if (!chatId || !urlFile || !fileName) { showResponse({error:'chatId, urlFile и fileName обязательны'}); return; }
  const body = { chatId, urlFile, fileName };
  if (caption) body.caption = caption;
  doPost('sendFileByUrl', body);
});

$('btnClear').addEventListener('click', ()=>respEl.value = '');
$('btnCopy').addEventListener('click', ()=>{ navigator.clipboard?.writeText(respEl.value).catch(()=>{}); });

window.addEventListener('load', ()=>{
  const exampleChat = '';
  if (!$('msgChatId').value) $('msgChatId').value = exampleChat;
  if (!$('fileChatId').value) $('fileChatId').value = exampleChat;
});
