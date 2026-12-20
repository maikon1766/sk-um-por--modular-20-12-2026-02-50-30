/* 40-ia */
(function(U){'use strict';
const PROV={
  groq:{nome:'Groq',base:'https://api.groq.com/openai/v1',modelo:'llama-3.3-70b-versatile',tipo:'openai'},
  gemini:{nome:'Google Gemini',base:'https://generativelanguage.googleapis.com/v1beta',modelo:'gemini-2.5-flash',tipo:'gemini'},
  openrouter:{nome:'OpenRouter',base:'https://openrouter.ai/api/v1',modelo:'deepseek/deepseek-chat',tipo:'openai'},
  deepseek:{nome:'DeepSeek',base:'https://api.deepseek.com/v1',modelo:'deepseek-chat',tipo:'openai'},
  anthropic:{nome:'Claude',base:'https://api.anthropic.com/v1',modelo:'claude-haiku-5-5',tipo:'anthropic'},
  openai:{nome:'OpenAI',base:'https://api.openai.com/v1',modelo:'gpt-4o-mini',tipo:'openai'},
  monica:{nome:'Monica',base:'https://openapi.monica.im/v1',modelo:'gpt-4o',tipo:'openai'},
  ollama:{nome:'Ollama/Termux (local, sem chave)',base:'http://127.0.0.1:11434/v1',modelo:'llama3.2',tipo:'openai',semChave:true}
};
function detectarProv(chave){
  chave=(chave||'').trim();
  if(!chave)return null;
  if(chave.startsWith('gsk_'))return'groq';
  if(chave.startsWith('sk-ant-'))return'anthropic';
  if(chave.startsWith('sk-or-'))return'openrouter';
  if(chave.startsWith('sk-proj-')||(/^sk-[A-Za-z0-9]{40,}$/.test(chave)))return'openai';
  if(/^[A-Za-z0-9_-]{39}$/.test(chave))return'deepseek';
  if(chave.startsWith('mk-'))return'monica';
  if(chave.length>30)return'gemini';
  return null;
}
const REGRAS_PADRAO='Você é um programador cuidadoso que converte projetos da Replit (React+TypeScript+Express) em app que roda SEM servidor, no navegador.\nRegras:\n- Converta SÓ o arquivo enviado. Devolva INTEIRO num único bloco ```, sem cortar.\n- Mantenha o MESMO visual.\n- Tire o TypeScript. Imports "@/" viram caminho relativo.\n- Chamadas ao servidor viram api(rota,opções) de "src/api-local.js". Liste: ROTAS: GET /api/x.\n- Nada de Replit. Se faltar algo: FALTA: o que falta.\n- Responda em português do Brasil.';
const REGRAS_LIVRE='Você é um assistente prestativo e honesto. Responda em português do Brasil de forma clara e direta.';
const K='upu-ia';
const cfg=()=>{try{return Object.assign({prov:'groq',chaves:{},modelos:{},regras:REGRAS_PADRAO,velVoz:1,vozIdx:0,visProj:'nada',arqsVisiveis:[]},JSON.parse(localStorage.getItem(K)||'{}'))}catch(e){return{prov:'groq',chaves:{},modelos:{},regras:REGRAS_PADRAO,velVoz:1,vozIdx:0,visProj:'nada',arqsVisiveis:[]}}};
const salvarCfg=c=>{try{localStorage.setItem(K,JSON.stringify(c))}catch(e){}};
let gasto=0;
const chamar=(url,init)=>(U.noPC&&/^https:/.test(url)&&!/generativelanguage/.test(url))?fetch('/proxy/ia',Object.assign({},init,{headers:Object.assign({},init.headers||{},{'x-destino':url})})):fetch(url,init);
async function perguntar(msgs,opt){
  opt=opt||{};
  const c=cfg(),P=PROV[c.prov]||PROV.groq;
  const chave=(c.chaves[c.prov]||'').trim();
  const modelo=(c.modelos[c.prov]||P.modelo).trim();
  if(!chave&&!P.semChave)throw new Error('Ponha a chave da '+P.nome+' nas configurações.');
  const sys=opt.regras!==undefined?opt.regras:(modoLivre?(c.regrasLivre||REGRAS_LIVRE):(c.regras||REGRAS_PADRAO));
  const mem=cerebrosAtivos();
  const sysFinal=sys+(mem?'\n\nMEMÓRIA DO USUÁRIO:\n'+mem:'');
  gasto+=(sysFinal+msgs.map(m=>m.content).join('')).length;
  let r,j;
  if(P.tipo==='gemini'){r=await fetch(P.base+'/models/'+encodeURIComponent(modelo)+':generateContent?key='+encodeURIComponent(chave),{method:'POST',headers:{'Content-Type':'application/json'},signal:opt.signal,body:JSON.stringify({systemInstruction:sysFinal?{parts:[{text:sysFinal}]}:undefined,contents:msgs.map(m=>({role:m.role==='assistant'?'model':'user',parts:[{text:m.content}]})),generationConfig:{maxOutputTokens:16000}})});j=await r.json().catch(()=>({}));if(!r.ok)throw new Error((j.error&&j.error.message)||'Gemini '+r.status);return((j.candidates||[])[0]||{}).content?j.candidates[0].content.parts.map(p=>p.text||'').join(''):''}
  if(P.tipo==='anthropic'){r=await chamar(P.base+'/messages',{method:'POST',signal:opt.signal,headers:{'Content-Type':'application/json','x-api-key':chave,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'},body:JSON.stringify({model:modelo,max_tokens:16000,system:sysFinal||undefined,messages:msgs})});j=await r.json().catch(()=>({}));if(!r.ok)throw new Error((j.error&&j.error.message)||'Claude '+r.status);return(j.content||[]).map(x=>x.text||'').join('')}
  r=await chamar(P.base+'/chat/completions',{method:'POST',signal:opt.signal,headers:Object.assign({'Content-Type':'application/json'},chave?{Authorization:'Bearer '+chave}:{}),body:JSON.stringify({model:modelo,messages:(sysFinal?[{role:'system',content:sysFinal}]:[]).concat(msgs)})}).catch(e=>{throw new Error('Sem conexão: '+e.message)});
  j=await r.json().catch(()=>({}));
  if(!r.ok)throw new Error((j.error&&(j.error.message||j.error))||P.nome+' '+r.status);
  return((j.choices||[])[0]||{}).message?j.choices[0].message.content||'':'';
}
async function listarModelos(){
  const c=cfg(),P=PROV[c.prov],chave=(c.chaves[c.prov]||'').trim();
  if(P.tipo==='gemini'){const r=await fetch(P.base+'/models?key='+encodeURIComponent(chave));const j=await r.json();return(j.models||[]).filter(m=>(m.supportedGenerationMethods||[]).includes('generateContent')).map(m=>m.name.replace('models/',''))}
  if(P.tipo==='anthropic'){const r=await fetch(P.base+'/models',{headers:{'x-api-key':chave,'anthropic-version':'2023-06-01','anthropic-dangerous-direct-browser-access':'true'}});const j=await r.json();return(j.data||[]).map(m=>m.id)}
  const r=await fetch(P.base+'/models',{headers:chave?{Authorization:'Bearer '+chave}:{}});const j=await r.json();return(j.data||j.models||[]).map(m=>m.id||m.name).filter(Boolean).sort();
}
const CONV_KEY='upu-conversas';const CEREBRO_KEY='upu-cerebro';
let conversas={},convAtual='',arquivosAnexos=[],modoLivre=false,cerebro=[];
async function carregarTudo(){try{const c=await U.ler(CONV_KEY);if(c&&typeof c==='object')conversas=c}catch(e){}try{const b=await U.ler(CEREBRO_KEY);if(Array.isArray(b))cerebro=b}catch(e){}}
async function salvarConversas(){try{await U.guardar(CONV_KEY,conversas)}catch(e){}}
async function salvarCerebro(){try{await U.guardar(CEREBRO_KEY,cerebro)}catch(e){}}
function novaConversa(){const id='c'+Date.now();conversas[id]={id,titulo:'Nova conversa',msgs:[],quando:Date.now(),livre:modoLivre};convAtual=id;arquivosAnexos=[];salvarConversas();return id}
function convAberta(){return conversas[convAtual]||(convAtual=novaConversa(),conversas[convAtual])}
function tituloAuto(msgs){const p=(msgs.find(m=>m.role==='user')||{}).content||'';return p.replace(/📎[\s\S]*$/,'').trim().slice(0,45)||'Conversa'}
function cerebrosAtivos(){return cerebro.filter(x=>x.ativo).map(x=>x.texto).filter(Boolean).join('\n')}
function contextoProj(){
  const c=cfg(),arqs=U.proj.arquivos;
  if(!Object.keys(arqs).length||c.visProj==='nada')return'';
  let txt='\n\n--- PROJETO: '+(U.proj.nome||'')+'---\n';
  const dec=new TextDecoder('utf-8',{fatal:false});
  if(c.visProj==='tudo'){
    Object.keys(arqs).filter(k=>U.ehCodigo(k)).slice(0,25).forEach(k=>{const v=typeof arqs[k]==='string'?arqs[k]:dec.decode(arqs[k]);txt+='📄 '+k+':\n```\n'+v.slice(0,3000)+'\n```\n\n'});
  }else if(c.visProj==='escolher'){
    (c.arqsVisiveis||[]).forEach(k=>{if(arqs[k]==null)return;const v=typeof arqs[k]==='string'?arqs[k]:dec.decode(arqs[k]);txt+='📄 '+k+':\n```\n'+v.slice(0,5000)+'\n```\n\n'});
  }
  return txt;
}
let reconhecendo=false,rec=null;
function iniciarVoz(cb){const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR)return U.aviso('Navegador sem reconhecimento de voz.','ruim');if(reconhecendo){rec&&rec.stop();return}rec=new SR();rec.lang='pt-BR';rec.continuous=false;rec.interimResults=false;rec.onresult=e=>cb(e.results[0][0].transcript);rec.onerror=e=>U.aviso('Voz: '+e.error,'ruim');rec.onend=()=>{reconhecendo=false;const b=U.$('#ia-mic',el);if(b)b.classList.remove('gravando')};rec.start();reconhecendo=true;const b=U.$('#ia-mic',el);if(b)b.classList.add('gravando')}
function falar(txt){const c=cfg();if(!window.speechSynthesis)return;window.speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(txt.replace(/```[\s\S]*?```/g,'[código]').replace(/[#*`_]/g,'').slice(0,600));u.lang='pt-BR';u.rate=parseFloat(c.velVoz)||1;const vozes=window.speechSynthesis.getVoices();if(vozes.length)u.voice=vozes[parseInt(c.vozIdx)||0]||vozes[0];window.speechSynthesis.speak(u)}
function fmt(txt){
  txt=String(txt);
  txt=txt.replace(/```(\w*)\n?([\s\S]*?)```/g,(_,lang,code)=>{
    const l=lang||'código';
    const raw=code.trim();
    return'<div class="cod-box"><div class="cod-topo"><span class="cod-lang">'+U.esc(l)+'</span><button class="cod-copiar" data-codigo="'+U.esc(raw)+'">📋 Copiar</button></div><pre><code>'+U.esc(raw)+'</code></pre></div>';
  });
  txt=txt.replace(/`([^`\n]+)`/g,(_,c)=>'<code class="inline-cod">'+U.esc(c)+'</code>');
  txt=txt.replace(/\*\*([^*\n]+)\*\*/g,'<b>$1</b>');
  txt=txt.replace(/\n/g,'<br>');
  return txt;
}
function exportarBackup(){const d={versao:'19/12-G',quando:new Date().toISOString(),conversas,cerebro};U.compartilhar('sk-backup-'+Date.now()+'.json',new Blob([JSON.stringify(d,null,2)],{type:'application/json;charset=utf-8'}),'application/json')}
function importarBackup(txt){try{const d=JSON.parse(txt);if(!d.conversas)throw new Error('arquivo inválido');if(!confirm('Importar? Conversas atuais serão mantidas.'))return;Object.assign(conversas,d.conversas);if(Array.isArray(d.cerebro))cerebro=[...cerebro,...d.cerebro.filter(n=>!cerebro.find(x=>x.id===n.id))];salvarConversas();salvarCerebro();U.aviso('✅ '+Object.keys(d.conversas).length+' conversa(s) importadas.','ok',5000);desenhar()}catch(e){U.aviso('❌ '+e.message,'ruim')}}
function baixarConv(id,formato){
  const cv=conversas[id];if(!cv)return;
  const nome=(cv.titulo.replace(/[^\w\s-]/g,'').trim().replace(/\s+/g,'-').slice(0,30)||'conversa')+'-'+id;
  if(formato==='md'){U.baixar(nome+'.md',['# '+cv.titulo,''].concat(cv.msgs.map(m=>(m.role==='user'?'**Você**':'**IA**')+':\n'+m.content)).join('\n\n'),'text/markdown;charset=utf-8')}
  else{const corpo=cv.msgs.map(m=>'<div class="'+(m.role==='user'?'eu':'ia')+'"><b>'+(m.role==='user'?'Você':'IA')+':</b><div>'+fmt(m.content)+'</div></div>').join('');U.baixar(nome+'.html',new Blob(['<!doctype html><html><head><meta charset="utf-8"><title>'+U.esc(cv.titulo)+'</title><link rel="stylesheet" href="css/02-estilo.css"></head><body><h1>'+U.esc(cv.titulo)+'</h1>'+corpo+'<script>document.querySelectorAll(".cod-copiar").forEach(b=>b.onclick=()=>{navigator.clipboard.writeText(b.dataset.codigo).then(()=>{b.textContent="✅";setTimeout(()=>b.textContent="📋 Copiar",2000)})});<\/script></body></html>'],{type:'text/html;charset=utf-8'}),'text/html')}
}
let el,abaCfg=false;
function desenhar(){
  const c=cfg(),P=PROV[c.prov]||PROV.groq;
  const ids=Object.keys(conversas).sort((a,b)=>conversas[b].quando-conversas[a].quando);
  el.innerHTML=
  '<div class="c"><div class="lin"><h2 style="margin:0">🤖 IA</h2><span class="cresce"></span>'+
  '<button class="bt mini'+(modoLivre?' ok':'')+'" id="ia-livre">💬 '+(modoLivre?'Livre ✓':'Livre')+'</button>'+
  '<button class="bt mini" id="ia-cfg-btn">⚙️'+(abaCfg?' ▲':' ▼')+'</button></div>'+
  (abaCfg?
  '<div style="margin-top:12px">'+
  '<h3 style="margin-top:0">🔑 Chave</h3>'+
  '<div class="lin"><input id="ia-chave-input" type="password" placeholder="Cole a chave — detecta a IA sozinho" autocomplete="off" style="flex:1;min-width:180px" value="'+U.esc(c.chaves[c.prov]||'')+'"><button class="bt f" id="ia-detectar">🔍 Detectar</button></div>'+
  '<div id="ia-det-st" class="m" style="margin-top:4px"></div>'+
  '<div class="lin" style="margin-top:8px"><label>IA: <select id="ia-prov">'+Object.keys(PROV).map(k=>'<option value="'+k+'"'+(k===c.prov?' selected':'')+'>'+PROV[k].nome+'</option>').join('')+'</select></label>'+
  (P.semChave?'<span class="m">sem chave — porta 11434</span>':'')+
  '</div>'+
  '<div class="lin" style="margin-top:8px"><input id="ia-modelo" list="ia-lista" placeholder="modelo (vazio=padrão: '+U.esc(P.modelo)+')" value="'+U.esc(c.modelos[c.prov]||'')+'" style="flex:1;min-width:150px"><datalist id="ia-lista"></datalist><button class="bt" id="ia-modelos">🔄</button></div>'+
  '<p class="m">~'+Math.round(gasto/4).toLocaleString('pt-BR')+' tokens nesta sessão.</p>'+
  '<h3>🔊 Voz</h3>'+
  '<div class="lin"><label class="m">Vel <input type="range" id="ia-vel" min="0.5" max="2" step="0.1" value="'+U.esc(c.velVoz||1)+'" style="width:80px"></label><span id="ia-vel-val" class="m">'+(c.velVoz||1)+'x</span>'+
  '<label class="m">Voz <select id="ia-voz-sel" style="max-width:150px"><option>Padrão</option></select></label></div>'+
  '<h3>👁 Projeto para a IA</h3>'+
  '<div class="lin">'+
  '<label><input type="radio" name="vis" value="nada"'+(c.visProj==='nada'?' checked':'')+'>🚫 Nada</label>'+
  '<label><input type="radio" name="vis" value="tudo"'+(c.visProj==='tudo'?' checked':'')+'>📂 Tudo</label>'+
  '<label><input type="radio" name="vis" value="escolher"'+(c.visProj==='escolher'?' checked':'')+'>🔍 Escolher</label>'+
  '</div>'+
  (c.visProj==='escolher'&&Object.keys(U.proj.arquivos).length?
  '<div class="lista" style="max-height:160px;margin-top:6px">'+Object.keys(U.proj.arquivos).filter(k=>U.ehCodigo(k)).map(k=>'<div class="it"><label style="flex:1;cursor:pointer;display:flex;gap:6px"><input type="checkbox" data-arqvis="'+U.esc(k)+'"'+((c.arqsVisiveis||[]).includes(k)?' checked':'')+'>'+U.esc(k)+'</label></div>').join('')+'</div>':
  '<div class="m">'+(c.visProj==='tudo'?'Todos os arquivos vão junto.':!Object.keys(U.proj.arquivos).length?'Nenhum projeto importado.':'Nenhum arquivo vai junto.')+'</div>')+
  '<details style="margin-top:10px"><summary><b>📜 Regras de código</b></summary><textarea id="ia-regras" style="min-height:100px;margin-top:6px">'+U.esc(c.regras)+'</textarea><div class="lin"><button class="bt" id="ia-regras-ok">💾</button><button class="bt" id="ia-regras-volta">↩ Padrão</button></div></details>'+
  '<h3>💾 Backup</h3><div class="lin"><button class="bt mini" id="ia-exp">📤 Exportar</button><label class="bt mini" style="cursor:pointer">📥 Importar<input type="file" id="ia-imp-f" accept=".json" hidden></label></div>'+
  '</div>':'')+
  '</div>'+
  '<div class="c"><div class="lin"><h2 style="margin:0">🧠 Mini Cérebro</h2><span class="cresce"></span><button class="bt mini" id="cb-add">+</button></div>'+
  '<div class="m">Marcado = a IA lembra em toda conversa.</div>'+
  '<div id="cb-lista" style="margin-top:6px">'+
  (cerebro.length?cerebro.map((x,i)=>'<div class="cerebro-item"><input type="checkbox" data-cbi="'+i+'"'+(x.ativo?' checked':'')+' style="margin-top:6px;flex-shrink:0"><textarea data-cbt="'+i+'" style="flex:1;min-height:38px">'+U.esc(x.texto)+'</textarea><button class="bt mini" data-cbd="'+i+'" style="color:var(--ruim);flex-shrink:0">🗑</button></div>').join(''):'<div class="m">Nenhuma memória.</div>')+
  '</div></div>'+
  '<div class="c"><div class="lin"><h2 style="margin:0">💬 Conversas</h2><span class="cresce"></span><button class="bt f mini" id="ia-nova">✏️ Nova</button></div>'+
  (ids.length?'<div style="margin-top:8px">'+ids.slice(0,15).map(id=>{const cv=conversas[id];return'<div class="conv-item'+(id===convAtual?' on':'')+'" data-cid="'+id+'"><span>'+(cv.livre?'💬 ':'')+U.esc(cv.titulo)+'</span><span class="tag">'+cv.msgs.filter(m=>m.role==='user').length+'</span><button class="bt mini" data-dl-md="'+id+'" style="padding:3px 6px">📄</button><button class="bt mini" data-dl-html="'+id+'" style="padding:3px 6px">🌐</button><button class="bt mini" data-del="'+id+'" style="color:var(--ruim);padding:3px 6px">🗑</button></div>'}).join('')+'</div>':'<div class="m" style="margin-top:6px">Nenhuma conversa.</div>')+
  '</div>'+
  '<div class="c"><div class="lin" style="margin-bottom:8px"><h2 style="margin:0;flex:1">'+U.esc(convAberta().titulo)+(convAberta().livre?' 💬':'')+'</h2></div>'+
  '<div id="ia-anexos" style="margin-bottom:6px"></div>'+
  '<div class="lin" style="margin-bottom:8px">'+
  (Object.keys(U.proj.arquivos).length?'<button class="bt mini" id="ia-add-arq">📎 Anexar</button>':'')+
  '<button class="bt mini" id="ia-cop-conv">📋 Copiar</button>'+
  '<button class="bt mini" id="ia-lim">🧽 Limpar</button>'+
  '</div>'+
  '<div id="ia-log"></div>'+
  '<div class="lin" style="margin-top:8px;flex-wrap:nowrap;gap:6px">'+
  '<button class="mic-btn" id="ia-mic">🎤</button>'+
  '<textarea id="ia-in" placeholder="Escreva ou fale (🎤). Enter envia, Shift+Enter pula linha." style="min-height:60px;flex:1"></textarea>'+
  '</div>'+
  '<div class="lin" style="margin-top:6px"><button class="bt f" id="ia-env">➤ Mandar</button><button class="bt" id="ia-parar-voz">🔇</button><span id="ia-st" class="m"></span></div>'+
  '</div>';
  const $=s=>U.$(s,el);
  pintarLog();pintarAnexos();
  $('#ia-livre').onclick=()=>{modoLivre=!modoLivre;convAberta().livre=modoLivre;desenhar()};
  $('#ia-cfg-btn').onclick=()=>{abaCfg=!abaCfg;desenhar()};
  if(abaCfg){
    $('#ia-detectar').onclick=async()=>{
      const chave=$('#ia-chave-input').value.trim();
      if(!chave)return U.aviso('Cole a chave primeiro.','ruim');
      const st=$('#ia-det-st');
      const prov=detectarProv(chave);
      if(prov){
        const c2=cfg();c2.prov=prov;c2.chaves[prov]=chave;salvarCfg(c2);
        st.textContent='✅ Detectado: '+PROV[prov].nome+'. Buscando modelos…';
        try{const lista=await listarModelos();st.textContent='✅ '+PROV[prov].nome+' — '+lista.length+' modelo(s).';const dl=$('#ia-lista');if(dl)dl.innerHTML=lista.map(m=>'<option value="'+U.esc(m)+'">').join('');setTimeout(desenhar,400)}catch(e){st.textContent='✅ '+PROV[prov].nome+' (modelos: '+e.message+')';setTimeout(desenhar,400)}
      }else{
        st.textContent='🔍 Testando provedores…';
        let achou=false;
        for(const[k,p]of Object.entries(PROV)){if(p.semChave)continue;try{const c2=cfg();c2.prov=k;c2.chaves[k]=chave;salvarCfg(c2);const lista=await listarModelos();if(lista.length){st.textContent='✅ Funcionou como '+p.nome+'! '+lista.length+' modelo(s).';achou=true;setTimeout(desenhar,400);break}}catch(e){}}
        if(!achou){const c2=cfg();c2.chaves[c2.prov]=chave;salvarCfg(c2);st.textContent='⚠️ Não detectei. Chave salva para '+PROV[c2.prov].nome+'. Escolha a IA manualmente.'}
      }
    };
    $('#ia-prov').onchange=e=>{const c2=cfg();c2.prov=e.target.value;salvarCfg(c2);desenhar()};
    $('#ia-modelo').onchange=()=>{const c2=cfg();c2.modelos[c2.prov]=$('#ia-modelo').value.trim();salvarCfg(c2)};
    $('#ia-modelos').onclick=async()=>{const ch=$('#ia-chave-input');if(ch){const c2=cfg();c2.chaves[c2.prov]=ch.value.trim();salvarCfg(c2)}try{const l=await listarModelos();const dl=$('#ia-lista');if(dl)dl.innerHTML=l.map(m=>'<option value="'+U.esc(m)+'">').join('');U.aviso(l.length+' modelo(s).','ok')}catch(e){U.aviso(''+e.message,'ruim')}};
    const velEl=$('#ia-vel');if(velEl)velEl.oninput=()=>{const c2=cfg();c2.velVoz=velEl.value;salvarCfg(c2);const vv=$('#ia-vel-val');if(vv)vv.textContent=velEl.value+'x'};
    const vs=$('#ia-voz-sel');if(vs){const preencher=()=>{const vozes=window.speechSynthesis.getVoices();if(!vozes.length)return;vs.innerHTML=vozes.map((v,i)=>'<option value="'+i+'"'+(i===(parseInt(cfg().vozIdx)||0)?' selected':'')+'>'+v.name+'</option>').join('');vs.onchange=()=>{const c2=cfg();c2.vozIdx=vs.value;salvarCfg(c2)}};preencher();if(window.speechSynthesis)window.speechSynthesis.onvoiceschanged=preencher}
    U.$$('[name=vis]',el).forEach(r=>r.onchange=()=>{const c2=cfg();c2.visProj=r.value;salvarCfg(c2);desenhar()});
    U.$$('[data-arqvis]',el).forEach(cb=>cb.onchange=()=>{const c2=cfg();c2.arqsVisiveis=c2.arqsVisiveis||[];if(cb.checked){if(!c2.arqsVisiveis.includes(cb.dataset.arqvis))c2.arqsVisiveis.push(cb.dataset.arqvis)}else c2.arqsVisiveis=c2.arqsVisiveis.filter(x=>x!==cb.dataset.arqvis);salvarCfg(c2)});
    $('#ia-regras-ok').onclick=()=>{const c2=cfg();c2.regras=$('#ia-regras').value;salvarCfg(c2);U.aviso('📜 Guardado.','ok')};
    $('#ia-regras-volta').onclick=()=>{if(!confirm('Voltar ao padrão?'))return;const c2=cfg();c2.regras=REGRAS_PADRAO;salvarCfg(c2);desenhar()};
    $('#ia-exp').onclick=exportarBackup;
    $('#ia-imp-f').onchange=e=>{const f=e.target.files[0];if(!f)return;const r=new FileReader();r.onload=ev=>importarBackup(ev.target.result);r.readAsText(f,'utf-8');e.target.value=''};
  }
  $('#cb-add').onclick=()=>{cerebro.push({id:'b'+Date.now(),texto:'',ativo:true});salvarCerebro();desenhar()};
  U.$$('[data-cbi]',el).forEach(cb=>cb.onchange=()=>{cerebro[+cb.dataset.cbi].ativo=cb.checked;salvarCerebro()});
  U.$$('[data-cbt]',el).forEach(ta=>ta.oninput=()=>{cerebro[+ta.dataset.cbt].texto=ta.value;salvarCerebro()});
  U.$$('[data-cbd]',el).forEach(b=>b.onclick=()=>{cerebro.splice(+b.dataset.cbd,1);salvarCerebro();desenhar()});
  $('#ia-nova').onclick=()=>{novaConversa();modoLivre=false;desenhar()};
  el.addEventListener('click',e=>{
    const ci=e.target.closest('[data-cid]');
    if(ci&&!e.target.dataset.del&&!e.target.dataset.dlMd&&!e.target.dataset.dlHtml){convAtual=ci.dataset.cid;modoLivre=!!(conversas[convAtual]||{}).livre;arquivosAnexos=[];desenhar();return}
    if(e.target.dataset.del){if(!confirm('Apagar?'))return;delete conversas[e.target.dataset.del];if(convAtual===e.target.dataset.del)convAtual='';salvarConversas();desenhar();return}
    if(e.target.dataset.dlMd){baixarConv(e.target.dataset.dlMd,'md');return}
    if(e.target.dataset.dlHtml){baixarConv(e.target.dataset.dlHtml,'html');return}
    const cb=e.target.closest('.cod-copiar');if(cb){U.copiar(cb.dataset.codigo).then(ok=>{if(ok){cb.textContent='✅';setTimeout(()=>cb.textContent='📋 Copiar',2000)}else U.aviso('Não deixou copiar.','ruim')});return}
    const fb=e.target.closest('[data-falar]');if(fb){falar(fb.dataset.falar);return}
  });
  const ba=$('#ia-add-arq');if(ba)ba.onclick=()=>{const ks=Object.keys(U.proj.arquivos).filter(k=>U.ehCodigo(k));if(!ks.length)return U.aviso('Nenhum arquivo de código.','ruim');const k=prompt('Arquivo para anexar:\n'+ks.slice(0,20).join('\n'));if(!k||U.proj.arquivos[k]==null)return U.aviso('Não encontrado.','ruim');if(arquivosAnexos.find(a=>a.caminho===k))return U.aviso('Já anexado.','av');arquivosAnexos.push({nome:k.split('/').pop(),caminho:k,texto:U.proj.arquivos[k]});pintarAnexos()};
  $('#ia-cop-conv').onclick=async()=>{const cv=convAberta();U.aviso((await U.copiar(cv.msgs.map(m=>(m.role==='user'?'Você':'IA')+': '+m.content).join('\n\n')))?'📋 Copiado.':'Não deixou copiar.')};
  $('#ia-lim').onclick=()=>{if(!confirm('Limpar conversa?'))return;convAberta().msgs=[];salvarConversas();pintarLog()};
  $('#ia-mic').onclick=()=>iniciarVoz(t=>{const inp=$('#ia-in');if(inp)inp.value=(inp.value?inp.value+' ':'')+t});
  $('#ia-parar-voz').onclick=()=>{if(window.speechSynthesis)window.speechSynthesis.cancel()};
  $('#ia-in').addEventListener('keydown',e=>{if(e.key==='Enter'&&!e.shiftKey){e.preventDefault();enviar()}});
  $('#ia-env').onclick=enviar;
}
function pintarAnexos(){const el2=U.$('#ia-anexos',el);if(!el2)return;if(!arquivosAnexos.length){el2.innerHTML='';return}el2.innerHTML='<div class="m">📎</div>'+arquivosAnexos.map((a,i)=>'<span class="arq-chip">'+U.esc(a.nome)+'<button data-ri="'+i+'">×</button></span>').join('');el2.onclick=e=>{const b=e.target.closest('[data-ri]');if(!b)return;arquivosAnexos.splice(+b.dataset.ri,1);pintarAnexos()}}
function pintarLog(){const log=U.$('#ia-log',el);if(!log)return;const msgs=convAberta().msgs;if(!msgs.length){log.innerHTML='<div class="m" style="text-align:center;padding:20px">Nenhuma mensagem.<br>Escreva ou toque em 🎤.</div>';return}log.innerHTML=msgs.map(m=>'<div class="msg '+(m.role==='user'?'eu':'ia')+'">'+( m.role==='user'?'<div>'+U.esc(m.content).replace(/\n/g,'<br>')+'</div>':fmt(m.content))+'<div class="msg-hora">'+(m.hora?new Date(m.hora).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'}):'')+( m.role==='assistant'?'&nbsp;<button class="bt mini" data-falar="'+U.esc(m.content.slice(0,600))+'" style="padding:2px 6px;font-size:11px">🔊</button>':'')+'</div></div>').join('');log.scrollTop=log.scrollHeight}
async function enviar(){const inp=U.$('#ia-in',el);if(!inp)return;const txt=inp.value.trim();if(!txt)return;inp.value='';const cv=convAberta();let conteudo=txt;if(arquivosAnexos.length){conteudo+='\n\n'+arquivosAnexos.map(a=>'📎 '+a.caminho+':\n```\n'+a.texto.slice(0,8000)+'\n```').join('\n\n');arquivosAnexos=[];pintarAnexos()}const ctx=contextoProj();if(ctx)conteudo+=ctx;cv.msgs.push({role:'user',content:conteudo,hora:Date.now()});if(cv.msgs.length===1)cv.titulo=tituloAuto(cv.msgs);cv.quando=Date.now();pintarLog();const st=U.$('#ia-st',el),btn=U.$('#ia-env',el);if(st)st.textContent='⏳';if(btn)btn.disabled=true;try{const resp=await perguntar(cv.msgs.slice(-10).map(m=>({role:m.role,content:m.content})));cv.msgs.push({role:'assistant',content:resp,hora:Date.now()})}catch(e){cv.msgs.push({role:'assistant',content:'❌ '+e.message,hora:Date.now()})}if(st)st.textContent='';if(btn)btn.disabled=false;salvarConversas();pintarLog()}
U.ia={montar(e){el=e;carregarTudo().then(()=>{if(!convAtual||!conversas[convAtual])novaConversa();desenhar()});U.on('ia-arquivo',k=>{if(U.proj.arquivos[k]==null)return;if(!convAtual||!conversas[convAtual])novaConversa();arquivosAnexos=[{nome:k.split('/').pop(),caminho:k,texto:U.proj.arquivos[k]}];desenhar()})},perguntar,cfg,PROV,REGRAS_PADRAO};
})(window.U);
