const D={'config/jogadores':{lista:[{nome:'Uiliam',apelido:'Peão'},{nome:'Sidney',apelido:'O Velho Lobo Solitário'},{nome:'Hoan',apelido:'El Construtor'},{nome:'Hugo',apelido:'Dr. Papa Chapeleta'}]},'config/duplas':{dia:new Date().toISOString().slice(0,10),par:0},'config/contador':null};
const dd=(()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`})();
const J=(k,w)=>({d:dd,k,w,t:Date.now(),x:false});
const S={a:J('baratada',[1,2]),b:J('bola',[0,2]),c:J('corridos',[2,3])};
const m={fromCache:false};
window.claude={use:async n=>n==='db'?{doc:p=>({onSnapshot:f=>setTimeout(()=>f({exists:!!D[p],data:()=>D[p],metadata:m}))}),collection:()=>({limit:()=>({onSnapshot:f=>setTimeout(()=>f({docs:[{id:dd,data:()=>({jogos:S})}],metadata:m}))})})}:n==='user'?{canEdit:async()=>true}:null};
