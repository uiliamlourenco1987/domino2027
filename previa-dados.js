const D={'config/jogadores':{lista:[{nome:'Uiliam',apelido:'Sorveteiro'},{nome:'Sidney',apelido:'Velho Lobo Solitário'},{nome:'Hoan',apelido:'Construtor'},{nome:'Hugo',apelido:'Dr. Hugo'}]},'config/duplas':null,'config/contador':null};
const dd=(()=>{const d=new Date();return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`})();
const J=(k,w)=>({d:dd,k,w,t:Date.now(),x:false});
const S=/dupla/.test(location.search)?{a:J('baratada',[0,2])}:{a:J('baratada',[0,1]),b:J('bola',[0,2]),c:J('corridos',[0,3]),d:J('bola',[2,3]),e:J('bola',[2,3])};
const m={fromCache:false};
window.claude={use:async n=>n==='db'?{doc:p=>({onSnapshot:f=>setTimeout(()=>f({exists:!!D[p],data:()=>D[p],metadata:m}))}),collection:()=>({limit:()=>({onSnapshot:f=>setTimeout(()=>f({docs:[{id:dd,data:()=>({jogos:S})}],metadata:m}))})})}:n==='user'?{canEdit:async()=>false}:null};
