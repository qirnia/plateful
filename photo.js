// Shared by ai.js (Claude) and gem.js (Gemini).
export const fail=(code,text)=>Object.assign(new Error(code),{code,text});
// Shrinks the photo. Redrawing it also drops hidden details such as where it was taken.
export async function shrink(file){
  const url=URL.createObjectURL(file),img=new Image;
  try{img.src=url;await img.decode();const k=Math.min(1,1280/Math.max(img.naturalWidth,img.naturalHeight)),c=document.createElement('canvas');
    c.width=Math.max(1,Math.round(img.naturalWidth*k));c.height=Math.max(1,Math.round(img.naturalHeight*k));const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(img,0,0,c.width,c.height);
    return c.toDataURL('image/jpeg',.85).split(',')[1]}
  catch(e){throw fail('image_rejected','')}finally{URL.revokeObjectURL(url)}
}
const s={type:'string'},n={type:'number'},obj=p=>({type:'object',properties:p,required:Object.keys(p),additionalProperties:false});
export const MEAL=obj({name:s,items:{type:'array',items:obj({name:s,portion:s,kcal:n,kcal_low:n,kcal_high:n,protein:n,carbs:n,fat:n})},question:s,warning:s});
