// Preserve the V1 case content and interactions; adapt only its navigation to the desk.
const header=document.querySelector('body>header'),row=header.firstElementChild;
const oldIdentity=row.firstElementChild,back=oldIdentity.querySelector('button'),name=oldIdentity.lastElementChild;
const nav=row.querySelector('nav'),controls=row.lastElementChild;
const isVillage=location.pathname.endsWith('/village.html');
back.removeAttribute('onclick');back.title='Back';back.innerHTML='← Back';
back.addEventListener('click',()=>{if(parent!==window)parent.postMessage({type:'case-back'},location.origin);else location.href='/projects'});
const category=document.createElement('span');category.className='legacy-category';category.textContent=isVillage?'用户研究':'城市更新与文化策略';
const titleRow=document.createElement('div');titleRow.className='legacy-title-row';titleRow.append(back,name,category);
const navRow=document.createElement('div');navRow.className='legacy-nav-row';navRow.append(nav,controls);
header.replaceChildren(titleRow,navRow);header.classList.add('legacy-header');if(!isVillage)header.classList.add('legacy-header--dark');
new ResizeObserver(()=>document.documentElement.style.setProperty('--reader-header',header.getBoundingClientRect().height+'px')).observe(header);
