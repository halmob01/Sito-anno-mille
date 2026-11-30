/* Feudo II — map renderer. Tree and field stripe primitives copied from Feudo I's SVG prologue.
 * All other shapes adapt its outlined houses, towers, tiled fields and terrain to the economic state.
 * No DOM dependency; no historical population/area scale. */
(function(root,factory){const api=factory();if(typeof module==='object')module.exports=api;else root.FeudoMap=api;})(globalThis,function(){
'use strict';
const PI_INK='#172d3b', PI_WOOD='#7a5b45', PI_GRAIN='#d9a93a', RED='#146b78', STONE='#efe9e3', ROAD='#e0cfae', WATER='#bdd0d4';
function pTree(x, y) { return `<rect x="${x - 3}" y="${y}" width="6" height="20" fill="${PI_WOOD}" stroke="${PI_INK}" stroke-width="2"/><circle cx="${x}" cy="${y - 6}" r="19" fill="#a9b48a" stroke="${PI_INK}" stroke-width="2.5"/>`; }
function pStripes(x, y, w, h, n) { let s = ''; for (let i = 0; i < n; i++) s += `<line x1="${x + 4}" y1="${y + 8 + i * (h - 12) / (n - 1)}" x2="${x + w - 4}" y2="${y + 8 + i * (h - 12) / (n - 1)}" stroke="${PI_GRAIN}" stroke-width="2"/>`; return s; }
const rect=(x,y,w,h,fill,sw=1.5)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${PI_INK}" stroke-width="${sw}"/>`;
const g=(x,y,s,body)=>`<g transform="translate(${x} ${y}) scale(${s})">${body}</g>`;
const roof=(x,y,w,h,col=RED)=>`<path d="M${x-4} ${y}l${w/2+4} ${-h} ${w/2+4} ${h}Z" fill="${col}" stroke="${PI_INK}" stroke-width="2" stroke-linejoin="round"/>`;
const house=(x,y,s=1,col=RED)=>g(x,y,s,rect(0,0,24,17,'#fff')+roof(0,0,24,12,col)+rect(10,8,5,9,PI_INK,0)+rect(3,5,4,4,WATER,.7));
const tower=(x,y)=>g(x,y,1,rect(0,0,18,35,STONE,2)+[0,7,14].map(i=>rect(i,-5,4,7,STONE,1)).join('')+rect(7,8,4,8,PI_INK,0));
const person=(x,y,c)=>g(x,y,1,`<path d="M-2 0L-3 5M2 0L3 5" stroke="${PI_INK}" stroke-width="1.5" stroke-linecap="round"/>`+rect(-3,-8,6,8,c,1)+`<circle cy="-11" r="2.8" fill="#e9c7a6" stroke="${PI_INK}" stroke-width="1"/>`);
const stall=(x,y,c)=>g(x,y,1,`<path d="M0 0V17M19 0V17" stroke="${PI_INK}" stroke-width="2"/>`+rect(0,0,19,7,c,1.3)+rect(1,12,17,5,'#d7c299',1));
const church=(x,y)=>g(x,y,1,rect(0,0,32,25,'#fff',2)+roof(0,0,32,17)+rect(12,13,8,12,PI_INK,0)+rect(34,-14,12,39,STONE,1.6)+roof(34,-14,12,10)+`<path d="M16 -17v-10m-5 5h10" stroke="${PI_INK}" stroke-width="2"/>`);
const castle=()=>g(110,69,1,rect(0,0,69,38,STONE,2.4)+tower(-6,-9)+tower(57,-9)+tower(26,-29)+`<path d="M27 38V28a8 8 0 0 1 16 0v10Z" fill="${PI_INK}"/><path d="M35 -34v-25l21 8-21 7" fill="${RED}" stroke="${PI_INK}" stroke-width="2"/>`);
const crops=['Frumento','Legumi','Maggese'];
function mapState(model={}){
 const num=(v,d=0)=>Number.isFinite(v)?Math.max(0,v):d;
 const people=num(model.people,40),artisans=num(model.artisans),market=!!model.market;
 const fields=model.fields===3?3:2,year=Math.floor(num(model.year)),town=Math.min(100,10+artisans*12+Math.max(0,people-40)*2);
 const houses=Math.min(15,Math.max(4,4+Math.floor(Math.max(0,people-40)/2)+artisans*2));
 return {people,artisans,market,fields,year,town,houses,stock:num(model.stock),coins:num(model.coins),walls:town>=45,church:true};
}
function field(x,y,w,h,crop){
 const colors={Frumento:'#f6e7b8',Legumi:'#eef1d8',Maggese:'#d8cbb1'};
 return rect(x,y,w,h,colors[crop],1.3)+(crop==='Frumento'?pStripes(x,y,w,h,5):crop==='Legumi'?Array.from({length:5},(_,i)=>`<path d="M${x+8} ${y+8+i*(h-16)/4}h${w-16}" stroke="#8da36c" stroke-width="2"/>`).join(''):'');
}
function markup(model={},prefix='map'){
 const v=mapState(model), positions=[[264,164],[303,164],[342,164],[381,164],[264,207],[303,207],[342,207],[381,207],[264,250],[303,250],[342,250],[381,250],[420,164],[420,207],[420,250]];
 const cropList=v.fields===3?crops:['Frumento','Maggese'];
 const fields=Array.from({length:v.fields},(_,i)=>field(19+i*(160/v.fields),181,160/v.fields-5,83,cropList[(i+v.year)%v.fields])).join('');
 const buildings=positions.slice(0,v.houses).map(([x,y],i)=>house(x,y,.95,i<v.artisans?'#b88747':RED)+(i<v.artisans?rect(x+5,y+5,9,5,'#d9a93a',.8):'')).join('');
 const market=v.market?'<rect x="276" y="102" width="124" height="43" rx="5" fill="#d9c6a5" stroke="#9c8b70" stroke-dasharray="3 2"/>'+stall(286,106,RED)+stall(322,106,'#d9a93a')+stall(360,106,'#a9b48a')+person(310,135,RED)+person(348,135,'#7a5b45'):'';
 const trees=[[20,29],[50,41],[15,80],[450,35],[426,61],[460,83],[40,283],[78,286],[452,282]].map(([x,y])=>pTree(x,y)).join('');
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 320" role="img" aria-labelledby="${prefix}-title ${prefix}-desc" preserveAspectRatio="xMidYMid meet"><title id="${prefix}-title">Il territorio del feudo</title><desc id="${prefix}-desc">${v.fields} campi, ${v.people} abitanti, ${v.artisans} artigiani, mercato ${v.market?'attivo':'non ancora attivo'}.</desc>
 <rect width="480" height="320" fill="#e9dfca"/><path d="M0 0H480V82Q360 45 235 74T0 92Z" fill="#d2dfbd"/><path d="M0 135Q106 146 181 119T264 126Q220 187 228 320" fill="none" stroke="#92b3bb" stroke-width="33"/><path d="M0 135Q106 146 181 119T264 126Q220 187 228 320" fill="none" stroke="${WATER}" stroke-width="26"/>
 <path d="M143 111L154 148L204 148L255 141L478 141M254 141L254 280L459 280" stroke="${ROAD}" stroke-width="13" stroke-linejoin="round" fill="none"/>
 <path d="M202 148l45 -7" stroke="${PI_WOOD}" stroke-width="13"/><path d="M202 148l45 -7" stroke="#d6b98c" stroke-width="8"/>
 <path d="M5 102Q50 95 94 104M12 108Q55 101 90 110M390 89Q435 82 474 90M18 275H176" fill="none" stroke="#b3b995" stroke-width="1.5" stroke-dasharray="4 4"/>${trees}${fields}${castle()}${church(300,60)}${v.market?'<path d="M254 185H459M254 228H459M294 147V279M334 147V279M374 147V279M414 147V279" fill="none" stroke="#d6b98c" stroke-width="5"/>':''}
 ${v.walls?'<rect x="248" y="146" width="211" height="135" rx="8" fill="none" stroke="#172d3b" stroke-width="5" stroke-dasharray="14 3"/>':''}
 ${buildings}${market}${person(91,171,'#7a5b45')}${person(139,274,RED)}
 <g fill="${PI_INK}" font-family="Public Sans" font-size="12" font-weight="800" paint-order="stroke" stroke="#e9dfca" stroke-width="3" stroke-linejoin="round"><text x="19" y="174">CAMPI</text><text x="103" y="123">CASTELLO</text><text x="274" y="101">CHIESA</text><text x="267" y="302">${v.artisans?'BORGO ARTIGIANO':'VILLAGGIO'}</text>${v.market?'<text x="286" y="98">MERCATO</text>':''}</g></svg>`;
}
return {markup,mapState};});