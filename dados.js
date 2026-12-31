// Ponte entre a página e o banco. A página chama claude.use('db' | 'user' | 'downloads').
// A chave abaixo é a pública do projeto: só lê estas linhas. Quem decide quem grava é o banco.
{
const URL_='https://tbbdxyogrlfvinediqjg.supabase.co',CHAVE='sb_publishable_IgahcMqYtvuSPpFQU-7mbA_w_BbSxYZ';
const LS='domino2027-sessao',CADA=20000,FOLGA=15000;
const $=i=>document.getElementById(i);
const erro=(code,message='')=>({code,message});

// ---- entrada ----
let sessao=null;
try{sessao=JSON.parse(localStorage.getItem(LS))}catch{}
if(!sessao?.refresh_token)sessao=null;
const guarda=s=>{sessao=s;try{s?localStorage.setItem(LS,JSON.stringify(s)):localStorage.removeItem(LS)}catch{}};
async function pede(caminho,op={},token=null){
  let r;
  try{r=await fetch(URL_+caminho,{...op,cache:'no-store',signal:AbortSignal.timeout(15000),
    headers:{apikey:CHAVE,'Content-Type':'application/json',...(token?{Authorization:'Bearer '+token}:{})}})}
  catch{throw erro('unavailable')}
  const corpo=await r.text();let j=null;try{j=corpo?JSON.parse(corpo):null}catch{}
  if(!r.ok)throw{...erro(r.status===401||r.status===403?'invalid_argument':r.status>=500||r.status===429?'unavailable':'recusado',j?.message||j?.msg||''),status:r.status};
  return j;
}
const deResposta=j=>({access_token:j.access_token,refresh_token:j.refresh_token,vence:Date.now()+(j.expires_in||3600)*1000,id:j.user?.id||sessao?.id});
let renovando=null;
// Devolve um token válido, renovando quando está para vencer. Sem sessão, null.
async function token(forca){
  if(!sessao)return null;
  if(!forca&&sessao.vence-60000>Date.now())return sessao.access_token;
  renovando??=pede('/auth/v1/token?grant_type=refresh_token',{method:'POST',body:JSON.stringify({refresh_token:sessao.refresh_token})})
    .then(j=>guarda(deResposta(j)),x=>{
      // Outra aba pode ter renovado antes: usa a sessão mais nova que estiver guardada.
      let outra=null;try{outra=JSON.parse(localStorage.getItem(LS))}catch{}
      if(outra?.refresh_token&&outra.refresh_token!==sessao?.refresh_token){sessao=outra;return}
      if(x.status>=400&&x.status<500&&x.status!==429)guarda(null);else throw x;
    }).finally(()=>{renovando=null});
  await renovando;return sessao?.access_token||null;
}
async function comToken(caminho,op){
  const t=await token();if(!t)throw erro('invalid_argument');
  try{return await pede(caminho,op,t)}
  catch(x){if(x.status!==401)throw x;const n=await token(true);if(!n)throw erro('invalid_argument');return pede(caminho,op,n)}
}
async function podeMarcar(){
  if(!sessao)return false;
  try{return(await comToken('/rest/v1/dom_editores?select=user_id')).length>0}
  catch(x){return x.code==='unavailable'&&!!sessao}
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
  try{await comToken('/rest/v1/rpc/dom_gravar',{method:'POST',body:JSON.stringify({p_path:path,p_data:data,p_mescla:mescla})})}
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
  const f=new File([data],filename,{type:'image/png'});
  if(navigator.canShare?.({files:[f]})){
    try{await navigator.share({files:[f]});return{status:'saved'}}
    catch(x){throw erro(x?.name==='AbortError'?'declined':'unavailable')}
  }
  const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=filename;a.click();
  setTimeout(()=>URL.revokeObjectURL(a.href),60000);return{status:'saved'};
}};
window.claude={use:async n=>n==='db'?db:n==='user'?{canEdit:podeMarcar}:n==='downloads'?downloads:null};

// ---- tela de entrar ----
document.addEventListener('DOMContentLoaded',()=>{
  const b=$('entrar'),d=$('d-entrar');
  b.textContent=sessao?'Sair':'Entrar para marcar';
  b.onclick=async()=>{
    if(!sessao){$('en-erro').textContent='';d.showModal();return}
    const t=sessao.access_token;guarda(null);
    await pede('/auth/v1/logout?scope=local',{method:'POST'},t).catch(()=>{});location.reload();
  };
  $('en-sair').onclick=()=>d.close();
  $('f-entrar').onsubmit=async v=>{
    v.preventDefault();const ok=$('en-ok');if(ok.disabled)return;ok.disabled=true;$('en-erro').textContent='';
    try{
      guarda(deResposta(await pede('/auth/v1/token?grant_type=password',{method:'POST',body:JSON.stringify({email:$('en-email').value.trim(),password:$('en-senha').value})})));
      $('en-senha').value='';
      if(await podeMarcar()){location.reload();return}
      guarda(null);$('en-erro').textContent='Esse acesso não marca pontos neste placar.';
    }catch(x){$('en-erro').textContent=x.code==='unavailable'?'Não deu para entrar agora. Confira a internet e tente de novo.':'E-mail ou senha não conferem.'}
    ok.disabled=false;
  };
});
}
