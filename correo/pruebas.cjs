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
global.Utilities={formatDate:()=> 'hoy',base64Encode:()=> 'UERG'};
global.UrlFetchApp={fetch:(url,opt)=>{
 assert.equal(url,'https://api.brevo.com/v3/smtp/email');
 const m=JSON.parse(opt.payload);
 assert.equal(m.to[0].email,paquete.para);assert.equal(m.subject,paquete.asunto);
 assert.equal(m.attachment[0].content,'UERG');assert.equal(m.sender.email,'test@example.org');envios++;
 return {getResponseCode:()=>201,getContentText:()=>JSON.stringify({messageId:'demo'})};
}};
armarPDF=()=>({getBytes:()=>[]});
let cuota=null,ultimo='',propietario='abc',prueba='';
api=(url,method,data)=>{
 if(url.startsWith('correoCuotas/')){
   if(method)cuota={fields:structuredClone(data.fields),updateTime:'123'};
   return structuredClone(cuota);
 }
 if(url.startsWith('docentes/'))return {fields:{docenteUid:{stringValue:propietario},docenteNombre:{stringValue:'Docente'}}};
 if(!method)return {fields:{abierto:{booleanValue:activo},remitente:{stringValue:'test@example.org'},prueba:{stringValue:prueba}}};
 assert(url.endsWith('='+version));
 ultimo=data.fields.estado.stringValue;
 return {fields:data.fields,name:'x/abc',updateTime:String(++version)};
};
const doc={name:'x/abc',fields:{correo:{stringValue:'docente@example.org'},proyecto:{stringValue:'pry_1'},creado:{timestampValue:new Date().toISOString()},estado:{stringValue:'pendiente'},paquete:{stringValue:JSON.stringify(paquete)}},updateTime:'0'};
const ejecutar=()=>{doc.updateTime=String(version);atender(doc,'test@example.org');return ultimo};
assert.equal(ejecutar(),'denegado');
prueba='docente@example.org';assert.equal(ejecutar(),'denegado');
doc.fields.correo.stringValue=prueba=paquete.para;
assert.equal(ejecutar(),'enviado');assert.equal(envios,1);
assert.throws(()=>atender(doc,'test@example.org'));assert.equal(envios,1);
activo=true;doc.fields.correo.stringValue='docente@example.org';
propietario='otra';assert.equal(ejecutar(),'denegado');
propietario='abc';for(let i=1;i<20;i++)assert.equal(ejecutar(),'enviado');
assert.equal(ejecutar(),'limite');assert.equal(envios,20);
assert.equal(reservarCupo('otro','hoy'),'');
cuota.fields.total.integerValue='300';assert.equal(reservarCupo('otro','hoy'),'agotado');
cuota=null;assert.equal(reservarCupo('abc','siguiente'),'');
console.log('Pruebas simuladas correctas')
`);
