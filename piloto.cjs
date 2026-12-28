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
authService={currentUser:{uid:'demo'}};
abrirEncuestaPiloto();
assert.equal(el.preguntasPiloto.innerHTML.split('<select').length-1,5);
let impresion='';
abrirVentanaImpresionLista=(t,h)=>impresion=h;
el.respuestasPiloto.elements.namedItem=id=>id==='mejoraPiloto'?{value:'<prueba>'}:{value:'5',selectedOptions:[{textContent:'Muy de acuerdo'}]};
imprimirEncuestaPiloto();
assert(impresion.includes('&lt;prueba&gt;'));assert(impresion.includes('Muy de acuerdo'));
console.log('Encuesta para imprimir probada');
})()
`);
