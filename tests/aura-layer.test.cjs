const test=require('node:test'),assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
function fixture(){
  const classes=()=>{const s=new Set();return {add:(...a)=>a.forEach(x=>s.add(x)),remove:(...a)=>a.forEach(x=>s.delete(x)),contains:x=>s.has(x)};};
  const element=()=>({children:[],dataset:{},style:{},classList:classes(),innerHTML:'',setAttribute(){},appendChild(el){this.children.push(el);el.remove=()=>{this.children=this.children.filter(c=>c!==el);};}});
  const body=element(),source={children:[{}],innerHTML:'<svg data-aura="shield"></svg>'};
  const lane={id:'board',getBoundingClientRect:()=>({left:50,right:350,top:200,bottom:340})};
  const card=Object.assign(element(),{dataset:{uid:'ant'},offsetWidth:100,offsetHeight:140,querySelector:()=>source,closest:()=>lane,getBoundingClientRect:()=>({left:100,right:200,top:200,bottom:340,width:100,height:140})});
  let cards=[card],pending=null,clock=0;
  const listeners={};let scans=0;
  const document={body,hidden:false,createElement:element,querySelectorAll:()=>{scans++;return cards;},addEventListener(type,fn){listeners[type]=fn;}};
  const window={innerHeight:800,requestAnimationFrame(fn){pending=fn;return 1;},getComputedStyle:()=>({transform:'none',transformOrigin:'50px 70px',opacity:'1'}),addEventListener(){}};
  vm.runInNewContext(fs.readFileSync(require.resolve('../src/aura-layer.js'),'utf8'),{window,document,performance:{now:()=>clock}});
  const api=window.FaunaAuraLayer.create(),tick=()=>{clock+=1000;const f=pending;pending=null;f?.();};
  return {api,tick,body,source,card,document,listeners,scans:()=>scans,hasFrame:()=>!!pending,setCards:c=>{cards=c;}};
}
test('floating auras escape vertical clipping, update combat skills and remove stale copies',()=>{
  const f=fixture();f.tick();const layer=f.body.children[0],aura=layer.children[0];
  assert.equal(aura.style.top,'200px');assert.equal(aura.style.clipPath,'inset(-100px -80px -100px -80px)');assert.ok(f.card.classList.contains('has-floating-aura'));
  f.source.innerHTML='<svg data-aura="poisonous"></svg>';f.api.refresh();f.tick();
  assert.equal(layer.children[0],aura);assert.ok(aura.innerHTML.includes('poisonous'));assert.ok(!aura.innerHTML.includes('shield'));
  f.setCards([]);f.api.refresh();f.tick();assert.equal(layer.children.length,0);assert.ok(!f.card.classList.contains('has-floating-aura'));
});
test('idle table and nested pointer events do not continually rescan card geometry',()=>{
  const f=fixture();f.tick();assert.equal(f.scans(),1);assert.equal(f.hasFrame(),false);
  for(let i=0;i<100;i++)f.listeners.pointerover({target:{closest:()=>null}});
  const child={};f.card.contains=x=>x===child;
  for(let i=0;i<100;i++)f.listeners.pointerover({target:{closest:()=>f.card},relatedTarget:child});
  assert.equal(f.hasFrame(),false);assert.equal(f.scans(),1);
  f.listeners.pointerover({target:{closest:()=>f.card},relatedTarget:null});assert.equal(f.hasFrame(),true);f.tick();assert.equal(f.scans(),2);
  f.listeners.scroll();f.listeners.scroll();f.tick();assert.equal(f.scans(),3);assert.equal(f.hasFrame(),false);
});
test('dragging and striking transfer the aura to the moving card, then restore it',()=>{
  for(const kind of ['drag-source','striking-origin']){
    const f=fixture();f.tick();f.card.classList.add(kind);f.api.refresh();f.tick();assert.equal(f.body.children[0].children.length,0);
    f.card.classList.remove(kind);f.api.refresh();f.tick();assert.equal(f.body.children[0].children.length,1);
  }
});
test('horizontal scrolling hides offscreen auras and clips a partially visible card',()=>{
  const f=fixture();f.card.getBoundingClientRect=()=>({left:25,right:125,top:200,bottom:340,width:100,height:140});f.tick();
  assert.equal(f.body.children[0].children[0].style.clipPath,'inset(-100px -80px -100px 25px)');
  f.card.getBoundingClientRect=()=>({left:-100,right:0,top:200,bottom:340,width:100,height:140});f.api.refresh();f.tick();assert.equal(f.body.children[0].children.length,0);
});
