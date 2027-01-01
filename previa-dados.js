const N=['Uiliam','Sidney','Hoan','Hugo'],d0=new Date(),dd=`${d0.getFullYear()}-${String(d0.getMonth()+1).padStart(2,'0')}-${String(d0.getDate()).padStart(2,'0')}`;
localStorage.removeItem('domino2027-contador');
const D={'config/jogadores':{lista:N.map(nome=>({nome,apelido:'Apelido'}))},'config/duplas':{dia:dd,par:1},'config/contador':{h:[{b:'simples',l:0},{b:'carrao',l:1}],s:1,t:Date.now()-9e5,id:'teste1',dia:dd,par:1}};
const m={fromCache:false},O=new Set(),vai=()=>O.forEach(f=>f());
window.claude={use:async n=>n==='db'?{doc:p=>({set:async v=>{D[p]=JSON.parse(JSON.stringify(v));vai()},update:async()=>{},onSnapshot:f=>{const g=()=>f({exists:!!D[p],data:()=>D[p],metadata:m});O.add(g);setTimeout(g)}}),collection:()=>({limit:()=>({onSnapshot:f=>setTimeout(()=>f({docs:[],metadata:m}))})})}:n==='user'?{canEdit:async()=>true}:null};
