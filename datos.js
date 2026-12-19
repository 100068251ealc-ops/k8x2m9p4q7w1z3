// Edita aquí para agregar acompañantes, motivos, hallazgos o indicaciones. @ = o/a según el sexo.
const ACOMP={madre:['la madre',0],padre:['el padre',0],padres:['los padres',1],abuela:['la abuela',0],tía:['la tía',0],familiar:['un familiar',0]};
// f = frase en la historia ({n} = dato numérico) · r = versión corta para la evolución · ex = hallazgos del examen que sugiere
// ind = indicaciones que sugiere · ev = evento previo (trauma, ingesta, picadura...) · num = pide un número
const SINT=[
{id:'fiebre',n:'Fiebre',f:'fiebre alta no termometrada, no escalofriante, no convulsivante, sin predominio de horario, que no cede con acetaminofén vía oral',r:'fiebre',ex:{temp:'feb'},ind:['sol','antip','hemo']},
{id:'tos',n:'Tos',f:'tos persistente',r:'tos',ind:[]},
{id:'rino',n:'Rinorrea / congestión',f:'rinorrea hialina y congestión nasal',r:'rinorrea y congestión nasal',ex:{nariz:'rin'}},
{id:'garg',n:'Dolor de garganta',f:'dolor de garganta, odinofagia y malestar general',r:'dolor de garganta',ex:{amig:'hip'},ind:['antip']},
{id:'diar',n:'Diarrea',f:'evacuaciones diarreicas, fétidas, amarillentas, de {n} deposiciones por día',r:'diarrea de {n} deposiciones por día',num:'Deposiciones por día',ex:{hid:'des',abd:'dif'},ind:['sol','copro','hemo']},
{id:'vom',n:'Vómitos',f:'vómitos de contenido alimenticio en {n} ocasiones',r:'vómitos en {n} ocasiones',num:'Vómitos (ocasiones)',ex:{hid:'des'},ind:['sol','antiem']},
{id:'abd',n:'Dolor abdominal',f:'dolor abdominal',r:'dolor abdominal',ex:{abd:'dif'},ind:['orina']},
{id:'estr',n:'Estreñimiento',f:'estreñimiento, con evacuaciones duras y dolor abdominal, sin evacuar hace {n} días',r:'estreñimiento de {n} días de evolución',num:'Días sin evacuar',ex:{abd:'dif'},ind:['enema']},
{id:'dis',n:'Disuria',f:'disuria',r:'disuria',ind:['orina']},
{id:'disn',n:'Dificultad respiratoria',f:'dificultad respiratoria marcada, con retracciones costales y subcostales',r:'dificultad respiratoria con retracciones costales',ex:{resp:'dis',pul:'sib',estado:'hipo'},ind:['neb','rx']},
{id:'asma',n:'Crisis asmática',f:'tos, silbidos en el pecho y dificultad respiratoria, con retracciones costales y subcostales',r:'tos, sibilancias y dificultad respiratoria',ex:{resp:'dis',pul:'sib',estado:'hipo'},ind:['neb','o2']},
{id:'lumb',n:'Dolor lumbar',f:'dolor lumbar intenso, de intensidad [valor]/10',r:'dolor lumbar',ex:{estado:'quej',abd:'ppl'},ind:['analgk','orina']},
{id:'odon',n:'Odontalgia',f:'dolor dental con irradiación a región [zona]',r:'odontalgia',ex:{amig:'car'},ind:['diclo']},
{id:'dism',n:'Dismenorrea',f:'dolor pélvico intenso tipo cólico al inicio de la menstruación, compatible con dismenorrea',r:'dismenorrea (dolor pélvico menstrual)',ex:{estado:'quej',abd:'hip'},ind:['sentrol']},
{id:'anaf',n:'Edema facial / dificultad para tragar',f:'edema facial y dificultad para tragar',r:'edema facial y dificultad para tragar',ex:{estado:'quej'},ind:['adre','mon','o2','antih','hc','obs4']},
{id:'mareo',n:'Mareo',f:'mareo rotatorio con pérdida de la estabilidad',r:'mareo',ind:['glic']},
{id:'rect',n:'Sangrado rectal',f:'sangrado rectal',r:'sangrado rectal',ind:['hemo','mon','espec']},
{id:'poli',n:'Politraumatismo',f:'politraumatismo por [mecanismo]',r:'politraumatismo',ev:1,ind:['sol','analgk','tac','rxtc','espec']},
{id:'frab',n:'Fractura abierta',f:'fractura abierta en [región]',r:'fractura abierta',ev:1,ind:['analgk','rxz','lavq','espec']},
{id:'naus',n:'Náuseas',f:'náuseas',r:'náuseas'},
{id:'cef',n:'Cefalea',f:'cefalea holocraneana',r:'cefalea',ind:[]},
{id:'otal',n:'Otalgia',f:'dolor intenso en el oído',r:'otalgia',ex:{oido:'otit'},ind:['diclo']},
{id:'mial',n:'Dolor de cuerpo / retroocular',f:'dolor generalizado del cuerpo, con mialgias, artralgias y dolor retroocular',r:'mialgias, artralgias y dolor retroocular',ind:['dengue']},
{id:'conv',n:'Convulsión',f:'convulsión tónico-clónica generalizada, de [duración] de duración, con pérdida de la conciencia y somnolencia posterior',r:'convulsión tónico-clónica generalizada',ex:{neuro:'pos',estado:'hipo'},ind:['mon','glic']},
{id:'rash',n:'Rash / prurito',f:'múltiples habones con prurito intenso',r:'habones con prurito intenso',ex:{piel:'hab'},ind:['antih']},
{id:'ves',n:'Lesiones vesiculares / costras',f:'lesiones en piel tipo vesículas y costras, pruriginosas, en [zona]',r:'lesiones vesiculares pruriginosas en [zona]',ex:{piel:'ves'},ind:['antih']},
{id:'ojo',n:'Ojo rojo / secreción',f:'enrojecimiento ocular con secreción, lagrimeo y prurito',r:'enrojecimiento ocular con secreción',ex:{ojos:'con'},ind:['ocu']},
{id:'epis',n:'Epistaxis',f:'sangrado por fosa nasal [derecha/izquierda], de [tiempo] de duración, sin trauma previo',r:'epistaxis',ex:{nariz:'epx'},ind:['hemo']},
{id:'ict',n:'Ictericia',f:'coloración amarillenta de la piel y las escleras',r:'ictericia',ex:{piel:'ict'},ind:['bili','hemo']},
{id:'hipo',n:'Decaimiento / hiporexia',f:'decaimiento, hiporexia y rechazo a la alimentación',r:'decaimiento e hiporexia',ex:{estado:'hipo'},ind:[]},
{id:'llanto',n:'Llanto inconsolable',f:'llanto inconsolable, irritabilidad y distensión abdominal',r:'llanto inconsolable e irritabilidad',ex:{estado:'quej',abd:'dif'},ind:[]},
{id:'falc',n:'Crisis dolorosa (falcemia)',f:'dolor intenso en [región], de inicio súbito, sin trauma previo',r:'dolor intenso en [región]',ex:{estado:'quej'},ind:['sol','analg','hemo','o2']},
{id:'cojera',n:'Dolor en extremidad / cojera',f:'dolor y cojera en [extremidad], con limitación para la marcha',r:'dolor en [extremidad] con cojera',ex:{estado:'quej',les:'edm'},ind:['analg','rxe']},
{id:'caida',n:'Caída / trauma',ev:1,f:'caída de [mecanismo], con dolor, irritabilidad y [edema/hematoma] en región [zona]',r:'caída de [mecanismo] con dolor y [edema/hematoma] en región [zona]',ex:{estado:'quej',les:'hem'},ind:['analg','rxc']},
{id:'herida',n:'Herida / laceración',ev:1,f:'herida [cortante/contusa] en región [zona], por [mecanismo], con sangrado',r:'herida [cortante/contusa] en región [zona]',ex:{les:'her'},ind:['curas','tet']},
{id:'quem',n:'Quemadura',ev:1,f:'quemadura con [agente] en región [zona], con dolor y eritema',r:'quemadura con [agente] en región [zona]',ex:{estado:'quej',les:'que'},ind:['quem','analg']},
{id:'pic',n:'Picadura de insecto',ev:1,f:'picadura de [insecto] en región [zona], con dolor, edema y eritema local',r:'picadura de [insecto] en región [zona]',ex:{les:'pic'},ind:['antih','analg']},
{id:'mord',n:'Mordedura',ev:1,f:'mordedura de [animal] en región [zona], con dolor, sangrado y herida local',r:'mordedura de [animal] en región [zona]',ex:{les:'pic'},ind:['curas','tet','rabia']},
{id:'cext',n:'Ingesta de cuerpo extraño',ev:1,f:'ingesta accidental de [objeto] hace [tiempo], sin dificultad respiratoria',r:'ingesta accidental de [objeto]',ind:['rxcu']},
{id:'into',n:'Ingesta de sustancia / medicamento',ev:1,f:'ingesta accidental de [sustancia o medicamento] en cantidad aproximada de [cantidad], hace [tiempo]',r:'ingesta accidental de [sustancia o medicamento]',ind:['mon','lab']}];
// [valor, etiqueta corta, texto en la nota]; la primera opción es la predeterminada. Un texto vacío no aparece en la nota.
const EX={
estado:{t:'Estado general',o:[['act','Activo/a','activ@'],['hipo','Hipoactivo/a','hipoactiv@'],['quej','Quejumbroso/a','quejumbros@'],['enf','Agudamente enfermo/a','luciendo agudamente enferm@']]},
resp:{t:'Respiración',o:[['eup','Eupneico/a','eupneic@'],['dis','Disneico/a con tiraje','disneic@, con tiraje intercostal y subcostal']]},
temp:{t:'Temperatura',o:[['afe','Afebril','afebril'],['feb','Febril','febril']]},
hid:{t:'Hidratación',o:[['hid','Hidratado/a','hidratad@, con mucosas húmedas'],['des','Deshidratación','con signos de deshidratación, mucosa oral seca y lengua saburral']]},
piel:{t:'Piel',o:[['nor','Normal','piel de coloración normal, tibia, sin lesiones ni rash'],['pal','Pálida','piel y mucosas pálidas'],['hab','Habones / rash','piel con habones eritematosos, pruriginosos, diseminados'],['ves','Vesículas / costras','piel con lesiones vesiculares y costrosas pruriginosas en [zona]'],['ict','Ictérica','piel y escleras de coloración ictérica']]},
ojos:{t:'Ojos',o:[['nor','Normal','ojos con conjuntivas rosadas y escleras blancas'],['con','Conjuntivitis','conjuntivas hiperémicas, con secreción mucopurulenta']]},
nariz:{t:'Nariz',o:[['nor','Normal','fosas nasales permeables'],['rin','Rinorrea hialina','fosas nasales con rinorrea hialina y mucosa nasal hiperémica'],['epx','Sangrado','fosa nasal [derecha/izquierda] con sangrado y coágulos, mucosa hiperémica']]},
oido:{t:'Oídos',o:[['nor','Normal','conductos auditivos externos permeables y membranas timpánicas íntegras'],['otit','Tímpano hiperémico','membrana timpánica hiperémica y abombada, con dolor a la tracción del pabellón auricular']]},
amig:{t:'Orofaringe / amígdalas',o:[['eut','Eutróficas','orofaringe sin lesiones, amígdalas eutróficas'],['hip','Hipertróficas sin placas','orofaringe hiperémica, amígdalas hipertróficas e hiperémicas, sin presencia de exudado'],['car','Caries dental','orofaringe sin lesiones, con caries en [piezas dentales]'],['pla','Con placas','orofaringe hiperémica, amígdalas hiperémicas, con presencia de placas']]},
pul:{t:'Pulmones',o:[['nor','Sin estertores','tórax simétrico y normoexpansible, pulmones con murmullo vesicular presente en ambos campos, sin estertores'],['sib','Sibilantes y roncus','a la auscultación pulmonar, murmullo vesicular disminuido con sibilantes y roncus diseminados en ambos campos pulmonares, espiración prolongada'],['cre','Crépitos','a la auscultación pulmonar, crépitos dispersos en ambos campos pulmonares']]},
cv:{t:'Cardiovascular',o:[['nor','Normal','ruidos cardíacos rítmicos, de buena intensidad, sin soplos audibles'],['tac','Taquicárdico','ruidos cardíacos rítmicos, taquicárdico, sin soplos audibles']]},
abd:{t:'Abdomen',o:[['bla','Blando, no doloroso','abdomen blando y depresible, no doloroso a la palpación, sin masas ni visceromegalias, con ruidos hidroaéreos presentes'],['dif','Doloroso difuso','abdomen blando y depresible, con dolor difuso a la palpación profunda, sin signos de irritación peritoneal'],['ppl','Puñopercusión positiva','abdomen blando y depresible, con puñopercusión positiva en región lumbar [lado]'],['hip','Doloroso en hipogastrio (dismenorrea)','abdomen blando y depresible, con dolor a la palpación en hipogastrio, sin signos de irritación peritoneal, compatible con dismenorrea'],['epi','Doloroso en epigastrio','abdomen blando y depresible, con dolor a la palpación en epigastrio, sin signos de irritación peritoneal']]},
ext:{t:'Extremidades',o:[['nor','Normal','extremidades simétricas, sin edemas, con pulsos distales presentes y llenado capilar menor de 2 segundos'],['len','Llenado capilar lento','extremidades frías, con pulsos distales débiles y llenado capilar mayor de 2 segundos']]},
neuro:{t:'Neurológico',o:[['nor','Normal','neurológicamente alerta, orientad@ para su edad, Glasgow 15/15, sin déficit motor ni signos meníngeos'],['pos','Somnoliento (postictal)','somnolient@, reactiv@ a los estímulos, Glasgow [valor]/15, sin déficit motor focal'],['irr','Irritable','irritable, consolable con dificultad, Glasgow 15/15, sin signos meníngeos']]},
les:{t:'Lesión local',o:[['nin','Ninguna',''],['hem','Hematoma / edema','hematoma y edema en región [zona], doloroso a la palpación, sin deformidad'],['edm','Edema y dolor local','lesión en [región] con edema, dolor a la palpación y limitación funcional'],['her','Herida','herida [cortante/contusa] en [región] de [tamaño] cm, con bordes [regulares], sin sangrado activo'],['que','Quemadura','quemadura de [grado] grado en [región], con eritema y dolor a la palpación'],['pic','Picadura / mordedura','lesión por [picadura/mordedura] en [región], con eritema, edema y dolor local']]}};
const IND={glic:'Glicemia capilar.',ekg:'Electrocardiograma.',tac:'Tomografía de cráneo si hay sospecha de lesión neurológica.',rxtc:'Radiografía de tórax y columna cervical.',rxz:'Radiografía AP y lateral de [región].',lavq:'Lavado y desbridamiento; antibiótico [dosis] y valorar profilaxis antitetánica.',espec:'Interconsulta con [especialidad].',adre:'URGENTE: adrenalina (1 mg/mL) IM en cara anterolateral del muslo, {{adre}}; repetir cada 5-15 minutos si persisten los síntomas. Los antihistamínicos y corticoides no deben retrasarla.',analgk:'Ketorolaco {{ketor}} como analgésico.',sentrol:'Sentrol compuesto {{sentrol}} para el dolor pélvico.',sol:'Canalizar con solución salina al 0.9 % para hidratación.',mon:'Monitoreo continuo de signos vitales y saturación de oxígeno.',o2:'Oxígeno por cánula nasal si la saturación es menor de 92 %.',glic:'Glicemia capilar.',antip:'Paracetamol {{par}} como antipirético.',antiem:'Dramidon {{dram}} como antiemético.',neb:'Nebulizar con Doblened (albuterol) {{neb}}, diluido en solución salina.',hc:'Hidrocortisona {{hc}} como antiinflamatorio.',antih:'Fendramin (difenhidramina) {{fend}} como antihistamínico.',analg:'Sinedol en gotas {{sinedol}} como analgésico.',diclo:'Diclofenac (Dioxaflex) {{diclo}} para el dolor.',enema:'Enema evacuante.',ocu:'Lavado ocular con solución salina y colirio antibiótico.',curas:'Curación y limpieza de la herida con solución salina.',quem:'Limpieza de la lesión y aplicación de sulfadiazina de plata tópica.',tet:'Valorar esquema de vacunación antitetánica.',rabia:'Valorar profilaxis antirrábica según el animal agresor.',hemo:'Hemograma para descartar proceso infeccioso.',dengue:'Hemograma con conteo de plaquetas y prueba de dengue (NS1/IgM).',lab:'Laboratorios: hemograma, glicemia y electrolitos.',bili:'Bilirrubinas total y fraccionadas.',copro:'Coprológico para descartar parasitosis intestinal.',orina:'Examen de orina para descartar infección de vías urinarias.',sono:'Sonografía abdominal para descartar patologías abdominales.',rx:'Radiografía de tórax PA para descartar proceso infeccioso.',rxc:'Radiografía de cráneo para descartar fractura.',rxe:'Radiografía de [región] para descartar fractura.',rxcu:'Radiografía de cuello, tórax y abdomen para localizar el cuerpo extraño.'};
const CIERRE={A:'Se deja bajo observación en sala pediátrica con fines de mejoría del cuadro clínico.',B:'Paciente presenta mejoría de su cuadro clínico, es reevaluad@ por especialista de cabecera, Dra. [nombre], quien decide egreso, manejo ambulatorio y seguimiento por consulta.',C:'Paciente no presenta mejoría de su cuadro clínico, es presentad@ a especialista de cabecera, Dra. [nombre], quien decide ingreso en este centro de salud.',D:'Se deja bajo observación en sala pediátrica con fines de hidratación y mejoría del cuadro clínico.',E:'Luego de maniobras de reanimación, sin obtener respuesta, el paciente fallece a las [hora]. Diagnósticos: [diagnósticos].',F:'Procedimientos realizados: [procedimientos]. Materiales utilizados: [materiales].'};

// ---- Diagnósticos añadidos desde los documentos de la Dra. Qzada ----
SINT.push(
{id:'paraf',n:'Parafimosis',f:'retracción del prepucio que no regresa a su posición, con dolor, edema y eritema del glande',r:'parafimosis',ex:{estado:'quej'},ind:['analg','reduc','espec']},
{id:'torti',n:'Tortícolis',f:'dolor y limitación de los movimientos del cuello, con inclinación lateral de la cabeza',r:'tortícolis',ex:{estado:'quej'},ind:['analg','diclo']},
{id:'tcr',n:'Trauma de cráneo',ev:1,f:'trauma craneal por [mecanismo], con herida y edema en región [zona], sin pérdida de la conciencia ni vómitos',r:'trauma de cráneo por [mecanismo]',ex:{estado:'quej',les:'hem'},ind:['analg','tac','espec']},
{id:'tobi',n:'Trauma de tobillo',ev:1,f:'trauma de tobillo [derecho/izquierdo] por [mecanismo], con dolor, edema y limitación funcional',r:'trauma de tobillo [derecho/izquierdo]',ex:{estado:'quej',les:'edm'},ind:['analg','rxe']},
{id:'neum',n:'Neumonía (tos, fiebre y dificultad respiratoria)',f:'tos productiva, fiebre y dificultad respiratoria con retracciones costales y subcostales',r:'tos productiva, fiebre y dificultad respiratoria',ex:{resp:'dis',pul:'cre',temp:'feb'},ind:['neb','hemo','rx','sol','antip']},
{id:'otex',n:'Otitis externa',f:'dolor intenso en el oído, con eritema del conducto auditivo externo',r:'otalgia con eritema del conducto auditivo externo',ex:{estado:'quej'},ind:['diclo']},
{id:'paras',n:'Parasitosis intestinal',f:'dolor abdominal, prurito anal y evacuaciones con parásitos',r:'dolor abdominal y prurito anal',ex:{abd:'dif'},ind:['copro']},
{id:'gastr',n:'Gastritis / epigastralgia',f:'dolor epigástrico tipo ardor, con náuseas',r:'dolor epigástrico con náuseas',ex:{abd:'dif'},ind:['ranit']});
Object.assign(IND,{obs4:'Observación mínima de 4 horas tras la adrenalina por riesgo de reacción bifásica.',reduc:'Reducción manual de la parafimosis bajo analgesia.',ranit:'Ranitidina {{ran}} para disminuir la producción de ácido gástrico.'});

// ---- Diagnósticos propios (añadir / editar / eliminar), guardados en el navegador ----
const ORIG=JSON.parse(JSON.stringify(SINT));
let DG={custom:[],edit:{},del:[]};
try{Object.assign(DG,ALM.get('DG')||{});}catch(e){}
function aplicarDG(){
 const base=ORIG.filter(s=>!DG.del.includes(s.id)).map(s=>DG.edit[s.id]||s).concat(DG.custom.map(s=>DG.edit[s.id]||s));
 SINT.length=0;
 base.forEach(s=>{const u=(s.xi||[]).map((t,i)=>{IND['u_'+s.id+'_'+i]=t;return 'u_'+s.id+'_'+i;});SINT.push(Object.assign({},s,{ind:(s.ind||[]).concat(u)}));});
}
aplicarDG();

var quitar=new Set(),poner=new Set(); // indicaciones desmarcadas / añadidas a mano

// Tipo de cada indicación, para agrupar la lista de "Indicaciones sugeridas". Lo que no esté aquí va en "Otras".
const TIPOS=['Medicación','Laboratorio','Imágenes y estudios','Hidratación y soporte','Procedimientos','Interconsulta y observación','Otras'];
const TIPO_IND={antip:0,antiem:0,neb:0,hc:0,antih:0,analg:0,analgk:0,diclo:0,sentrol:0,adre:0,ranit:0,
 hemo:1,dengue:1,lab:1,bili:1,copro:1,orina:1,glic:1,
 rx:2,rxc:2,rxe:2,rxcu:2,rxtc:2,rxz:2,tac:2,sono:2,ekg:2,
 sol:3,mon:3,o2:3,enema:3,
 curas:4,lavq:4,quem:4,tet:4,rabia:4,ocu:4,reduc:4,
 espec:5,obs4:5};
const tipoDe=k=>TIPOS[TIPO_IND[k]!=null?TIPO_IND[k]:6];
