const fs=require('fs'),assert=require('node:assert/strict'),html=fs.readFileSync('index.html','utf8');
global.window={addEventListener(){}};
const el=Object.fromEntries([...html.matchAll(/\bid="([a-zA-Z]+)"/g)].map(([,k])=>[k,{value:'',dataset:{},reset(){},showModal(){},elements:{namedItem:()=>({value:'4'})}}]));
global.document={getElementById:id=>el[id]};
global.firebase={firestore:{FieldValue:{serverTimestamp:()=>1}}};
eval(html.slice(html.indexOf('<script>')+8,html.lastIndexOf('</script>'))+String.raw`
(async()=>{
let count=0;
for(const grado of ['5to','6to','7mo']){
 const grupos=obtenerDatosGrupos(grado);assert.equal(grupos.length,5);
 grupos.forEach((g,i)=>{
  const variantes=new Set();
  for(const [k,m] of areasProyecto.entries()){
    const guia=g.guiasPorMateria[m],c=guia.contenidoCompleto();
    assert(!/undefined|NaN/.test(c));count++;
    if(grado==='7mo')continue;
    const sec=secuenciaArea(retoNivel(grado,i),i,k);
    variantes.add(sec.mcq.slice(2).map(q=>q.enunciado).join('|'));
    assert(c.includes(sec.paso)&&c.includes(sec.aplicacion));
    assert.equal(sec.mcq.length,6);
    sec.mcq.forEach((q,j)=>{
      const respuestas=q.opciones.map(x=>x.slice(3));
      assert.equal(new Set(respuestas).size,3,[grado,i,m,j,respuestas].join(' '));
      const correcta=q.opciones.find(x=>x[0]===sec.claves[j][2]);
      assert(sec.claves[j].includes('('+correcta.slice(3)+')'));
    });
    const grupo={retoIdx:i,guias:{[m]:guia},letra:g.letra};
    proyectoActivo={grado,grupos:[grupo],materias:[m],codigo:'K001'};
    assert.equal(planNivel(proyectoActivo,grupo).areas.length,1);
    for(const apoyoTipo of ['lectura','escritura','calculo','organizacion'])assert(generarHtmlApoyoGrupo({...grupo,apoyoTipo}).includes('Paso a paso'));
    let salida='';abrirVentanaImpresionLista=(t,h)=>salida=h;
    imprimirSolucionarioGrupo();
    assert(salida.includes(escaparHtml(guia.orientacion)));
  }
  if(grado!=='7mo')assert.equal(variantes.size,5);
 });
}
console.log(count,'guías generadas, 50 claves y 200 combinaciones de apoyo revisadas');
const eventos=[];
el.filaEstrellas.children=Array.from({length:5},()=>({classList:{toggle(){}},lastElementChild:{}}));
el.encuestaPiloto.showModal=()=>{el.encuestaPiloto.open=true};
el.respuestasPiloto.elements.puntos={value:'4'};
authService={currentUser:{uid:'demo',emailVerified:true}};
dbService={collection:n=>({doc:uid=>({set:async d=>eventos.push([n,uid,d])})})};
abrirEncuestaPiloto(true);
assert(el.encuestaPiloto.open);assert(el.enviarVoto.disabled);
const votar=()=>el.respuestasPiloto.onsubmit({preventDefault(){}});
el.filaEstrellas.onchange();await votar();
assert.deepEqual(eventos,[['valoraciones','demo',{estrellas:4}]]);
assert(el.estadoEncuesta.textContent.includes('guardada'));
el.encuestaPiloto.open=false;abrirEncuestaPiloto(true);assert(!el.encuestaPiloto.open);
abrirEncuestaPiloto();el.respuestasPiloto.elements.puntos.value='6';el.filaEstrellas.onchange();await votar();assert.equal(eventos.length,1);
el.respuestasPiloto.elements.puntos.value='5';el.filaEstrellas.onchange();await votar();
assert.deepEqual(eventos[1],['valoraciones','demo',{estrellas:5}]);
el.encuestaPiloto.open=false;abrirEncuestaPiloto();dbService.collection=()=>{throw {code:'permission-denied'}};el.filaEstrellas.onchange();await votar();assert(el.estadoEncuesta.textContent.includes('No se guardó'));
authService.currentUser.emailVerified=false;el.encuestaPiloto.open=false;abrirEncuestaPiloto();assert(el.enviarVoto.hidden);
console.log('Valoraciones simuladas correctas');
})()
`);
