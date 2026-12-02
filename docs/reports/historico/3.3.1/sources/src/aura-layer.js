(function(root){
  'use strict';
  // A visual-only layer escapes the lanes' vertical scroll clipping. The lanes
  // still own all input, horizontal scrolling and card hit testing.
  function create(){
    if(!root.requestAnimationFrame||!document.createElement)return null;
    const layer=document.createElement('div');layer.className='table-aura-layer';layer.setAttribute('aria-hidden','true');document.body.appendChild(layer);
    const nodes=new Map();let frame=0,until=0,dirty=true;
    function sync(){
      frame=0;
      if(document.hidden){layer.hidden=true;return;}
      layer.hidden=false;
      const found=new Set(),layouts=[],clips=new Map();
      for(const card of document.querySelectorAll('.card-row .animal-card,.hand-cards .animal-card')){
        const source=card.querySelector('.skill-auras'),lane=card.closest('.card-row,.hand-cards');
        if(!source||!source.children.length||!lane)continue;
        const r=card.getBoundingClientRect();if(!clips.has(lane))clips.set(lane,lane.getBoundingClientRect());const clip=clips.get(lane);
        if(!r.width||!r.height||r.right<=clip.left||r.left>=clip.right||r.bottom<=0||r.top>=root.innerHeight||card.classList.contains('drag-source')||card.classList.contains('striking-origin')){card.classList.remove('has-floating-aura');continue;}
        const key=lane.id+':'+card.dataset.uid,style=root.getComputedStyle(card),w=card.offsetWidth,h=card.offsetHeight;
        let left=r.left,top=r.top;
        // Preserve the whole card's transform during landing/hover, including rotation.
        if(style.transform!=='none'&&root.DOMMatrixReadOnly){
          const m=new root.DOMMatrixReadOnly(style.transform),origin=style.transformOrigin.split(' ').map(parseFloat),ox=origin[0]||0,oy=origin[1]||0;
          const corners=[[0,0],[w,0],[0,h],[w,h]].map(([x,y])=>({x:m.a*(x-ox)+m.c*(y-oy)+m.e+ox,y:m.b*(x-ox)+m.d*(y-oy)+m.f+oy}));
          left-=Math.min(...corners.map(p=>p.x));top-=Math.min(...corners.map(p=>p.y));
        }
        found.add(key);layouts.push({key,card,source,left,top,w,h,transform:style.transform,origin:style.transformOrigin,opacity:style.opacity,clipLeft:r.left<clip.left?clip.left-r.left:-80,clipRight:r.right>clip.right?r.right-clip.right:-80});
      }
      for(const [key,item] of nodes)if(!found.has(key)){item.card.classList.remove('has-floating-aura');item.el.remove();nodes.delete(key);}
      for(const p of layouts){
        let item=nodes.get(p.key);
        if(!item){const el=document.createElement('div');el.className='floating-card-aura';el.dataset.auraFor=p.card.dataset.uid;layer.appendChild(el);item={el,card:p.card,markup:''};nodes.set(p.key,item);}
        item.card=p.card;
        if(dirty||item.source!==p.source){const markup=p.source.innerHTML;if(item.markup!==markup){item.el.innerHTML='<span class="skill-auras">'+markup+'</span>';item.markup=markup;}item.source=p.source;}
        p.card.classList.add('has-floating-aura');
        const style={left:p.left+'px',top:p.top+'px',width:p.w+'px',height:p.h+'px',transform:p.transform,transformOrigin:p.origin,opacity:p.opacity,clipPath:`inset(-100px ${p.clipRight}px -100px ${p.clipLeft}px)`};
        for(const [key,value]of Object.entries(style))if(item.el.style[key]!==value)item.el.style[key]=value;
      }
      dirty=false;
      if(performance.now()<until)frame=root.requestAnimationFrame(sync);
    }
    function schedule(ms=0){until=Math.max(until,performance.now()+ms);if(!frame)frame=root.requestAnimationFrame(sync);}
    function refresh(ms=0){dirty=true;schedule(ms);}
    document.addEventListener('scroll',()=>schedule(),true);
    // Only card boundaries can start a hover transform. Nested spans and unrelated
    // controls must not restart a half-second scan of every aura on the table.
    for(const type of ['pointerover','pointerout','focusin','focusout'])document.addEventListener(type,event=>{const card=event.target.closest?.('.animal-card');if(card&&!card.contains(event.relatedTarget))schedule(220);},true);
    document.addEventListener('visibilitychange',()=>refresh());root.addEventListener('resize',()=>refresh());
    refresh();return {refresh};
  }
  root.FaunaAuraLayer={create};
})(window);
