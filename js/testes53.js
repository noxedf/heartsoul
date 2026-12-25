window.HS53=(()=>{
 const stages=[
 ['Estável','Sem penalidade.'],
 ['Inquieto','−1 em concentração. Podem ocorrer pesadelos.'],
 ['Abalado','−2 em Vontade e Intelecto, −1 em concentração. Confusão e Loucura sobem um grau, até IV.'],
 ['Perturbado','−3 em testes mentais. Desvantagem em concentração, medo e manipulação. Confusão e Loucura sobem um grau, até IV.'],
 ['Crítico','−4 em testes mentais. Desvantagem em Vontade e concentração. Confusão III.'],
 ['Ruptura Mental','Loucura IV. O mestre assume o controle. Teste Vontade a cada 24 horas em zero.']];
 function stage(cur,max){
   const p=cur/max,i=p>.75?0:p>.5?1:p>.25?2:p>.1?3:p>0?4:5;
   return {i,text:stages[i].join(' · '),pen:(key)=>i===2?(['vontade','intelecto'].includes(key)?2:0):i===3?3:i===4?4:0,conc:i===1||i===2?1:0};
 }
 function roll(net=0){
   const n=1+Math.abs(Math.trunc(net));
   if(!Number.isSafeInteger(n))throw Error('Quantidade inválida');
   // Distribuição exata do extremo, sem alocar listas enormes.
   if(n>500){
     const high=Math.ceil(20*Math.pow(1-Math.random(),1/n));
     const die=net>0?high:21-high;
     return {die,text:n+'d20 → '+die};
   }
   const dice=Array.from({length:n},()=>1+Math.floor(Math.random()*20));
   const die=net<0?Math.min(...dice):Math.max(...dice);
   return {die,text:n===1?String(die):'['+dice.join(', ')+'] → '+die};
 }
 function outcome(dc,mod,d){
   const v=d+mod-dc;
   if(d===1)return 'Falha crítica';
   if(d===20)return v>=0?'Sucesso crítico':v>=-10?'Sucesso':'Melhor resultado possível, sem garantia de sucesso';
   return v>=15?'Sucesso extraordinário':v>=10?'Sucesso excepcional':v>=5?'Sucesso superior':v>=0?'Sucesso normal':v>=-2?'Sucesso parcial':v>=-9?'Falha normal':v>=-14?'Falha grave':'Falha desastrosa';
 }
 function war(){
   let a=0,b=0;const rounds=[];
   while(a<2&&b<2&&rounds.length<100){
     const x=1+Math.floor(Math.random()*100),y=1+Math.floor(Math.random()*100);
     rounds.push(x+' × '+y);
     if(x>y)a++;if(y>x)b++;
   }
   return {win:a===2?'sim':b===2?'nao':'',text:rounds.join(' / ')+' · '+a+' a '+b};
 }
 return {stage,roll,outcome,war};
})();
