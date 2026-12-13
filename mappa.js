/* Feudo II — illustrated, passive territory; state-driven, no DOM or randomness.
 * Geometry of the territory is schematic, not historical geographic data. */
(function(root,factory){const api=factory(typeof module==='object'?require('./mappa-asset.js'):root.FeudoMapAssets);if(typeof module==='object')module.exports=api;else root.FeudoMap=api;})(globalThis,function(A){
'use strict';
const {C,group,path,rect,ellipse,tree,house,castle,church,granary,stall,cart,person,fence,townhall,cathedral,gateTower,smoke}=A;
// Case fuori dalle mura e campi dissodati: usati solo quando il modello li chiede (gioco Anno Mille).
const outside=[[160,62],[196,74],[232,58],[338,44],[372,32],[530,38],[566,28],[600,262],[600,318],[296,398],[262,214],[600,150]];
const crops=['Frumento','Legumi','Maggese'];
const slots=[[389,228],[442,228],[336,228],[391,282],[494,228],[444,282],[338,282],[496,282],[389,335],[442,335],[336,335],[547,228],[547,282],[495,335],[548,335]];
function mapState(model={}){
 const num=(v,d=0)=>Number.isFinite(v)?Math.max(0,v):d;
 const people=num(model.people,40),artisans=num(model.artisans),market=!!model.market;
 const fields=model.fields===3?3:2,year=Math.floor(num(model.year)),town=Math.min(100,10+artisans*12+Math.max(0,people-40)*2);
 const agriculturalPreview=Number.isFinite(model.fertility);
 const houses=Number.isInteger(model.houses)?Math.max(1,Math.min(15,model.houses)):agriculturalPreview?Math.min(15,Math.max(1,Math.round(people/10))):Math.min(15,Math.max(4,4+Math.floor(Math.max(0,people-40)/2)+artisans*2));
 const route=market&&(model.route==='fair'||model.route==='local')?model.route:'none';
 return {people,artisans,merchants:num(model.merchants),workforceModel:Number.isInteger(model.farmers),workshops:Number.isInteger(model.farmers)?Math.min(houses,Math.ceil(artisans/4)):artisans,market,fields,year,town,houses,stock:num(model.stock),coins:num(model.coins),infrastructure:model.infrastructure??null,settlement:model.settlement??null,walls:typeof model.walls==='boolean'?model.walls:model.infrastructure?Object.hasOwn(model.infrastructure.built,'walls'):agriculturalPreview?false:town>=45,church:true,route,improved:num(model.rate,10)>10,bridgeClosed:model.aftermath==='bridge',dry:typeof model.drought==='boolean'?model.drought:agriculturalPreview?model.ledger?.fieldEvent==='drought':model.aftermath==='drought'&&[.65,.9].includes(model.ledger?.weather),sold:num(model.ledger?.sold),goods:num(model.ledger?.goods),government:model.government??null,outside:Number.isInteger(model.outside)?Math.max(0,Math.min(outside.length,model.outside)):0,townhall:!!model.townhall,cathedral:!!model.cathedral,cleared:Number.isInteger(model.cleared)?Math.max(0,Math.min(2,model.cleared)):0,abandoned:Number.isInteger(model.abandoned)?Math.max(0,model.abandoned):0,raided:!!model.raided,charter:!!model.charter};
}
function field(x,y,w,h,crop,dry=false){
 const colors={Frumento:'#f6e7b8',Legumi:'#eef1d8',Maggese:'#d8cbb1'};
 let detail='';
 for(let i=0;i<5;i++){
 const yy=y+9+i*(h-18)/4;
 if(crop==='Frumento')detail+=path('M'+(x+8)+' '+yy+'Q'+(x+w/2)+' '+(yy+4)+' '+(x+w-8)+' '+yy,'none',2,'#bb9243');
 if(crop==='Legumi')for(let j=0;j<Math.floor(w/11);j++){const xx=x+8+j*10;detail+=path('M'+xx+' '+yy+'l3 -4m-3 4l-3 -4','none',1.25,'#728958');}
 if(crop==='Maggese')detail+=path('M'+(x+9)+' '+yy+'l'+(w-18)+' 2','none',.9,'#b3a68f');
 }
 return '<g data-crop="'+crop+'"'+(dry?' data-dry="true"':'')+'>'+rect(x,y,w,h,dry?'#d9c6a0':colors[crop],1.3)+detail+(dry?path('M'+(x+w*.45)+' '+(y+12)+'l-4 12 6 8 -5 11m5-11 7 3','none',1.3,'#9b7955'):'')+'</g>';
}
function label(x,y,t,align='start'){return '<text x="'+x+'" y="'+y+'" text-anchor="'+align+'" fill="'+C.ink+'" font-family="Public Sans" font-size="15" font-weight="800" letter-spacing=".35" paint-order="stroke" stroke="#f0e7d2" stroke-width="4" stroke-linejoin="round">'+t+'</text>';}
function road(d,width=11){return path(d,'none',width+2,'#b9a98b')+path(d,'none',width,'#dfcfad');}
function markup(model={},prefix='map',previous=null){
 const v=mapState(model),old=previous?mapState(previous):null,changed=!!old&&v.year>old.year,cropList=v.fields===3?crops:['Frumento','Maggese'];
 const width=Number.isFinite(model.fertility)?Math.min(219,219*(model.hectares||12)/24):219;
 const fields=Array.from({length:v.fields},(_,i)=>field(22+i*(width/v.fields),240,width/v.fields-5,98,cropList[(i+v.year)%v.fields],v.dry)).join('');
 const trees=[[20,50,.95],[43,39,.8],[18,87,.75],[52,81,.64],[212,48,.85],[235,61,.7],[204,84,.72],[564,51,.9],[584,73,.65],[574,107,.7],[24,382,.7],[55,379,.65],[202,382,.7],[236,375,.7],[310,91,.65],[313,53,.65],[300,379,.62],[577,380,.7]].map(([x,y,s],i)=>tree(x,y,s,i%2)).join('');
 const civicSlots=v.townhall?[1,4]:[];
 const buildings=slots.slice(0,v.houses).map(([x,y],i)=>{if(civicSlots.includes(i))return '';const kind=i<v.workshops?'workshop':v.market&&i>=4?'urban':'rural',before=old&&(i<old.workshops?'workshop':old.market&&i>=4?'urban':'rural'),isNew=changed&&(i>=old.houses||kind!==before);const empty=i>=v.houses-v.abandoned;return '<g data-building="'+kind+'"'+(empty?' data-abandoned="true" opacity=".45"':'')+(isNew?' class="map-new-building"':'')+'>'+house(x,y,.88,kind,i)+(empty?path('M'+(x+2)+' '+(y-10)+'l14 10m0 -10l-14 10','none',2,'#843f3e'):'')+'</g>';}).join('');
 const outer=Array.from({length:v.outside},(_,i)=>{const [x,y]=outside[i];return '<g data-building-out="true">'+house(x-18,y-10,.62,'urban',i)+'</g>';}).join('');
 const cleared=Array.from({length:v.cleared},(_,i)=>'<g data-cleared="'+(i+1)+'">'+rect(22+i*112,354,104,30,i?'#e6d79f':'#dccb8e',1.2)+path('M'+(28+i*112)+' 362H'+(120+i*112)+'M'+(28+i*112)+' 370H'+(120+i*112)+'M'+(28+i*112)+' 378H'+(120+i*112),'none',1,'#b79a55')+'</g>').join('');
 const marketCount=v.market?(v.infrastructure?.built?.market>0?4:v.route==='fair'?3:1):0;
 const market=marketCount?'<g data-market="'+v.route+'">'+path('M365 108Q447 95 548 112L548 165Q456 174 365 162Z','#d7c6a6',1,'#b4a184')+Array.from({length:marketCount},(_,i)=>stall(386+i*47,140,.9,[C.roof,C.ochre,'#a16a52',C.green][i])).join('')+person(400,165,.85,C.roof)+person(466,165,.85,C.wood)+(v.route==='fair'?cart(546,175,.8):'')+'</g>':'';
 const tradeRoute=v.route==='fair'?'<g data-trade-route="fair">'+path('M548 184Q576 164 591 139','none',2.4,C.roof)+path('M582 143L592 138L591 149','none',2.4,C.roof)+label(575,127,'FIERA','middle')+'</g>':'';
 // Walls are an illustrative visual convention, not a historically inevitable stage.
 const wall=v.walls?'<g data-town-wall="true">'+path('M320 202V183H365M558 183H589V356H320V320M320 265V239','none',7,C.shade)+path('M320 202V183H365M558 183H589V356H320V320M320 265V239','none',2.3,C.ink)+[329,379,429,479,529,579].map(x=>rect(x-3,352,7,9,C.stone,1)).join('')+(model.gates?'<g data-gates="true">'+gateTower(320,205,.9)+gateTower(320,262,.9)+gateTower(589,190,.9)+gateTower(589,356,.9)+'</g>':'')+'</g>':'';
 const street=(v.settlement==='borough'||v.settlement==='town'||v.settlement==='city'||(!v.settlement&&v.market))?road('M322 263H583M322 314H583M375 196V352M480 196V352',6):road('M342 188Q364 207 372 247T406 282',6);
 const water='M270 -20C247 64 319 91 286 164S267 252 278 305S284 371 265 420';
 const bridge=v.bridgeClosed?'<g data-landmark="bridge" data-bridge="closed">'+path('M245 187H266M289 187H310','none',17,C.wood)+path('M245 187H266M289 187H310','none',11,'#c7a77a')+path('M265 179l4 14m18-14l-4 14','none',2,C.dark)+path('M269 202l16 16m0-16l-16 16','none',3,'#843f3e')+'</g>':'<g data-landmark="bridge" data-bridge="open">'+path('M245 187L310 187','none',19,C.wood)+path('M245 187L310 187','none',13,'#c7a77a')+Array.from({length:7},(_,i)=>path('M'+(249+i*9)+' 181V193','none',1,'#8e6d4d')).join('')+path('M245 179H310M245 195H310','none',1.5,C.ink)+'</g>';
 const shipment=v.sold>0&&v.market?'<g data-shipment="grain"'+(changed?' class="map-shipment"':'')+'>'+cart(345,194,.72)+'</g>':'';const production=v.goods>0?'<g data-production="tools">'+slots.slice(0,Math.min(v.workshops,v.goods)).map(([x,y])=>'<g'+(changed?' class="map-workshop-smoke"':'')+'>'+ellipse(x+25,y-33,3,2,'#b8ad99')+ellipse(x+29,y-39,4,2.4,'#c9bfb0')+'</g>').join('')+'</g>':'';
 const infra=v.infrastructure?Object.keys(v.infrastructure.built).map((id,i)=>'<g data-project="'+id+'" opacity="'+(v.infrastructure.built[id]===0?.45:1)+'">'+(id==='mill'?house(233,158,.68,'workshop')+ellipse(252,149,10,10,'none',C.wood,2):id==='granary'?granary(224,211,.62,v.stock):id==='housing'?house(343,360,.65,'urban')+house(380,360,.65,'urban'):id==='bridge'?path('M245 179H310M245 195H310','none',4,C.stone):id==='workshops'?house(335,149,.7,'workshop'):id==='market'?stall(519,142,1.1,C.green):'')+'</g>').join('')+(v.infrastructure.site?'<g data-construction="'+v.infrastructure.site.id+'">'+fence(320,371,60)+person(343,365,.9,C.wood)+'</g>':''):'';
 const civic=v.townhall?'<g data-townhall="true">'+townhall(438,238,.75)+'</g>':(v.settlement==='town'||v.settlement==='city')&&v.infrastructure?.built?.market>0?'<g data-civic-square="true">'+rect(420,191,55,26,'#d7c6a6',1)+person(433,205,.7,C.roof)+person(459,205,.7,C.wood)+'</g>':'';
 const tools=v.improved?'<g data-tools="improved">'+path('M143 211l16 -20m-7 -4l13 8m-14 -7l-4 6','none',2.1,C.ink)+path('M160 212l9 -15m-4 -1l9 5','none',1.8,C.wood)+'</g>':'';
 return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 400" role="img" aria-labelledby="'+prefix+'-title '+prefix+'-desc" preserveAspectRatio="xMidYMid meet"><title id="'+prefix+'-title">Il territorio del feudo</title><desc id="'+prefix+'-desc">'+v.fields+' campi, '+v.people+' abitanti, '+v.artisans+' artigiani, mercato '+(v.market?'attivo':'non ancora attivo')+', '+(v.route==='fair'?'collegamento alla fiera':v.route==='local'?'scambi locali':'nessuna rete commerciale organizzata')+(v.bridgeClosed?'. Ponte interrotto':'')+(v.dry?'. Campi colpiti dalla siccità':'')+(v.goods?'. '+v.goods+' utensili prodotti':'')+'. Le miniature sono schematiche.</desc>'+
 '<rect width="600" height="400" fill="#e9dfca"/>'+
 path('M0 0H600V72Q515 49 455 75T330 56Q185 13 0 108Z','#c9d6ad',0)+path('M0 105Q90 58 168 97T266 112L250 152Q126 134 0 167Z','#d7dcbc',0)+path('M0 349Q104 339 245 355L265 400H0Z','#d4dabc',0)+path('M320 75Q390 14 475 36T600 11V75Q511 72 478 81T320 112Z','#d0dab6',0)+
 path('M9 112Q62 93 98 105M13 120Q57 102 87 111M177 117Q207 109 240 120M14 356Q100 345 239 354M323 82Q364 59 398 62M498 85Q542 73 581 87','none',1.3,'#a6b08d')+
 path(water,'none',43,'#90aead')+path(water,'none',35,'#bdd0d4')+path('M272 9Q257 56 280 84M289 117Q288 142 279 156M274 221Q267 254 276 276M280 326Q284 354 272 382','none',1.5,'#e1e9e2')+
 road('M125 120Q129 159 175 185L245 187M310 187Q404 177 590 184',13)+road('M175 185Q149 205 138 235M173 185L201 201',7)+street+
 trees+bridge+
 '<g data-landmark="castle"'+(v.charter?' opacity=".8" data-charter="true"':'')+'>'+castle(82,121,.9)+'</g>'+(v.cathedral?'<g data-landmark="church" data-cathedral="true">'+cathedral(420,96,.8)+'</g>':'<g data-landmark="church">'+church(430,84,.86)+'</g>')+
 fence(22,231,width)+fields+fence(22,346,width)+
 '<g data-landmark="granary" data-stock-level="'+Math.min(3,Math.ceil(v.stock/12))+'">'+granary(181,205,.95,v.stock)+'</g>'+tools+
 cleared+outer+wall+buildings+market+tradeRoute+production+infra+civic+(v.raided?'<g data-raid="true">'+smoke(214,196,1)+smoke(560,246,.9)+'</g>':'')+
 person(76,223,.85,C.wood)+person(154,352,.85,C.roof)+(shipment|| (v.market?cart(332,194,.72):''))+
 label(83,142,'CASTELLO')+label(497,88,'CHIESA')+label(177,223,'GRANAIO')+label(23,229,'CAMPI')+
 (marketCount?label(365,104,v.route==='none'?'SCAMBI':'MERCATO'):'')+
 label(450,382,v.settlement?({manor:'FEUDO RURALE',village:'VILLAGGIO',borough:'BORGO',town:'CITTADINA',city:'CITTÀ'}[v.settlement]||'FEUDO RURALE'):v.workforceModel?(v.artisans?'VILLAGGIO DI MESTIERI':'VILLAGGIO'):(v.artisans?'BORGO ARTIGIANO':'VILLAGGIO'),'middle')+
 '</svg>';
}
function changes(model,previous){if(!previous||model.year<=previous.year)return [];const v=mapState(model),old=mapState(previous),out=[];if(v.fields!==old.fields)out.push('Nuova rotazione dei campi');if(v.bridgeClosed&&!old.bridgeClosed)out.push('Ponte interrotto');if(v.dry)out.push('Siccità nei campi');if(v.improved&&!old.improved)out.push('Attrezzi migliorati');if(v.artisans>old.artisans)out.push('+'+(v.artisans-old.artisans)+' artigiani');if(v.route!==old.route)out.push(v.route==='fair'?'Collegamento alla fiera':v.route==='local'?'Mercato locale':'Scambi occasionali');if(v.sold)out.push(v.sold+' sacchi venduti');if(v.goods)out.push(v.goods+' utensili venduti');return out;}
return {markup,mapState,changes};});
