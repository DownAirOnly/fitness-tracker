// Public-domain USDA facts only, with original FoodData Central identifiers.
// Catalog is read-only and separate from the personal notebook.
let foods=null,pending=null;
const norm=s=>String(s||'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>String(Math.round(n*10)/10);
export function loadReferenceFoods(){
 if(foods)return Promise.resolve(foods);
 if(!pending)pending=fetch(new URL('./usda-reference-foods.json?v=155',import.meta.url)).then(r=>{
  if(!r.ok)throw Error('Reference database unavailable.');return r.json();
 }).then(data=>{
  if(!Array.isArray(data.rows)||data.rows.length<7000)throw Error('Reference database incomplete.');
  foods=data.rows.filter(r=>Array.isArray(r)&&r.length===4&&typeof r[1]==='string'&&Number.isFinite(r[2])&&Number.isFinite(r[3])&&r[2]>=0&&r[3]>=0)
   .map(([id,name,calories,protein])=>({id:String(id),name,calories,protein,words:norm(name).split(' '),normalized:norm(name)}));
  return foods;
 }).catch(e=>{pending=null;throw e;});
 return pending;
}
export function searchReferenceFoods(rows,query,limit=12){
 const q=norm(query);if(q.length<2)return [];
 const terms=q.split(' ');
 return rows.filter(f=>terms.every(t=>f.words.some(w=>w.startsWith(t))))
 .map(f=>({f,score:(f.normalized===q?1000:f.normalized.startsWith(q+' ')?300:f.normalized.includes(q)?150:0)
 +terms.reduce((sum,t)=>sum+(f.words.includes(t)?10:0),0)-f.words.length}))
 .sort((a,b)=>b.score-a.score||a.f.name.localeCompare(b.f.name)).slice(0,limit).map(x=>x.f);
}
export function referencePortion(food,grams){
 if(!Number.isFinite(grams)||grams<=0||grams>100000)throw Error('Enter a positive weight up to 100,000 g.');
 const suffix=' ('+grams+' g)';
 return {name:food.name.slice(0,100-suffix.length).trimEnd()+suffix,calories:Math.round(food.calories*grams/10)/10,protein:Math.round(food.protein*grams/10)/10,quantity:1,grams};
}
export const referenceFoodMarkup=()=>'<button type="button" class="outline reference-food-toggle" data-action="reference-food-open">Search USDA reference foods</button>'+
 '<section class="reference-food-panel" data-reference-panel hidden><label class="field"><span>Search USDA foods · per 100 g</span><input type="search" data-reference-search autocomplete="off" placeholder="e.g. chicken breast roasted"></label><p class="reference-food-status" data-reference-status role="status">Loading reference foods…</p><div class="reference-food-results" data-reference-results></div><div data-reference-portion hidden></div><p class="hint">Source: USDA FoodData Central, SR Legacy (2018). Values per 100 g edible portion. Choose raw or cooked to match the food you weighed.</p></section>'+
 '<p class="hint" data-reference-note hidden></p>';
const selected=new WeakMap();
function renderSearch(panel,rows){
 const input=panel.querySelector('[data-reference-search]'),status=panel.querySelector('[data-reference-status]'),results=panel.querySelector('[data-reference-results]');
 if(!panel.isConnected||panel.hidden)return;
 const q=input.value,found=searchReferenceFoods(rows,q);
 status.textContent=norm(q).length<2?rows.length.toLocaleString()+' USDA foods available. Type a food name.':found.length?'Choose a match:':'No reference foods match.';
 results.innerHTML=found.map(f=>'<button type="button" class="food-match" data-action="reference-food-select" data-id="'+esc(f.id)+'"><span><strong>'+esc(f.name)+'</strong><small>'+fmt(f.calories)+' kcal · '+fmt(f.protein)+' g protein / 100 g</small></span><b>Use</b></button>').join('');
}
export async function openReferenceSearch(form){
 const panel=form.querySelector('[data-reference-panel]');if(!panel)return;
 panel.hidden=!panel.hidden;
 if(panel.hidden)return;
 const input=panel.querySelector('[data-reference-search]');
 if(!input.value)input.value=form.elements.name.value;
 const status=panel.querySelector('[data-reference-status]');
 status.textContent='Loading USDA reference foods…';
 try{const rows=await loadReferenceFoods();renderSearch(panel,rows);}
 catch(error){if(panel.isConnected)status.textContent='Could not load reference foods. Reopen search when online.';}
}
export function handleReferenceInput(field){
 if(field.matches('[data-reference-search]')){
  const panel=field.closest('[data-reference-panel]');
  if(!panel)return false;
  selected.delete(panel);panel.querySelector('[data-reference-portion]').hidden=true;
  if(foods)renderSearch(panel,foods);
  return true;
 }
 if(field.matches('[data-reference-grams]')){
  const panel=field.closest('[data-reference-panel]');if(panel)refreshPortion(panel);
  return true;
 }
 return false;
}
function refreshPortion(panel){
 const food=selected.get(panel),field=panel.querySelector('[data-reference-grams]'),preview=panel.querySelector('[data-reference-preview]'),apply=panel.querySelector('[data-action="reference-food-apply"]');
 if(!food||!field||!preview||!apply)return;
 try{const p=referencePortion(food,Number(field.value));preview.textContent=fmt(p.calories)+' kcal · '+fmt(p.protein)+' g protein';apply.disabled=false;}
 catch{preview.textContent='Enter a valid weight in grams.';apply.disabled=true;}
}
export function selectReferenceFood(form,id){
 const panel=form.querySelector('[data-reference-panel]'),food=foods?.find(f=>f.id===id);
 if(!panel||!food)return;
 selected.set(panel,food);
 const portion=panel.querySelector('[data-reference-portion]');portion.hidden=false;
 portion.innerHTML='<div class="reference-food-selection"><strong>'+esc(food.name)+'</strong><small>'+fmt(food.calories)+' kcal · '+fmt(food.protein)+' g protein per 100 g</small><label class="field"><span>Weight (g)</span><input type="number" inputmode="decimal" min="0.1" max="100000" step="0.1" value="100" data-reference-grams></label><strong data-reference-preview></strong><button type="button" class="primary" data-action="reference-food-apply">Use this portion</button><a href="https://fdc.nal.usda.gov/food-details/'+encodeURIComponent(food.id)+'/nutrients" target="_blank" rel="noopener noreferrer">USDA food record</a></div>';
 refreshPortion(panel);
 portion.scrollIntoView({block:'nearest',behavior:'smooth'});
}
export function applyReferenceFood(form){
 const panel=form.querySelector('[data-reference-panel]'),food=panel&&selected.get(panel);
 if(!food)return null;
 const p=referencePortion(food,Number(panel.querySelector('[data-reference-grams]').value));
 panel.hidden=true;
 const note=form.querySelector('[data-reference-note]');
 if(note){note.hidden=false;note.textContent='USDA reference · '+p.grams+' g edible portion · review before saving.';}
 return p;
}
