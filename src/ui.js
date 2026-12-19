export const $=id=>document.getElementById(id)
export const btn=(label,action,on=false,title='')=>`<button data-go="${action}" class="${on?'active':''}" title="${title||label.replace(/<[^>]+>/g,'')}">${label}</button>`
export const select=(id,options,val,label=id)=>`<select aria-label="${label}" data-key="${id}">${options.map(o=>`<option ${o===val?'selected':''}>${o}</option>`).join('')}</select>`
export const field=(key,label,val,min,max,step=1,unit='cm')=>`<label class="field">${label}<input type="number" aria-label="${label}" data-key="${key}" value="${+val.toFixed(4)}" min="${min}" max="${max}" step="${step}"><small>${unit}</small></label><input type="range" aria-label="${label} slider" min="${min}" max="${max}" value="${val}" step="${step}" data-key="${key}">`
let timer
export function say(message){
 $('status').textContent=message;clearTimeout(timer);timer=setTimeout(()=>$('status').textContent='',5200)
}
export function modal(title,content){
 $('dialog').innerHTML=`<div class="bar"><h2>${title}</h2>${btn('×','close',false,'Close')}</div>${content}`
 $('dialog').showModal()
}
export function save(blob,name){
 const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download='Lumina-'+name;a.click()
 setTimeout(()=>URL.revokeObjectURL(a.href),2000)
}
export function exportSVG(svg,png){
 const blob=new Blob([svg.outerHTML],{type:'image/svg+xml;charset=utf-8'})
 if(!png)return save(blob,'diagram.svg')
 const im=new Image(),url=URL.createObjectURL(blob)
 im.onload=()=>{
  const canvas=document.createElement('canvas');canvas.width=svg.clientWidth*2;canvas.height=svg.clientHeight*2
  canvas.getContext('2d').drawImage(im,0,0,canvas.width,canvas.height)
  canvas.toBlob(b=>save(b,'diagram.png'));URL.revokeObjectURL(url)
 }
 im.src=url
}
