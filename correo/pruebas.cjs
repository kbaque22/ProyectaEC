const fs=require('fs'),assert=require('node:assert/strict'),html=fs.readFileSync('index.html','utf8');
global.window={addEventListener(){}};
eval(html.slice(html.indexOf('<script>')+8,html.lastIndexOf('</script>'))+fs.readFileSync('correo/Correo.gs','utf8')+`
const g={letra:'Grupo A',enfoque:'Costa',integrantes:'Uno,Dos',evaluacion:{niveles:{c1:'4',c2:'4',c3:'4',c4:'4',c5:'4',c6:'4'},participacionIndividual:'privado',fortalezas:'avance'}};
proyectoActivo={docenteNombre:'Docente',nombre:'Ejemplo',grado:'7mo',materias:['Matemática'],grupos:[g]};
const rb=registroDesarrollo(datosDesarrollo(g).ficha);
assert.throws(()=>paqueteEvaluacion('desarrollo',0));
rb.grupo={0:4,1:4,2:4,3:4,6:4};rb.individuales={0:{4:4,5:4,7:4,retro:'propio'},1:{retro:'privado'}};
const ss=datosSocial().s;
ss.guion.niveles=ss.niveles={0:4,1:4,2:4,3:4,4:4};
for(const tipo of ['investigacion','desarrollo','revision','rubrica']){
 const p={...paqueteEvaluacion(tipo,0),para:'prueba@example.org'};
 assert.equal(validar(p),'10,00');
 assert.throws(()=>validar({...p,asunto:' '}));
 assert.throws(()=>validar({...p,asunto:'texto'+String.fromCharCode(10)+'otro'}));
 assert.throws(()=>validar({...p,para:'a@example.org,b@example.org'}));
 assert(!JSON.stringify(p).includes('privado'));
 if(tipo==='desarrollo')assert(p.mensaje.includes('propio'));
}
const paquete={...paqueteEvaluacion('desarrollo',0),para:'prueba@example.org'};
let envios=0,activo=false,version=0;
paquete.asunto='Asunto personalizado';
global.PropertiesService={getScriptProperties:()=>({getProperty:()=> 'mock'})};
global.Utilities={base64Encode:()=> 'UERG'};
global.UrlFetchApp={fetch:(url,opt)=>{
 assert.equal(url,'https://api.brevo.com/v3/smtp/email');
 const m=JSON.parse(opt.payload);
 assert.equal(m.to[0].email,paquete.para);assert.equal(m.subject,paquete.asunto);
 assert.equal(m.attachment[0].content,'UERG');assert.equal(m.sender.email,'test@example.org');envios++;
 return {getResponseCode:()=>201,getContentText:()=>JSON.stringify({messageId:'demo'})};
}};
armarPDF=()=>({getBytes:()=>[]});
api=(url,method,data)=>{
 if(!method)return {fields:{activo:{booleanValue:activo},remitente:{stringValue:'test@example.org'},correo:{stringValue:'docente@example.org'}}};
 assert(url.endsWith('='+version));
 return {fields:data.fields,name:'x/abc',updateTime:String(++version)};
};
const doc={name:'x/abc',fields:{creado:{timestampValue:new Date().toISOString()},estado:{stringValue:'pendiente'},paquete:{stringValue:JSON.stringify(paquete)}},updateTime:'0'};
atender(doc,'test@example.org');assert.equal(envios,0);
activo=true;doc.updateTime='1';atender(doc,'test@example.org');assert.equal(envios,1);
assert.throws(()=>atender(doc,'test@example.org'));assert.equal(envios,1);
console.log('Pruebas simuladas correctas')
`);
