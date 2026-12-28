// Proyecto privado de Apps Script. No desplegar como aplicación web.
const BASE='https://firestore.googleapis.com/v1/projects/proyectaec/databases/(default)/documents/';
const FASES={investigacion:'Investigación',desarrollo:'Desarrollo individual',revision:'Guion escrito',rubrica:'Presentación'};
function api(ruta,metodo,body){
  const opt={method:metodo||'get',headers:{Authorization:'Bearer '+ScriptApp.getOAuthToken()},muteHttpExceptions:true};
  if(body){opt.contentType='application/json';opt.payload=JSON.stringify(body);}
  const res=UrlFetchApp.fetch((ruta.startsWith(':')?BASE.slice(0,-1):BASE)+ruta,opt);
  if(res.getResponseCode()===404&&!metodo)return null;
  if(res.getResponseCode()>=300)throw Error('Firestore '+res.getResponseCode());
  return JSON.parse(res.getContentText());
}
function direccion(s){
  return typeof s==='string'&&s.length<=254&&/^[a-z0-9_+.%'-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)+$/i.test(s);
}
function cuenta(){
  const props=PropertiesService.getScriptProperties(),de=props.getProperty('REMITENTE');
  if(!direccion(de)||!props.getProperty('BREVO_API_KEY'))throw Error('Comprueba REMITENTE y BREVO_API_KEY.');
  return de;
}
function brevo(path,data){
 const opt={method:data?'post':'get',followRedirects:false,muteHttpExceptions:true,headers:{'api-key':PropertiesService.getScriptProperties().getProperty('BREVO_API_KEY'),accept:'application/json'}};
 if(data){opt.contentType='application/json';opt.payload=JSON.stringify(data);}
 return UrlFetchApp.fetch('https://api.brevo.com/v3/'+path,opt);
}
// Ejecutar manualmente una vez. La prueba solo permite escribir al propio correo.
function configurarPrueba(){
  const email=(PropertiesService.getScriptProperties().getProperty('CORREO_PRUEBA')||'').trim().toLowerCase();
  if(!direccion(email))throw Error('Guarda tu correo personal en CORREO_PRUEBA.');
  activar();
  guardarModo(false,email);
  console.log('Prueba habilitada solo para la cuenta indicada y su propio buzón.');
}
function guardarModo(abierto,prueba){
  api('correoAjustes/estado','patch',{fields:{abierto:{booleanValue:abierto},prueba:{stringValue:prueba},remitente:{stringValue:cuenta()}}});
}
function habilitarDocentesVerificados(){
  const props=PropertiesService.getScriptProperties();
  if(props.getProperty('AUTORIZAR_EXTERNOS')!=='SI')throw Error('Se requiere autorización para el remitente y el tratamiento de los datos.');
  activar();
  guardarModo(true,'');
}
function pausarEnvios(){guardarModo(false,'');}
// Una reserva por intento aceptado. El documento privado limita también ejecuciones simultáneas.
function reservarCupo(uid,dia){
  const ruta='correoCuotas/'+dia;
  const doc=api(ruta),fields=doc?doc.fields:{};
  const k='u_'+uid;
  const usados=Number(fields[k]?.integerValue||0),total=Number(fields.total?.integerValue||0);
  if(usados>=20)return 'limite';
  if(total>=300)return 'agotado';
  fields[k]={integerValue:String(usados+1)};
  fields.total={integerValue:String(total+1)};
  const condicion=doc?'updateTime='+encodeURIComponent(doc.updateTime):'exists=false';
  api(ruta+'?currentDocument.'+condicion,'patch',{fields});
  return '';
}
function probarConexion(){
  const de=cuenta();
  api('correoVerificado?pageSize=1&mask.fieldPaths=estado');
  console.log('Firebase conectado.');
  const res=brevo('smtp/email',{
    sender:{name:'ProyectaEC',email:de},
    headers:{'X-Sib-Sandbox':'drop'},
    to:[{email:'prueba@example.com'}],
    subject:'Prueba de ProyectaEC',
    htmlContent:'<html><body>Prueba sin entrega.</body></html>'
  });
  const codigo=res.getResponseCode();
  if(codigo!==201)throw Error('Brevo rechazó la prueba. Código '+codigo);
  console.log('Brevo 201. Prueba aceptada sin enviar correo.');
}
function activar(){
  probarConexion();
  if(!ScriptApp.getProjectTriggers().some(t=>t.getHandlerFunction()==='procesar'))ScriptApp.newTrigger('procesar').timeBased().everyMinutes(1).create();
}
function cambiar(doc,estado){
  const uid=doc.name.split('/').pop();
  const fields={id:doc.fields.id,creado:doc.fields.creado,estado:{stringValue:estado}};
  if(estado==='procesando')Object.assign(fields,{paquete:doc.fields.paquete,correo:doc.fields.correo,proyecto:doc.fields.proyecto});
  return api('correoVerificado/'+uid+'?currentDocument.updateTime='+encodeURIComponent(doc.updateTime),'patch',{fields});
}
function escapar(s){
 return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
}
function validar(p){
 if(!p||typeof p.asunto!=="string"||!p.asunto.trim()||p.asunto.length>140||/[\x00-\x1f\x7f]/.test(p.asunto)||!Object.prototype.hasOwnProperty.call(FASES,p.tipo)||!direccion(p.para)||typeof p.mensaje!=='string'||p.mensaje.length>5000||!Array.isArray(p.filas)||p.filas.length<5||p.filas.length>8)throw Error('Solicitud inválida');
 let suma=0,total=0;
 for(const f of p.filas){
   if(typeof f.criterio!=='string'||f.criterio.length>150||typeof f.descripcion!=='string'||f.descripcion.length>500||!Number.isInteger(f.nivel)||f.nivel<0||f.nivel>4||!Number.isFinite(f.peso)||f.peso<=0||f.peso>10)throw Error('Criterio inválido');
   suma+=f.peso;total+=f.nivel*f.peso/4;
 }
 if(Math.abs(suma-10)>0.001)throw Error('Pesos inválidos');
 return total.toFixed(2).replace('.',',');
}
function armarPDF(p,nota){
 const tabla=p.filas.map(f=>'<tr><td>'+escapar(f.criterio)+'</td><td>'+f.nivel+'/4</td><td>'+escapar(f.descripcion)+'</td><td>'+(f.nivel*f.peso/4).toFixed(2)+' / '+f.peso+'</td></tr>').join('');
 const html='<html><head><meta charset="UTF-8"><style>body{font:12pt Times,serif}table{width:100%;border-collapse:collapse}td,th{padding:6pt;border:1px solid black}tr{page-break-inside:avoid}</style></head><body><h2>ProyectaEC · '+FASES[p.tipo]+'</h2><h3>Calificación · '+nota+' / 10</h3><table><tr><th>Criterio</th><th>Nivel</th><th>Desempeño</th><th>Puntos</th></tr>'+tabla+'</table><p>'+escapar(p.mensaje).replace(/\n/g,'<br>')+'</p></body></html>';
 return Utilities.newBlob(html,'text/html','Rubrica.html').getAs('application/pdf').setName('Rubrica-ProyectaEC.pdf');
}
function atender(doc,de){
 const uid=doc.name.split('/').pop();
 if(!/^[a-zA-Z0-9_-]{1,128}$/.test(uid))return;
 const edad=Date.now()-Date.parse(doc.fields.creado.timestampValue);
 if(doc.fields.estado.stringValue==='procesando'){
   if(edad>900000)cambiar(doc,'revisar');
   return;
 }
 if(!(edad>=0&&edad<900000)){cambiar(doc,'error');return;}
 const correo=doc.fields.correo?.stringValue,proyecto=doc.fields.proyecto?.stringValue;
 const conf=api('correoAjustes/estado')?.fields;
 if(!direccion(correo)||!conf||conf.remitente.stringValue!==de||!/^[a-zA-Z0-9_-]{1,128}$/.test(proyecto||'')){cambiar(doc,'denegado');return;}
 const prueba=!conf.abierto.booleanValue;
 if(prueba&&conf.prueba.stringValue!==correo.toLowerCase()){cambiar(doc,'denegado');return;}
 const origen=api('docentes/'+uid+'/proyectos/'+proyecto+'?mask.fieldPaths=docenteNombre&mask.fieldPaths=docenteUid');
 if(origen?.fields?.docenteUid?.stringValue!==uid){cambiar(doc,'denegado');return;}
 const nombre=String(origen.fields.docenteNombre?.stringValue||'Docente').replace(/[\r\n]/g,' ').slice(0,100);
 const reservado=cambiar(doc,'procesando');
 let estado='error';
 try{
   const p=JSON.parse(doc.fields.paquete.stringValue);
   const nota=validar(p);
   if(prueba&&p.para.toLowerCase()!==correo.toLowerCase()){cambiar(reservado,'denegado');return;}
   const limite=reservarCupo(uid,Utilities.formatDate(new Date(),'America/Guayaquil','yyyy-MM-dd'));
   if(limite){cambiar(reservado,limite);return;}
   const pdf=armarPDF(p,nota);
   const texto='Adjuntamos tu rúbrica de '+FASES[p.tipo]+'.\nCalificación: '+nota+' / 10\n\nDocente: '+nombre+' ('+correo+')';
   const data={sender:{name:'ProyectaEC',email:de},to:[{email:p.para}],subject:p.asunto.trim(),textContent:texto,htmlContent:'<html><body><p>'+escapar(texto).replace(/\n/g,'<br>')+'</p></body></html>',attachment:[{name:'Rubrica-ProyectaEC.pdf',content:Utilities.base64Encode(pdf.getBytes())}]};
   estado='revisar';
   const res=brevo('smtp/email',data),code=res.getResponseCode();
   if(code===201&&JSON.parse(res.getContentText()).messageId)estado='enviado';
   else if(code>=400&&code<500&&code!==408)estado='error';
 }catch(e){ /* No registrar datos de menores ni reenviar si el resultado es incierto. */ }
 cambiar(reservado,estado);
}
function procesar(){
 const lock=LockService.getScriptLock();
 if(!lock.tryLock(1000))return;
 try{
   const de=cuenta();
   const filas=api(':runQuery','post',{structuredQuery:{from:[{collectionId:'correoVerificado'}],where:{fieldFilter:{field:{fieldPath:'estado'},op:'IN',value:{arrayValue:{values:[{stringValue:'pendiente'},{stringValue:'procesando'}]}}}},limit:20}});
   for(const fila of filas)if(fila.document){try{atender(fila.document,de);}catch(e){console.warn('Solicitud sin confirmar. Revisar permisos y estado.');}}
 }finally{lock.releaseLock();}
}
