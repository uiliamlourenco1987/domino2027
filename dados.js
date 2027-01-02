// Ponte entre a página e o banco. A página chama claude.use('db' | 'user' | 'downloads').
// A chave abaixo é a pública do projeto: só lê estas linhas. Quem decide quem grava é o banco.
{
const URL_='https://tbbdxyogrlfvinediqjg.supabase.co',CHAVE='sb_publishable_IgahcMqYtvuSPpFQU-7mbA_w_BbSxYZ';
const LS='domino2027-acesso',CV='domino2027-convite',CADA=20000,FOLGA=15000;
const $=i=>document.getElementById(i);
const erro=(code,message='')=>({code,message});

// ---- entrada ----
// Acesso só do dominó: uma senha, criada por um link de uso único. O aparelho guarda um token, nunca a senha.
let sessao=null;
try{sessao=localStorage.getItem(LS)||null;localStorage.removeItem('domino2027-sessao')}catch{}
const guarda=t=>{sessao=t;try{t?localStorage.setItem(LS,t):localStorage.removeItem(LS)}catch{}};
async function pede(caminho,op={}){
  let r;
  try{r=await fetch(URL_+caminho,{...op,cache:'no-store',signal:AbortSignal.timeout(15000),headers:{apikey:CHAVE,'Content-Type':'application/json'}})}
  catch{throw erro('unavailable')}
  const corpo=await r.text();let j=null;try{j=corpo?JSON.parse(corpo):null}catch{}
  if(!r.ok)throw{...erro(r.status>=500||r.status===429?'unavailable':'recusado',j?.message||''),status:r.status};
  return j;
}
const chama=(f,o)=>pede('/rest/v1/rpc/'+f,{method:'POST',body:JSON.stringify(o)});
// A senha não sai do aparelho: vai só este resumo, que o banco embaralha de novo.
async function prova(senha){
  const T=new TextEncoder(),k=await crypto.subtle.importKey('raw',T.encode(senha.normalize('NFC')),'PBKDF2',false,['deriveBits']);
  const v=await crypto.subtle.deriveBits({name:'PBKDF2',hash:'SHA-256',salt:T.encode('placar-domino-2027'),iterations:250000},k,256);
  return[...new Uint8Array(v)].map(x=>x.toString(16).padStart(2,'0')).join('');
}
async function podeMarcar(){
  if(!sessao)return false;
  try{const ok=await chama('dom_sessao',{p_token:sessao});if(!ok){guarda(null);if($('entrar'))$('entrar').textContent='Entrar para marcar'}return ok===true}
  catch{return!!sessao}
}

// ---- dados ----
const docs=new Map(),ouvintes=new Set();let carregou=false,ultimo=null,buscando=null;
const objeto=x=>x&&typeof x==='object'&&!Array.isArray(x);
const junta=(a,b)=>{if(!objeto(a)||!objeto(b))return b;const r={...a};for(const k of Object.keys(b))r[k]=Object.hasOwn(a,k)?junta(a[k],b[k]):b[k];return r};
const foto=p=>({id:p.split('/')[1],exists:docs.has(p),data:()=>docs.get(p),metadata:{fromCache:false,hasPendingWrites:false}});
const avisa=()=>{if(carregou)for(const f of[...ouvintes])f()};
let gravando=0;
// Busca só o que mudou desde a última vez, com uma folga para gravações em andamento.
function busca(tudo){
  return buscando??=(async()=>{
    const antes=gravando;
    const f=!tudo&&ultimo?'&updated_at=gt.'+encodeURIComponent(new Date(Date.parse(ultimo)-FOLGA).toISOString()):'';
    const l=await pede('/rest/v1/dom_docs?select=path,data,updated_at&order=updated_at.asc&limit=1000'+f);
    // Se alguém gravou neste aparelho no meio da busca, a resposta pode ser velha: busca de novo depois.
    if(gravando||antes!==gravando)return;
    let mudou=!carregou;
    for(const d of l){
      if(JSON.stringify(docs.get(d.path))!==JSON.stringify(d.data)){docs.set(d.path,d.data);mudou=true}
      if(!ultimo||d.updated_at>ultimo)ultimo=d.updated_at;
    }
    carregou=true;if(mudou)avisa();
    if($('atual'))$('atual').textContent='Atualiza sozinho. Última conferência às '+new Date().toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'})+'.';
  })().finally(()=>{buscando=null});
}
async function rpc(path,data,mescla){
  const antes=docs.get(path),tinha=docs.has(path);
  gravando++;docs.set(path,mescla&&tinha?junta(antes,data):JSON.parse(JSON.stringify(data)));avisa();
  try{
    if(!sessao)throw erro('invalid_argument');
    if(await chama('dom_marcar',{p_token:sessao,p_path:path,p_data:data,p_mescla:mescla})!==true){guarda(null);throw erro('invalid_argument')}
  }
  catch(x){tinha?docs.set(path,antes):docs.delete(path);gravando--;avisa();setTimeout(()=>busca(true).catch(()=>{}),50);
    if(x.code==='invalid_argument'&&!sessao)location.reload();
    throw x}
  gravando--;
}
const ouve=(f)=>{ouvintes.add(f);if(carregou)setTimeout(f);return()=>ouvintes.delete(f)};
const db={
  doc:p=>({id:p.split('/')[1],path:p,
    async get(){if(!carregou)await busca(true);return foto(p)},
    set:d=>rpc(p,d,false),update:d=>rpc(p,d,true),
    onSnapshot:f=>ouve(()=>f(foto(p)))}),
  collection(c){const q={limit:()=>q,onSnapshot:f=>ouve(()=>f({docs:[...docs.keys()].filter(k=>k.startsWith(c+'/')).sort().map(foto),metadata:{fromCache:false}}))};return q}
};
const olha=()=>{if(!document.hidden)busca().catch(()=>{})};
busca(true).catch(()=>{});
setInterval(olha,CADA);
document.addEventListener('visibilitychange',olha);addEventListener('online',olha);

// ---- compartilhar imagem ----
const downloads={async save({filename,data}){
  const f=new File([data],filename,{type:data.type||'image/png'});
  if(navigator.canShare?.({files:[f]})){
    try{await navigator.share({files:[f]});return{status:'saved'}}
    catch(x){throw erro(x?.name==='AbortError'?'declined':'unavailable')}
  }
  const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=filename;a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),60000);return{status:'saved'};
}};
window.claude={use:async n=>n==='db'?db:n==='user'?{canEdit:podeMarcar}:n==='downloads'?downloads:null};

// ---- telas de entrar e de criar a senha ----
let convite=null;
try{
  const m=location.hash.match(/^#criar=([A-Za-z0-9_-]{20,})$/);
  if(m){sessionStorage.setItem(CV,m[1]);history.replaceState(null,'',location.pathname+location.search)}
  convite=sessionStorage.getItem(CV);
}catch{}
const largaConvite=()=>{convite=null;try{sessionStorage.removeItem(CV)}catch{}};
const LINK={usado:['Este link já foi usado','A senha já foi criada por ele. Se foi você, feche e toque em "Entrar para marcar". Se não foi, peça um link novo ao Claude.'],
  vencido:['Este link venceu','Peça um link novo ao Claude.'],invalido:['Este link não vale','Confira se ele veio inteiro ou peça um novo ao Claude.']};
const SEMNET='Não deu agora. Confira a internet e tente de novo.';
document.addEventListener('DOMContentLoaded',async()=>{
  const b=$('entrar'),d=$('d-entrar'),n=$('d-criar');
  b.textContent=sessao?'Sair':'Entrar para marcar';
  b.onclick=async()=>{
    if(!sessao){$('en-erro').textContent='';d.showModal();return}
    const t=sessao;guarda(null);await chama('dom_sair',{p_token:t}).catch(()=>{});location.reload();
  };
  $('en-sair').onclick=()=>d.close();
  $('f-entrar').onsubmit=async v=>{
    v.preventDefault();const ok=$('en-ok');if(ok.disabled)return;ok.disabled=true;$('en-erro').textContent='';
    try{
      const j=await chama('dom_entrar',{p_prova:await prova($('en-senha').value)});
      if(j?.token){guarda(j.token);$('en-senha').value='';location.reload();return}
      $('en-erro').textContent=j?.erro==='espera'?'Muitas tentativas erradas. Espere 10 minutos e tente de novo.':j?.erro==='sem_senha'?'A senha ainda não foi criada. Abra o link que você recebeu.':'A senha não confere.';
    }catch{$('en-erro').textContent=SEMNET}
    ok.disabled=false;
  };
  $('cr-fim').onclick=()=>location.reload();
  $('cr-sair').onclick=()=>{largaConvite();n.close()};
  const recusa=k=>{const[h,t]=LINK[k]||LINK.invalido;$('cr-h').textContent=h;$('cr-t').textContent=t;$('cr-form').hidden=true;$('cr-sair').hidden=false;largaConvite()};
  $('f-criar').onsubmit=async v=>{
    v.preventDefault();const ok=$('cr-ok'),a=$('cr-1').value,z=$('cr-2').value,e=$('cr-erro');if(ok.disabled)return;e.textContent='';
    if(a.length<8){e.textContent='Use pelo menos 8 letras ou números.';return}
    if(/domin|careta|uiliam|sidney|hoan|hugo|senha|1234|2027/i.test(a)||new Set(a).size<4){e.textContent='Essa é fácil de adivinhar. Misture duas ou três palavras que não sejam do jogo.';return}
    if(a!==z){e.textContent='As duas senhas não são iguais.';return}
    ok.disabled=true;
    try{
      const j=await chama('dom_criar_senha',{p_codigo:convite,p_prova:await prova(a)});
      $('cr-1').value=$('cr-2').value='';
      if(j?.token){guarda(j.token);largaConvite();$('cr-h').textContent='Senha criada';$('cr-t').textContent='Este aparelho já entrou. Em outro, toque em "Entrar para marcar" e digite a senha.';$('cr-form').hidden=true;$('cr-fim').hidden=false}
      else recusa(j?.erro);
    }catch{e.textContent=SEMNET}
    ok.disabled=false;
  };
  if(convite){
    try{const s=await chama('dom_convite',{p_codigo:convite});if(s!=='ok')recusa(s)}catch{}
    n.showModal();
  }
});
}
