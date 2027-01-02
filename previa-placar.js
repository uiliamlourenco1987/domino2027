{
const $=i=>document.getElementById(i);
const e=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const INI='2027-01-01',FIM='2027-12-31';
// k = tipo de vitória. Os pontos saem daqui, nunca do que está salvo.
const TIPOS={baratada:{n:'Careta de baratada',p:4},corridos:{n:'Careta de pontos corridos',p:3},bola:{n:'Bola normal',p:1}};
const BARATA='<svg class="barata" viewBox="0 0 48 48" aria-hidden="true"><g fill="none" stroke="#4a1f0b" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M22 9Q18 3 11 3M26 9Q30 3 37 3M17 20 9 16 6 20M31 20l8-4 3 4M16 27H8l-3 5M32 27h8l3 5M18 35l-7 4-1 6M30 35l7 4 1 6"/></g><ellipse cx="24" cy="29" rx="9" ry="15" fill="#8a3c14"/><path d="M24 17v26" stroke="#4a1f0b" stroke-width="1.5"/><path d="M19 21q-3 8 0 15" fill="none" stroke="#c97a45" stroke-width="2" stroke-linecap="round"/><ellipse cx="24" cy="14" rx="7" ry="5.5" fill="#5c270d"/></svg>';
// Com quatro jogadores só existem três jeitos de formar as duplas.
const NUVEM='M15 31a11 11 0 0 1-1-21.9A16 16 0 0 1 44 7a12 12 0 0 1 5 24z',GOTAS='M20 36l-3 9M32 36l-3 9M44 36l-3 9';
const CHUVA=`<svg viewBox="0 -3 64 51" aria-hidden="true"><path d="${NUVEM}" fill="#b9c3cf"/><path d="${GOTAS}" stroke="#6db7ff" stroke-width="3.5" stroke-linecap="round"/></svg>`;
const PARES=[[[0,1],[2,3]],[[0,2],[1,3]],[[0,3],[1,2]]];
const ORDEM=Object.keys(TIPOS);
const PINTAS=[[],[4],[2,6],[2,4,6],[0,2,6,8]];
const pt=n=>`<div class="pt" aria-hidden="true">${[...Array(9)].map((_,i)=>`<i${PINTAS[n].includes(i)?' class="on"':''}></i>`).join('')}</div>`;
const iso=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const hoje=()=>iso(new Date());
const lerDia=s=>{const[a,m,d]=s.split('-').map(Number);return new Date(a,m-1,d)};
const dataOk=s=>/^\d{4}-\d\d-\d\d$/.test(s);
const curto=s=>s.slice(8)+'/'+s.slice(5,7);
const pontos=n=>n+(n===1?' ponto':' pontos');
const lista=a=>a.length<2?a.join(''):a.slice(0,-1).join(', ')+' e '+a.at(-1);

let baixar=null,foto=null,db=null,edita=false,jogadores=null,jogos=[],pronto=false;
// Batidas dentro da bola. A primeira dupla a chegar a 4 fecha.
const BATIDAS={simples:{n:'Batida simples',p:1},carrao:{n:'Carrão',p:2},pontas:{n:'Nas duas pontas',p:2},empate:{n:'Empate',p:2},ecarrao:{n:'Empate de carrão',p:3},baratada:{n:'Careta de baratada',p:4}};
const FECHA=4,VAZIO={id:null,dia:null,par:null,s:null,v:null,h:[],t:0};
let cont=VAZIO,aba='placar',cTroca=false,lancando=false;
let duplas=null,duplasOk=false,solo=false,trocando=false,parEsc=null;
let sel=[],ordem=[],diaEsc=null,ed=null,rasc=null,nDias=7,problema='';

const nome=i=>jogadores?.[i]?.nome||'Jogador '+(i+1);
const nomes=w=>lista(w.map(nome));
const aquec=()=>hoje()<INI;
const acabou=()=>hoje()>FIM;
const valem=()=>jogos.filter(j=>aquec()?j.d<INI:j.d>=INI&&j.d<=FIM);
const maxDia=()=>acabou()?FIM:hoje();
const minDia=()=>aquec()?'':INI;

function soma(){
  const r=[0,1,2,3].map(i=>({i,pts:0,hj:0,n:0,bola:0,corridos:0,baratada:0})),h=hoje();
  for(const j of valem())for(const i of j.w){const p=TIPOS[j.k].p;r[i].pts+=p;r[i].n++;r[i][j.k]++;if(j.d===h)r[i].hj+=p}
  return r;
}
function ranking(){
  const r=soma().sort((a,b)=>b.pts-a.pts||a.i-b.i);
  for(const x of r)x.pos=x.pts?1+r.filter(y=>y.pts>x.pts).length:0;
  return r;
}

// Fona é como eles chamam o último lugar. Só existe com ponto marcado e com alguém na frente.
const FRASES=['Carrão na mão até o fim. Estaciona logo isso.','Se levar careta valesse ponto, era líder.','Passa mais a vez do que joga.','O dominó tem 28 pedras e nenhuma quis ajudar.','Segura tanta pedra que já dá para levantar um muro.','A baratada passou por aqui e gostou do lugar.','Embaralhar também é função. Alguém tem que fazer.','Contou as pedras, fez cara de craque e errou a ponta.','Deixou os outros três na frente por pura educação.','Quem fica em último lava as pedras.','Não é azar, é método.','Calma, o ano é longo. O vexame também.','O placar ligou e perguntou se vem jogar hoje.','Lanterna acesa para os outros acharem o caminho.','Treinou muito. Pena que foi para perder.','Até o carrão de sena pediu para trocar de mão.'];
// Cada jogador chorando, recortado da arte que o Uiliam mandou, na ordem da lista.
const FOTOS=['fona-0.webp','fona-1.webp','fona-2.webp','fona-3.webp'],retratos=[];
FOTOS.forEach((f,i)=>{if(f){const m=new Image();m.onload=()=>{retratos[i]=m;desenha()};m.src=f}});
// Se a foto não carregar, quem chora é uma pedra de dominó.
const CHORO='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="480" height="480" viewBox="0 0 120 120"><ellipse cx="60" cy="112" rx="54" ry="7.500" fill="#4aa8ff"/><g transform="rotate(-5 60 110)"><rect x="24" y="3" width="72" height="109" rx="13" fill="#fff" stroke="#8d8486" stroke-width="3"/><path d="M32 67h56" stroke="#1b1414" stroke-width="3" stroke-linecap="round"/><g fill="#1b1414"><circle cx="45" cy="31" r="8"/><circle cx="75" cy="31" r="8"/><circle cx="42" cy="79" r="6"/><circle cx="78" cy="79" r="6"/><circle cx="60" cy="89" r="6"/><circle cx="42" cy="100" r="6"/><circle cx="78" cy="100" r="6"/></g><g fill="#fff"><circle cx="47.500" cy="28" r="2.600"/><circle cx="77.500" cy="28" r="2.600"/></g><g fill="none" stroke="#1b1414" stroke-width="3.500" stroke-linecap="round"><path d="M34 20q8-1 14-8M86 20q-8-1-14-8M51 58q9-10 18 0"/></g><g fill="#4aa8ff"><path d="M40 38q-7 11 0 14 7-3 0-14zM80 38q-7 11 0 14 7-3 0-14zM36 54q-5 8 0 10 5-2 0-10zM85 54q-5 8 0 10 5-2 0-10z"/></g></g></svg>');
const pedra=new Image();pedra.src=CHORO;
const zoa=i=>`<div class="zoa"><figure>${CHUVA}<img src="${e(retratos[i]?FOTOS[i]:CHORO)}" alt="${retratos[i]?e(nome(i))+' chorando':'Pedra de dominó chorando'}">${e(nome(i))}</figure><span>${e(frase(i))}</span></div>`;
const fonas=r=>{const m=r.at(-1).pts;return r[0].pts>m?r.filter(x=>x.pts===m).map(x=>x.i):[]};
// Muda a cada partida e a cada dia, e é a mesma em todos os celulares.
const frase=i=>{const d=lerDia(maxDia());return FRASES[(valem().length*5+Math.round((d-new Date(d.getFullYear(),0,1))/864e5)+i*3)%FRASES.length]};
const zoada=f=>f.length>1?'Até para ser fona precisaram de companhia.':frase(f[0]);
const tFona=f=>f.length>1?`${nomes(f)} são os fonas`:`${nome(f[0])} é o fona`;

function desenha(){
  const r=ranking(),fo=fonas(r);
  $('fase').textContent=problema||(!pronto?'Carregando o placar…':aquec()?'Aquecimento de 2026. Em 1º de janeiro o placar começa do zero.':acabou()?`Temporada encerrada. ${r[0].pts?`Venceu ${lista(r.filter(x=>x.pos===1).map(x=>nome(x.i)))}.`:''}${fo.length?` ${tFona(fo)} do ano.`:''}`:'Valendo de 1º de janeiro a 31 de dezembro.');
  $('rank').innerHTML=pronto?r.map(x=>`<li${x.pos===1?' class="lider"':''}>${pt(x.pos)}<div class="quem"><b>${e(nome(x.i))}${fo.includes(x.i)?'<em class="selo">FONA</em>':''}</b><span>${e(jogadores?.[x.i]?.apelido||'')}</span></div><div class="pts">${x.pts}<small>${x.hj?'+'+x.hj+' hoje':x.pts===1?'ponto':'pontos'}</small></div>${fo.includes(x.i)?zoa(x.i):''}</li>`).join(''):'';
  $('baixo').hidden=$('mandar').hidden=$('zoar').hidden=!pronto;
  const pode=pronto&&edita&&duplasOk&&!acabou(),conta=pode&&aba==='contador';
  $('marca').hidden=!pode;$('abas').hidden=!pode;
  $('t-contador').hidden=!conta;$('t-placar').hidden=conta;
  if(conta){$('baixo').hidden=true;$('fase').hidden=!problema}else $('fase').hidden=false;
  for(const b of $('abas').children){const a=b.dataset.a===(conta?'contador':'placar');b.setAttribute('aria-selected',a);b.tabIndex=a?0:-1}
  $('nomes').hidden=!edita;
  if(!pronto)return;
  $('tab').innerHTML=r.map(x=>`<tr><td>${e(nome(x.i))}</td><td>${x.baratada}</td><td>${x.corridos}</td><td>${x.bola}</td><td>${x.pts}</td></tr>`).join('');
  marcar();historico();if(conta)contador();
}
const ontem=()=>{const d=new Date();d.setDate(d.getDate()-1);return iso(d)};
const parDe=w=>PARES.findIndex(p=>p.some(x=>x.length===w.length&&x.every(i=>w.includes(i))));
// Duplas em uso. Hoje: as salvas, que valem até as 6h se o jogo virar a noite.
// Em outro dia: as escolhidas agora ou as da última partida daquele dia.
function parAtual(){
  if(diaEsc){
    if(parEsc!==null)return parEsc;
    const u=jogos.filter(j=>j.d===diaEsc&&j.w.length===2).sort((a,b)=>b.t-a.t)[0];
    return u?parDe(u.w):null;
  }
  return parHoje();
}
function parHoje(){
  const d=duplas;
  return d&&PARES[d.par]&&deHoje(d.dia)?d.par:null;
}
// O dia do jogo vai até as 6h, para a virada da noite não cortar a mesa.
const deHoje=d=>d===hoje()||(d===ontem()&&new Date().getHours()<6);
// A ordem na mesa já diz as duplas: 1º e 3º sentam de frente, contra 2º e 4º.
// preso: com bola em andamento as duplas não mudam, só a ordem.
function botoesOrdem(x,preso){
  const par=preso===null?null:PARES[preso].find(w=>w.includes(ordem[0]))||null;
  return `<p>${!cont.h.length?'Comece por quem sai agora e siga sempre para a direita.':'Toque nos nomes na ordem em que sentam, sempre para a direita.'}</p><div class="quatro" style="margin-top:12px">${[0,1,2,3].map(i=>{const n=ordem.indexOf(i);return `<button id="${x}${i}" data-o="${i}" aria-pressed="${n>=0}"${ordem.length===1&&n<0&&par?.includes(i)?' disabled':''}>${n>=0?`<em>${n+1}</em>`:''}${e(nome(i))}</button>`}).join('')}</div>`;
}
// Tocar de novo num nome volta a escolha até ele. Com as duplas presas bastam dois toques; senão, três.
function tocaOrdem(i,preso){
  const n=ordem.indexOf(i);if(n>=0){ordem=ordem.slice(0,n);return null}
  ordem=[...ordem,i];
  if(preso!==null&&ordem.length===2)ordem.push(...[ordem[0],ordem[1]].map(k=>PARES[preso].find(w=>w.includes(k)).find(j=>j!==k)));
  if(ordem.length===3)ordem.push([0,1,2,3].find(k=>!ordem.includes(k)));
  if(ordem.length<4)return null;
  const o=ordem;ordem=[];return o;
}
const botoesPares=(par,x)=>PARES.map((p,i)=>`<button id="${x}${i}" data-p="${i}" aria-pressed="${i===par}"><span>${e(nomes(p[0]))}</span><i aria-hidden="true"></i><span>${e(nomes(p[1]))}</span></button>`).join('');
function marcar(){
  const par=parAtual(),escolhe=!solo&&(trocando||(diaEsc?par===null:!mesa(par)));
  $('h-quem').textContent=solo?'Quem ganhou?':escolhe?(diaEsc?`Quais eram as duplas em ${curto(diaEsc)}?`:'Qual é a ordem na mesa?'):'Qual dupla ganhou?';
  $('pares').hidden=!escolhe;$('quem').hidden=escolhe;$('b-como').hidden=escolhe;
  if(escolhe){$('pares').className=diaEsc?'pares':'';$('pares').innerHTML=diaEsc?botoesPares(par,'p'):botoesOrdem('o',null)}
  else{
    const ops=solo?[[0],[1],[2],[3]]:PARES[par];
    if(sel.length&&!ops.some(o=>o.join()===sel.join()))sel=[];
    $('quem').className='quatro'+(solo?'':' duo');
    $('quem').innerHTML=ops.map((o,i)=>`<button id="q${i}" data-w="${o}" aria-pressed="${o.join()===sel.join()}">${e(nomes(o))}</button>`).join('');
  }
  $('trocar').hidden=solo||(diaEsc?par===null:!mesa(par));$('trocar').textContent=(trocando?'Manter ':'Trocar ')+(diaEsc?trocando?'as duplas':'duplas':trocando?'a ordem':'ordem');
  $('solo').textContent=solo?'Marcar por dupla':'Só um ganhou';
  const d=$('dia');d.max=maxDia();d.min=minDia();
  if(document.activeElement!==d)d.value=diaEsc||hoje();
  $('hoje').hidden=!diaEsc;
}
function historico(){
  const g=Map.groupBy?Map.groupBy(valem(),j=>j.d):valem().reduce((m,j)=>m.set(j.d,[...(m.get(j.d)||[]),j]),new Map());
  const dias=[...g.keys()].sort().reverse(),tag=edita?'button':'div';
  $('hist').innerHTML=dias.length?dias.slice(0,nDias).map(d=>{
    const l=g.get(d).sort((a,b)=>b.t-a.t);
    return `<h3 class="data" style="font-size:19px">${e(lerDia(d).toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'}))}<span>${l.length} ${l.length===1?'partida':'partidas'}</span></h3>`+l.map(j=>{
      const t=new Date(j.t),h=iso(t)===j.d?', '+t.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'}):'';
      return `<${tag} class="jogo" data-id="${e(j.id)}"${edita?` aria-label="Corrigir: ${e(nomes(j.w))}, ${TIPOS[j.k].n}"`:''}>${j.k==='baratada'?BARATA:pt(TIPOS[j.k].p)}<div><b>${e(nomes(j.w))}</b><span>${j.k==='baratada'?'<mark>'+TIPOS[j.k].n+'</mark>':TIPOS[j.k].n}${j.f?`, ${j.f[0]} a ${j.f[1]}`:''}${h}${j.s!==null?`<br>${e(nome(j.s))} começou`:''}</span></div><em>+${TIPOS[j.k].p}</em></${tag}>`}).join('')}).join('')
    :`<p class="vazio">Nenhuma partida marcada ainda.${edita?' Toque em quem ganhou e no tipo de vitória.':''}</p>`;
  $('mais').hidden=dias.length<=nDias;
}

let relogio;
function avisa(t,desfaz){
  clearTimeout(relogio);$('av-t').textContent=t;$('av-b').hidden=!desfaz;$('av-b').onclick=desfaz||null;$('aviso').hidden=false;
  relogio=setTimeout(()=>$('aviso').hidden=true,desfaz?9000:5000);
}

// Um documento por dia de lançamento; cada partida é uma chave dentro dele.
// Apagar só marca x:true, então dá para desfazer e nada se perde.
let fila=Promise.resolve();
function grava(dia,id,dado){
  const vai=async()=>{
    const ref=db.doc('dias/'+dia),corpo={jogos:{[id]:dado}};
    const tenta=async()=>{
      try{await ref.update(corpo)}
      catch(x){
        if(x?.code!=='invalid_argument')throw x;
        const s=await ref.get();
        if(s.exists||s.metadata?.fromCache)throw x;
        await ref.set(corpo);
      }
    };
    try{await tenta()}catch(x){if(x?.code!=='unavailable')throw x;await new Promise(r=>setTimeout(r,600+Math.random()*600));await tenta()}
  };
  const p=fila.then(vai);fila=p.catch(()=>{});return p;
}
const falhou=x=>avisa(x?.code==='invalid_argument'?'Só quem pode editar este placar consegue marcar.':'Não salvou. Confira a internet e tente de novo.');

async function novo(k){
  if(!sel.length){$('dica').textContent=solo?'Primeiro toque em quem ganhou.':'Primeiro toque na dupla que ganhou.';return}
  $('dica').textContent='';
  const eraSolo=solo,w=[...sel].sort(),d=diaEsc||hoje(),dia=hoje(),id=Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  sel=[];solo=false;marcar();avisa('Salvando…');
  try{
    await grava(dia,id,{d,k,w,t:Date.now(),x:false});
    avisa(`${k==='baratada'?'Baratada! ':''}+${TIPOS[k].p} para ${nomes(w)}${d!==dia?' em '+curto(d):''}`,()=>apaga(dia,id));
  }catch(x){sel=w;solo=eraSolo;marcar();falhou(x)}
}
async function apaga(dia,id){
  avisa('Apagando…');
  try{await grava(dia,id,{x:true});avisa('Partida apagada',async()=>{avisa('Voltando…');try{await grava(dia,id,{x:false});avisa('Partida de volta no placar')}catch(x){falhou(x)}})}catch(x){falhou(x)}
}

// corrigir partida
const quemSai=(s,x,ord=[0,1,2,3])=>ord.map(i=>`<button type="button" class="op" id="${x}${i}" data-s="${i}" aria-pressed="${s===i}">${e(nome(i))}</button>`).join('');
function pintaEd(){
  const op=o=>`<button type="button" class="op" id="eq${o.join('')}" data-w="${o}" aria-pressed="${o.join()===ed.w.join()}">${e(nomes(o))}</button>`;
  $('ed-quem').innerHTML=PARES.flat().map(op).join('');$('ed-um').innerHTML=[[0],[1],[2],[3]].map(op).join('');
  $('ed-como').innerHTML=ORDEM.map(k=>`<button type="button" class="op" id="ek-${k}" data-k="${k}" aria-pressed="${ed.k===k}"><span>${TIPOS[k].n}</span><b>+${TIPOS[k].p}</b></button>`).join('');
  $('ed-sai').innerHTML=quemSai(ed.s,'es');
  $('ed-dia').max=maxDia();$('ed-dia').min=minDia();$('ed-dia').value=ed.d;
}
function abreEd(){$('ed-erro').textContent='';pintaEd();if(!$('d-jogo').open)$('d-jogo').showModal()}
$('hist').onclick=v=>{const b=v.target.closest('button.jogo');if(!b)return;const j=jogos.find(j=>j.id===b.dataset.id);if(j){ed={dia:j.dia,id:j.id,k:j.k,w:[...j.w].sort(),d:j.d,s:j.s,f:j.f,o:j.k+j.w};abreEd()}};
$('ed-quem').onclick=$('ed-um').onclick=v=>{const b=v.target.closest('[data-w]');if(!b)return;ed.w=b.dataset.w.split(',').map(Number);pintaEd();$(b.id).focus()};
$('ed-como').onclick=v=>{const b=v.target.closest('[data-k]');if(!b)return;ed.k=b.dataset.k;pintaEd();$('ek-'+ed.k).focus()};
$('ed-sai').onclick=v=>{const b=v.target.closest('[data-s]');if(!b)return;const i=+b.dataset.s;ed.s=ed.s===i?null:i;pintaEd();$(b.id).focus()};
$('ed-dia').onchange=v=>{ed.d=v.target.value};
const foraDoPrazo=d=>!dataOk(d)||d>maxDia()||(minDia()&&d<minDia());
$('ed-salvar').onclick=async()=>{
  if(foraDoPrazo(ed.d)){$('ed-erro').textContent='Escolha um dia válido, até hoje.';return}
  const{dia,id,k,w,d,s,f,o}=ed;$('d-jogo').close();avisa('Salvando…');
  // Se mudou o ganhador ou o tipo, o resultado do contador já não vale.
  try{await grava(dia,id,{k,w:w.sort(),d,s,f:o===k+w?f:null});avisa('Partida corrigida')}catch(x){falhou(x)}
};
$('ed-apagar').onclick=()=>{const{dia,id}=ed;$('d-jogo').close();apaga(dia,id)};
$('ed-sair').onclick=()=>$('d-jogo').close();
$('d-jogo').addEventListener('close',()=>{ed=null});

// nomes
function abreNm(){
  $('nm-erro').textContent='';
  $('nm').innerHTML=rasc.map((j,i)=>`<div class="dupla"><label>Nome<input id="nm-n${i}" data-i="${i}" data-c="nome" maxlength="24" autocomplete="off" value="${e(j.nome)}"></label><label>Apelido<input id="nm-a${i}" data-i="${i}" data-c="apelido" maxlength="32" autocomplete="off" value="${e(j.apelido)}"></label></div>`).join('');
  if(!$('d-nomes').open)$('d-nomes').showModal();
}
$('nomes').onclick=()=>{rasc=[0,1,2,3].map(i=>({nome:nome(i),apelido:jogadores?.[i]?.apelido||''}));abreNm()};
$('nm').oninput=v=>{const{i,c}=v.target.dataset;rasc[i][c]=v.target.value};
$('nm-salvar').onclick=async()=>{
  const l=rasc.map(j=>({nome:j.nome.trim(),apelido:j.apelido.trim()}));
  if(l.some(j=>!j.nome)){$('nm-erro').textContent='Cada jogador precisa de um nome.';return}
  $('d-nomes').close();avisa('Salvando…');
  try{await db.doc('config/jogadores').set({lista:l});avisa('Nomes salvos')}catch(x){falhou(x)}
};
$('nm-sair').onclick=()=>$('d-nomes').close();
$('d-nomes').addEventListener('close',()=>{rasc=null});

// marcar
$('quem').onclick=v=>{const b=v.target.closest('[data-w]');if(!b)return;const w=b.dataset.w.split(',').map(Number);sel=w.join()===sel.join()?[]:w;$('dica').textContent='';marcar();$(b.id).focus({preventScroll:true})};
$('pares').onclick=async v=>{
  const b=v.target.closest('[data-p],[data-o]');if(!b)return;
  sel=[];$('dica').textContent='';
  if(diaEsc){trocando=false;parEsc=+b.dataset.p;marcar();return}
  const o=tocaOrdem(+b.dataset.o,null);
  if(o){trocando=false;escolheHoje(o)}else{marcar();$(b.id).focus({preventScroll:true})}
};
async function escolheHoje(ord){
  const antes=duplas,nova={dia:hoje(),par:parDe([ord[0],ord[2]]),ord};
  duplas=nova;
  // Grava as duplas antes da vez: cada gravação relê tudo o que está guardado.
  const vai=db.doc('config/duplas').set(nova);
  // Com a bola zerada, o primeiro nome tocado é quem sai.
  if(!cont.h.length)guarda({...cont,v:null,s:ord[0]});
  desenha();
  try{await vai}catch(x){duplas=antes;desenha();falhou(x)}
}
$('trocar').onclick=()=>{trocando=!trocando;sel=ordem=[];marcar()};
$('solo').onclick=()=>{solo=!solo;trocando=false;sel=ordem=[];$('dica').textContent='';marcar()};
$('como').innerHTML=ORDEM.map(k=>k==='baratada'?`<button class="ouro" id="k-${k}" data-k="${k}">${BARATA}<b>${TIPOS[k].n}<small>na primeira rodada</small></b><span class="val">${TIPOS[k].p}<small>pontos</small></span></button>`:`<button id="k-${k}" data-k="${k}">${pt(TIPOS[k].p)}<div><span>${TIPOS[k].n}</span><strong>${pontos(TIPOS[k].p)}</strong></div></button>`).join('');
$('como').onclick=v=>{const b=v.target.closest('[data-k]');if(b)novo(b.dataset.k)};
$('dia').onchange=v=>{const d=v.target.value;if(foraDoPrazo(d)){diaEsc=null;v.target.value=hoje();$('dica').textContent='Escolha um dia válido, até hoje.'}else{diaEsc=d===hoje()?null:d;$('dica').textContent=''}parEsc=null;trocando=false;sel=ordem=[];marcar();$('hoje').hidden=!diaEsc};
$('hoje').onclick=()=>{diaEsc=null;parEsc=null;trocando=false;sel=ordem=[];$('dia').value=hoje();marcar()};

// ---- contador ----
// A contagem fica no banco (config/contador) e numa cópia neste aparelho; vale a mais nova.
const LS='domino2027-contador';
function leCont(c){
  if(!c||!Array.isArray(c.h))return null;
  const h=c.h.filter(x=>x&&(x.l===0||x.l===1)&&Object.hasOwn(BATIDAS,x.b)).map(x=>({l:x.l,b:x.b}));
  const ok=PARES[c.par]&&typeof c.id==='string'&&dataOk(String(c.dia));
  const v=ok&&Array.isArray(c.v)&&Number.isInteger(c.v[0])&&c.v[0]>=0&&c.v[0]<=h.length&&[0,1,2,3].includes(c.v[1])?[c.v[0],c.v[1]]:null;
  return{v,id:ok?c.id:null,dia:ok?c.dia:null,par:ok?c.par:null,s:[0,1,2,3].includes(c.s)?c.s:null,h:ok?h:[],t:Number(c.t)||0};
}
const placarBola=()=>cont.h.reduce((a,x)=>{a[x.l]+=BATIDAS[x.b].p;return a},[0,0]);
// Ordem na mesa, sempre para a direita. Só vale a de hoje e se combinar com as duplas da bola.
function mesa(par){
  const o=duplas?.ord;
  return par!==null&&deHoje(duplas?.dia)&&Array.isArray(o)&&o.length===4&&[0,1,2,3].every(i=>o.includes(i))&&parDe([o[0],o[2]])===par?o:null;
}
const anda=(ord,i,n)=>n===0?i:ord?ord[(((ord.indexOf(i)+n)%4)+4)%4]:null;
// Quem saiu na primeira rodada da bola. Sobra de outro dia não vale: a mesa começa de novo.
const saiu=()=>cont.h.length||deHoje(iso(new Date(cont.t)))?cont.s:null;
// Quem sai agora: a cada batida anda um lugar para a direita. cont.v=[rodada, jogador] é a correção feita à mão.
function vez(par){
  const n=cont.h.length,s=saiu(),v=cont.v;
  return v&&v[0]<=n?anda(mesa(par),v[1],n-v[0]):s===null?null:anda(mesa(par),s,n);
}
// Quem chegou a 4 e que tipo de vitória foi.
function fechou(){
  const p=placarBola(),l=p.findIndex(x=>x>=FECHA);
  if(l<0)return null;
  return{l,f:[p[l],p[1-l]],k:cont.h.some(x=>x.b==='baratada')?'baratada':p[1-l]===0?'corridos':'bola'};
}
let subindo=false,sujo=false;
async function sobe(){
  if(!db||!edita)return;
  if(subindo){sujo=true;return}
  subindo=true;
  try{do{sujo=false;await db.doc('config/contador').set({...cont})}while(sujo)}
  catch(x){x?.code==='invalid_argument'?falhou(x):avisa('Sem conexão. A contagem está guardada neste aparelho.')}
  subindo=false;
}
function guarda(c){
  cont={...c,t:Math.max(Date.now(),cont.t+1)};
  try{localStorage.setItem(LS,JSON.stringify(cont))}catch{}
  contador();sobe();
}
function contador(){
  const zero=!cont.h.length,par=zero?parHoje():cont.par,ord=mesa(par),escolhe=!ord||cTroca;
  $('c-escolha').hidden=!escolhe;$('c-jogo').hidden=escolhe&&zero;$('c-mantem').hidden=!(cTroca&&ord);
  if(escolhe){$('c-pares').innerHTML=botoesOrdem('co',zero?null:par);if(zero)return}
  const p=placarBola(),fim=fechou();
  $('c-lados').innerHTML=PARES[par].map((w,l)=>`<section class="lado" aria-label="${e(nomes(w))}"><div class="visor${fim?.l===l?' ganhou':''}"><b>${e(nomes(w))}</b><span class="pts">${p[l]}</span></div>${fim?'':Object.keys(BATIDAS).filter(b=>b!=='baratada'||zero).map(b=>b==='baratada'?`<button class="bat ouro" id="b${l}-${b}" data-l="${l}" data-b="${b}" aria-label="${BATIDAS[b].n}: ${e(nomes(w))}, fecha a bola">${BARATA}<span>Baratada na primeira</span></button>`:`<button class="bat" id="b${l}-${b}" data-l="${l}" data-b="${b}" aria-label="${BATIDAS[b].n}, ${pontos(BATIDAS[b].p)}: ${e(nomes(w))}"><span>${BATIDAS[b].n}</span><b>+${BATIDAS[b].p}</b></button>`).join('')}</section>`).join('');
  $('c-fim').hidden=!fim;
  $('c-h').textContent=fim?'Bola fechada':'Quem fechar 4 pontos ganha a bola';
  if(fim)$('c-fim').innerHTML=`<b>${e(nomes(PARES[par][fim.l]))}: ${fim.f[0]} a ${fim.f[1]}</b><span>${fim.k==='baratada'?`<mark>${TIPOS[fim.k].n}</mark>`:TIPOS[fim.k].n}, ${pontos(TIPOS[fim.k].p)} no ranking para cada um.</span><button class="forte" id="c-lanca"${lancando?' disabled':''}>Lançar no placar</button>`;
  $('c-seq').textContent=zero?'':'Batidas: '+cont.h.map(x=>`${nomes(PARES[par][x.l])} +${BATIDAS[x.b].p}`).join(', ');
  $('c-volta').hidden=$('c-zera').hidden=zero;$('c-troca').hidden=escolhe;
  $('c-volta').disabled=$('c-zera').disabled=lancando;
  const q=vez(par),prox=q===null||!ord?null:anda(ord,q,1);
  $('c-sai').hidden=escolhe;
  $('c-quem-t').textContent=q===null?(zero?'Quem começa a bola?':'Quem sai agora?'):fim?'Quem sai na próxima bola':'Quem sai agora';
  $('c-quem').innerHTML=quemSai(q,'cs',ord||undefined);
  $('c-vez').textContent=prox===null?'':`Depois sai ${nome(prox)}. Se a vez estiver errada, toque no nome certo.`;
}
const novoId=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
$('c-lados').onclick=v=>{
  const b=v.target.closest('[data-b]');if(!b||fechou()||lancando)return;
  const par=cont.h.length?cont.par:parHoje();if(par===null)return;
  const c=cont.h.length?cont:{...cont,v:null,s:saiu(),id:novoId(),dia:hoje(),par};
  $('aviso').hidden=true;
  guarda({...c,h:[...cont.h,{l:+b.dataset.l,b:b.dataset.b}]});
  ($(b.id)||$('c-lanca'))?.focus({preventScroll:true});
};
$('c-quem').onclick=v=>{const b=v.target.closest('[data-s]');if(!b||lancando)return;
  const i=+b.dataset.s,n=cont.h.length;
  if(!n)guarda({...cont,v:null,s:i});
  else if(vez(cont.par)!==i)guarda({...cont,v:[n,i]});
  $(b.id).focus({preventScroll:true})};
$('c-volta').onclick=()=>{if(lancando||!cont.h.length)return;const h=cont.h.slice(0,-1);guarda({...cont,h,v:cont.v&&cont.v[0]<=h.length?cont.v:null})};
$('c-zera').onclick=()=>{if(lancando)return;const antes=cont;guarda({...VAZIO,s:cont.s});avisa('Contador zerado',()=>{if(!cont.h.length)guarda(antes);$('aviso').hidden=true})};
$('c-troca').onclick=()=>{if(lancando)return;cTroca=true;ordem=[];contador();$('c-escolha').scrollIntoView?.({block:'nearest'})};
$('c-mantem').onclick=()=>{cTroca=false;ordem=[];contador()};
$('c-pares').onclick=v=>{
  const b=v.target.closest('[data-o]');if(!b||lancando)return;
  const o=tocaOrdem(+b.dataset.o,cont.h.length?cont.par:null);
  if(o){cTroca=false;escolheHoje(o)}else{contador();$(b.id).focus({preventScroll:true})}
};
$('c-fim').onclick=async v=>{
  if(!v.target.closest('#c-lanca')||lancando)return;
  const fim=fechou();if(!fim)return;
  // O id nasce na primeira batida: tentar de novo nunca lança a mesma bola duas vezes.
  const{id,dia,par,v:m}=cont,w=PARES[par][fim.l],segue=vez(par);
  // Sem o começo marcado, volta pela mesa a partir de quem ele apontou.
  const s=cont.s??(m?anda(mesa(par),m[1],-m[0]):null);
  lancando=true;contador();avisa('Salvando…');
  try{
    await grava(dia,id,{d:hoje(),k:fim.k,w,t:Date.now(),x:false,s,f:fim.f});
    lancando=false;guarda({...VAZIO,s:segue});
    avisa(`${fim.k==='baratada'?'Baratada! ':''}+${TIPOS[fim.k].p} para ${nomes(w)}`,()=>apaga(dia,id));
  }catch(x){lancando=false;contador();falhou(x)}
};
function vaiAba(a){aba=a;cTroca=trocando=false;ordem=[];desenha()}
$('abas').onclick=v=>{const b=v.target.closest('[data-a]');if(!b)return;vaiAba(b.dataset.a);$('abas').scrollIntoView?.({block:'start'})};
$('abas').onkeydown=v=>{if(v.key!=='ArrowLeft'&&v.key!=='ArrowRight')return;vaiAba(aba==='placar'?'contador':'placar');$('a-'+aba).focus()};
$('mais').onclick=()=>{nDias+=14;historico()};
/*IMG*/
// Pódio desenhado em canvas. v={titulo,ate,r:[{pos,nome,apelido,pts,fona}x4],zoa:[quem,frase]|null,fotos:[{m:imagem,nome,foto}],barata,hoje,total}
const IW=1080,IH=1730,FT=440; // FT: altura a mais para o retrato do fona
function pinta(c,v){
  const nf=v.fotos?.length||0,IT=IH+(nf?FT:0);
  const cor={mesa:'#05070c',risco:'#0c1a47',som:'#0a2a86',sol:'#ffc928',ink:'#05070c',br:'#fff',placa:'#1546d1',fio:'#6d97ff',carimbo:'#0d2f9c'};
  const F='"Bowlby One","Arial Black",sans-serif',R='Rubik,Arial,sans-serif';
  const cx=(t,x,y,max,tam,fam,peso,fill,al='center')=>{let z=tam;do{c.font=`${peso} ${z}px ${fam}`;z-=2}while(c.measureText(t).width>max&&z>18);c.fillStyle=fill;c.textAlign=al;c.fillText(t,x,y)};
  const pedra=(x,y,w,h,f,q=14)=>{for(const[dy,k]of[[q,cor.som],[0,f]]){c.fillStyle=k;c.beginPath();c.roundRect(x,y+dy,w,h,30);c.fill()}};
  const pip=(n,x,y,t,f)=>{c.fillStyle=f;for(const i of PINTAS[n]){c.beginPath();c.arc(x+t*(.5+i%3)/3,y+t*(.5+Math.floor(i/3))/3,t*.115,0,7);c.fill()}};
  const quebra=(t,max,tam)=>{let z=tam;for(;;){c.font=`700 ${z}px ${R}`;const l=[''];for(const p of t.split(' ')){const j=(l.at(-1)+' '+p).trim();if(c.measureText(j).width<=max||!l.at(-1))l[l.length-1]=j;else l.push(p)}
    if((l.length<=2&&l.every(k=>c.measureText(k).width<=max))||z<=20)return[l.slice(0,2),z];z-=2}};
  const selo=(x,y,tam)=>{c.save();c.translate(x,y);c.rotate(-.13);c.font=`400 ${tam}px ${F}`;const w=c.measureText('FONA').width+tam*.8,h=tam*1.5;
    c.beginPath();c.roundRect(-w/2,-h/2,w,h,tam*.25);c.fillStyle='#fff';c.fill();c.lineWidth=tam*.13;c.strokeStyle=cor.carimbo;c.stroke();
    c.fillStyle=cor.carimbo;c.textAlign='center';c.fillText('FONA',0,tam*.36);c.restore()};
  c.textBaseline='alphabetic';
  c.fillStyle=cor.mesa;c.fillRect(0,0,IW,IT);
  c.fillStyle=cor.risco;c.fillRect(0,1010,IW,IT-1010);
  cx(v.titulo,IW/2,150,960,104,F,400,'#fff');
  cx(v.ate,IW/2,215,960,40,R,700,'#fff');
  const base=1010;
  [[1,60,590],[0,385,700],[2,710,510]].forEach(([n,x,h])=>{
    const j=v.r[n],w=310,y=base-h,m=x+w/2,meio=y+h-330,q=Math.min(230,h-370);
    pedra(x,y,w,h,j.pos===1?cor.sol:cor.placa);const tx=j.pos===1?cor.ink:cor.br;
    pip(j.pos,m-q/2,y+(h-330-q)/2,q,tx);
    if(j.fona)selo(m,y+(h-330)/2,60);
    c.fillStyle=j.pos===1?cor.ink:cor.fio;c.fillRect(x+26,meio,w-52,5);
    cx(String(j.pts),m,meio+125,w-50,112,F,400,tx);
    cx(j.pts===1?'ponto':'pontos',m,meio+167,w-50,36,R,700,tx);
    cx(j.nome,m,meio+222,w-40,50,R,700,tx);
    const[l,z]=quebra(j.apelido,w-40,30);
    l.forEach((t,i)=>cx(t,m,meio+262+i*36,w-36,z,R,700,tx));
  });
  const u=v.r[3],y=1090,h=190,tu=u.pos===1?cor.ink:cor.br;
  pedra(60,y,960,h,u.pos===1?cor.sol:cor.placa);
  pip(u.pos,80,y+20,150,tu);
  c.fillStyle=u.pos===1?cor.ink:cor.fio;c.fillRect(250,y+24,5,h-48);
  cx(u.nome,290,y+(u.apelido?90:112),u.fona?235:430,58,R,700,tu,'left');
  cx(u.apelido,290,y+138,430,36,R,700,tu,'left');
  cx(String(u.pts),870,y+112,230,100,F,400,tu);
  cx(u.pts===1?'ponto':'pontos',870,y+154,230,36,R,700,tu);
  if(u.fona)selo(668,y+58,48);
  if(v.zoa){cx(v.zoa[0],IW/2,1356,960,46,R,700,cor.sol);cx(v.zoa[1],IW/2,1410,980,38,R,700,'#fff')}
  (v.fotos||[]).forEach(({m,nome,foto},i)=>{const L=270,x=IW/2-(nf*L+(nf-1)*50)/2+i*(L+50),y=1560,k=Math.min(m.width,m.height);
    c.save();c.translate(x+L/2-64,y-108);c.scale(2,2);c.fillStyle='#b9c3cf';c.fill(new Path2D(NUVEM));c.strokeStyle='#6db7ff';c.lineWidth=3.5;c.lineCap='round';c.stroke(new Path2D(GOTAS));c.restore();
    c.save();if(foto){c.beginPath();c.roundRect(x,y,L,L,26);c.clip()}c.drawImage(m,(m.width-k)/2,(m.height-k)/2,k,k,x,y,L,L);c.restore();cx(nome,x+L/2,y+L+44,L+30,36,R,700,'#fff')});
  if(nf)c.translate(0,FT);
  const pe=[];
  if(v.barata)pe.push(['Caretas de baratada',v.barata,cor.sol]);
  pe.push(v.hoje?['Pontos de hoje',v.hoje,'#fff']:['Partidas jogadas',v.total,'#fff']);
  pe.forEach(([a,b,f],i)=>{const y=(v.zoa?pe.length>1?1500:1550:pe.length>1?1410:1475)+i*130;cx(a,IW/2,y,960,36,R,700,f);cx(b,IW/2,y+58,960,46,R,700,f)});
}
/*FIM*/
function resumo(){
  const r=ranking(),hj=r.filter(x=>x.hj).sort((a,b)=>b.hj-a.hj),n=valem().length,fo=fonas(r);
  return{titulo:aquec()?'Aquecimento':'Dominó 2027',ate:(aquec()?'Dominó 2026, até ':'Placar até ')+lerDia(maxDia()).toLocaleDateString('pt-BR',{day:'numeric',month:'long'}),
    r:r.map(x=>({pos:x.pos,nome:nome(x.i),apelido:jogadores?.[x.i]?.apelido||'',pts:x.pts,fona:fo.includes(x.i)})),zoa:fo.length?[tFona(fo),zoada(fo)]:null,fotos:fo.map(i=>({m:retratos[i]||pedra,nome:nome(i),foto:!!retratos[i]})),hoje:hj.map(x=>`${nome(x.i)} +${x.hj}`).join('  '),barata:[...r].filter(x=>x.baratada).sort((a,b)=>b.baratada-a.baratada).map(x=>`${nome(x.i)} ${x.baratada}`).join('  '),total:String(n)};
}
$('mandar').onclick=async()=>{
  const b=$('mandar');b.disabled=true;
  try{
    await Promise.race([Promise.all(['400 100px "Bowlby One"','500 30px Rubik','700 46px Rubik'].map(f=>document.fonts.load(f,'Dominó 0123'))),new Promise(r=>setTimeout(r,3000))]).catch(()=>{});
    await Promise.all([pedra,...retratos].map(m=>m?.decode?.().catch(()=>{})));
    const k=document.createElement('canvas');const v=resumo();k.width=IW;k.height=IH+(v.fotos.length?FT:0);pinta(k.getContext('2d'),v);
    foto=await new Promise((ok,no)=>k.toBlob(x=>x?ok(x):no(),'image/png'));
    $('img').src=k.toDataURL('image/png');
    $('im-mandar').hidden=!baixar;
    $('im-dica').textContent=baixar?'Escolha o WhatsApp na lista. Se ela não abrir, segure o dedo na imagem ou tire um print.':'Segure o dedo na imagem para compartilhar, ou tire um print.';
    $('d-img').showModal();
  }catch{avisa('Não consegui montar a imagem. Tente de novo.')}
  b.disabled=false;
};
$('im-mandar').onclick=()=>{
  baixar.save({filename:'domino-2027.png',data:foto}).catch(x=>{if(x?.code!=='declined')$('im-dica').textContent='O compartilhamento não abriu aqui. Segure o dedo na imagem ou tire um print.'});
};
$('im-sair').onclick=()=>$('d-img').close();
$('copiar').onclick=()=>{
  const r=ranking(),hj=r.filter(x=>x.hj).sort((a,b)=>b.hj-a.hj),ap=i=>jogadores?.[i]?.apelido,fo=fonas(r);
  const t=[`*${aquec()?'Dominó, aquecimento 2026':'Dominó 2027'}* (até ${curto(maxDia())})`,
    ...r.map(x=>`${x.pos?x.pos+'º ':''}${nome(x.i)}${ap(x.i)?` (${ap(x.i)})`:''}: ${pontos(x.pts)}`),
    ...(hj.length?['Hoje: '+hj.map(x=>`${nome(x.i)} +${x.hj}`).join(', ')]:[]),...(fo.length?[`${tFona(fo)}: ${zoada(fo)}`]:[])].join('\n');
  navigator.clipboard.writeText(t).then(()=>{$('im-dica').textContent='Texto copiado. É só colar no WhatsApp.'},()=>{$('im-dica').textContent='Não deu para copiar neste aparelho.'});
};

// ---- resultado zoado ----
// A noite do jogo: o que foi marcado antes das 6h é da véspera, como nas duplas.
const noite=j=>{const t=new Date(j.t);if(iso(t)!==j.d||t.getHours()>=6)return j.d;t.setDate(t.getDate()-1);return iso(t)};
const CARETA=k=>k!=='bola';
// Uma vitória solta não passa na frente de quem ganhou cinco e perdeu uma.
const taxa=d=>(d.g+1)/(d.g+d.p+2);
function contas(js){
  const r=[0,1,2,3].map(i=>({i,nome:nome(i),apelido:jogadores?.[i]?.apelido||'',pts:0,ganhou:0,perdeu:0,dadas:0,levadas:0})),m=new Map();
  for(const j of js){
    const c=CARETA(j.k),par=j.w.length===2?[0,1,2,3].filter(i=>!j.w.includes(i)):[];
    for(const i of j.w){r[i].pts+=TIPOS[j.k].p;r[i].ganhou++;if(c)r[i].dadas++}
    // Quando só um ganhou não dá para saber quem perdeu a bola.
    for(const i of par){r[i].perdeu++;if(c)r[i].levadas++}
    if(par.length)for(const[w,g]of[[j.w,1],[par,0]]){const k=[...w].sort().join(),d=m.get(k)||{nome:nomes([...w].sort()),g:0,p:0};g?d.g++:d.p++;m.set(k,d)}
  }
  r.sort((a,b)=>b.pts-a.pts||b.ganhou-a.ganhou||a.i-b.i);
  for(const x of r)x.pos=1+r.filter(y=>y.pts>x.pts).length;
  return{r,duplas:[...m.values()].sort((a,b)=>taxa(b)-taxa(a)||b.g-a.g)};
}
const diasDeJogo=()=>[...new Set(jogos.map(noite))].sort().reverse();
const jogosDe=(modo,dia)=>modo==='ano'?valem():jogos.filter(j=>noite(j)===dia);
function resultado(modo,dia){
  const S=c=>Zoeira.sorteia(c,modo),js=jogosDe(modo,dia),{r,duplas}=contas(js),fo=fonas(r),top=r.filter(x=>x.pos===1),geral=!fo.length;
  const max=Math.max(...r.map(x=>x.levadas)),lev=r.filter(x=>x.levadas===max),car=js.some(j=>CARETA(j.k)),longo=d=>lerDia(d).toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'});
  const boa=duplas[0],ruim=duplas.at(-1),tem=boa&&taxa(boa)>taxa(ruim);
  const linhas=modo==='dia'?[...js].sort((a,b)=>a.t-b.t).map(j=>{const t=new Date(j.t);return{h:iso(t)===j.d?t.toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'}):'',quem:nomes(j.w),como:TIPOS[j.k].n.replace(/Careta de (pontos)?/,(_,p)=>p?'Pontos':'').replace(/^b/,'B')+(j.f?`, ${j.f[0]} a ${j.f[1]}`:''),pts:'+'+TIPOS[j.k].p,ouro:j.k==='baratada'}})
    :[...new Set(js.map(noite))].sort().reverse().slice(0,20).map(d=>{const q=contas(js.filter(j=>noite(j)===d)).r,f=fonas(q);return{h:curto(d),quem:lista(q.filter(x=>x.pos===1).map(x=>x.nome)),como:f.length?'Fona: '+nomes(f):'Sem fona',pts:String(q[0].pts)}});
  return{titulo:modo==='ano'?(aquec()?'Aquecimento':'Resultado do ano'):'Resultado do dia',quando:(modo==='ano'?(aquec()?'Dominó 2026, até ':'Dominó 2027, até ')+lerDia(maxDia()).toLocaleDateString('pt-BR',{day:'numeric',month:'long'}):longo(dia).replace(/^./,c=>c.toUpperCase()))+`, ${js.length} ${js.length===1?'partida':'partidas'}`,
    r,duplas,linhas,corta:modo==='ano',tLinhas:modo==='ano'?'Últimos dias de jogo':'Bola por bola',geral,maxLevou:max,
    fonas:fo.map(i=>({nome:nome(i),m:retratos[i]||pedra})),tFonas:tFona(fo)+(modo==='ano'?' do ano.':' do dia.'),
    lider:geral?'Ninguém na frente':lista(top.map(x=>x.nome))+(top.length>1?' na frente':modo==='ano'?acabou()?' ganhou o ano':' lidera o ano':' mandou na mesa'),
    levou:max?`${lista(lev.map(x=>x.nome))}: ${max} ${max===1?'careta levada':'caretas levadas'}${lev.length>1?' cada':''}`:car?'Careta teve':'Careta que é bom, nada',
    boa:tem?'Melhor dupla: '+boa.nome:'',ruim:tem?'Pior dupla: '+ruim.nome:'',
    frases:{manchete:S('manchete'),lider:S(geral?'geral':top.length>1?'empate':'lider'),fona:S(geral?'geral':fo.length>1?'fonas':'fona'),levou:S(max>2?'surra':car?'levou':'limpo'),boa:tem?S('boa'):'',ruim:tem?S('ruim'):'',fecho:S('fecho')}};
}
let zModo='dia',zDia=null,zPronto=null,zN=0;
const traz=()=>window.Zoeira?Promise.resolve():new Promise((ok,no)=>{const x=document.createElement('script');x.src='previa-zoeira.js';x.onload=ok;x.onerror=()=>{x.remove();no()};document.head.append(x)});
const novaFolha=(w,h)=>{const k=document.createElement('canvas');k.width=w;k.height=h;return k};
const blob=(k,t,q)=>new Promise((ok,no)=>k.toBlob(x=>x?ok(x):no(),t,q));
// Os arquivos ficam prontos antes do toque em mandar: o iPhone só abre a lista logo depois do toque.
async function zoeira(){
  const n=++zN;zPronto=null;$('z-pdf').disabled=$('z-foto').disabled=$('z-outra').disabled=true;$('z-dica').textContent='Preparando a zoeira…';
  for(const b of $('z-modo').children)b.setAttribute('aria-pressed',b.dataset.m===zModo);
  const ds=diasDeJogo();if(!ds.includes(zDia))zDia=ds[0]||null;
  $('z-qual').hidden=zModo==='ano'||!ds.length;
  $('z-sel').innerHTML=ds.slice(0,60).map(d=>`<option value="${d}"${d===zDia?' selected':''}>${e(lerDia(d).toLocaleDateString('pt-BR',{weekday:'long',day:'numeric',month:'long'}))}</option>`).join('');
  if(!jogosDe(zModo,zDia).length){$('z-img').hidden=true;$('z-dica').textContent='Ainda não tem partida marcada para zoar.';return}
  try{
    await traz();
    await Promise.race([Promise.all(['400 100px "Bowlby One"','500 30px Rubik','700 46px Rubik'].map(f=>document.fonts.load(f,'Dominó 0123'))),new Promise(r=>setTimeout(r,3000))]).catch(()=>{});
    await Promise.all([pedra,...retratos].map(m=>m?.decode?.().catch(()=>{})));
    if(n!==zN)return;
    const v=resultado(zModo,zDia),capa=Zoeira.capa(novaFolha,v),folhas=[capa,...Zoeira.conta(novaFolha,v)];
    const partes=await Zoeira.pdf(folhas,async k=>new Uint8Array(await(await blob(k,'image/jpeg',.9)).arrayBuffer()));
    const png=await blob(capa,'image/png');
    if(n!==zN)return;
    const arq='domino-resultado-do-'+(zModo==='ano'?'ano-2027':'dia-'+zDia);
    zPronto={pdf:{filename:arq+'.pdf',data:new Blob(partes,{type:'application/pdf'})},foto:{filename:arq+'.png',data:png}};
    $('z-img').src=capa.toDataURL('image/jpeg',.85);$('z-img').hidden=false;
    $('z-dica').textContent=`O PDF tem ${folhas.length} folhas, com a conta completa. A imagem é só esta primeira.`;
    $('z-pdf').disabled=$('z-foto').disabled=!baixar;
  }catch{if(n===zN)$('z-dica').textContent='Não consegui montar a zoeira. Confira a internet e toque em Trocar as frases.'}
  if(n===zN)$('z-outra').disabled=false;
}
const manda=q=>()=>{if(zPronto)baixar.save(zPronto[q]).catch(x=>{if(x?.code!=='declined')$('z-dica').textContent='A lista de compartilhar não abriu. Segure o dedo na imagem ou tire um print.'})};
$('z-pdf').onclick=manda('pdf');$('z-foto').onclick=manda('foto');
$('zoar').onclick=()=>{zDia=null;zModo='dia';$('z-img').hidden=true;$('d-zoar').showModal();zoeira()};
$('z-modo').onclick=v=>{const b=v.target.closest('[data-m]');if(b&&b.dataset.m!==zModo){zModo=b.dataset.m;zoeira()}};
$('z-sel').onchange=v=>{zDia=v.target.value;zoeira()};
$('z-outra').onclick=zoeira;$('z-sair').onclick=()=>$('d-zoar').close();
$('d-zoar').addEventListener('close',()=>{zN++;zPronto=null});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)desenha()});

function leJogos(docs){
  const l=[];
  for(const s of docs)for(const[id,j]of Object.entries(s.data()?.jogos||{})){
    if(!j||j.x||!Object.hasOwn(TIPOS,j.k)||!dataOk(String(j.d))||!Array.isArray(j.w))continue;
    const w=[...new Set(j.w)].filter(i=>[0,1,2,3].includes(i));
    if(w.length)l.push({id,dia:s.id,k:j.k,w,d:j.d,t:Number(j.t)||0,s:[0,1,2,3].includes(j.s)?j.s:null,f:Array.isArray(j.f)&&j.f.length===2&&j.f.every(Number.isFinite)?j.f:null});
  }
  return l;
}
async function liga(){
  claude.use('downloads').then(d=>{baixar=d},()=>{});
  let ok1=false,ok2=false,abriu=false;
  const demora=setTimeout(()=>{problema=pronto?'Mostrando a última cópia deste aparelho. Pode estar desatualizada.':'Ainda não consegui carregar o placar. Confira a internet.';desenha()},10000);
  const[b,u]=await Promise.all([claude.use('db'),claude.use('user').catch(()=>null)]);
  if(!b){clearTimeout(demora);problema='O placar não abriu. Confira a internet e abra o link de novo.';desenha();return}
  db=b;edita=(await u?.canEdit?.())??true;
  const veio=()=>{if(ok1&&ok2){clearTimeout(demora);problema=''}desenha()};
  const caiu=()=>{clearTimeout(demora);edita=false;problema='A conexão com o placar caiu. Abra o link de novo.';desenha()};
  db.doc('config/jogadores').onSnapshot(s=>{const l=s.data()?.lista;jogadores=Array.isArray(l)?l:null;if(!s.metadata.fromCache)ok2=true;veio()},caiu);
  db.doc('config/duplas').onSnapshot(s=>{duplas=s.data()||null;duplasOk=true;desenha()},caiu);
  db.doc('config/contador').onSnapshot(s=>{
    const c=leCont(s.data());
    if(c&&c.t>cont.t){cont=c;try{localStorage.setItem(LS,JSON.stringify(c))}catch{}if(c.h.length&&!abriu)aba='contador';desenha()}
    else if(!s.metadata.fromCache&&!abriu&&cont.t>(c?.t||0))sobe();
    if(!s.metadata.fromCache)abriu=true;
  },caiu);
  db.collection('dias').limit(1000).onSnapshot(q=>{jogos=leJogos(q.docs);if(!q.metadata.fromCache)ok1=true;if(ok1||q.docs.length)pronto=true;veio()},caiu);
}
const comeca=d=>{
  if(Array.isArray(d?.sel))sel=d.sel;if(d?.diaEsc)diaEsc=d.diaEsc;solo=!!d?.solo;parEsc=d?.parEsc??null;
  try{cont=leCont(JSON.parse(localStorage.getItem(LS)))||VAZIO}catch{}
  aba=d?.aba||(cont.h.length?'contador':'placar');
  desenha();
  if(d?.ed){ed=d.ed;abreEd()}else if(d?.rasc){rasc=d.rasc;abreNm()}
  if(window.claude?.use)liga().catch(()=>{problema='Não consegui carregar o placar. Abra o link de novo.';desenha()});
  else{problema='O placar não abriu. Abra o link de novo.';desenha()}
};
window.claude?.hot?.snapshot(()=>({sel,diaEsc,solo,parEsc,ed,rasc,aba}));
if(window.claude?.hot?.ready)window.claude.hot.ready(comeca);else comeca(window.claude?.hot?.data??{});
}
