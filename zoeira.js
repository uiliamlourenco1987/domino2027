// Resultado zoado para mandar no grupo: frases, desenho das folhas e PDF.
// Só é carregado quando alguém toca no botão. Brincadeira entre os quatro, com palavrão e sobre o jogo.
// c: serve para os dois; d: só no dia; a: só no ano.
window.Zoeira=(()=>{
const FRASES={
manchete:{d:['Teve surra, choro e ruindade pra caralho nessa mesa.','Boletim de ocorrência do dominó: a vítima foi o bom jogo, porra.','Quem jogou, jogou. Quem não jogou só fez cagada.','Má notícia pra quem perdeu: está tudo anotado, caralho.','Mais um dia de vergonha alheia nessa mesa de merda.','Ninguém foi preso, mas teve gente jogando que era crime, porra.','Puta que pariu, que dia. Uns comeram a bola, outros comeram poeira.','Resumo do dia: dominó pra uns, desgraça pra outros.','A cerveja estava gelada. O jogo de alguns, uma bosta.'],
a:['O ano é longo, e a ruindade de alguns é maior ainda, porra.','Uns jogam dominó, outros só passam vergonha. Segue a parcial, caralho.','Está tudo anotado. Não adianta chorar nem xingar essa merda.','Conta do ano até agora. Quem está fodido que comece a correr.','A mesa não esquece porra nenhuma. Olha aí a prova.','Tem gente que entrou no ano e ainda não entrou no jogo, cacete.','Balanço da temporada: muita pedra, muita cerveja e muita cagada.','Quem está embaixo ainda tem chance. Mentira, tem porra nenhuma.']},
lider:{c:['Jogou pra caralho e ainda jura que foi sorte.','Passou o carro, deu ré e passou de novo nessa cambada.','Bateu tanto que a mesa pediu arrego, caralho.','Nem suou. Os outros é que cagaram o jogo inteiro.','Agora ninguém aguenta a falação dessa porra.','Sabe contar pedra. Pra esses outros, isso é bruxaria do caralho.','Distribuiu porrada de graça, sem nota e sem garantia.','Jogou sério no meio de três palhaços. Deu essa merda aí.','Humilhação com firma reconhecida em cartório, porra.','Deu aula. Pena que os alunos são umas antas do caralho.','Mandou o resto da mesa catar pedra na puta que pariu.','Não teve dó, não teve freio e não teve adversário, cacete.'],d:['Hoje está insuportável. E com razão, porra.','Pode dormir de peito estufado. Hoje foi foda.'],a:['Puxou a fila do ano e deixou o resto comendo poeira, porra.','Está na frente e vai encher o saco de todo mundo até dezembro.']},
empate:{c:['Empatou na ponta. Decidam logo essa porra.','Ninguém larga o osso. Vai ter que ser na pedrada, caralho.','Dividindo a liderança feito pastel de feira. Que merda bonita.','Tudo igual lá em cima. Na próxima, um chora, cacete.','Liderança rachada. Falta colhão pra ganhar sozinho, porra.','Empate na frente e todo mundo se achando foda.']},
geral:{c:['Tudo igual. Quatro ruins se anulando, puta que pariu.','Empate geral. Jogaram esse tempo todo pra porra nenhuma.','Nem líder, nem fona. Que mesa de merda indecisa.','Todo mundo igual. A ruindade foi dividida por quatro, caralho.']},
fona:{c:['Jogou tão mal que a pedra teve vergonha de sair da mão.','Desempenho de merda. Dormindo jogava melhor, caralho.','Se ruindade valesse ponto, já tinha fechado o ano, porra.','Pegou na pedra e fez cagada. Pegou outra e caprichou na cagada.','Puta que pariu, como é que erra até na hora de passar a vez?','Veio pra jogar e só serviu pra esquentar a cadeira, porra.','Agarrou o carrão de sena e se fodeu abraçado com ele.','Está fodido, mal pago e ainda vai lavar as pedras.','É ruim pra cacete. E olha que a gente está sendo educado.','Errou a conta, errou a ponta e culpou o parceiro. Vai se foder.','Não foi azar porra nenhuma. Foi ruindade pura, de safra especial.','Se o dominó tivesse VAR, anulava a cadeira inteira, caralho.','A mesa jogando dominó e o fona montando casinha com as pedras, porra.','Bosta por bosta, a de vaca pelo menos aduba.','Chora, desgraça. Chora que a foto ficou boa pra cacete.','Passou mais que papel higiênico em dia de feijoada estragada.','Tem 28 pedras na caixa e não acertou o que fazer com nenhuma, porra.','O parceiro rezou, xingou e chorou. Nada conserta essa merda.'],d:['Dia de merda, mão de merda, jogo de merda. Fechou a trinca.','Hoje a culpa não foi da pedra. Foi da mão que segurou essa bosta.'],a:['Está cavando buraco desde janeiro. Já dá pra morar dentro, caralho.','Temporada de merda até aqui. Constância é tudo na vida.']},
fonas:{c:['Um caga, o outro espalha e ninguém limpa essa merda.','Ser ruim sozinho já era foda. Resolveram fazer em grupo.','Empataram na merda. Nem pra ser o pior sozinho prestam, porra.','Juntaram a ruindade toda no mesmo canto. Puta que pariu.','Reunião dos fodidos. Pauta única: aprender a jogar dominó.','Dividiram a lanterna, a vergonha e a lavagem das pedras. Que bosta linda.','Choram juntos, perdem juntos e jogam mal pra caralho juntos.','Faltou pedra, faltou ponto e faltou vergonha na cara, cacete.']},
levou:{c:['Zero ponto na bola. Zero, caralho. Cadeira vazia fazia igual.','Levou careta e ainda perguntou se valia. Vale, porra, e vale muito.','Nem um pontinho de misericórdia. Se fodeu inteiro.','Saiu da bola com a mão cheia de pedra e a cara no chão, porra.','Apanhou calado, que também é um talento da porra.','Careta é isso: nenhum ponto. Nem por engano, nem por pena, caralho.']},
surra:{c:['Já pode pedir música com essa coleção, cacete.','Careta em cima de careta. Isso não é dominó, é surra, caralho.','Está colecionando vergonha. Falta pouco pra fechar o álbum dessa merda.','Tomou careta até ficar com a cara torta. Puta que pariu.','Uma é azar, duas é descuido. Isso aí é ruindade pra caralho.','Bola atrás de bola sem marcar porra nenhuma. Tem que estudar pra isso.','Virou freguês de careta. Já tem mesa cativa e conta aberta, porra.','Tanta careta que a cara de choro já vem pronta, cacete.']},
limpo:{c:['Nenhuma careta. Bando de frouxo do caralho.','Ninguém deu careta. Que jogo educado da porra.','Zero careta. Vieram jogar ou tomar chá, cacete?','Sem careta nenhuma. Faltou maldade nessa merda.']},
boa:{c:['Dupla do caralho. Os outros deviam pagar ingresso.','Um arma, o outro bate e o resto se fode. Covardia.','Entrosamento da porra. Ou é telepatia, ou é roubo.','Sentaram de frente e a mesa virou matadouro, cacete.','Se separar essa dupla, o resto volta a ter chance, porra.','Jogaram rindo e foderam com a mesa inteira.']},
ruim:{c:['Um não sabe jogar e o outro não sabe que não sabe, caralho.','Parceria de merda: um erra e o outro confirma.','Nem combinando sinal essa bosta dava certo.','Juntos são ainda piores. Puta que pariu.','Sentaram de frente e nenhum viu porra nenhuma.','Essa dupla é o motivo de a outra achar que joga bem, cacete.']},
fecho:{c:['Resultado oficial. Quem não gostou que jogue melhor, caralho.','Choro é livre. Ponto não é, porra.','Reclamação? Embrulha na toalha da mesa e joga fora essa merda.','Próxima rodada em breve. Tragam pedra, gelo e vergonha na cara.','Quem discordar que bata quatro pontos e cale a boca da mesa, cacete.','Está lavado e registrado. Agora vão lavar as pedras, porra.']}
};
// Cada aparelho guarda o que já saiu: a frase só volta depois que as outras da lista passaram.
const LS='domino2027-zoeira';
function sorteia(cat,modo){
  const l=[...(FRASES[cat].c||[]),...(FRASES[cat][modo==='ano'?'a':'d']||[])];
  let u={};try{u=JSON.parse(localStorage.getItem(LS))||{}}catch{}
  const k=cat+modo[0],ant=Array.isArray(u[k])?u[k]:[];
  let livres=l.map((_,i)=>i).filter(i=>!ant.includes(i)),ja=ant;
  if(!livres.length){const ult=ant.at(-1);livres=l.map((_,i)=>i).filter(i=>i!==ult);ja=[]}
  const i=livres[Math.floor(Math.random()*livres.length)];
  u[k]=[...ja,i];try{localStorage.setItem(LS,JSON.stringify(u))}catch{}
  return l[i];
}

const W=1080,H=1920,F='"Bowlby One","Arial Black",sans-serif',R='Rubik,Arial,sans-serif';
const C={mesa:'#05070c',risco:'#10225a',som:'#0a2a86',sol:'#ffc928',ink:'#05070c',fio:'#6d97ff',placa:'#1546d1',carimbo:'#0d2f9c',br:'#fff'};
const PINTAS=[[],[4],[2,6],[2,4,6],[0,2,6,8]];
function lapis(c){
  const o={
    txt(t,x,y,max,tam,fam,peso,cor,al='left'){let z=tam;do{c.font=`${peso} ${z}px ${fam}`;z-=2}while(c.measureText(t).width>max&&z>18);c.fillStyle=cor;c.textAlign=al;c.fillText(t,x,y)},
    // Quebra em até n linhas, diminuindo a letra até caber. Devolve as linhas e o tamanho.
    quebra(t,max,n,tam,fam,peso){
      for(let z=tam;;z-=2){
        c.font=`${peso} ${z}px ${fam}`;const l=[''];
        for(const p of t.split(' ')){const j=(l.at(-1)+' '+p).trim();if(!l.at(-1)||c.measureText(j).width<=max)l[l.length-1]=j;else l.push(p)}
        // Nada de palavra sozinha no fim.
        if(l.length>1&&!l.at(-1).includes(' ')){const a=l.at(-2).split(' ');if(a.length>2){const p=a.pop();if(c.measureText(p+' '+l.at(-1)).width<=max&&c.measureText(a.join(' ')).width>max*.6){l[l.length-2]=a.join(' ');l[l.length-1]=p+' '+l.at(-1)}}}
        if((l.length<=n&&l.every(x=>c.measureText(x).width<=max))||z<=22)return[l,z];
      }
    },
    // Bloco de texto centrado na altura dada.
    bloco(t,x,y,max,h,tam,fam,peso,cor,al='left',n=6,topo=false){
      let l,z;for(let k=tam;;k-=2){[l,z]=o.quebra(t,max,n,k,fam,peso);if(l.length*z*1.22<=h||k<=22)break}
      const a=z*1.22;c.fillStyle=cor;c.textAlign=al;c.font=`${peso} ${z}px ${fam}`;
      l.forEach((s,i)=>c.fillText(s,x,y+(topo?0:(h-l.length*a)/2)+a*i+z*.95));
    },
    cx(x,y,w,h,cor,r=26,som=0){if(som){c.fillStyle=C.som;c.beginPath();c.roundRect(x,y+som,w,h,r);c.fill()}c.fillStyle=cor;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()},
    pip(n,x,y,t,f){c.fillStyle=f;for(const i of PINTAS[n]){c.beginPath();c.arc(x+t*(.5+i%3)/3,y+t*(.5+Math.floor(i/3))/3,t*.115,0,7);c.fill()}},
    selo(t,x,y,tam,ang=-.13){c.save();c.translate(x,y);c.rotate(ang);c.font=`400 ${tam}px ${F}`;const w=c.measureText(t).width+tam*.8,h=tam*1.5;
      c.beginPath();c.roundRect(-w/2,-h/2,w,h,tam*.25);c.fillStyle=C.br;c.fill();c.lineWidth=tam*.13;c.strokeStyle=C.carimbo;c.stroke();
      c.fillStyle=C.carimbo;c.textAlign='center';c.fillText(t,0,tam*.36);c.restore()},
    foto(m,x,y,l,r=24){const k=Math.min(m.width,m.height);c.save();c.beginPath();c.roundRect(x,y,l,l,r);c.clip();c.drawImage(m,(m.width-k)/2,(m.height-k)/2,k,k,x,y,l,l);c.restore()}
  };
  return o;
}
const folha=novo=>{const k=novo(W,H),c=k.getContext('2d');c.textBaseline='alphabetic';c.fillStyle=C.mesa;c.fillRect(0,0,W,H);return[k,c,lapis(c)]};
const vez=(n,um,mais)=>n+' '+(n===1?um:mais);

// Folha 1: ranking, fona e o recado de quem levou careta. Vai sozinha quando a pessoa escolhe a imagem.
function capa(novo,v){
  const[k,c,p]=folha(novo),f=v.frases;
  p.txt(v.titulo,60,128,960,92,F,400,C.br);
  p.txt(v.quando,60,182,960,34,R,700,C.br);
  p.bloco(f.manchete,60,204,960,116,46,R,700,C.sol,'left',2);
  // ranking
  v.r.forEach((x,i)=>{const y=340+i*136,l=x.pos===1&&!v.geral;
    p.cx(60,y,960,118,C.placa,24,10);
    if(l){c.save();c.beginPath();c.roundRect(60,y,960,118,24);c.clip();c.fillStyle=C.sol;c.fillRect(820,y,200,118);c.restore()}
    p.pip(x.pos,76,y+14,90,C.br);c.fillStyle=C.fio;c.fillRect(180,y+16,4,86);
    c.font=`700 48px ${R}`;const w=Math.min(c.measureText(x.nome).width,330);
    p.txt(x.nome,210,y+54,330,48,R,700,C.br);
    if(x.apelido)p.txt(x.apelido,210+w+18,y+53,570-w,30,R,700,C.br);
    p.txt(`${vez(x.ganhou,'vitória','vitórias')}, ${vez(x.dadas,'careta dada','caretas dadas')}, ${vez(x.levadas,'levada','levadas')}`,210,y+96,595,31,R,700,C.br);
    p.txt(String(x.pts),920,y+72,170,72,F,400,l?C.ink:C.br,'center');p.txt(x.pts===1?'ponto':'pontos',920,y+105,170,30,R,700,l?C.ink:C.br,'center');
  });
  p.txt(v.lider,60,938,960,38,R,700,C.sol);
  p.bloco(f.lider,60,952,960,100,40,R,700,C.br,'left',2,true);
  // fona
  const y=1080,h=490;c.fillStyle=C.risco;c.fillRect(0,y,W,h);c.fillStyle=C.sol;c.fillRect(0,y,W,6);c.fillRect(0,y+h-6,W,6);
  const n=v.fonas.length;
  if(n===1){
    p.foto(v.fonas[0].m,60,y+45,400);
    p.selo('FONA',260,y+424,66,-.07);
    p.txt(v.fonas[0].nome,500,y+112,520,66,F,400,C.br);
    p.bloco(f.fona,500,y+130,520,320,54,R,700,C.sol,'left',7);
  }else if(n>1){
    const L=n===2?250:230,g=24;
    v.fonas.forEach((z,i)=>{const x=60+i*(L+g);p.foto(z.m,x,y+45,L);p.txt(z.nome,x+L/2,y+45+L+46,L,36,R,700,C.br,'center')});
    const x=60+n*(L+g)+10;
    if(n===2){p.selo('FONAS',x+190,y+100,60,-.06);p.bloco(f.fona,x,y+160,1020-x,180,40,R,700,C.sol,'left',5)}
    else p.selo('FONAS',x+110,y+165,46,-.12);
    if(n===2)p.bloco(v.tFonas,60,y+375,960,90,40,R,700,C.br,'left',2);
    else p.bloco(f.fona,60,y+350,960,120,46,R,700,C.sol,'left',2);
  }else{p.txt('Sem fona',60,y+150,960,92,F,400,C.br);p.bloco(f.fona,60,y+180,960,240,60,R,700,C.sol,'left',4)}
  // caretas
  p.txt(v.levou,60,1642,960,42,R,700,C.sol);
  p.bloco(f.levou,60,1656,960,110,40,R,700,C.br,'left',2,true);
  p.txt(f.fecho,60,1858,960,34,R,700,C.br);
  return k;
}

// Folhas seguintes, só no PDF: a conta completa.
function conta(novo,v){
  const ks=[],f=v.frases;let[k,c,p]=folha(novo);ks.push(k);
  p.txt('A conta da vergonha',60,128,960,76,F,400,C.br);
  p.txt(v.quando,60,180,960,34,R,700,C.br);
  p.cx(60,220,960,440,C.placa,24,10);
  const col=[460,600,780,945];['Ganhou','Perdeu','Deu careta','Levou'].forEach((t,i)=>p.txt(t,col[i],272,i===2?200:150,32,R,700,C.br,'center'));
  v.r.forEach((x,i)=>{const y=296+i*90;c.fillStyle=C.fio;c.fillRect(84,y,912,3);p.txt(x.nome,90,y+62,300,46,R,700,C.br);
    [x.ganhou,x.perdeu,x.dadas,x.levadas].forEach((n,j)=>p.txt(String(n),col[j],y+63,140,48,F,400,j===3&&n&&n===v.maxLevou?C.sol:C.br,'center'))});
  let y=740;
  if(v.duplas.length){
    p.txt('Duplas',60,y,960,52,F,400,C.br);y+=24;
    v.duplas.forEach((d,i)=>{const x=60+i%2*490,z=y+Math.floor(i/2)*116;p.cx(x,z,470,98,C.placa,18,8);p.txt(d.nome,x+24,z+44,422,38,R,700,C.br);p.txt(`${vez(d.g,'vitória','vitórias')}, ${vez(d.p,'derrota','derrotas')}`,x+24,z+80,422,31,R,700,C.br)});y+=Math.ceil(v.duplas.length/2)*116+4;
    if(f.boa){p.txt(v.boa,60,y+34,960,36,R,700,C.sol);p.bloco(f.boa,60,y+42,960,58,36,R,700,C.br,'left',1);y+=116}
    if(f.ruim){p.txt(v.ruim,60,y+34,960,36,R,700,C.sol);p.bloco(f.ruim,60,y+42,960,58,36,R,700,C.br,'left',1);y+=116}
    y+=60;
  }
  const titulo=t=>{p.txt(t,60,y,960,52,F,400,C.br);y+=26};
  titulo(v.tLinhas);
  // No dia, o tipo da vitória vai inteiro, embaixo da dupla. No ano, a linha é curta.
  const alto=v.corta?70:112;
  for(const l of v.linhas){
    if(y+alto+8>H-90){if(v.corta)break;[k,c,p]=folha(novo);ks.push(k);y=130;titulo(v.tLinhas+', continuação')}
    c.fillStyle=C.risco;c.beginPath();c.roundRect(60,y,960,alto,14);c.fill();
    if(!v.corta){
      p.txt(l.h,80,y+68,112,34,R,700,C.br);p.txt(l.quem,212,y+48,690,40,R,700,C.br);p.txt(l.como,212,y+91,690,35,R,700,l.ouro?C.sol:C.br);p.txt(l.pts,1000,y+74,90,48,F,400,C.sol,'right');y+=alto+10;continue;
    }
    p.txt(l.h,80,y+46,112,34,R,700,C.br);p.txt(l.quem,212,y+47,325,37,R,700,C.br);p.txt(l.como,548,y+46,372,33,R,700,l.ouro?C.sol:C.br);p.txt(l.pts,1000,y+49,90,38,F,400,C.sol,'right');y+=80;
  }
  ks.forEach((x,i)=>lapis(x.getContext('2d')).txt(i===ks.length-1?f.fecho:`Folha ${i+2}`,60,1880,960,32,R,700,C.br));
  return ks;
}

// PDF montado à mão: cada folha é uma foto JPEG numa página.
async function pdf(folhas,jpeg){
  const T=new TextEncoder(),partes=[],pos=[];let n=0;
  const bota=x=>{const b=typeof x==='string'?T.encode(x):x;partes.push(b);n+=b.length};
  const obj=(i,x)=>{pos[i]=n;bota(`${i} 0 obj\n`);x.forEach(bota);bota('\nendobj\n')};
  bota('%PDF-1.4\n%\u00e2\u00e3\n');
  const N=folhas.length,w=W/2,h=H/2;
  obj(1,['<</Type/Catalog/Pages 2 0 R>>']);
  obj(2,[`<</Type/Pages/Count ${N}/Kids[${folhas.map((_,i)=>`${3+i*3} 0 R`).join(' ')}]>>`]);
  for(let i=0;i<N;i++){
    const j=await jpeg(folhas[i]),a=3+i*3,d=`q ${w} 0 0 ${h} 0 0 cm /F Do Q`;
    obj(a,[`<</Type/Page/Parent 2 0 R/MediaBox[0 0 ${w} ${h}]/Resources<</XObject<</F ${a+1} 0 R>>>>/Contents ${a+2} 0 R>>`]);
    obj(a+1,[`<</Type/XObject/Subtype/Image/Width ${W}/Height ${H}/ColorSpace/DeviceRGB/BitsPerComponent 8/Filter/DCTDecode/Length ${j.length}>>\nstream\n`,j,'\nendstream']);
    obj(a+2,[`<</Length ${d.length}>>\nstream\n${d}\nendstream`]);
  }
  const x=n,q=3+N*3;
  bota(`xref\n0 ${q}\n0000000000 65535 f \n${[...Array(q-1)].map((_,i)=>String(pos[i+1]).padStart(10,'0')+' 00000 n \n').join('')}trailer\n<</Size ${q}/Root 1 0 R>>\nstartxref\n${x}\n%%EOF`);
  return partes;
}
return{FRASES,sorteia,capa,conta,pdf,W,H};
})();
