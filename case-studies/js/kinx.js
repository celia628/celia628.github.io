(() => {
 'use strict';
 const figures=[...document.querySelectorAll('.source-figure')];
 document.querySelectorAll('[data-extra-style]').forEach(el=>{el.style.cssText+=';'+el.dataset.extraStyle;el.removeAttribute('data-extra-style')});
 // Reflow authored infographic columns without changing the geometry inside a diagram.
 function fitFigure(figure){const w=+figure.dataset.width,h=+figure.dataset.height,viewport=figure.querySelector('.figure-window');viewport.style.setProperty('--ratio',`${w} / ${h}`);figure.querySelector('.figma-board').style.transform=`scale(${viewport.clientWidth/w})`}
 const resize=new ResizeObserver(entries=>entries.forEach(e=>fitFigure(e.target)));figures.forEach(f=>{fitFigure(f);resize.observe(f)});
 const links=[...document.querySelectorAll('.chapter-nav a')],sections=[...document.querySelectorAll('.chapter')],progress=document.querySelector('.reading-progress');
 const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)');
 const motionItems=[...document.querySelectorAll('.chapter-heading,.source-figure,.studies-heading,.study-card,.transfer-heading,.transfer-card')].map(el=>({el,offset:0,stagger:el.classList.contains('study-card')?Number(el.style.getPropertyValue('--card-index'))*.055:0}));
 const hero=document.querySelector('.hero-art'),heroSection=document.querySelector('.case-hero');
 motionItems.forEach(({el})=>el.classList.add('scroll-motion'));
 const clamp=v=>Math.min(1,Math.max(0,v));
 function scrollMotion(){
  // Subtract the previous translation so the animation does not feed into its own position.
  const samples=motionItems.map(item=>({...item,top:item.el.getBoundingClientRect().top-item.offset}));
  samples.forEach((sample,i)=>{const p=reducedMotion.matches?1:clamp((innerHeight*.94-sample.top)/(innerHeight*.56)-sample.stagger);const offset=(1-p)*26;
   sample.el.style.setProperty('--reveal-y',offset.toFixed(2)+'px');sample.el.style.setProperty('--reveal-opacity',(.7+.3*p).toFixed(3));
   sample.el.style.setProperty('--image-drift',((1-p)*10).toFixed(2)+'px');motionItems[i].offset=reducedMotion.matches?0:offset;
  });
  const p=reducedMotion.matches?0:clamp(-heroSection.getBoundingClientRect().top/heroSection.offsetHeight);
  hero.style.setProperty('--hero-drift',(p*28).toFixed(2)+'px');hero.style.setProperty('--hero-angle',(p*1.5).toFixed(2)+'deg');
 }
 let queued=false;
 function track(){const y=window.scrollY,total=document.documentElement.scrollHeight-innerHeight;progress.style.transform=`scaleX(${total>0?Math.min(1,y/total):0})`;let current=sections[0];for(const section of sections)if(section.getBoundingClientRect().top<190)current=section;for(const link of links){if(link.hash==='#'+current.id)link.setAttribute('aria-current','true');else link.removeAttribute('aria-current')}scrollMotion();queued=false}
 addEventListener('scroll',()=>{if(!queued){queued=true;requestAnimationFrame(track)}},{passive:true});addEventListener('resize',track);track();
 reducedMotion.addEventListener('change',()=>{motionItems.forEach(item=>{item.offset=0;item.el.style.setProperty('--reveal-y','0px')});track()});
 const dialog=document.querySelector('#figure-dialog'),stage=dialog.querySelector('.dialog-stage'),scroll=dialog.querySelector('.dialog-scroll'),label=document.querySelector('#zoom-label');let board,width,height,zoom=1,opener;
 function setZoom(value){zoom=Math.max(.25,Math.min(3,value));stage.style.width=width*zoom+'px';stage.style.height=height*zoom+'px';board.style.transform=`scale(${zoom})`;label.textContent=Math.round(zoom*100)+'%';document.querySelector('#zoom-out').disabled=zoom<=.25;document.querySelector('#zoom-in').disabled=zoom>=3}
 function fit(){setZoom(Math.min((scroll.clientWidth-48)/width,(scroll.clientHeight-48)/height));scroll.scrollTo(0,0)}
 function openDetail(content,title,w,h,trigger,imageOnly=false){opener=trigger;width=w;height=h;board=content;stage.replaceChildren(board);document.querySelector('#dialog-title').textContent=title;dialog.showModal();if(imageOnly)fit();else setZoom(Math.max(1,Math.min(1.8,(scroll.clientWidth-48)/width)));scroll.scrollTo(0,0);document.querySelector('#close-dialog').focus()}
 figures.forEach(figure=>figure.querySelector('.expand-figure').addEventListener('click',e=>openDetail(figure.querySelector('.figma-board').cloneNode(true),figure.querySelector('figcaption span').textContent,+figure.dataset.width,+figure.dataset.height,e.currentTarget)));
 document.querySelectorAll('.study-image').forEach(button=>button.addEventListener('click',async()=>{const source=button.querySelector('img');try{await source.decode()}catch{return}const image=source.cloneNode();image.className='zoom-image';image.style.width=source.naturalWidth+'px';image.style.height=source.naturalHeight+'px';openDetail(image,button.dataset.imageTitle,source.naturalWidth,source.naturalHeight,button,true)}));
 document.querySelector('#zoom-in').onclick=()=>setZoom(zoom+.25);document.querySelector('#zoom-out').onclick=()=>setZoom(zoom-.25);document.querySelector('#zoom-fit').onclick=fit;document.querySelector('#close-dialog').onclick=()=>dialog.close();
 dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close()}});
 dialog.addEventListener('close',()=>{stage.replaceChildren();opener?.focus({preventScroll:true})});
})();
