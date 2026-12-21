import {RELEASE_HISTORY} from './release-history.js?v=155.5';
import {referenceFoodMarkup,openReferenceSearch,handleReferenceInput,selectReferenceFood,applyReferenceFood} from './reference-foods.js?v=155';
import {createFoodScanner} from './food-scan-ui.js?v=154.8.3';
import {normalizeServing,servingLabel} from './food-portion-model.js?v=151';
import {createCookingUI} from './cooking-ui.js?v=152';
import {createRoutineImportUI} from './routine-import-ui.js?v=151';
import {exportRoutineCSV} from './routine-import-model.js?v=151';
import {PALETTES,SKINS,normalizeAppearance,appearancePalette} from './appearance-model.js?v=151';
import {calendarMonthMarkup,calendarShiftMonth} from './calendar-ui.js?v=151';
import {checkInReading,stepCheckInValue} from './weight-checkin-model.js?v=151';
import {load,save,id,localDate,trackingDate,foodTrackingDate,foodCalendarDate,foodEntriesNewestFirst,stepFoodDateTime,niceDate,bmi,dailyTotals,weeklyWeights,shouldPrompt,parseFoodCSV,parseCSV,normalizeData,encodeData,templateExercises,round,emptyData,weekDays,startOfWeek,endOfWeek,convertNotebookWeightUnit,resetFinanceData} from './data.js?v=154.3';

import {muscleGuideMarkup,muscleMiniMarkup,muscleRecoveryMarkup,muscleExercisePairMarkup,exerciseMuscleProfile,muscleGroupDetailsMarkup,muscleGroupLabel,muscleSetLevelsMarkup,routinePlannedMusclesMarkup,muscleRegionLabels} from './muscle-map.js?v=151';
import {completedMuscleSets,plannedMuscleSets} from './muscle-load.js?v=151';
import {prepareImport,prepareBankImport,prepareSavedBankReview,prepareRuleReview,importSections} from './import-model.js?v=154';
import {bankChoose,bankReceiptCandidates} from './bank-reconcile.js?v=151';
import {paycheckWindows,combinePaycheckPeriods,paycheckWhatIf} from './paycheck-model.js?v=151';
import {financeEnrichmentCSV,inferBofaStatementLabel,financeReviewFlags} from './bank-import.js?v=151';
import {classificationRuleProposals,normalizeClassificationRules} from './classification-model.js?v=151';
import {financeInsightPeriods,summarizeFinanceInsights} from './finance-insights-model.js?v=151';
import {ACCOUNT_SECTIONS,SECTION_KEYS,exportSection,applySection} from './account-sections.js?v=154.3';
import {availableMonths,exportMonth} from './account-monthly.js?v=154.3';
import {normalizeBudgetPlan,budgetForecast,budgetOccurrences,budgetMonthSpending,forecastPurchase} from './budget-model.js?v=151';
import {financeOverviewSnapshot} from './finance-overview-model.js?v=151';
import {nextBuddySetDraft,canUndoBuddyTransition} from './buddy-set-model.js?v=151';
import {latestTopSetComparison} from './lifting-progression-model.js?v=153';
import {progressIntelligenceHTML} from './progress-intelligence-ui.js?v=154.2';
import {FINANCE_CATEGORIES,FINANCE_KINDS,parseFinanceAmount,formatFinanceAmount} from './finance-model.js?v=151';
import {createDemoData,DEMO_LAST_DATE} from './demo-mode.js?v=154';
import {hasRecords,hasDeviceMigrationContent,planDeviceMigration,encodeState,accountSectionUsage,MAX_CLOUD_BYTES} from './cloud-model.js?v=154.4';
import {readCloudConfirmed,writeCloudConfirmed,readCloudRecovery,writeCloudRecovery,clearCloudRecovery,clearCloudLocal,sameCloudData,requestStorageProtection} from './durability.js?v=154.3';
const OFFLINE_WORKSPACE_KEY='everyday-offline-workspace-v1';
const DEMO_WORKSPACE_KEY='everyday-demo-workspace-v1';
function readDemoWorkspace(){
 try{const saved=localStorage.getItem(DEMO_WORKSPACE_KEY);if(!saved)return null;const state=JSON.parse(saved);return state.active===true?normalizeData(state.data):null;}catch{return null;}
}
function storeDemoWorkspace(next){localStorage.setItem(DEMO_WORKSPACE_KEY,JSON.stringify({active:true,data:encodeData(next)}));}

function readOfflineWorkspace(){
  try{
    const raw=localStorage.getItem(OFFLINE_WORKSPACE_KEY);if(!raw)return null;
    const stored=JSON.parse(raw),workspaceData=normalizeData(stored.data);
    return{filename:String(stored.filename||'everyday-backup.json').slice(0,180),dirty:stored.dirty===true,exportedAt:stored.exportedAt||'',data:workspaceData};
  }catch{try{localStorage.removeItem(OFFLINE_WORKSPACE_KEY);}catch{}return null;}
}
function storeOfflineWorkspace(workspaceData,markDirty=true){
  if(!offlineWorkspace)return;
  offlineWorkspace.data=structuredClone(workspaceData);
  if(markDirty)offlineWorkspace.dirty=true;
  localStorage.setItem(OFFLINE_WORKSPACE_KEY,JSON.stringify({version:1,filename:offlineWorkspace.filename,dirty:offlineWorkspace.dirty,exportedAt:offlineWorkspace.exportedAt||'',data:encodeData(workspaceData)}));
}
function offlineOutputName(){
  const base=(offlineWorkspace?.filename||'everyday-backup.json').replace(/\.json$/i,'').replace(/-updated-\d{4}-\d{2}-\d{2}$/i,'');
  return base+'-updated-'+localDate()+'.json';
}
function downloadSectionBackup(section){
 const file=exportSection(data,section);
 const bytes=JSON.stringify(file,null,2),blob=new Blob([bytes],{type:'application/json'});
 const link=document.createElement('a');link.href=URL.createObjectURL(blob);
 link.download='everyday-'+section+'-'+localDate()+'.json';link.click();
 setTimeout(()=>URL.revokeObjectURL?.(link.href),1000);
 return file;
}
function downloadMonthBackup(month){
 const file=exportMonth(data,month);
 const blob=new Blob([JSON.stringify(file,null,2)],{type:'application/json'});
 const link=document.createElement('a');link.href=URL.createObjectURL(blob);
 link.download='everyday-month-'+month+'.json';link.click();
 setTimeout(()=>URL.revokeObjectURL(link.href),1000);
}
function monthExportPanel(){
 const months=availableMonths(data).reverse();
 return '<section class="panel spaced monthly-export-panel"><h2>Monthly backups</h2>'+
  '<p class="body-copy">Export one calendar month of food logs, workouts, weigh-ins and body fat. Backups may still contain retired financial records until you explicitly erase them in Settings.</p>'+
  (months.length?'<label class="field"><span>Month</span><select data-month-export>'+
   months.map(month=>'<option value="'+esc(month)+'">'+esc(month)+'</option>').join('')+
   '</select></label>'+button('Export selected month','export-month','outline'):
   '<p class="hint">No dated records yet.</p>')+
  button('Export everything JSON','export','primary')+'</section>';
}
function sectionImportModal(){
 pendingImport=null;importReadToken++;
 modal('Import separate JSON files','<form class="form" data-form="section-import">'+
  '<p class="body-copy">Choose Nutrition or Lifting JSON files to restore body records. Old Finance archive files are also supported for backward compatibility. Selected sections replace only their own saved records.</p>'+
  '<label class="field"><span>Nutrition / Lifting / legacy Finance JSON</span>'+
  '<input type="file" name="files" accept=".json,application/json" multiple required></label>'+
  '<p class="hint">Use only versioned everyday-section-v1 files. Check the section names and replacement counts before confirming. Export a complete backup first.</p>'+
  '<button type="submit" class="primary">Preview selected sections</button></form><div id="preview" role="status"></div>');
}

function downloadJsonBackup(filename,markWorkspace=false,sourceData=data){
  const blob=new Blob([JSON.stringify(encodeData(sourceData),null,2)],{type:'application/json'}),link=document.createElement('a');
  link.href=URL.createObjectURL(blob);link.download=filename;link.click();setTimeout(()=>URL.revokeObjectURL(link.href),1000);
  if(markWorkspace&&offlineWorkspace&&sourceData===data){offlineWorkspace.dirty=false;offlineWorkspace.exportedAt=new Date().toISOString();storeOfflineWorkspace(data,false);render();}
}


// Synchronous, read-only boot snapshot. The authenticated UID is confirmed
// before the user can edit; cloud loading later reconciles recovery/revisions.
const STARTUP_ACCOUNT_KEY='everyday-last-account-v1';
function readStartupAccountCache(){
 try{
  let uid=localStorage.getItem(STARTUP_ACCOUNT_KEY);
  if(!uid){
   const matches=[];
   for(let i=0;i<localStorage.length;i++){
    const key=localStorage.key(i)||'';
    if(key.startsWith('everyday-cloud-confirmed-v1:'))matches.push(key.slice('everyday-cloud-confirmed-v1:'.length));
   }
   if(matches.length===1)uid=matches[0];
  }
  if(!uid)return null;
  const record=readCloudRecovery(uid)||readCloudConfirmed(uid);
  return record?{uid,record}:null;
 }catch{return null;}
}

let deviceData=load(),offlineWorkspace=readOfflineWorkspace(),existingDemo=offlineWorkspace?null:readDemoWorkspace(),demoMode=Boolean(existingDemo);
let startupAccountCache=offlineWorkspace||demoMode?null:readStartupAccountCache();
let describeCloudError=error=>error?.message||'Cloud access failed. Please retry.';
let cloudApi=null, account=null, session=null, cloudBusy=false, cloudPending=false, cloudMessage=offlineWorkspace?'Offline JSON workspace · cloud saving paused':'Connecting account service…', cloudReady=false, authChecked=false;
let cloudConfirmed=null,cloudRecovery=null,cloudRecoveryConflict=null,cloudAutoRetryAt=0;
let storageProtection={supported:false,persisted:null,usage:null,quota:null,error:''};
let healthState={enabled:false,status:''}, healthCheckedAt=0;
let modalBack=null, importReadToken=0, importSaving=false, foodUndoTimer=null, foodUndoExitTimer=null, offlineExitTimer=null;
let financeResetReadyAt=0, financeResetSaving=false, financeResetNotice='', financeExportSignature='', financeExportOwner='';
let data=offlineWorkspace?structuredClone(offlineWorkspace.data):demoMode?structuredClone(existingDemo):startupAccountCache?structuredClone(startupAccountCache.record.data):deviceData, page='home', chosenDate=demoMode?DEMO_LAST_DATE:trackingDate(new Date(),(offlineWorkspace?.data||deviceData).settings?.dayResetMinutes??360), workout='Upper', pendingImport=null, pendingDeviceMigration=null;
let foodSort='recent',foodLibrarySort='name',exerciseLibrarySort='name',foodSuggestionState=null,foodBatch=[],foodEntryReturnPage='food',foodPlanItems=[],foodPlanSearch='',foodProgressPeriod='week',foodProgressOffset=0,financeNotice='';
let classificationReviewVisible=50,financeInsightPeriod='all',budgetMonth=localDate().slice(0,7),budgetFeedback='',moneyWeeks=1,bankCandidateSort='amount',bankCandidateSearch='';
window.everydayTheme?.set(data.preferences?.theme||'system');
let financeHistoryQuery='',financeHistoryKind='all',financeHistoryMonth='all',financeHistoryCategory='all',financeHistoryReview='all',financeHistorySort='newest',financeHistoryVisible=50;
let foodLibrarySearch='',foodLibraryFilter='all',exerciseLibrarySearch='',exerciseLibraryFilter='all',workoutEditorState=null,routineDeletedStack=[],buddyMuscleView=null,buddyMuscleGroupView=null,buddyCompletedEditor=null;
const app=document.querySelector('#app');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>Number.isInteger(n)?String(n):round(n).toFixed(1).replace(/\.0$/,'');
const button=(label,action,cls='',attrs='')=>`<button type="button" class="${cls}" data-action="${action}" ${attrs}>${label}</button>`;
const input=(label,name,value='',type='text',extra='')=>`<label class="field"><span>${label}</span><input name="${name}" type="${type}" value="${esc(value)}" ${extra}></label>`;
const empty=message=>`<p class="empty">${message}</p>`;
const cooking=createCookingUI({getData:()=>data,replaceData:next=>{data=next;},normalizeData,id,esc,fmt,modal,close,render,persist:()=>persist(),trackingDate:()=>currentTrackingDate(),timeSlot:()=>currentFoodSlot()});
const routineImport=createRoutineImportUI({getData:()=>data,modal,esc,setPending:plan=>{pendingImport=plan;}});
const currentCloudRevision=()=>session?.ready&&Number.isSafeInteger(session.revision)?session.revision:Number.isSafeInteger(cloudConfirmed?.revision)?cloudConfirmed.revision:Number.isSafeInteger(cloudRecovery?.revision)?cloudRecovery.revision:0;
function saveCloudRecoveryLocally(markMessage=true){
  if(!account?.uid)return null;
  cloudRecovery=writeCloudRecovery(account.uid,currentCloudRevision(),data);
  // If a conflict was already detected, keep its recoverable copy current.
  if(cloudRecoveryConflict)cloudRecoveryConflict=cloudRecovery;
  if(markMessage){cloudPending=true;cloudMessage=session?.ready?'Saved on this device · waiting for cloud':'Saved on this device · cloud unavailable';}
  return cloudRecovery;
}
function saveCriticalLocalCopy(){
  try{
    if(offlineWorkspace){storeOfflineWorkspace(data,true);return true;}
    if(demoMode){storeDemoWorkspace(data);return true;}
    if(!account){save(data);deviceData=structuredClone(data);return true;}
    saveCloudRecoveryLocally(true);return true;
  }catch{return false;}
}
function captureCriticalLocalState(){
  if(!data.activeWorkout)return;
  buddyReadEditor();buddyReadNotes();buddyReadSetupDraft();saveCriticalLocalCopy();
}
async function refreshStorageProtection(request=true){
  storageProtection=await requestStorageProtection(request);
  if(page==='settings'&&!document.querySelector('.modal'))render();
  return storageProtection;
}
const currentTrackingDate=(now=new Date())=>trackingDate(now,data.settings.dayResetMinutes??360);
const currentFoodTrackingDate=entry=>foodTrackingDate(entry,data.settings.dayResetMinutes??360);
const foodDayTotals=date=>dailyTotals(data.foodEntries,date,data.settings.dayResetMinutes??360);
const weightPromptSeenKey=()=>`everyday-weight-prompt-seen:${demoMode?'demo':offlineWorkspace?'offline-workspace':account?.uid||'device'}`;
function weightPromptSeen(date){try{return localStorage.getItem(weightPromptSeenKey())===date;}catch{return false;}}
function markWeightPromptSeen(date){try{localStorage.setItem(weightPromptSeenKey(),date);}catch{}data.promptDate=date;}
const currentFoodSlot=(now=new Date())=>Math.floor((now.getHours()*60+now.getMinutes())/30);
const clockLabel=minutes=>{minutes=((minutes%1440)+1440)%1440;const h=Math.floor(minutes/60),m=minutes%60,period=h>=12?'PM':'AM',hour=h%12||12;return hour+':'+String(m).padStart(2,'0')+' '+period;};
const foodTimeLabel=slot=>Number.isInteger(slot)&&slot>=0&&slot<48?clockLabel(slot*30):'No time';
const foodTimeOptions=value=>'<option value="" '+(value==null?'selected':'')+'>No time</option>'+Array.from({length:48},(_,slot)=>'<option value="'+slot+'" '+(slot===value?'selected':'')+'>'+foodTimeLabel(slot)+'</option>').join('');
const resetTimeOptions=value=>Array.from({length:48},(_,slot)=>{const minutes=slot*30;return '<option value="'+minutes+'" '+(minutes===value?'selected':'')+'>'+clockLabel(minutes)+'</option>';}).join('');

function timeControl(name,value,{label='Time',minutes=false,optional=true}={}){
 const raw=value==null?'':String(value);
 const display=raw===''?'No time':clockLabel(Number(raw)*(minutes?1:30));
 return '<div class="field time-step-control" data-time-stepper data-time-unit="'+(minutes?'minutes':'slot')+'"><span>'+esc(label)+'</span>'+
 '<div class="time-step-row"><button type="button" data-action="time-step" data-delta="-1" aria-label="'+esc(label)+' minus 30 minutes">−</button><strong data-time-display aria-live="polite">'+esc(display)+'</strong><button type="button" data-action="time-step" data-delta="1" aria-label="'+esc(label)+' plus 30 minutes">+</button></div>'+
 '<input type="hidden" name="'+esc(name)+'" data-time-value value="'+esc(raw)+'">'+
 (optional?'<div class="time-step-options"><button type="button" data-action="time-now">Now</button><button type="button" data-action="time-clear">No time</button></div>':'')+'</div>';
}
function syncTimeControl(input){
 const wrap=input?.closest('[data-time-stepper]'),label=wrap?.querySelector('[data-time-display]');
 if(!wrap||!label)return;
 const raw=input.value;
 label.textContent=raw===''?'No time':clockLabel(Number(raw)*(wrap.dataset.timeUnit==='minutes'?1:30));
}


const APP_VERSION='v'+(new URL(import.meta.url).searchParams.get('v')||'dev');

let latestRelease='', releaseProbe=null, lastReleaseProbe=0, releaseReloading=false;
function safeToUpdate(){
  return authChecked && !offlineWorkspace && !data.activeWorkout && !importSaving &&
    !cloudBusy && !cloudPending && !document.querySelector('.modal,.food-undo-toast') &&
    !document.activeElement?.matches?.('input,textarea,select');
}
function showReleaseNotice(){
  let node=document.querySelector('#app-update-notice');
  if(!latestRelease || document.querySelector('.modal') || data.activeWorkout){
    node?.remove();return;
  }
  if(!node){
    node=document.createElement('div');node.id='app-update-notice';node.setAttribute('role','status');
    node.innerHTML='<span></span><button type="button">Refresh</button>';
    node.querySelector('button').addEventListener('click',()=>tryRefreshRelease());
    document.body.appendChild(node);
  }
  node.querySelector('span').textContent=safeToUpdate()?'Update '+latestRelease+' is ready':'Update '+latestRelease+' available · finish saving first';
  node.querySelector('button').disabled=!safeToUpdate();
}
function tryRefreshRelease(){
  if(!latestRelease||releaseReloading)return;
  if(!safeToUpdate()){showReleaseNotice();return;}
  releaseReloading=true;
  captureCriticalLocalState();
  // Bypass an older service worker's cached navigation on the first upgrade.
  const url=new URL(location.href);
  url.searchParams.set('appUpdate',latestRelease);
  location.replace(url.href);
}
function checkLatestRelease(){
  if(releaseProbe || document.visibilityState==='hidden' || navigator.onLine===false ||
     Date.now()-lastReleaseProbe<1500)return releaseProbe;
  lastReleaseProbe=Date.now();
  releaseProbe=(async()=>{
    const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),4500);
    try{
      // This file is intentionally not intercepted or cached by the service worker.
      const response=await fetch('./version.json?check='+Date.now(),{cache:'no-store',signal:controller.signal});
      if(!response.ok)return;
      const manifest=await response.json(),next=manifest?.version;
      if(!/^v\d+(?:\.\d+){0,2}$/.test(next))return;
      const parts=v=>v.slice(1).split('.').map(Number);
      const future=parts(next),current=parts(APP_VERSION);
      const comparison=[0,1,2].map(i=>(future[i]||0)-(current[i]||0)).find(n=>n!==0)||0;
      if(comparison<=0)return;
      latestRelease=next;
      if('serviceWorker' in navigator){
        void navigator.serviceWorker.getRegistration().then(reg=>reg?.update()).catch(()=>{});
      }
      // Never replace a freshly opened screen simply because a new deploy arrived.
      // Updating remains a deliberate choice in the non-blocking notice / Settings.
      showReleaseNotice();
    }catch{ /* Offline, slow, or blocked checks leave the local app running. */ }
    finally{clearTimeout(timer);releaseProbe=null;}
  })();
  return releaseProbe;
}

const FIXED_WEEK_START=5;
const effortLabels={1:'Light',2:'Comfortable',3:'Challenging',4:'Hard',5:'Very Hard',6:'Limit',7:'Failure'};
const effortChartColors={1:'#bbdabb',2:'#cadba8',3:'#dcd99f',4:'#e1c58d',5:'#e2ad84',6:'#db927e',7:'#d57878'};
const effortChartColor=value=>effortChartColors[Number(value)]||'#91a096';
const effortText=value=>effortLabels[value]||'';
const effortOptions=value=>'<option value="">Effort</option>'+Object.entries(effortLabels).map(([n,label])=>`<option value="${n}" ${Number(value)===Number(n)?'selected':''}>${label}</option>`).join('');
// A late cloud response must not replace a newer page, dialog or keyboard edit.
let userInteractionEpoch=0;
for(const type of ['click','input','change','scroll'])document.addEventListener(type,()=>{userInteractionEpoch++;},true);
function refreshSyncIndicators(){
 const surface=app.querySelector('.shell'),main=surface?.querySelector(':scope > main');
 if(!main)return;
 for(const node of surface.querySelectorAll(':scope > .home-sync-warning, :scope > .save-warning'))node.remove();
 const markup=page==='home'?homeSyncWarning():cloudSaveWarning();
 if(markup)main.insertAdjacentHTML('beforebegin',markup);
 // Cloud save completion can turn a previously blocked update into a safe one.
 if(latestRelease)showReleaseNotice();
}
const persist=async()=>{
  if(demoMode){try{storeDemoWorkspace(data);refreshSyncIndicators();return true;}catch{alert('Demo changes could not be saved on this device.');return false;}}
  if(offlineWorkspace){try{storeOfflineWorkspace(data,true);cloudMessage='Offline JSON workspace · saved on this device';refreshSyncIndicators();return true;}catch{alert('This device could not save the offline workspace. Export your JSON before leaving.');return false;}}
  if(!account){try{save(data);deviceData=structuredClone(data);refreshSyncIndicators();return true;}catch{alert('This device could not save the change. Export a backup before leaving.');return false;}}
  let localSafe=true;
  try{saveCloudRecoveryLocally(false);cloudPending=true;}catch{localSafe=false;cloudPending=true;}
  if(cloudRecoveryConflict){
    cloudMessage='Saved on this device · resolve cloud recovery before syncing';refreshSyncIndicators();return localSafe;
  }
  if(!session?.ready){cloudMessage=localSafe?'Saved on this device · cloud unavailable':'Cloud unavailable and the device recovery copy could not be saved. Export a backup now.';refreshSyncIndicators();return localSafe;}
  if(cloudBusy){cloudMessage=localSafe?'Saved on this device · waiting for cloud':'Cloud save in progress; the device recovery copy could not be updated.';refreshSyncIndicators();return localSafe;}
  const active=session,snapshot=structuredClone(data);cloudBusy=true;cloudPending=true;cloudMessage='Saving to your account…';
   refreshSyncIndicators();let queueAgain=false;
  try{
    await active.save(snapshot);if(session!==active)return false;
    try{cloudConfirmed=writeCloudConfirmed(active.uid,active.revision,snapshot);}catch{cloudConfirmed={uid:active.uid,revision:active.revision,updatedAt:isoNow(),data:structuredClone(snapshot)};}
    if(sameCloudData(data,snapshot)){
      clearCloudRecovery(active.uid);cloudRecovery=null;cloudRecoveryConflict=null;cloudPending=false;cloudMessage='Saved to your account';
    }else{
      try{cloudRecovery=writeCloudRecovery(active.uid,active.revision,data);}catch{}
      cloudPending=true;cloudMessage='Newer changes are safe on this device · syncing…';queueAgain=true;
    }
    return true;
  }
  catch(error){if(session===active){cloudMessage=describeCloudError(error)+(localSafe?' Device recovery kept.':' Device recovery also failed; export a backup now.');cloudPending=true;}return false;}
  finally{if(session===active){cloudBusy=false;refreshSyncIndicators();if(queueAgain)setTimeout(()=>{if(session===active&&!cloudBusy&&cloudPending)void persist();},0);}}
};
const progressBar=(value,goal,color)=>`<div class="bar"><span style="width:${Math.min(100,Math.max(0,value/goal*100))}%;background:${color}"></span></div>`;

function hasLocalCloudFallback(){return Boolean(account&&(cloudRecovery||cloudConfirmed));}
// Cached food cards may be opened before Firebase confirms the last account.
// Do not write a log until account identity and the notebook have reconciled.
function canOpenCachedFood(){return !authChecked&&!demoMode&&!offlineWorkspace&&Boolean(startupAccountCache?.uid);}
function canCommitFoodEntry(){
 return demoMode||Boolean(offlineWorkspace)||Boolean(authChecked&&(!account||session?.ready||(!cloudBusy&&hasLocalCloudFallback())));
}
function updatePendingFoodForm(){
 const form=app.querySelector('#overlay form[data-form="food"]');if(!form)return;
 const ready=canCommitFoodEntry(),submit=form.querySelector('[data-food-submit]');
 // Save remains tappable while the account loads so a blocked tap has an explanation.
 if(submit){submit.disabled=false;submit.formNoValidate=true;}
 const status=form.querySelector('[data-food-save-status]');
 if(status&&ready&&status.dataset.state==='account-pending'){
  status.dataset.state='ready';status.textContent='Account ready. Tap Save again to log your food.';
 }
}
function foodFormError(form,message){
 const status=form?.querySelector('[data-food-save-status]');
 if(!status)return alert(message);
 status.hidden=false;status.dataset.state='validation';status.setAttribute('role','alert');status.textContent=message;
}
function canPreviewCachedFoodAction(action,el){
 if(!canOpenCachedFood())return false;
 if(action==='add-saved')return Boolean(el.closest('.food-card')&&data.foods.some(food=>food.id===el.dataset.id));
 if(action==='close')return Boolean(app.querySelector('#overlay form[data-form="food"]'));
 const safeActions=new Set(['food-quantity-step','food-quantity','food-add-another','food-batch-remove','food-batch-quantity','food-batch-quantity-step',
  'food-csv-copy','food-csv-paste','food-scan-barcode','food-scan-label','reference-food-open','reference-food-select','reference-food-apply','time-step','time-now','time-clear','choose-food-match','clear-food-match']);
 return safeActions.has(action)&&Boolean(el.closest('form[data-form="food"]'));
}
function isLoading(){return demoMode||offlineWorkspace?false:!authChecked || Boolean(account && !session?.ready && !hasLocalCloudFallback());}
function shell(content) {
  // Returning from tall pages must not retain their vertical offset on Home.
  if(page==='home'){document.documentElement.scrollTop=0;document.body.scrollTop=0;}
  const navItems=[['home','home','Home'],['food','food','Food'],['gym','lifting','Lifting'],['progress','progress','Progress']];
  const activeTab=page==='history'?'progress':page;
  app.innerHTML=`<div class="shell"><header class="top"><button class="brand" data-action="home"><span class="brand-monogram" aria-hidden="true">e</span>veryday<span class="brand-dot">.</span></button><div class="top-actions"><span class="top-date" aria-label="Tracking date">${niceDate(page==='food'?chosenDate:currentTrackingDate())}</span><button type="button" class="home-settings${page==='settings'?' active':''}" data-action="settings" aria-label="Settings" title="Settings" ${isLoading()?'disabled':''} ${page==='settings'?'aria-current="page"':''}><span class="nav-icon settings-icon">${homeIcon('settings')}</span></button></div></header>${page==='home'?'':accountBanner()}${page==='home'?homeSyncWarning():cloudSaveWarning()}<main data-page="${esc(page)}" aria-busy="${isLoading()}">${content}</main>${page==='home'&&(demoMode||offlineWorkspace)?accountBanner():''}</div><nav class="nav" aria-label="Main navigation">${navItems.map(([p,icon,label])=>`<button class="${activeTab===p?'active':''}" data-action="${p}" ${isLoading()?'disabled':''} aria-label="${label}" ${activeTab===p?'aria-current="page"':''}><span class="nav-icon">${homeIcon(icon)}</span><small>${label}</small></button>`).join('')}</nav><div id="overlay"></div>`;
}
function render() {
  applyCurrentAppearance();
  // A calendar, chart-period or month control can repaint the current page.
  // Retain the main scroll position on same-page rerenders, but start at the top
  // when switching tabs. The document viewport stays at (0,0) for iOS.
  const previousMain=app.querySelector('.shell > main');
  const previousScroll=previousMain?.dataset.page===page?previousMain.scrollTop:null;
  const restoreScroll=()=>{
   if(previousScroll===null)return;
   const nextMain=app.querySelector('.shell > main');
   if(nextMain)nextMain.scrollTop=previousScroll;
  };
  modalBack=null;pendingImport=null;importReadToken++;
  if(isLoading()){
    // Recovery controls must not become flex siblings of the compact Home.
    // Device-backed data is already hydrated. Do not replace it with a loading panel.
    shell(home(false));restoreScroll();
    if(account&&!cloudBusy){
      modal('Account unavailable','<p class="body-copy">'+esc(cloudMessage)+'</p>'+
       button('Retry','cloud-load','primary')+
       button('Open JSON workspace','offline-start','outline'));
    }
    return;
  }
  // Legacy Money pages are unregistered. Only safe archive export/delete
  // remains available in Settings, with financial data retained until opted in.
  const views={home,food,gym,progress,history,settings};
  shell(views[page]?.()||home());restoreScroll();
  if(latestRelease)showReleaseNotice();
}

// Async account hydration must never destroy an open entry form, its keyboard
// focus, or a page the user navigated to while Firebase was responding.
// UI actions still use render() explicitly. This path is only for background
// account / startup changes, and never writes a draft on the user's behalf.
function renderFromBackground(startEpoch=null){
  const hasDraft=Boolean(document.querySelector('#overlay .modal'));
  const changedSinceStart=startEpoch!==null&&userInteractionEpoch!==startEpoch;
  const editing=document.activeElement?.matches?.('input,textarea,select,[contenteditable="true"]');
  const displayedMain=app.querySelector('.shell > main');
  // Initial loading UI has disabled controls: it must always transition
  // to a usable page, even if iOS dispatched incidental scroll/focus events.
  const alreadyInteractive=displayedMain?.getAttribute('aria-busy')==='false';
  // An open cached-food dialog survives a same-account authentication.
  const verifiedPreview=hasDraft&&account?.uid&&startupAccountCache?.uid===account.uid;
  if((!isLoading()&&(hasDraft||alreadyInteractive&&(editing||changedSinceStart)))||verifiedPreview){
    const ready=!isLoading()&&(!account||session?.ready||(!cloudBusy&&hasLocalCloudFallback()));
    if(ready){
      displayedMain?.setAttribute('aria-busy','false');
      for(const control of app.querySelectorAll('.top-actions .home-settings,.nav button,.home-add-trigger'))control.disabled=false;
    }
    updatePendingFoodForm();
    refreshSyncIndicators();
    if(latestRelease)showReleaseNotice();
    return;
  }
  render();
}

let homeCalendarMonth=currentTrackingDate().slice(0,7),homeFoodPage=0,weightChartDays=90,progressView='body';
// Eight inclusive calendar days: today plus the previous seven, regardless of the
// user's configured work week or the routine schedule boundary.
function recentMuscleWindow(){
 const end=currentTrackingDate(),start=shiftDate(end,-7);
 return {start,end,completed:completedMuscleSets(data.lifts,data.activeWorkout,start,end)};
}
function projectedWorkoutDates(recent){
 const dates=recent.slice(0,4).map(row=>Date.parse((row.date||routineFinishedDate(row))+'T12:00:00')).filter(Number.isFinite);
 if(dates.length!==4)return [];
 const intervals=dates.slice(1).map((date,i)=>Math.round((dates[i]-date)/86400000));
 if(!intervals.every(n=>n>=1&&n<=7)||Math.max(...intervals)-Math.min(...intervals)>1)return [];
 const spacing=Math.round(intervals.reduce((sum,n)=>sum+n,0)/intervals.length),results=[];
 for(let when=dates[0]+spacing*86400000,i=0;i<12;i++,when+=spacing*86400000){
  const date=localDate(new Date(when));
  if(date>=currentTrackingDate())results.push(date);
 }
 return results;
}

function workoutPlanForDate(date){
 const schedule=data.workoutSchedule||[];
 if(schedule.length){
  const dow=new Date(date+'T12:00:00').getDay();
  const item=schedule.find(s=>s.day===dow);
  if(!item)return null;
  const routine=savedWorkouts().find(r=>r.id===item.routineId);
  return {source:'schedule',label:routine?.name||'Any workout',color:routine?(routine.color||routineDefaultColor(routine.id,routine.name)):null};
 }
 return projectedWorkoutDates(recentRoutineSessions()).includes(date)?{source:'estimate',label:'Estimated workout'}:null;
}
function upcomingWorkoutDates(month,completed){
 const [year,m]=month.split('-').map(Number),days=new Date(year,m,0).getDate(),result=[];
 for(let i=1;i<=days;i++){
  const date=month+'-'+String(i).padStart(2,'0');
  if(date>=currentTrackingDate()&&!completed.has(date)&&workoutPlanForDate(date))result.push(date);
 }
 return result;
}
function workoutScheduleForm(){
 const days=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'],routines=savedWorkouts();
 modal('Workout schedule','<div class="workout-schedule-form"><p class="body-copy">Set recurring workout days. Choose a routine or Any workout. A schedule replaces history-based projections.</p>'+
  days.map((day,i)=>{
   const match=(data.workoutSchedule||[]).find(x=>x.day===i),selected=match?.routineId||'';
   return '<label class="workout-schedule-day"><span>'+day.slice(0,3)+'</span><select name="workoutSchedule'+i+'" aria-label="'+day+' workout">'+
    '<option value=""'+(!selected?' selected':'')+'>Rest / none</option><option value="any"'+(selected==='any'?' selected':'')+'>Any workout</option>'+
    routines.map(r=>'<option value="'+esc(r.id)+'"'+(selected===r.id?' selected':'')+'>'+esc(r.name)+'</option>').join('')+'</select></label>';
  }).join('')+
  '<div class="form-actions">'+button('Save schedule','workout-schedule-save','primary')+
  button('Clear schedule','workout-schedule-clear','outline')+'</div></div>');
}
function recentThreeSets(){
 const rows=[];
 for(const lift of data.lifts||[])for(const [i,set]of(lift.sets||[]).entries()){
  rows.push({name:lift.exercise,date:lift.date,weight:set.weight,reps:set.reps,index:i+1,
    time:set.finishedAt||set.startedAt||lift.recordedAt||lift.date+'T12:00:00'});
 }
 const active=data.activeWorkout;
 if(active)for(const ex of active.exercises||[]){
  if((data.lifts||[]).some(l=>l.buddySessionId===active.id&&l.exercise===ex.name))continue;
  for(const [i,set]of(ex.sets||[]).entries())rows.push({
   name:ex.name,date:active.date||currentTrackingDate(),weight:set.weight,reps:set.reps,index:i+1,
   time:set.finishedAt||set.startedAt||(active.date||currentTrackingDate())+'T12:00:00'
  });
 }
 return rows.sort((a,b)=>String(b.time).localeCompare(String(a.time))||b.index-a.index).slice(0,3);
}
function recentMuscleWorkload(){
 const today=currentTrackingDate(),yesterday=localDate(new Date(Date.parse(today+'T12:00:00')-86400000)),result={};
 const mark=(date,name,count)=>{
  if(count<=0||(date!==today&&date!==yesterday))return;
  const groups=exerciseMuscleProfile(name);if(!groups)return;
  for(const muscle of [...groups.primary,...groups.secondary]){
   if(date===today||result[muscle]!=='today')result[muscle]=date===today?'today':'yesterday';
  }
 };
 for(const l of data.lifts||[])mark(l.date,l.exercise,l.sets?.length||0);
 const active=data.activeWorkout;
 if(active)for(const e of active.exercises||[])mark(active.date||today,e.name,
  (e.sets?.length||0)+(e.activeSetStartedAt?1:0));
 return result;
}
// Routine ID is the stable identity. Name and color are editable attributes.
const ROUTINE_PRESET_COLORS={upper:'#69B98A',lower:'#AC8ED9',full:'#C58B58'};
function routineDefaultTone(id,name){
 if(id==='workout-01')return 'upper';
 if(id==='workout-02')return 'lower';
 if(id==='workout-03')return 'full';
 const normalized=String(name||'').trim().toLowerCase();
 return normalized==='upper'?'upper':normalized==='lower'?'lower':['full','full body','full-body'].includes(normalized)?'full':'other';
}
function routineDefaultColor(id,name){return ROUTINE_PRESET_COLORS[routineDefaultTone(id,name)]||'#69B98A';}
function routineForSession(session){
 const routines=savedWorkouts(),matched=routines.find(r=>r.id===session?.workoutId);
 if(matched)return matched;
 // Older backups without a workout ID can still resolve original templates.
 const name=String(session?.type||'').trim().toLowerCase();
 const legacyId= name==='upper'?'workout-01':name==='lower'?'workout-02':['full body','full-body','full'].includes(name)?'workout-03':null;
 return (legacyId&&routines.find(r=>r.id===legacyId))||routines.find(r=>r.name.toLowerCase()===name)||null;
}
function routineDisplay(session){const routine=routineForSession(session);return {name:routine?.name||session?.type||'Workout',color:routine?.color||'',routineId:routine?.id||session?.workoutId||''};}
// Shared chooser / Home / Lifting history card; all colors follow routine ID.
function routineChoiceCard({action,name,detail='',date='',id='',workout='',routineId='',color='',disabled=false}){
 const label=String(name||'Workout'),tone=routineDefaultTone(routineId,label);
 const validColor=/^#[0-9a-f]{6}$/i.test(color)?color:'';
 const custom=validColor&&validColor.toLowerCase()!==routineDefaultColor(routineId,label).toLowerCase();
 const accent=validColor||routineDefaultColor(routineId,label);
 return '<button type="button" class="buddy-routine-choice routine-tone-'+(custom?'custom':tone)+'"'+
   ' style="--routine-accent:'+accent+'" data-action="'+esc(action)+'"'+
   (id?' data-id="'+esc(id)+'"':'')+(workout?' data-workout="'+esc(workout)+'"':'')+
   (disabled?' disabled':'')+'><span class="routine-choice-main"><strong>'+esc(label)+'</strong>'+
   (detail?'<small>'+esc(detail)+'</small>':'')+'</span><span class="routine-choice-side">'+
   (date?'<time>'+esc(date)+'</time>':'')+'<b aria-hidden="true">›</b></span></button>';
}

function recentRoutineRecoveryPanel(){
 const sessions=recentRoutineSessions().slice(0,3),map=recentMuscleWorkload();
 const rows=sessions.map(session=>{
  const details=routineSessionCounts(session),date=routineFinishedDate(session),meta=routineDisplay(session);
  return routineChoiceCard({action:'routine-history-detail',id:session.id,name:meta.name,color:meta.color,routineId:meta.routineId,
   detail:(date?niceDate(date):'Date unavailable')+' · '+details.exercises+' exercises · '+details.sets+' sets'});
 }).join('');
 return '<section class="home-recovery-panel" aria-label="Recent completed routines and muscle training">'+
  '<div class="buddy-start-list home-recent-routines">'+(rows||'<p class="home-no-routines">Completed routines will appear here.</p>')+'</div>'+
  '<div class="home-recovery-anatomy">'+muscleRecoveryMarkup(map)+'</div></section>';
}
function workoutCalendar(){
 const recent=recentRoutineSessions(),completed=new Set([
  ...recent.map(routineFinishedDate),...(data.lifts||[]).map(l=>l.date)
 ].filter(Boolean)),month=homeCalendarMonth,projected=upcomingWorkoutDates(month,completed);
 const routineColors={};
 for(const session of [...recent].reverse()){
  const date=routineFinishedDate(session),meta=routineDisplay(session);
  if(date&&meta.routineId)routineColors[date]=meta.color||routineDefaultColor(meta.routineId,meta.name);
 }
 for(const date of projected){
  const plan=workoutPlanForDate(date);if(plan?.color)routineColors[date]=plan.color;
 }
 return '<article class="home-dashboard-content home-dash-lifting home-lifting-calendar">'+
  calendarMonthMarkup({monthKey:month,today:currentTrackingDate(),completed:[...completed],routineColors,
   projected,projectedLabel:data.workoutSchedule?.length?'Scheduled':'Projected',
   action:'home-calendar-day',navAction:'home-calendar-month',showLegend:false,
   footerAction:'workout-schedule-open',footerLabel:'Schedule'})+
  recentRoutineRecoveryPanel()+'</article>';
}
const HOME_DASHBOARD_KEY='everyday-home-dashboard-v1'; // legacy migration only
const HOME_FOOD_IDS_KEY='everyday-home-food-ids-v1'; // legacy migration only
const HOME_DASHBOARD_VIEWS=['nutrition','lifting'];
function readHomeDashboard(){
 const saved=data.preferences?.homeDashboard;
 return HOME_DASHBOARD_VIEWS.includes(saved)?saved:'nutrition';
}
function readHomeFoodIds(){
 const ids=data.preferences?.homeFoodIds;
 return Array.isArray(ids)?[...new Set(ids.filter(x=>typeof x==='string'))]:null;
}
function defaultHomeFoodIds(){
 return sortFoods((data.foods||[]).filter(f=>f.pinned===true),'recent').map(f=>f.id);
}
function homeFoodPicks(){
 const favorites=sortFoods((data.foods||[]).filter(f=>f.pinned===true),'recent');
 const byId=new Map(favorites.map(f=>[f.id,f]));
 const order=readHomeFoodIds()||[];
 return [...order.map(id=>byId.get(id)).filter(Boolean),...favorites.filter(f=>!order.includes(f.id))];
}
let homeFoodDraft=[],homeFoodSaveBusy=false;
function updateHomeFoodNumbers(){
 for(const row of document.querySelectorAll('.home-food-pick')){
  const position=homeFoodDraft.indexOf(row.dataset.id)+1,number=row.querySelector('.home-food-position');
  row.setAttribute('aria-pressed',String(position>0));
  row.classList.toggle('selected',position>0);
  number.textContent=position?String(position):'+';
 }
 const count=document.querySelector('.home-food-count');
 if(count)count.textContent=homeFoodDraft.length+' selected · in selection order';
}
function homeFoodCustomize(){
 const choices=sortFoods((data.foods||[]).filter(f=>f.pinned===true),'recent');
 homeFoodDraft=homeFoodPicks().map(f=>f.id);
 modal('Customize Home favorites','<p class="body-copy">Tap favorites in the order you want them displayed. Unselected favorites follow the custom order; page one shows six foods.</p>'+
  '<label class="field"><span>Find a favorite food</span><input type="search" name="homeFoodSearch" placeholder="Search foods" autocomplete="off"></label>'+
  '<p class="home-food-count" role="status"></p>'+
  '<div class="home-food-picker">'+choices.map(f=>'<button type="button" class="home-food-pick" data-action="home-food-pick-toggle" data-id="'+esc(f.id)+'" data-search="'+esc(f.name.toLowerCase())+'" aria-pressed="false"><span class="home-food-position" aria-hidden="true">+</span><span class="home-food-pick-copy"><strong>'+esc(f.name)+'</strong><small>'+fmt(f.calories)+' cal · '+fmt(f.protein)+'g protein</small></span></button>').join('')+'</div>'+
  '<div class="form-actions">'+button('Save cards','home-food-customize-save','primary')+button('Reset favorite order','home-food-customize-reset','outline')+'</div>'+ '<p class="home-food-save-status" data-home-food-save-status role="status" aria-live="polite">'+(account?'Card order syncs with your Google account once saved.':'Only on this device until you sign in with Google.')+'</p>');
 updateHomeFoodNumbers();
}
let homeDashboardView=readHomeDashboard();
function selectHomeDashboard(next){
 if(!HOME_DASHBOARD_VIEWS.includes(next))return;
 homeDashboardView=next;
 if(data.preferences?.homeDashboard!==next){data.preferences.homeDashboard=next;void persist();}
 const shell=document.querySelector('.home-command-center');
 if(!shell)return;
 const body=shell.querySelector('.home-dashboard-stage');
 if(body)body.innerHTML=homeDashboardCard(next);
 for(const item of shell.querySelectorAll('[data-action="home-dashboard-select"]')){
  const selected=item.dataset.view===next;
  item.setAttribute('aria-pressed',String(selected));
  item.classList.toggle('selected',selected);
 }
 const title=shell.querySelector('[data-home-dashboard-title]');
 if(title)title.textContent=({lifting:'Workout',nutrition:'Eat'})[next];
 // Switching the card does not rerender Home's surrounding controls; update
 // the action too so active sessions always display Resume, not a stale '+'.
 const add=shell.querySelector('.home-add-trigger');
 if(add&&!add.disabled){
  const resume=next==='lifting'&&Boolean(data.activeWorkout);
  add.innerHTML=resume?'Resume':'<span class="home-add-plus" aria-hidden="true">＋</span>';
  add.classList.toggle('home-add-resume',resume);
  add.setAttribute('aria-label',resume?'Resume workout':'Add to selected dashboard');
 }
}
let homeSwipeStart=null;
document.addEventListener('touchstart',event=>{
 const stage=event.target.closest('.home-dashboard-stage');
 if(!stage||event.touches.length!==1)return;
 homeSwipeStart={x:event.touches[0].clientX,y:event.touches[0].clientY};
},{passive:true});
document.addEventListener('touchend',event=>{
 if(!homeSwipeStart)return;
 const start=homeSwipeStart;homeSwipeStart=null;
 const stage=event.target.closest('.home-dashboard-stage');
 if(!stage||!event.changedTouches.length)return;
 const dx=event.changedTouches[0].clientX-start.x,dy=event.changedTouches[0].clientY-start.y;
 if(Math.abs(dx)<48||Math.abs(dx)<Math.abs(dy)*1.25)return;
 const index=HOME_DASHBOARD_VIEWS.indexOf(homeDashboardView);
 selectHomeDashboard(HOME_DASHBOARD_VIEWS[Math.max(0,Math.min(HOME_DASHBOARD_VIEWS.length-1,index+(dx<0?1:-1)))]);
},{passive:true});
function homeIcon(name){
 const path={
  home:'<path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z"/>',
  food:'<path d="M4 3v8m4-8v8M4 7h4M6 11v10M17 3v18M17 3c-5 3-5 10 0 12"/>',
  // A proper symmetric diagonal dumbbell, not the former flat weight-stack glyph.
  lifting:'<path d="m6.5 6.5 11 11M21 21l-1-1M3 3l1 1M18 22l4-4M2 6l4-4M3 10l7-7M14 21l7-7"/>',
  finance:'<path d="M12 2v20M17 6.5c-1.1-1.5-2.7-2.3-4.9-2.3-2.9 0-4.9 1.5-4.9 3.8 0 5.4 9.9 2.8 9.9 8.3 0 2.3-2.1 4-5.2 4-2.5 0-4.5-1-5.8-2.6"/>',
  progress:'<path d="M3 17l6-6 4 4 8-9M15 6h6v6"/>',
  settings:'<path d="M9.21 5.26 L9.84 2.65 L14.16 2.65 L14.79 5.26 L14.79 5.26 L17.09 3.86 L20.14 6.91 L18.74 9.21 L18.74 9.21 L21.35 9.84 L21.35 14.16 L18.74 14.79 L18.74 14.79 L20.14 17.09 L17.09 20.14 L14.79 18.74 L14.79 18.74 L14.16 21.35 L9.84 21.35 L9.21 18.74 L9.21 18.74 L6.91 20.14 L3.86 17.09 L5.26 14.79 L5.26 14.79 L2.65 14.16 L2.65 9.84 L5.26 9.21 L5.26 9.21 L3.86 6.91 L6.91 3.86 L9.21 5.26Z"/><circle cx="12" cy="12" r="3.25"/>'
 }[name]||'';
 return '<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+path+'</svg>';
}

function homeDashboardCard(view){
 if(view==='lifting')return workoutCalendar();
 // Keep six cards per page in exactly the order selected.
  const allPicks=homeFoodPicks(),pageCount=Math.max(1,Math.ceil(allPicks.length/6));
  homeFoodPage=Math.min(homeFoodPage,pageCount-1);
  const picks=allPicks.slice(homeFoodPage*6,(homeFoodPage+1)*6);
 return '<article class="home-dashboard-content home-dash-nutrition">'+
  (picks.length?'<div class="home-dashboard-food-grid">'+picks.map(f=>foodQuickCard(f,true,true)).join('')+'</div>':
   '<p class="home-dashboard-empty">No favorites yet. Mark a food Favorite in Food Library.</p>')+
  '<div class="home-dashboard-footer home-food-footer">'+button('Customize','home-food-customize','home-dash-link')+(pageCount>1?'<div class="home-food-pager" role="group" aria-label="Quick food pages">'+
    '<button type="button" data-action="home-food-page" data-step="-1" aria-label="Previous food page">‹</button>'+
    '<span class="home-food-page-position" aria-label="Page '+(homeFoodPage+1)+' of '+pageCount+'">'+
    (pageCount<=4?Array.from({length:pageCount},(_,index)=>'<i class="'+(index===homeFoodPage?'active':'')+'"></i>').join(''):
    '<small>'+(homeFoodPage+1)+' / '+pageCount+'</small>')+'</span>'+
    '<button type="button" data-action="home-food-page" data-step="1" aria-label="Next food page">›</button>'+
    '</div>':'')+button('Plan','home-food-plan','home-dash-link')+'</div></article>';
}

function home(loading=false) {
 const date=demoMode?DEMO_LAST_DATE:currentTrackingDate(),totals=foodDayTotals(date);
 const calTarget=data.settings.calories,proteinTarget=data.settings.protein;
 const metric=(name,value,target,unit,cls)=>'<div class="home-metric '+cls+'">'+nutritionMetricContent(name,value,target,unit,loading,true)+'</div>';
 return '<div class="home-command-center"><section class="home-metrics" aria-label="Today nutrition">'+
   metric('CALORIES',Math.round(totals.calories),calTarget,'','calories')+
   metric('PROTEIN',Math.round(totals.protein),proteinTarget,'g','protein')+'</section>'+
   (!account&&!demoMode&&!offlineWorkspace&&authChecked?'<div class="home-demo-entry">'+button('Try demo logs','demo-start','home-dash-link')+'</div>':'')+
  '<section class="home-dashboard" aria-label="Personal dashboard">'+
   '<div class="home-dashboard-controls"><nav class="home-dashboard-tabs" aria-label="Dashboard card">'+
    HOME_DASHBOARD_VIEWS.map(view=>button(view==='lifting'?'Workout':'Eat','home-dashboard-select','home-dash-tab'+(homeDashboardView===view?' selected':''),'data-view="'+view+'" aria-pressed="'+(homeDashboardView===view?'true':'false')+'"')).join('')+
   '</nav>'+button(!loading&&homeDashboardView==='lifting'&&data.activeWorkout?'Resume':'<span class="home-add-plus" aria-hidden="true">＋</span>','home-add-menu','home-add-trigger'+(!loading&&homeDashboardView==='lifting'&&data.activeWorkout?' home-add-resume':''),(loading||isLoading())?'disabled':homeDashboardView==='lifting'&&data.activeWorkout?'aria-label="Resume workout"':'aria-label="Add to selected dashboard"')+'</div>'+
   '<div class="home-dashboard-stage" aria-live="polite">'+(loading?'<div class="home-dashboard-loading">Loading your dashboard…</div>':homeDashboardCard(homeDashboardView))+'</div>'+
  '</section></div>';
}

// Pass 3.3: usable daily transaction logging and reviewed ChatGPT CSV entry.
const financeNowTime=(date=new Date())=>String(date.getHours()).padStart(2,'0')+':'+String(date.getMinutes()).padStart(2,'0');
const financeKindLabels={expense:'Expense',income:'Income',transfer:'Transfer'};
const FINANCE_CSV_SAMPLE='recordType,date,time,kind,amount,description,category,merchant,note,externalId\n'+
 'transaction,2026-10-27,14:15,expense,7.19,Water cases,Household Supplies,Wawa,,\n'+
 'transaction,2026-10-27,,income,100.00,Paycheck,Income,,,';
const RECEIPT_CSV_SAMPLE='recordType,date,kind,amount,description,category,merchant,accountLabel,purchaseId,itemName,itemCategory,itemAmount\n'+
 'purchase,2026-11-03,expense,30.00,Walmart visit,Uncategorized,Walmart,BofA Checking,walmart-1103,,,\n'+
 'receiptItem,,,,,,,,walmart-1103,Groceries,Groceries,18.00\n'+
 'receiptItem,,,,,,,,walmart-1103,Paper towels,Household Supplies,12.00';
function financeFields(tx=null,scope='quick'){
 const isBank=Boolean(tx?.bankDescription),catId='finance-category-'+scope;
 const categoryOptions='<datalist id="'+catId+'">'+FINANCE_CATEGORIES.map(c=>'<option value="'+esc(c)+'"></option>').join('')+'</datalist>';
 const amount=tx?formatFinanceAmount(tx.amountCents).slice(1):'',kind=tx?.kind||'expense';
 const bankFacts=isBank?'<section class="finance-bank-facts"><strong>Original bank record · locked</strong><p>'+esc(tx.bankDescription)+'</p>'+
   '<small>'+esc(tx.accountLabel||'Bank of America')+' · Posted '+esc(tx.postedDate||tx.date)+' · '+formatFinanceAmount(tx.amountCents)+' · '+esc(tx.statementLabel||'')+'</small></section>'+
   '<input type="hidden" name="amount" value="'+esc(amount)+'"><input type="hidden" name="date" value="'+esc(tx.date)+'">':'';
 const amountInput=isBank?'':'<label class="field"><span>Amount (USD)</span><span class="finance-money-input"><strong aria-hidden="true">$</strong><input type="text" name="amount" inputmode="decimal" autocomplete="off" maxlength="20" required value="'+esc(amount)+'" placeholder="0.00" aria-label="Amount in US dollars"></span></label>';
 const kindInput='<label class="field finance-kind-field"><span>Type</span><select name="kind" aria-label="Transaction type">'+FINANCE_KINDS.map(k=>'<option value="'+k+'" '+(kind===k?'selected':'')+'>'+({expense:'Expense',income:'Income',transfer:'Transfer'}[k])+'</option>').join('')+'</select></label>';
 const postedInput=isBank?'':input('Calendar date','date',tx?.date||localDate(),'date','required');
 return bankFacts+'<div class="finance-quick-fields '+(isBank?'bank-edit':'')+'">'+amountInput+
  input(isBank?'Your description':'What was it?','description',tx?.description||'','text','placeholder="e.g. Water and protein snacks" maxlength="200" required autocomplete="off"')+
  '</div>'+(tx?'':'<div class="finance-quick-kind">'+kindInput+'</div>')+
  '<details class="finance-more" '+(tx?'open':'')+'><summary>Category, date & more</summary><div class="finance-extra-fields">'+(tx?kindInput:'')+postedInput+
  input('Purchase date (if different)','purchaseDate',tx?.purchaseDate||'','date','')+
  input('Time (receipt or purchase)','time',tx?tx.time||'':financeNowTime(),'time','step="60"')+
  '<label class="field"><span>Category</span><input name="category" list="'+catId+'" maxlength="80" value="'+esc(tx?.category||'Uncategorized')+'" autocomplete="off"></label>'+categoryOptions+
  input('Subcategory','subcategory',tx?.subcategory||'','text','maxlength="80" placeholder="e.g. Energy drinks"')+
  input('Merchant (optional)','merchant',tx?.merchant||'','text','maxlength="160" placeholder="Store or payee"')+
  (isBank?'':input('Payment account','accountLabel',tx?.accountLabel||'','text','maxlength="120" placeholder="BofA Checking (optional)"'))+
  (tx?'<label class="field"><span>Scheduled bill covered by purchase</span><select name="billKey">'+
   '<option value="">Not a scheduled bill</option>'+
   budgetOccurrences(data.budgetPlan,budgetDateShift(tx.purchaseDate||tx.date,-45),budgetDateShift(tx.purchaseDate||tx.date,45))
    .filter(e=>e.kind==='expense').map(e=>'<option value="'+esc(e.id+'|'+e.date)+'"'+
     (tx.billKey===e.id+'|'+e.date?' selected':'')+'>'+esc(e.name)+' · '+esc(budgetDate(e.date))+
     ' · '+budgetMoney(e.amountCents)+'</option>').join('')+'</select></label>':'')+
  '<label class="field finance-note"><span>Note (optional)</span><textarea name="note" rows="2" maxlength="500" placeholder="Anything useful to remember">'+esc(tx?.note||'')+'</textarea></label>'+
  '<label class="field finance-note"><span>Receipt itemization</span><textarea name="itemization" rows="3" maxlength="3000" placeholder="Example: 2 × water cases — $14.38; snack — $2.49">'+esc(tx?.itemization||'')+'</textarea></label>'+
  '</div></details>';
}
function financeRecordFromForm(v,existing=null){
 const next={id:existing?.id||id(),date:String(v.date||''),kind:String(v.kind||'expense'),
  amountCents:parseFinanceAmount(v.amount),description:String(v.description||'').trim(),
  category:String(v.category||'').trim()||'Uncategorized',currency:'USD',source:existing?.source||'manual'};
 if(existing){
  for(const key of ['externalId','bankDescription','accountLabel','statementLabel','bankDirection',
   'matchedBankId','postedDate','receiptAmountCents','items','paycheckDate','adjustmentCategory','bankDifferenceNote']){
   if(existing[key]!=null)next[key]=structuredClone(existing[key]);
  }
  if(existing.bankDescription){
   next.date=existing.date;next.amountCents=existing.amountCents;
  }
 }
 for(const key of ['time','merchant','note','purchaseDate','subcategory','itemization','accountLabel']){
  if(key==='accountLabel'&&existing?.bankDescription)continue;
  const val=String(v[key]||'').trim();if(val)next[key]=val;
 }
 if(existing&&v.billKey!==undefined){if(String(v.billKey).trim())next.billKey=String(v.billKey).trim();else delete next.billKey;}
 else if(existing?.billKey)next.billKey=existing.billKey;
 if(!next.description)throw Error('Describe the transaction before saving.');
 return normalizeData({...emptyData(),transactions:[next]}).transactions[0];
}
// Reuse the same compact, source-preserving transaction row in Recent and History.
function financeRow(tx,showReview=false){
 const displayDate=new Date((tx.purchaseDate||tx.date)+'T12:00:00').toLocaleDateString(undefined,{month:'short',day:'numeric',year:'numeric'});
 const raw=tx.bankDescription&&tx.bankDescription.trim()!==tx.description.trim()?
  '<span class="finance-raw-description">'+esc(tx.bankDescription)+'</span>':'';
 const category=tx.category&&tx.category.toLowerCase()!=='uncategorized'?
  '<span class="finance-row-category">'+esc(tx.category)+(tx.subcategory?' / '+esc(tx.subcategory):'')+'</span>':'';
 const postedDate=tx.postedDate||(tx.bankDescription&&tx.purchaseDate&&tx.purchaseDate!==tx.date?tx.date:null);
 const posted=postedDate?'<span class="finance-row-category">Posted '+esc(budgetDateLong(postedDate))+'</span>':'';
 const details=raw||category||posted?'<small class="finance-row-details">'+raw+(raw&&category?' · ':'')+category+
  (posted?' · '+posted:'')+'</small>':'';
 const itemized=tx.items?.length?'<small class="finance-itemized">'+tx.items.map(item=>esc(item.name)+' · '+esc(item.category)+' '+budgetMoney(item.amountCents)).join(' · ')+'</small>':
  tx.itemization?'<small class="finance-itemized">'+esc(tx.itemization)+'</small>':'';
 const review=showReview?financeReviewFlags(tx).map(flag=>'<small class="finance-review-flag">'+(flag==='uncategorized'?'Category needed':'Check possible transfer')+'</small>').join(''):'';
 return '<div class="finance-row"><div class="finance-row-main"><small class="finance-row-date">'+esc(displayDate)+(tx.time?' · '+esc(tx.time):'')+'</small>'+
  '<strong>'+esc(tx.description)+'</strong>'+details+itemized+review+'</div>'+
  '<div class="finance-row-side"><b class="'+esc(tx.kind)+'">'+(tx.kind==='income'?'+':tx.kind==='expense'?'−':'')+
  formatFinanceAmount(tx.amountCents)+'</b>'+
  button('Edit','finance-edit','text-btn small','data-id="'+esc(tx.id)+'"')+'</div></div>';
}
function financeNewestFirst(transactions){
 return [...transactions].sort((a,b)=>(b.date+'T'+(b.time||'00:00')).localeCompare(a.date+'T'+(a.time||'00:00'))||a.id.localeCompare(b.id));
}
function financeRecent(purchasesOnly=false){
 const all=financeNewestFirst(purchasesOnly?(data.transactions||[]).filter(tx=>tx.kind==='expense'):(data.transactions||[])),
  needReview=all.filter(tx=>financeReviewFlags(tx).length).length;
 return '<section class="panel finance-recent"><div class="section-head finance-activity-title"><div><h2>'+(purchasesOnly?'Recent purchases':'Recent')+'</h2></div>'+
  button('Search all','finance-history-open','outline small finance-history-open')+'</div>'+
  (needReview?'<div class="finance-review-callout"><span><strong>'+needReview+' to review</strong><small>Missing categories or possible transfers</small></span>'+
   button('Review','finance-review-open','outline small')+'</div>':'')+
  (all.length?'<div class="finance-recent-list">'+all.slice(0,5).map(financeRow).join('')+'</div>':
   empty('No transactions yet. Log one above or import a bank statement.'))+
  (all.length>5?'<p class="finance-recent-count">Showing 5 of '+all.length+' saved transactions</p>':'')+
  '<div class="finance-activity-links">'+button('All transactions','finance-history-open','text-btn')+
  button('Spending insights','finance-insights-open','text-btn')+'</div></section>';
}
function financeHistoryOptions(values,selected,allLabel){
 return '<option value="all"'+(selected==='all'?' selected':'')+'>'+esc(allLabel)+'</option>'+
  values.map(value=>'<option value="'+esc(value)+'"'+(value===selected?' selected':'')+'>'+esc(value)+'</option>').join('');
}
function financeHistoryMatches(){
 const query=financeHistoryQuery.trim().toLocaleLowerCase();
 const matches=(data.transactions||[]).filter(tx=>{
  if(financeHistoryKind!=='all'&&tx.kind!==financeHistoryKind)return false;
  if(financeHistoryMonth!=='all'&&!tx.date.startsWith(financeHistoryMonth))return false;
  if(financeHistoryCategory!=='all'&&(tx.category||'Uncategorized')!==financeHistoryCategory)return false;
  if(financeHistoryReview!=='all'){
   const flags=financeReviewFlags(tx);
   if(financeHistoryReview==='needs-review'?!flags.length:!flags.includes(financeHistoryReview))return false;
  }
  if(!query)return true;
  const text=[tx.description,tx.bankDescription,tx.category,tx.subcategory,tx.merchant,tx.note,
   tx.itemization,tx.purchaseDate,tx.date,tx.amountCents?formatFinanceAmount(tx.amountCents):'']
   .filter(Boolean).join(' ').toLocaleLowerCase();
  return text.includes(query);
 });
 const sorted=financeNewestFirst(matches);
 return financeHistorySort==='oldest'?sorted.reverse():sorted;
}
function financeHistoryListMarkup(matches){
 if(!matches.length)return '<p class="empty">No transactions match these filters. Try a different search, month, type, or category.</p>';
 const shown=matches.slice(0,financeHistoryVisible);
 return shown.map(tx=>financeRow(tx,financeHistoryReview!=='all')).join('')+
  (matches.length>shown.length?button('Show '+Math.min(50,matches.length-shown.length)+' more','finance-history-more','outline finance-history-more'):'');
}
function financeHistoryPreset(){
 if(financeHistoryReview==='needs-review'&&financeHistoryKind==='all')return 'review';
 if(financeHistoryReview!=='all')return 'custom';
 return financeHistoryKind;
}
function financeHistoryChips(){
 const selected=financeHistoryPreset();
 return '<div class="finance-history-chips" role="group" aria-label="Quick transaction filters">'+
  [['all','All'],['expense','Expenses'],['income','Income'],['transfer','Transfers'],['review','Needs review']]
   .map(([key,label])=>button(label,'finance-history-preset','finance-filter-chip'+(selected===key?' selected':''),
    'data-preset="'+key+'" aria-pressed="'+(selected===key?'true':'false')+'"')).join('')+'</div>';
}
function financeHistory(){
 const all=data.transactions||[];
 const months=[...new Set(all.map(tx=>tx.date.slice(0,7)))].sort().reverse();
 const categories=[...new Set(all.map(tx=>tx.category||'Uncategorized'))].sort((a,b)=>a.localeCompare(b));
 const matches=financeHistoryMatches();
 const extra=financeHistoryMonth!=='all'||financeHistoryCategory!=='all'||financeHistorySort!=='newest'||financeHistoryPreset()==='custom';
 return '<div class="page-head finances-page-head"><h1>Transaction history<span class="accent">.</span></h1>'+
  '<p>Find a record or check something that needs attention.</p>'+button('← Back to Transactions','finance-history-back','outline finance-history-back')+'</div>'+
  '<section class="panel finance-history"><label class="field finance-history-search"><span>Search transactions</span>'+
  '<input type="search" data-finance-history-search placeholder="Name, bank wording, amount…" value="'+esc(financeHistoryQuery)+'" autocomplete="off"></label>'+
  financeHistoryChips()+
  '<details class="finance-history-more"'+(extra?' open':'')+'><summary>More filters'+(extra?' · active':'')+'</summary>'+
  '<div class="finance-history-filters"><label class="field"><span>Type</span><select data-finance-history-filter="kind">'+
  financeHistoryOptions(['expense','income','transfer'],financeHistoryKind,'All types')+'</select></label>'+
  '<label class="field"><span>Month</span><select data-finance-history-filter="month">'+
  financeHistoryOptions(months,financeHistoryMonth,'All months')+'</select></label>'+
  '<label class="field"><span>Category</span><select data-finance-history-filter="category">'+
  financeHistoryOptions(categories,financeHistoryCategory,'All categories')+'</select></label>'+
  '<label class="field"><span>Review</span><select data-finance-history-filter="review">'+
  financeHistoryOptions(['needs-review','uncategorized','transfer-check'],financeHistoryReview,'All records').replace('>needs-review<','>Needs review<').replace('>uncategorized<','>Uncategorized<').replace('>transfer-check<','>Possible transfers<')+'</select></label>'+
  '<label class="field"><span>Order</span><select data-finance-history-filter="sort"><option value="newest"'+(financeHistorySort==='newest'?' selected':'')+'>Newest first</option><option value="oldest"'+(financeHistorySort==='oldest'?' selected':'')+'>Oldest first</option></select></label></div></details>'+
  '<div class="finance-history-summary" data-finance-history-summary role="status">'+matches.length+' of '+all.length+' transactions</div>'+
  '<div class="finance-recent-list finance-history-list" data-finance-history-list>'+financeHistoryListMarkup(matches)+'</div>'+
  '<p class="hint">Bank dates are posted dates. Filters never modify records; edits preserve bank-source facts.</p></section>';
}
function refreshFinanceHistoryList(){
 const list=document.querySelector('[data-finance-history-list]');if(!list)return;
 const matches=financeHistoryMatches();list.innerHTML=financeHistoryListMarkup(matches);
 const summary=document.querySelector('[data-finance-history-summary]');
 if(summary)summary.textContent=matches.length+' of '+(data.transactions||[]).length+' transactions';
 const selected=financeHistoryPreset();
 document.querySelectorAll('[data-action="finance-history-preset"]').forEach(chip=>{
  const active=chip.dataset.preset===selected;
  chip.classList.toggle('selected',active);chip.setAttribute('aria-pressed',String(active));
 });
 for(const [name,value] of Object.entries({kind:financeHistoryKind,month:financeHistoryMonth,category:financeHistoryCategory,review:financeHistoryReview,sort:financeHistorySort})){
  const node=document.querySelector('[data-finance-history-filter="'+name+'"]');if(node)node.value=value;
 }
 const label=document.querySelector('.finance-history-more>summary');
 if(label)label.textContent='More filters'+(financeHistoryMonth!=='all'||financeHistoryCategory!=='all'||financeHistorySort!=='newest'||selected==='custom'?' · active':'');
}
function classificationRules(){
 const rules=data.classificationRules||[];
 return '<div class="page-head finances-page-head"><h1>Merchant rules<span class="accent">.</span></h1>'+
  '<p>Rules suggest categories for every matching transaction. Nothing changes until you review and apply.</p>'+
  button('← Back to Transactions','classification-back','outline')+'</div>'+
  '<section class="panel finance-recent"><div class="section-head"><h2>Saved rules</h2>'+button('Add a rule','classification-new','primary')+'</div>'+
  (rules.length?'<div class="finance-recent-list">'+rules.map(rule=>
   '<div class="finance-row"><div class="finance-row-main"><div><strong>'+esc(rule.name)+'</strong>'+
   '<small>'+esc(rule.matchField)+' contains "'+esc(rule.matchText)+'"'+
    (rule.amountCents?' · '+formatFinanceAmount(rule.amountCents):'')+
   '</small><small>'+esc(rule.category)+(rule.subcategory?' / '+esc(rule.subcategory):'')+(rule.enabled?'':' · Disabled')+'</small></div>'+
   '<div class="finance-row-side">'+button('Edit','classification-edit','text-btn small','data-id="'+esc(rule.id)+'"')+
    button(rule.enabled?'Disable':'Enable','classification-toggle','text-btn small','data-id="'+esc(rule.id)+'"')+
    button('Delete','classification-delete','text-btn small','data-id="'+esc(rule.id)+'"')+'</div></div></div>'
  ).join('')+'</div>':empty('No rules yet. Add one to propose classifications for similar transactions.'))+
  '<div class="form-actions">'+button('Review suggestions','classification-review-open','outline')+'</div></section>';
}
function classificationRuleForm(rule=null){
 const f=rule||{name:'',matchField:'any',matchText:'',category:'',subcategory:'',merchant:'',amountCents:null,enabled:true};
 modal(rule?'Edit merchant rule':'Add merchant rule','<form class="form" data-form="classification-rule">'+
  '<input type="hidden" name="ruleId" value="'+esc(rule?.id||'')+'">'+
  input('Rule name','name',f.name,'text','required maxlength="100" placeholder="Wawa bottled water"')+
  '<label class="field"><span>Where to match</span><select name="matchField">'+
   [['any','Merchant or description'],['merchant','Merchant / manual description'],['bankDescription','Original bank description']].map(([value,label])=>
    '<option value="'+value+'"'+(f.matchField===value?' selected':'')+'>'+label+'</option>').join('')+'</select></label>'+
  input('Contains text','matchText',f.matchText,'text','required minlength="2" maxlength="120" placeholder="WAWA"')+
  input('Exact amount in dollars (optional)','ruleAmount',f.amountCents!=null?formatFinanceAmount(f.amountCents).slice(1):'','text','inputmode="decimal" placeholder="Any amount"')+
  input('Category','category',f.category,'text','required maxlength="80" placeholder="Household Supplies"')+
  input('Subcategory (optional)','subcategory',f.subcategory,'text','maxlength="80" placeholder="Bottled water"')+
  input('Merchant label (optional)','merchant',f.merchant,'text','maxlength="160" placeholder="Wawa"')+
  '<p class="hint">Matching suggestions never apply automatically. Bank amounts, source descriptions, and transaction types are protected.</p>'+
  '<button type="submit" class="primary">Save rule</button></form>');
}
function classificationReview(){
 const all=classificationRuleProposals(data.transactions||[],data.classificationRules||[]);
 const ambiguous=all.filter(p=>p.conflicts.length);
 const changes=all.filter(p=>!p.conflicts.length&&Object.keys(p.changes).length);
 const needsManual=(data.transactions||[]).filter(tx=>financeReviewFlags(tx).length).length;
 return '<div class="page-head finances-page-head"><h1>Classification review<span class="accent">.</span></h1>'+
  '<p>Review suggestions across all imported and manually entered transactions before changing anything.</p>'+
  button('← Back to Finances','classification-back','outline')+'</div>'+
  '<section class="panel finance-recent"><h2>Review queue</h2><p class="body-copy">'+changes.length+
  ' rule suggestion'+(changes.length===1?'':'s')+' · '+ambiguous.length+' conflicting rule match'+
  (ambiguous.length===1?'':'es')+' · '+needsManual+' categorization/transfer flag'+(needsManual===1?'':'s')+'.</p>'+
  '<div class="form-actions">'+button('Manage merchant rules','classification-rules-open','outline')+
  button('Review history flags','finance-review-open','outline')+'</div>'+
  (changes.length?'<div class="finance-recent-list">'+changes.slice(0,classificationReviewVisible).map(p=>{
   const tx=p.transaction,details=Object.entries(p.changes).map(([field,change])=>
    esc(field)+': '+esc(change.before||'(blank)')+' → '+esc(change.after)).join(' · ');
   return '<div class="finance-row"><div class="finance-row-main"><div><strong>'+esc(tx.description)+'</strong>'+
    '<small>'+esc(tx.date)+' · '+formatFinanceAmount(tx.amountCents)+' · '+esc(p.ruleNames.join(', '))+'</small>'+
    '<small>'+details+'</small></div></div></div>';
  }).join('')+'</div>':empty('No actionable merchant-rule suggestions. The full ledger remains unchanged.'))+
  (changes.length>classificationReviewVisible?button('Show more','classification-review-more','outline'):'')+
  (changes.length?'<div class="form-actions">'+button('Preview '+changes.length+' rule suggestions','classification-preview','primary')+'</div>':'')+
  (ambiguous.length?'<p class="hint">Conflicting rules were excluded. Edit those rules before trying again.</p>':'')+
  '</section>';
}


function financeInsightBreakdown(title,groups,total){
 const visible=groups.slice(0,12),rest=groups.slice(12);
 if(rest.length)visible.push({name:'Remaining '+(title==='Categories'?'categories':'merchants'),
  amountCents:rest.reduce((n,g)=>n+g.amountCents,0),count:rest.reduce((n,g)=>n+g.count,0)});
 return '<section class="panel finance-insight-section"><h2>'+esc(title)+'</h2>'+
  (visible.length?'<div class="finance-insight-breakdown">'+visible.map(g=>{
    const percent=total>0?Math.min(100,100*g.amountCents/total):0;
    return '<div class="finance-insight-breakdown-item"><div class="finance-insight-breakdown-text"><strong>'+esc(g.name)+
     '</strong><b>'+formatFinanceAmount(g.amountCents)+'</b></div>'+
     '<div class="finance-insight-meter" role="img" aria-label="'+esc(g.name)+': '+percent.toFixed(1)+' percent of recorded expenses">'+
     '<span style="width:'+percent.toFixed(1)+'%"></span></div>'+
     '<small>'+g.count+' transaction'+(g.count===1?'':'s')+' · '+percent.toFixed(1)+'% of expenses</small></div>';
  }).join('')+'</div>':empty('No expenses in this range.'))+'</section>';
}
function financeInsights(){
 const periods=financeInsightPeriods(data.transactions||[]);
 if(!periods.some(p=>p.value===financeInsightPeriod))financeInsightPeriod='all';
 const r=summarizeFinanceInsights(data.transactions||[],financeInsightPeriod,localDate());
 const card=(label,value,detail)=>'<div class="finance-insight-metric"><small>'+esc(label)+'</small>'+
   '<strong>'+formatFinanceAmount(value)+'</strong><span>'+esc(detail)+'</span></div>';
 return '<div class="page-head finances-page-head"><h1>Spending insights<span class="accent">.</span></h1>'+
  '<p>Read-only summaries of saved classifications, not estimates of individual purchases.</p>'+
  button('← Back to Transactions','finance-insights-back','outline finance-history-back')+'</div>'+
  '<section class="panel finance-insight-intro"><label class="field"><span>Date range</span>'+
  '<select data-finance-insight-period aria-label="Spending insights date range">'+periods.map(p=>
   '<option value="'+esc(p.value)+'"'+(p.value===financeInsightPeriod?' selected':'')+'>'+esc(p.label)+'</option>').join('')+
  '</select></label><p class="hint">Imported bank records use posted dates; receipt purchase dates may differ.</p>'+
  '<div class="finance-insight-cards">'+
  card('Expenses',r.expenseCents,'Saved as expense')+
  card('Income / credits',r.incomeCents,'Includes refunds if categorized as income')+
  card('Transfers out',r.transferOutCents,'Original bank debits only')+
  card('Transfers in',r.transferInCents,'Original bank credits only')+'</div>'+
  '<p class="finance-insight-footnote">'+r.recordCount+' transactions in range. Transfers are not spending or earned income.'+
  (r.unknownTransferCount?' '+r.unknownTransferCount+' transfer'+(r.unknownTransferCount===1?'':'s')+
    ' totaling '+formatFinanceAmount(r.unknownTransferCents)+' lack a direction and are excluded from transfer in/out.':'')+
  '</p></section>'+
  '<section class="panel finance-insight-quality"><h2>Classification coverage</h2>'+
  '<p>'+r.uncategorizedCount+' uncategorized expense'+(r.uncategorizedCount===1?'':'s')+' ('+
   formatFinanceAmount(r.uncategorizedCents)+') · '+r.reviewCount+' flagged transaction'+(r.reviewCount===1?'':'s')+'</p>'+
  (r.reviewCount?button('Review flagged transactions','finance-review-open','outline'):'')+
  '<p class="hint">Review flags are incomplete: some incorrect categories may not be detected. Results can change as you clarify transactions.</p></section>'+
  '<section class="panel finance-insight-convenience"><h2>'+formatFinanceAmount(r.convenienceCents)+'</h2>'+
  '<p>Only saved Convenience Food expenses. Restaurants, groceries, and mixed purchases remain separate.</p></section>'+
  financeInsightBreakdown('Categories',r.categories,r.expenseCents)+
  financeInsightBreakdown('Merchants',r.merchants,r.expenseCents);
}


const budgetMoney=cents=>(cents<0?'−':'')+formatFinanceAmount(Math.abs(cents));
const budgetValue=cents=>cents===null?'':(Math.abs(cents)/100).toFixed(2).replace(/\.00$/,'');
const budgetDollar=value=>{
 const trimmed=String(value||'').trim(),negative=trimmed.startsWith('-');
 if(/^[-+]?0(?:\.0{1,2})?$/.test(trimmed))return 0;
 return(negative?-1:1)*parseFinanceAmount(negative?trimmed.slice(1):trimmed);
};
async function budgetCommit(plan){
 const next=structuredClone(data);next.budgetPlan=normalizeBudgetPlan(plan);
 const normalized=normalizeData(next);
 if(account&&!offlineWorkspace)encodeState(normalized);
 data=normalized;
 await persist();
}
function budgetScheduleForm(rule=null,preset=''){
 const payday=!rule&&preset==='payday';
 const r=rule||{id:'',name:payday?'Paycheck':'',kind:payday?'income':'expense',amountCents:0,
  frequency:payday?'weekly':'monthly',startDate:localDate(),occurrences:{}};
 modal(rule?'Edit scheduled item':payday?'Set up your payday':preset==='bill'?'Add recurring bill':'Schedule a bill or payday',
  '<form class="form" data-form="budget-schedule">'+
  (payday?'<p class="body-copy">Enter your expected take-home pay and the date of a paycheck. Choose how often it repeats. Income is only marked received when you confirm the deposit.</p>':'')+
  '<input type="hidden" name="budgetId" value="'+esc(r.id)+'">'+
  input('Name','budgetName',r.name,'text','maxlength="120" required placeholder="Car payment"')+
  '<label class="field"><span>Type</span><select name="budgetKind"><option value="expense"'+(r.kind==='expense'?' selected':'')+'>Payment / expense</option>'+
   '<option value="income"'+(r.kind==='income'?' selected':'')+'>Paycheck / incoming money</option></select></label>'+
  input('Amount (USD)','budgetAmount',budgetValue(r.amountCents),'text','required inputmode="decimal" placeholder="366.00"')+
  input(payday?'Payday date':'First due date','budgetStartDate',r.startDate,'date','required')+
  '<label class="field"><span>Repeat</span><select name="budgetFrequency">'+
   [['once','One time'],['weekly','Weekly'],['biweekly','Every two weeks'],['monthly','Monthly']].map(([value,label])=>
   '<option value="'+value+'"'+(r.frequency===value?' selected':'')+'>'+label+'</option>').join('')+'</select></label>'+
  '<details class="finance-more"><summary>Optional ending date</summary>'+input('Stop repeating after','budgetEndDate',r.endDate||'','date','')+'</details>'+ 
  '<p class="hint">'+(payday?'Use a recent or upcoming payday to anchor the pay periods. The date and amount can be changed later.':'Monthly repeats use the same date, or the last day of shorter months. Editing a rule keeps existing markers; review them when dates change.')+'</p>'+
  '<button type="submit" class="primary">'+(payday?'Save payday':'Save schedule')+'</button></form>');
}
// Dates/statuses remain sourced from budget-model.js: manual, never bank-confirmed.
const budgetDate=date=>new Date(date+'T12:00:00Z').toLocaleDateString('en-US',{month:'short',day:'numeric',timeZone:'UTC'});
const budgetDateLong=date=>new Date(date+'T12:00:00Z').toLocaleDateString('en-US',{month:'short',day:'numeric',year:'numeric',timeZone:'UTC'});
const budgetDateShift=(date,offset)=>new Date(Date.parse(date+'T00:00:00Z')+offset*86400000).toISOString().slice(0,10);
const budgetRepeatLabel=frequency=>({once:'Once',weekly:'Weekly',biweekly:'Every two weeks',monthly:'Monthly'})[frequency]||frequency;
function budgetEventRow(e,today){
 const attrs='data-id="'+esc(e.id)+'" data-date="'+esc(e.date)+'"';
 return '<div class="budget-event budget-action-event'+(e.date<today?' budget-past-event':'')+'">'+
 '<div class="budget-event-copy"><small>'+esc(budgetDate(e.date))+(e.date<today?' · Unmarked past date':e.date===today?' · Today':'')+'</small>'+
 '<strong>'+esc(e.name)+'</strong><span class="budget-event-money '+esc(e.kind)+'">'+(e.kind==='income'?'+':'−')+
 formatFinanceAmount(e.amountCents)+'</span></div>'+
 '<div class="budget-row-actions">'+button(e.kind==='income'?'Received':'Paid','budget-mark-paid','primary budget-event-primary',attrs)+
 button('More','budget-event-options','outline budget-event-secondary',attrs)+'</div></div>';
}
function financeBudget(){
 const plan=data.budgetPlan,day=localDate(),month=budgetMonth;
 let report;try{report=budgetForecast(plan,day,35);}catch{report={configured:false,stale:true,shortfall:false};}
 const events=budgetOccurrences(plan,budgetDateShift(day,-14),budgetDateShift(day,35));
 const next14=budgetDateShift(day,14);
 const due=events.filter(e=>e.status==='pending'&&e.date<=next14);
 const later=events.filter(e=>e.status==='pending'&&e.date>next14);
 const completed=events.filter(e=>e.status!=='pending');
 const soon=due.filter(e=>e.date>=day);
 const billTotal=soon.filter(e=>e.kind==='expense').reduce((sum,e)=>sum+e.amountCents,0);
 const schedules=plan.schedules,limits=budgetMonthSpending(plan,data.transactions||[],month);
 const forecastReady=report.configured&&!report.stale&&schedules.length>0;
 const noBalance=plan.balanceCents===null;
 const monthText=new Date(month+'-01T12:00:00Z').toLocaleDateString('en-US',{month:'long',year:'numeric',timeZone:'UTC'});
 return '<div class="page-head finances-page-head budget-page-head">'+
 '<h1>Planning<span class="accent">.</span></h1></div>'+financeNav('planning')+
 '<section class="panel budget-overview budget-focus"><div class="section-head"><div>'+
 '<h2>'+(noBalance?'Not set':budgetMoney(plan.balanceCents))+'</h2></div>'+
 button(noBalance?'Enter balance':'Update','budget-balance','outline')+'</div>'+
 '<p class="finance-source">'+(noBalance?'Enter your available balance to forecast.':
 'Entered '+esc(budgetDateLong(plan.balanceAsOf))+' · manual balance.')+'</p>'+
 (report.stale?'<p class="budget-warning" role="status">Update your available cash to today before trusting a forecast.</p>':'')+
 (forecastReady&&report.shortfall?'<p class="budget-warning" role="status">Your entered cash and planned events project a shortfall within 35 days.</p>':'')+
 '<div class="budget-cash-glance"><div><small>Planned bills · next 14 days</small><strong>'+budgetMoney(billTotal)+
 '</strong></div><div><small>Unmarked dates · next 14 days</small><strong>'+soon.length+'</strong></div></div>'+
 '<p class="budget-provenance">Based on entered schedules; future paychecks are not current cash.</p></section>'+
 '<section class="panel budget-schedules budget-attention"><div class="section-head"><div>'+
 '<h2>Payments & income</h2></div>'+button('+ Add','budget-schedule-new','primary')+'</div>'+
 (due.length?'<div class="budget-occurrences">'+due.map(e=>budgetEventRow(e,day)).join('')+'</div>':
 empty(schedules.length?'No unmarked dates in the past 14 days or next 14 days.':'Add a bill or payday to start your calendar.'))+
 (later.length?'<details class="budget-drawer budget-future"><summary>Later dates · '+later.length+' in the next 35 days</summary>'+
 '<div class="budget-occurrences">'+later.map(e=>budgetEventRow(e,day)).join('')+'</div></details>':'')+
 (completed.length?'<details class="budget-drawer budget-completed"><summary>Marked dates · '+completed.length+'</summary>'+
 completed.map(e=>'<div class="budget-event budget-done-event"><div><small>'+esc(budgetDate(e.date))+'</small><strong>'+
 esc(e.name)+'</strong><span class="budget-event-done-state">'+(e.status==='skipped'?'Skipped':e.kind==='income'?'Received':'Paid')+'</span></div>'+
 button('Undo','budget-mark-pending','outline small','data-id="'+esc(e.id)+'" data-date="'+esc(e.date)+'"')+'</div>').join('')+'</details>':'')+
 (budgetFeedback?'<p class="budget-feedback" role="status">'+esc(budgetFeedback)+'</p>':'')+
 '<p class="budget-provenance">Paid and Received do not create bank transactions.</p></section>'+
 '<details class="panel budget-drawer budget-manage-rules"><summary><span><strong>Manage recurring plans</strong><small>'+
 schedules.length+' schedule'+(schedules.length===1?'':'s')+' · edit bills and paydays</small></span></summary>'+
 '<div class="budget-drawer-inner">'+(schedules.length?schedules.map(r=>
 '<div class="budget-rule-row"><div><strong>'+esc(r.name)+'</strong><small>'+esc(budgetRepeatLabel(r.frequency))+
 ' · Starts '+esc(budgetDateLong(r.startDate))+(r.endDate?' · Ends '+esc(budgetDateLong(r.endDate)):'')+
 ' · '+(r.kind==='income'?'Income ':'Bill ')+formatFinanceAmount(r.amountCents)+'</small></div>'+
 '<div class="budget-row-actions">'+button('Edit','budget-schedule-edit','outline small','data-id="'+esc(r.id)+'"')+
 button('Remove','budget-schedule-delete','text-btn small','data-id="'+esc(r.id)+'"')+'</div></div>').join(''):
 empty('No scheduled rules yet.'))+button('+ Add bill or payday','budget-schedule-new','outline budget-add-rule')+
 '</div></details>'+
 '<section class="panel budget-limits budget-category-caps"><div class="section-head"><div>'+
 '<h2>'+esc(monthText)+'</h2></div>'+button('+ Add limit','budget-limit-new','outline')+'</div>'+
 '<label class="field budget-month-select"><span>Review another month</span><input type="month" data-budget-month value="'+esc(month)+'"></label>'+
 (limits.length?'<div class="finance-insight-breakdown">'+limits.map(row=>{
  const percent=Math.max(0,Math.min(100,row.percent));
  return '<div class="finance-insight-breakdown-item budget-category-item"><div class="finance-insight-breakdown-text">'+
  '<strong>'+esc(row.category)+'</strong><b>'+formatFinanceAmount(row.actualCents)+' / '+formatFinanceAmount(row.limitCents)+'</b></div>'+
  '<div class="finance-insight-meter"><span style="width:'+percent.toFixed(1)+'%"></span></div>'+
  '<small>'+(row.remainingCents<0?'Over by '+budgetMoney(-row.remainingCents):budgetMoney(row.remainingCents)+' remaining')+'</small>'+
  '<details class="budget-inline-tools"><summary>Manage limit</summary><div class="budget-row-actions">'+
  button('Edit','budget-limit-edit','outline small','data-category="'+esc(row.category)+'"')+
  button('Remove','budget-limit-delete','text-btn small','data-category="'+esc(row.category)+'"')+
  '</div></details></div>';
 }).join('')+'</div>':empty('No spending caps yet. Set one to compare purchases against a monthly limit.'))+
 '<p class="budget-provenance">Caps count categorized expenses only.</p></section>'+
 '<details class="panel budget-drawer budget-forecast-drawer"><summary><span><strong>35-day forecast & what-if</strong>'+
 '<small>Optional, based on your entered schedule</small></span></summary><div class="budget-drawer-inner">'+
 (forecastReady?'<div class="budget-metrics"><div><small>Projected after 35 days (if income arrives)</small><strong>'+
 budgetMoney(report.endCents)+'</strong></div><div><small>Lowest projected balance</small><strong class="'+
 (report.minimumCents<0?'budget-negative':'')+'">'+budgetMoney(report.minimumCents)+'</strong></div></div>'+
 '<form class="budget-what-if" data-form="budget-scenario"><label class="field"><span>What if I spent…?</span>'+
 '<input type="text" name="scenarioAmount" inputmode="decimal" placeholder="25.00" required></label>'+
 '<button class="outline" type="submit">Test purchase</button></form>':
 '<p class="budget-empty-forecast">'+(noBalance?'Enter a manual balance to enable this forecast.':
 report.stale?'Update your balance to today before forecasting.':'Add a bill or payday for a useful forecast.')+'</p>')+
 '<p class="budget-provenance">Not safe-to-spend guidance. Assumes all expected income arrives and your schedule is complete. No bank verification.</p></div></details>';
}
function budgetLimitForm(item=null){
 modal(item?'Edit category limit':'Add category limit','<form class="form" data-form="budget-limit">'+
  '<input type="hidden" name="previousCategory" value="'+esc(item?.category||'')+'">'+
  '<label class="field"><span>Category</span><select name="category">'+FINANCE_CATEGORIES.filter(x=>!['Uncategorized','Income','Transfers'].includes(x)).map(x=>
   '<option value="'+esc(x)+'"'+(item?.category===x?' selected':'')+'>'+esc(x)+'</option>').join('')+'</select></label>'+
  input('Monthly limit (USD)','budgetAmount',budgetValue(item?.amountCents||0),'text','required inputmode="decimal" placeholder="200.00"')+
  '<button class="primary" type="submit">Save monthly limit</button></form>');
}

// v99 — an overview built only from entered cash and planned events.
function financeNav(selected){
 const sections=[['overview','Overview','finances'],['transactions','Transactions','finance-transactions-open'],['planning','Planning','budget-open']];
 return '<nav class="finance-section-nav" aria-label="Finance sections">'+sections.map(([key,label,action])=>
  button(label,action,'finance-section-link'+(selected===key?' selected':''),selected===key?'aria-current="page"':'')).join('')+'</nav>';
}
function paycheckCard(p,index,hasBillSchedules=true){
 const current=index===0,combined=(p.periodCount||1)>1;
 const paychecks=p.paycheckEvents.map(e=>{
  const attrs='data-id="'+esc(e.id)+'" data-date="'+esc(e.date)+'"';
  return '<div class="money-detail-line"><span>'+esc(e.name)+'<small>'+esc(budgetDate(e.date))+
   ' · '+(e.status==='paid'?'Received':'Expected')+'</small></span><strong>'+
   budgetMoney(e.amountCents)+'</strong>'+button(e.status==='paid'?'Edit deposit':'Mark received','money-paycheck-received','outline small',attrs)+'</div>';
 }).join('');
 const bills=p.bills.map(e=>{
  const attrs='data-id="'+esc(e.id)+'" data-date="'+esc(e.date)+'"';
  return '<div class="money-detail-line"><span>'+esc(e.name)+'<small>Due '+esc(budgetDate(e.date))+
   ' · '+(e.bankLinked?'Bank posted':e.status==='paid'?'Paid':e.status==='skipped'?'Skipped':'Upcoming')+'</small></span>'+
   '<strong>−'+budgetMoney(e.amountCents)+'</strong>'+
   (e.bankLinked?'<small>Matched</small>':e.status==='paid'?button('Undo','budget-mark-pending','outline small',attrs):
    button('Paid','budget-mark-paid','outline small',attrs))+
   (e.status!=='skipped'&&!e.bankLinked?button('Link charge','money-link-bill','text-btn small',attrs):'')+
   button('Move','money-move-bill','text-btn small',attrs)+'</div>';
 }).join('');
 const purchases=p.spending.map(tx=>'<div class="money-detail-line"><span>'+esc(tx.merchant||tx.description)+
  '<small>'+esc(budgetDate(tx.purchaseDate||tx.date))+(tx.postedDate?' · Posted '+esc(budgetDate(tx.postedDate)):'')+
  '</small></span><strong>−'+budgetMoney(tx.amountCents)+'</strong>'+
  button('Edit','finance-edit','text-btn small','data-id="'+esc(tx.id)+'"')+'</div>').join('');
 return '<section class="panel money-paycheck-card'+(current?' money-current':'')+'">'+
  '<div class="money-period-label"><strong>'+(combined?'Both paychecks':p.future?'Upcoming check':current?'This paycheck':'Next paycheck')+
  '</strong><span>'+esc(budgetDateLong(p.start))+' – '+esc(budgetDateLong(p.endInclusive))+'</span></div>'+
  '<div class="money-ledger-line"><span>'+(combined?'Paychecks':'Paycheck')+
   (combined?' · '+p.paycheckEvents.filter(e=>e.status==='paid').length+' received / '+p.paycheckEvents.length+' total':p.received?' · received':' · expected')+'</span><strong>'+
   budgetMoney(p.incomeCents)+'</strong></div>'+
  '<details class="money-ledger-details"><summary>Paycheck details</summary>'+paychecks+'</details>'+
  '<div class="money-ledger-line"><span>− Bills from this check</span><strong>−'+budgetMoney(p.billCents)+'</strong></div>'+
  '<details class="money-ledger-details" open><summary>'+p.bills.length+' scheduled bill'+(p.bills.length===1?'':'s')+'</summary>'+
   (bills||'<p class="hint">No bills assigned. Add recurring bills in Planning.</p>')+'</details>'+
  '<div class="money-ledger-line"><span>− Other spending</span><strong>−'+budgetMoney(p.otherCents)+'</strong></div>'+
  '<details class="money-ledger-details"><summary>'+p.spending.length+' purchase'+(p.spending.length===1?'':'s')+'</summary>'+
   (purchases||'<p class="hint">No purchases assigned to this period.</p>')+'</details>'+
  '<div class="money-ledger-total"><span>'+(combined?'= Left across two checks':'= Left from this check')+'</span><strong class="'+(p.leftCents<0?'budget-negative':'')+'">'+
   budgetMoney(p.leftCents)+'</strong></div>'+
  (!hasBillSchedules?'<p class="money-expected-note" role="status">No recurring bills are set up yet. This remainder is incomplete and should not be treated as spendable money.</p>':'')+
  (!p.received?'<p class="money-expected-note">Provisional: '+(combined?'one or both checks have':'this check has')+' not been marked received. Expected income is not confirmed cash.</p>':'')+
  (current?'<form class="money-what-if" data-form="money-scenario"><label class="field"><span>If I spend…</span>'+
   '<input type="text" name="amount" inputmode="decimal" placeholder="18.00" required></label>'+
   '<button type="submit" class="outline">Calculate</button></form>':'')+
  '</section>';
}
function moneyCaps(){
 const month=budgetMonth,rows=budgetMonthSpending(data.budgetPlan,data.transactions||[],month);
 const monthText=new Date(month+'-01T12:00:00Z').toLocaleDateString('en-US',{month:'long',year:'numeric',timeZone:'UTC'});
 return '<section class="panel money-caps"><div class="section-head"><h2>Monthly category caps</h2>'+
  button('Manage','budget-open','outline small')+'</div>'+
  '<label class="field"><span>'+esc(monthText)+'</span><input type="month" data-budget-month value="'+esc(month)+'"></label>'+
  (rows.length?rows.map(row=>{
   const pct=Math.max(0,Math.min(100,row.percent));
   return '<div class="money-cap-row"><div><strong>'+esc(row.category)+'</strong><span>'+
    budgetMoney(row.remainingCents)+' left</span></div><div class="finance-insight-meter"><span style="width:'+pct+'%"></span></div>'+
    '<small>'+budgetMoney(row.actualCents)+' / '+budgetMoney(row.limitCents)+'</small></div>';
  }).join(''):'<p class="hint">Add category caps in Planning to see remaining limits here.</p>')+
  '</section>';
}
function finances(){
 const view=paycheckWindows(data.budgetPlan,data.transactions||[],localDate(),moneyWeeks);
 const plan=data.budgetPlan,hasBills=plan.schedules.some(rule=>rule.kind==='expense');
 const incomeRules=plan.schedules.filter(rule=>rule.kind==='income');
 const weekly=incomeRules.length===0||incomeRules.every(rule=>rule.frequency==='weekly');
 const displayedPeriods=moneyWeeks===2?[combinePaycheckPeriods(view.periods)].filter(Boolean):view.periods;
 return financeNav('overview')+'<div class="money-top-control"><strong>This paycheck</strong><div class="money-week-switch" role="group" aria-label="Paycheck view">'+
  button(weekly?'1 week':'1 check','money-weeks',moneyWeeks===1?'selected':'outline','data-weeks="1"')+
  button(weekly?'2 weeks':'2 checks','money-weeks',moneyWeeks===2?'selected':'outline','data-weeks="2"')+'</div></div>'+
  (view.configured?displayedPeriods.map((period,index)=>paycheckCard(period,index,hasBills)).join('')+
   (!hasBills?'<section class="panel money-setup money-setup-bills"><h2>Next: Add your regular bills</h2>'+
    '<p class="body-copy">Enter your recurring payments so Everyday can subtract them from the correct paycheck. Until then, the amount above excludes your regular bills.</p>'+
    button('+ Add a bill','money-setup-bill','primary')+'</section>':'')+
   (view.heldBackCents!==null?'<section class="panel money-held-back"><span>Held back from previous check · estimated</span><strong>'+
    budgetMoney(view.heldBackCents)+'</strong><small>Not added to this paycheck. Period starting '+esc(budgetDateLong(view.heldBackPeriod))+'.</small></section>':''):
   '<section class="panel money-setup"><h2>First: Set up your paycheck</h2>'+
   '<p class="body-copy">Add your next or most recent payday, expected deposit and pay frequency. Then add regular bills. Your bank balance is optional.</p>'+
   button('Set up payday','money-setup-payday','primary')+'</section>')+
  '<div class="money-primary-actions">'+button('+ Purchase','home-log-finance','primary')+
   button('Paste receipt CSV','finance-paste-csv','outline')+'</div>'+
  financeRecent(true)+moneyCaps()+
  (plan.unresolvedBankRows?.length?'<section class="panel money-unresolved"><strong>'+plan.unresolvedBankRows.length+
   ' unmatched bank charge'+(plan.unresolvedBankRows.length===1?'':'s')+'</strong>'+
   button('Review bank charges','money-review-unresolved','outline')+'</section>':'')+
  '<section class="panel money-account"><div class="section-head"><h2>Account balance</h2>'+
   button('Update','budget-balance','outline small')+'</div><strong>'+
   (plan.balanceCents===null?'Not entered':budgetMoney(plan.balanceCents))+'</strong><small>'+
   (plan.balanceAsOf?'Last updated '+esc(budgetDateLong(plan.balanceAsOf)):'Optional manual reference; not connected to your bank')+'</small></section>'+
  '<section class="panel money-tools"><div class="section-head"><h2>More money tools</h2></div>'+
   '<div class="money-tools-grid">'+button('Planning · bills and paydays','budget-open','outline')+
   button('All transactions','finance-history-open','outline')+
   button('Spending insights','finance-insights-open','outline')+
   button('Import Bank of America','finance-bofa-import','outline')+
   button('Transaction entry & CSV tools','finance-transactions-open','outline')+
   button('Receipt CSV format','finance-csv-example','outline')+
   button('ChatGPT export','finance-export-enrichment','outline')+
   button('Paste clarifications','finance-enrichment-paste','outline')+
   button('Merchant rules','classification-rules-open','outline')+
   button('Classification review','classification-review-open','outline')+'</div></section>';
}
function financeTransactions(){
 return '<div class="page-head finances-page-head finance-transactions-head"><h1>Transactions<span class="accent">.</span></h1>'+
  '</div>'+financeNav('transactions')+
  '<section class="panel finance-log"><div class="section-head"><div><h2>Add a transaction</h2></div></div>'+
  (financeNotice?'<p class="finance-notice" role="status">'+esc(financeNotice)+'</p>':'')+
  '<form class="finance-form" data-form="finance">'+financeFields()+
  '<button class="primary finance-save" type="submit">Add transaction</button></form></section>'+
  financeRecent()+
  '<details class="panel finance-workflows"><summary><span><strong>Import & organize</strong><small>Bank files, classification rules, CSV tools</small></span></summary>'+
  '<div class="finance-workflow-content"><p>Review all imports before saving. Original bank details and transaction IDs remain protected.</p>'+
  '<div class="finance-import-actions">'+button('Import Bank of America CSV','finance-bofa-import','outline')+
  button('Paste prepared CSV','finance-paste-csv','outline')+
  button('Export for ChatGPT','finance-export-enrichment','outline')+
  button('Paste clarifications','finance-enrichment-paste','outline')+
  button('Classification review','classification-review-open','outline')+
  button('Manage merchant rules','classification-rules-open','outline')+'</div>'+
  '<details class="finance-more finance-legacy-csv"><summary>CSV help</summary><div class="finance-import-actions">'+
  button('View CSV example','finance-csv-example','text-btn')+'</div></details></div></details>';
}
function financeQuickModal(){
 modal('Log spending',
 '<form class="form finance-form home-finance-modal" data-form="finance" data-quick-finance="true">'+financeFields(null,'home-modal')+
 '<div class="form-actions"><button class="primary finance-save" type="submit">Save transaction</button>'+
 button('Cancel','close','outline')+'</div></form>');
}
function homeSavedToast(label){
 const overlay=document.querySelector('#overlay');if(!overlay)return;
 overlay.innerHTML='<div class="home-save-toast" role="status">'+esc(label)+'</div>';
 setTimeout(()=>{const toast=overlay.querySelector('.home-save-toast');if(toast)toast.remove();},4000);
}
function financeEditForm(tx){
 if(!tx)return;
 modal('Edit transaction','<form class="form finance-edit-form" data-form="finance-edit"><input type="hidden" name="transactionId" value="'+esc(tx.id)+'">'+financeFields(tx,'edit')+
  '<div class="form-actions"><button class="primary" type="submit">Save changes</button>'+
  button('Delete','finance-delete','danger','data-id="'+esc(tx.id)+'"')+'</div></form>');
}
function financeCsvExample(){
 modal('Everyday purchase CSV','<p class="body-copy">One purchase row logs one charge. For mixed receipts, add receiptItem rows with the same purchaseId. Item amounts must total the original receipt. Account labels help later bank matching.</p>'+
  '<label class="field"><span>Itemized receipt example</span><textarea class="finance-sample" rows="7" readonly spellcheck="false">'+esc(RECEIPT_CSV_SAMPLE)+'</textarea></label>'+
  '<details><summary>Legacy transaction CSV</summary><textarea class="finance-sample" rows="5" readonly spellcheck="false">'+esc(FINANCE_CSV_SAMPLE)+'</textarea></details>'+
  '<p class="hint">Dates use YYYY-MM-DD. Exact cents are required. The photo can be processed in ChatGPT, then pasted here.</p>'+
  '<div class="form-actions">'+button('Paste CSV','finance-paste-csv','primary')+button('Close','close','outline')+'</div>');
}
function financeBankModal(){
 pendingImport=null;importReadToken++;
 modal('Import Bank of America CSV','<form class="form finance-bank-import" data-form="finance-bank-import">'+
 '<p class="body-copy">Choose the CSV downloaded from Bank of America. The bank name, posted date and exact amount stay as imported; personal labels can be added separately.</p>'+
 input('Account label','accountLabel','BofA Checking','text','maxlength="120" placeholder="e.g. BofA Checking" required')+
 '<label class="field"><span>Bank statement CSV</span><input name="file" type="file" accept=".csv,text/csv" required></label>'+
 input('Statement / batch label','statementLabel','','text','maxlength="160" placeholder="Automatically suggested from CSV dates"')+
 '<p class="hint" data-bank-label-status aria-live="polite">This label will be filled from the statement dates after you select a CSV. You can edit it.</p>'+
 '<p class="hint">Summary lines before the real Date/Description/Amount header will be skipped. Checking, savings and common card exports are recognized. Review credits, payments and transfers carefully.</p>'+
 '<button type="submit" class="primary">Preview bank records</button></form><div id="preview" role="status"></div>');
}
// Automatically name the statement from its actual dates without changing record IDs.
// If the user wrote their own label, never replace it with an inferred suggestion.
async function inferSelectedBankLabel(form,file,token){
 const label=form.elements.statementLabel,status=form.querySelector('[data-bank-label-status]');
 if(!file)return;
 if(file.size>5_000_000){if(status)status.textContent='File exceeds the 5 MB import limit.';return;}
 try{
  const text=await file.text();
  if(token!==importReadToken||!form.isConnected)return;
  const suggested=inferBofaStatementLabel(text);
  if(!suggested){
   if(status)status.textContent='Could not determine the statement dates. Enter a batch label manually before previewing.';
   return;
  }
  if(!label.value.trim()||label.value===label.dataset.autoLabel){
   label.value=suggested;label.dataset.autoLabel=suggested;
   if(status)status.textContent='Suggested from the bank statement dates. Edit this label if you prefer.';
  }else if(status)status.textContent='Custom label retained. Suggested date range: '+suggested+'.';
 }catch(error){
  if(token===importReadToken&&form.isConnected&&status)status.textContent='Could not read the selected file: '+error.message;
 }
}
function financeEnrichmentPaste(){
 importModal('enrichment','paste');
 const dialog=document.querySelector('.modal'),title=dialog?.querySelector('.modal-top h2');
 if(title)title.textContent='Paste transaction clarifications';
 const form=dialog?.querySelector('form[data-form="import"]');
 if(!form)return;
 form.querySelector('textarea[name="text"]').placeholder='recordType,id,postedDate,kind,amountCents,bankDescription,accountLabel,statementLabel,bankDirection,description,category,subcategory,merchant,note,purchaseDate,time,itemization\n'+
  'enrichment,bofa-...,2026-10-27,expense,719,RAW BANK DESCRIPTION,BofA Checking,October 2026,debit,Water cases,Household Supplies,Water,Wawa,,2026-10-26,15:30,"2 water cases — $7.19"';
 form.insertAdjacentHTML('afterbegin','<p class="body-copy">Paste the enrichment CSV returned by ChatGPT using the Everyday export. Rows update existing IDs only. Bank descriptions, bank dates and bank amounts are checked and protected.</p>');
}
function financeExportEnrichment(){
 if(!(data.transactions||[]).length){alert('Import or log transactions first so there are record IDs to clarify.');return;}
 const csv=financeEnrichmentCSV(data.transactions);
 const blob=new Blob([csv],{type:'text/csv;charset=utf-8'}),link=document.createElement('a');
 link.href=URL.createObjectURL(blob);
 link.download='everyday-finance-for-chatgpt-'+localDate()+'.csv';
 link.click();
 setTimeout(()=>URL.revokeObjectURL(link.href),1000);
}
function financeCsvPaste(){
 importModal('csv','paste');
 const dialog=document.querySelector('.modal'),title=dialog?.querySelector('.modal-top h2');
 if(title)title.textContent='Paste prepared transactions';
 const form=dialog?.querySelector('form[data-form="import"]');
 if(!form)return;
 form.querySelector('textarea[name="text"]').placeholder=RECEIPT_CSV_SAMPLE;
 form.insertAdjacentHTML('afterbegin','<p class="body-copy">Paste one purchase or a mixed receipt with purchase and receiptItem rows from ChatGPT. Preview before confirming. Screenshots are processed in ChatGPT, not uploaded to Everyday.</p>');
}

// Home and Food render the same nutrition label, number and meter geometry.
// Parent cards retain their own colors and behavior; the values never relocate.
function nutritionMetricContent(label,value,target,unit='',loading=false,homeContext=false){
 const amount=loading?'—':Math.round(value),goal=loading?'—':target;
 const suffix=unit?'<small class="nutrition-total-unit">'+unit+'</small>':'';
 const percent=loading?0:Math.min(100,Math.max(0,value/Math.max(1,target)*100));
 return '<small class="nutrition-total-label'+(homeContext?' home-metric-label':'')+'">'+label+'</small>'+
  '<span class="nutrition-total-value '+(homeContext?'home-metric-value':'food-total-number')+'">'+
    '<strong class="nutrition-total-current'+(homeContext?' home-metric-current':'')+'">'+amount+suffix+'</strong>'+
    '<span class="nutrition-total-separator'+(homeContext?' home-metric-separator':'')+'"> / </span>'+
    '<span class="nutrition-total-target'+(homeContext?' home-metric-target':'')+'">'+goal+suffix+'</span></span>'+
  '<span class="nutrition-total-meter '+(homeContext?'home-meter':'bar')+'"><span style="--nutrition-fill:'+(percent/100)+'"></span></span>';
}
function foodTotals(totals){
 return '<span class="food-total-grid">'+
  '<span class="nutrition-total-cell">'+nutritionMetricContent('CALORIES',totals.calories,data.settings.calories)+'</span>'+
  '<span class="nutrition-total-cell">'+nutritionMetricContent('PROTEIN',totals.protein,data.settings.protein,'g')+'</span></span>';
}
function foodEntryDetail(e){return `${e.t!=null?(currentFoodTrackingDate(e)!==e.date?niceDate(e.date)+' · ':'')+foodTimeLabel(e.t)+' · ':''}${fmt(e.calories*e.quantity)} cal · ${fmt(e.protein*e.quantity)}g protein${e.quantity!==1?` · ${fmt(e.quantity)} servings`:''}`;}
function foodMatches(name){
 // Prefix-match typed words while keeping each word grounded in the saved name.
 // "curr" matches "Curry"; "chick" matches "Chicken"; an unrelated brand
 // is never suggested just because "protein shake 30g" overlaps.
 const normalize=value=>String(value||'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
 const wanted=normalize(name);if(wanted.length<2)return [];
 const typed=wanted.split(' ').filter(Boolean);
 return data.foods.map(food=>{
  const candidate=normalize(food.name),words=candidate.split(' ').filter(Boolean);
  if(!typed.every(part=>words.some(word=>word.startsWith(part))))return null;
  const score=candidate===wanted?1:candidate.startsWith(wanted)?.98:
   words.some(word=>word.startsWith(wanted))?.9:.8;
  return {food,score,coverage:typed.length/Math.max(words.length,1)};
 }).filter(Boolean).sort((a,b)=>b.score-a.score||b.coverage-a.coverage||
  (b.food.lastUsed||'').localeCompare(a.food.lastUsed||'')).slice(0,5).map(x=>x.food);
}
// Scan results only prefill existing editable form fields. Nothing saves here.
const foodScanActions=()=>'<div class="food-scan-actions" role="group" aria-label="Import food nutrition">'+
 '<button type="button" data-action="food-scan-barcode">Scan barcode</button>'+
 '<button type="button" data-action="food-scan-label">Scan label</button></div>'+
 '<p class="food-scan-import-note" data-food-scan-note hidden></p>';
let scanTarget=null;
const foodScanner=createFoodScanner(result=>{
 const form=scanTarget;
 if(!form?.isConnected)throw Error('Food form closed. Reopen it to scan again.');
 const fields=form.elements;
 const referenceNote=form.querySelector('[data-reference-note]');if(referenceNote)referenceNote.hidden=true;
 if(result.name)fields.name.value=result.name;
 if(result.calories!==null)fields.calories.value=String(result.calories);
 if(result.protein!==null)fields.protein.value=String(result.protein);
 if(form.dataset.form==='food'){
  fields.cardId.value='';
  const matches=form.querySelector('.food-matches');
  if(matches)matches.innerHTML='';
  updateFoodSaveOption(form);
  if(fields.saveAsFood&&!fields.saveAsFood.closest('[hidden]'))fields.saveAsFood.checked=true;
 }
 const note=form.querySelector('[data-food-scan-note]');
 if(note){
  note.hidden=false;
  note.textContent='Imported from '+result.source+'. '+result.basis+'. Verify calories and protein before saving.'+(result.note?' '+result.note:'');
 }
});
function renderFoodMatches(form){
 const box=form.querySelector('.food-matches'),matches=foodMatches(form.elements.name.value);form.elements.cardId.value='';
 const saveOption=form.elements.saveAsFood?.closest('.save-new-food-option');if(saveOption)saveOption.hidden=false;
 box.innerHTML=matches.length?'<span class="food-match-label">Saved foods</span>'+matches.map(food=>'<button type="button" class="food-match" data-action="choose-food-match" data-id="'+esc(food.id)+'"><span><strong>'+esc(food.name)+'</strong><small>'+fmt(food.calories)+' cal · '+fmt(food.protein)+'g protein</small></span><b>Use</b></button>').join(''):'';
}
// Repeat a food by copying nutritional values into a new editable log draft.
function recentFoodRelogs(limit=4){
 const logs=foodEntriesNewestFirst(data.foodEntries||[]),seen=new Set(),found=[];
 for(const e of logs){
  const key=[String(e.name||'').trim().toLowerCase(),e.calories,e.protein,e.quantity].join('|');
  if(!e.name||seen.has(key))continue;
  seen.add(key);found.push(e);
  if(found.length>=limit)break;
 }
 return found;
}
function recentFoodRelogSection(){
 const recent=recentFoodRelogs();if(!recent.length)return '';
 return '<section class="food-relog-section" aria-label="Repeat a food log">'+
 '<div class="section-head"><div><h2>Recent foods</h2></div></div>'+
 '<div class="food-relog-list">'+recent.map(e=>'<div class="food-relog-row"><span><strong>'+esc(e.name)+'</strong>'+
 '<small>'+fmt(e.calories*e.quantity)+' cal · '+fmt(e.protein*e.quantity)+'g · '+fmt(e.quantity)+' serving'+(e.quantity===1?'':'s')+'</small></span>'+
 button('Log again','food-relog','outline small','data-id="'+esc(e.id)+'" aria-label="Log '+esc(e.name)+' again"')+
 '</div>').join('')+'</div>'+
 '<p class="hint">Copies the previous portion to the selected date. Review before saving; the original is not changed.</p></section>';
}
function foodLog(){
  const entries=foodEntriesNewestFirst(data.foodEntries.filter(e=>currentFoodTrackingDate(e)===chosenDate));
  modal('All food entries',`<div class="date-row tracking-date food-log-date"><label class="field"><input name="date" type="date" value="${esc(chosenDate)}" required aria-label="Food log date"></label>${button('Today','food-log-today','outline small','aria-label="View today"')}</div><div class="food-log-totals">${foodTotals(foodDayTotals(chosenDate))}</div><p class="hint">${entries.length} entr${entries.length===1?'y':'ies'}</p><div class="full-food-log">${entries.length?entries.map(e=>`<div class="list-row"><span><strong>${esc(e.name)}</strong><small>${foodEntryDetail(e)}</small></span>${button('Log again','food-relog','outline small',`data-id="${esc(e.id)}" aria-label="Log ${esc(e.name)} again"`)}${button('Edit','edit-entry','text-btn',`data-id="${esc(e.id)}" aria-label="Edit ${esc(e.name)}"`)}</div>`).join(''):empty('Nothing logged for this date yet.')}</div><div class="form-actions spaced">${button('+ Add food','new-food','primary')}</div>`);
}

const foodKindLabel=kind=>kind==='drink'?'Drink':'Food';
const foodAccuracyLabel=accuracy=>accuracy==='label'?'Label exact':accuracy==='estimate'?'Estimated':'Unspecified';
const foodMetaSummary=food=>[foodKindLabel(food.kind),food.serving?servingLabel(food):'',hasFoodTag(food,'ingredient')?'Ingredient':'',food.accuracy?foodAccuracyLabel(food.accuracy):''].filter(Boolean).join(' · ');
function nutritionAccuracyIcon(food){
 const accuracy=food?.accuracy||'',label=foodAccuracyLabel(accuracy);
 if(accuracy==='label')return '<span class="nutrition-accuracy nutrition-accuracy-label" aria-label="'+esc(label)+'"><svg viewBox="0 0 18 20" aria-hidden="true"><rect x="2.5" y="1.5" width="13" height="17" rx="1.8"></rect><path d="M5 5h8M5 8h8M5 11h5M5 14h8"></path></svg></span>';
 if(accuracy==='estimate')return '<span class="nutrition-accuracy nutrition-accuracy-estimate" aria-label="'+esc(label)+'"><span aria-hidden="true">~</span></span>';
 return '<span class="nutrition-accuracy nutrition-accuracy-unknown" aria-label="'+esc(label)+'"><span aria-hidden="true"></span></span>';
}
function foodQuickCard(food,pinned=false,homeContext=false){
 // One shared card for Food and Home: entire content opens food entry,
 // while the independent three-dot edit button remains usable above it.
 return '<div class="food-card '+(pinned?'food-card-pinned':'')+(homeContext?' food-card--compact':'')+'">'+
   '<button type="button" class="food-main" data-action="add-saved" data-id="'+esc(food.id)+'" aria-label="Log '+esc(food.name)+'">'+
     '<span class="food-card-title-area"><strong class="food-card-name">'+esc(food.name)+'</strong>'+
       (hasFoodTag(food,'ingredient')?'<small class="food-card-tag">Ingredient</small>':'')+'</span>'+
     '<span class="food-card-macros">'+
       '<span class="food-card-macro"><small>CALORIES</small><b>'+fmt(food.calories)+'</b></span>'+
       '<span class="food-card-macro food-card-macro-protein"><small>PROTEIN</small><b>'+fmt(food.protein)+'g</b></span>'+
     '</span></button>'+
   '<div class="food-card-controls"><button type="button" class="card-edit" data-action="edit-card" data-id="'+esc(food.id)+'" aria-label="Edit '+esc(food.name)+'">•••</button></div>'+
   '<span class="food-card-accuracy-corner" aria-hidden="true">'+nutritionAccuracyIcon(food)+'</span></div>';
}
const hasFoodTag=(food,tag)=>Array.isArray(food.tags)&&food.tags.includes(tag);
function sortFoods(list,mode){
 const copy=[...list];
 if(mode==='name')return copy.sort((a,b)=>a.name.localeCompare(b.name));
 if(mode==='calories-low')return copy.sort((a,b)=>a.calories-b.calories||a.name.localeCompare(b.name));
 if(mode==='protein-high')return copy.sort((a,b)=>b.protein-a.protein||a.name.localeCompare(b.name));
 if(mode==='kind')return copy.sort((a,b)=>(a.kind||'food').localeCompare(b.kind||'food')||a.name.localeCompare(b.name));
 return copy.sort((a,b)=>(b.lastUsed||'').localeCompare(a.lastUsed||'')||a.name.localeCompare(b.name));
}
function foodSortControl(value,scope){
 const opts=[['recent','Recent'],['name','A–Z'],['calories-low','Calories'],['protein-high','Protein'],['kind','Food / drink']];
 return '<label class="sort-control">'+(scope==='food-page'?'':'<span>Sort</span>')+'<select aria-label="Sort foods" data-sort-scope="'+scope+'">'+opts.map(([v,l])=>'<option value="'+v+'" '+(v===value?'selected':'')+'>'+(scope==='food-page'&&v==='recent'?'Sort: Recent':l)+'</option>').join('')+'</select></label>';
}

const foodNameKey=value=>String(value||'').trim().toLowerCase();
const dateDistanceDays=(a,b)=>Math.abs(Math.round((Date.parse(a+'T12:00:00')-Date.parse(b+'T12:00:00'))/86400000));
function recentSuggestionFoods(limit=8){
 const byName=new Map(data.foods.map(f=>[foodNameKey(f.name),f])),seen=new Set(),out=[];
 for(let i=data.foodEntries.length-1;i>=0&&out.length<limit;i--){const f=byName.get(foodNameKey(data.foodEntries[i].name));if(f&&!seen.has(f.id)){seen.add(f.id);out.push(f);}}
 return out;
}
function pairCompatibility(a,b,entriesByName){
 const left=entriesByName.get(foodNameKey(a.name))||[],right=entriesByName.get(foodNameKey(b.name))||[];
 if(!left.length||!right.length)return .45;
 const rightByDate=new Map();for(const e of right){if(!rightByDate.has(e.date))rightByDate.set(e.date,[]);rightByDate.get(e.date).push(e);}
 let sharedDates=0,timedDates=0,nearDates=0;
 for(const date of new Set(left.map(e=>e.date))){const l=left.filter(e=>e.date===date),r=rightByDate.get(date);if(!r?.length)continue;sharedDates++;let best=99,hasTimed=false;for(const x of l)for(const y of r)if(Number.isInteger(x.t)&&Number.isInteger(y.t)){hasTimed=true;const d=Math.abs(x.t-y.t);best=Math.min(best,Math.min(d,48-d));}if(hasTimed){timedDates++;if(best<=4)nearDates++;}}
 if(timedDates)return nearDates/timedDates;
 if(sharedDates)return .55;
 return left.length>=3&&right.length>=3?.35:.45;
}
function suggestionHistoryMap(foods,timeSlot,anchor){
 const entriesByName=new Map();
 for(const e of data.foodEntries){const key=foodNameKey(e.name);if(!entriesByName.has(key))entriesByName.set(key,[]);entriesByName.get(key).push(e);}
 const map=new Map();
 for(const food of foods){
   const matches=entriesByName.get(foodNameKey(food.name))||[],count=matches.length,last=matches.map(e=>e.date).sort().at(-1),days=last?dateDistanceDays(chosenDate,last):365;
   const frequency=Math.min(1,Math.log1p(count)/Math.log(12)),recency=Math.exp(-days/18),timed=matches.filter(e=>Number.isInteger(e.t));
   let timeAffinity=.35;if(timeSlot!=null&&timed.length)timeAffinity=timed.reduce((sum,e)=>{const d=Math.abs(e.t-timeSlot),circular=Math.min(d,48-d);return sum+Math.exp(-circular/4);},0)/timed.length;
   const co=anchor?(anchor.id===food.id?1:pairCompatibility(food,anchor,entriesByName)):.3,todayCount=matches.filter(e=>e.date===chosenDate).length;
   map.set(food.id,{count,frequency,recency,timeAffinity,co,todayCount,affinity:frequency*.30+recency*.25+timeAffinity*.25+co*.20});
 }
 return{stats:map,entriesByName};
}
function suggestionReason(combo,anchor,timeSlot,stats,proteinLeft){
 if(anchor)return 'Built around '+anchor.name;
 const values=combo.items.map(x=>stats.get(x.food.id));
 if(timeSlot!=null&&values.some(s=>s?.timeAffinity>.7))return 'Often logged around this time';
 if(values.some(s=>s?.frequency>.65))return 'Common for you';
 if(combo.protein>=Math.max(20,proteinLeft*.8))return 'Strong protein fit';
 return 'Good goal fit';
}
function suggestionCombos(anchorId='',timeSlot=null,feedback={}){
 const totals=foodDayTotals(chosenDate),calLeft=Math.max(0,data.settings.calories-totals.calories),proteinLeft=Math.max(0,data.settings.protein-totals.protein);
 const excluded=new Set(feedback.excludedIds||[]),preferred=new Set(feedback.preferIds||[]),hiddenShapes=new Set(feedback.hiddenShapes||[]);
 const all=sortFoods(data.foods.filter(f=>!excluded.has(f.id)&&Number.isFinite(f.calories)&&f.calories>=0&&Number.isFinite(f.protein)&&f.protein>=0),'recent').slice(0,60),anchor=all.find(f=>f.id===anchorId)||null;
 if(!all.length)return[];
 const context=suggestionHistoryMap(all,timeSlot,anchor),stats=context.stats;
 const ranked=all.map(food=>({food,stats:stats.get(food.id)})).sort((a,b)=>b.stats.affinity-a.stats.affinity||b.food.protein-a.food.protein).slice(0,28);
 if(anchor&&!ranked.some(x=>x.food.id===anchor.id))ranked.unshift({food:anchor,stats:stats.get(anchor.id)});
 const candidates=[];
 const singleQ=food=>food.kind==='drink'&&!hasFoodTag(food,'ingredient')?[1,2]:[0.5,1,1.5,2];
 for(const {food} of ranked)for(const q of singleQ(food))candidates.push([{food,q}]);
 const multiQ=food=>hasFoodTag(food,'ingredient')?[0.5,1,1.5]:[1];
 const pairBase=ranked.slice(0,22).map(x=>x.food);
 for(let i=0;i<pairBase.length;i++)for(let j=i+1;j<pairBase.length;j++)for(const q1 of multiQ(pairBase[i]))for(const q2 of multiQ(pairBase[j]))candidates.push([{food:pairBase[i],q:q1},{food:pairBase[j],q:q2}]);
 const tripleBase=ranked.slice(0,12).map(x=>x.food);
 for(let i=0;i<tripleBase.length;i++)for(let j=i+1;j<tripleBase.length;j++)for(let k=j+1;k<tripleBase.length;k++){
   const qs=[multiQ(tripleBase[i]).slice(0,2),multiQ(tripleBase[j]).slice(0,2),multiQ(tripleBase[k]).slice(0,2)];
   for(const q1 of qs[0])for(const q2 of qs[1])for(const q3 of qs[2])candidates.push([{food:tripleBase[i],q:q1},{food:tripleBase[j],q:q2},{food:tripleBase[k],q:q3}]);
 }
 const scored=candidates.filter(items=>!anchor||items.some(x=>x.food.id===anchor.id)).map(items=>{
   const calories=items.reduce((s,x)=>s+x.food.calories*x.q,0),protein=items.reduce((s,x)=>s+x.food.protein*x.q,0);
   const calFit=Math.abs(calories-calLeft)/Math.max(250,calLeft||250),proteinShort=Math.max(0,proteinLeft-protein)/Math.max(25,proteinLeft||25),overCal=Math.max(0,calories-calLeft)/Math.max(150,calLeft||150);
   const affinity=items.reduce((sum,x)=>sum+(stats.get(x.food.id)?.affinity||0),0)/items.length;
   const repeatPenalty=items.reduce((sum,x)=>sum+Math.min(.12,(stats.get(x.food.id)?.todayCount||0)*.04),0);
   let compatibility=1,pairs=0;if(items.length>1){let total=0;for(let i=0;i<items.length;i++)for(let j=i+1;j<items.length;j++){total+=pairCompatibility(items[i].food,items[j].food,context.entriesByName);pairs++;}compatibility=pairs?total/pairs:1;}
   const sizePenalty=Math.max(0,items.length-2)*.025,compatibilityPenalty=(1-compatibility)*.22,preferenceBonus=items.some(x=>preferred.has(x.food.id))?.14:0;
   return{items,calories,protein,score:calFit*.50+proteinShort*.38+overCal*.80+repeatPenalty+sizePenalty+compatibilityPenalty-affinity*.24-preferenceBonus};
 }).filter(x=>x.calories>0).sort((a,b)=>a.score-b.score);
 const seen=new Set(),shapeCounts=new Map(),appearances=new Map(),out=[];
 for(const s of scored){
   const key=s.items.map(x=>x.food.id+':'+x.q).sort().join('|'),shape=s.items.map(x=>x.food.id).sort().join('|');if(hiddenShapes.has(shape)||seen.has(key)||(shapeCounts.get(shape)||0)>=2)continue;
   if(!anchor&&s.items.some(x=>(appearances.get(x.food.id)||0)>=7))continue;
   seen.add(key);shapeCounts.set(shape,(shapeCounts.get(shape)||0)+1);s.reason=suggestionReason(s,anchor,timeSlot,stats,proteinLeft);out.push(s);
   for(const x of s.items)appearances.set(x.food.id,(appearances.get(x.food.id)||0)+1);
   if(out.length>=15)break;
 }
 return out;
}
function suggestionShape(suggestion){return suggestion.items.map(x=>x.food.id).sort().join('|');}
function suggestionFoodSearch(query,excludedIds=[]){
 const q=String(query||'').trim().toLowerCase();if(!q)return[];
 const excluded=new Set(excludedIds),ranked=data.foods.filter(f=>!excluded.has(f.id)&&f.name.toLowerCase().includes(q)).map(f=>({f,score:f.name.toLowerCase()===q?0:f.name.toLowerCase().startsWith(q)?1:2})).sort((a,b)=>a.score-b.score||Number(b.f.pinned)-Number(a.f.pinned)||(b.f.lastUsed||'').localeCompare(a.f.lastUsed||'')||a.f.name.localeCompare(b.f.name));
 return ranked.slice(0,8).map(x=>x.f);
}
function suggestionSearchRows(query,excludedIds=[]){
 const matches=suggestionFoodSearch(query,excludedIds);
 if(!String(query||'').trim())return '<p class="suggestion-search-hint">Search the full Saved Foods library to force a specific starting item.</p>';
 return matches.length?matches.map(f=>'<button type="button" class="suggestion-search-result" data-action="food-suggest-anchor" data-id="'+esc(f.id)+'"><span><strong>'+esc(f.name)+(f.pinned?' ★':'')+'</strong><small>'+esc(foodMetaSummary(f))+' · '+fmt(f.calories)+' cal · '+fmt(f.protein)+'g</small></span><b>Use</b></button>').join(''):'<p class="suggestion-search-hint">No saved foods match that search.</p>';
}
function refreshSuggestionSearch(){
 const input=document.querySelector('[data-suggestion-search]'),box=document.querySelector('[data-suggestion-search-results]');if(!input||!box||!foodSuggestionState)return;
 foodSuggestionState.searchQuery=input.value;box.innerHTML=suggestionSearchRows(input.value,foodSuggestionState.excludedIds||[]);
}
function foodPlanSearchRows(query=''){
 const q=String(query).trim().toLowerCase();
 const matched=sortFoods(data.foods||[],'recent').filter(f=>!q||f.name.toLowerCase().includes(q)).slice(0,9);
 return matched.length?matched.map(f=>'<button type="button" class="food-plan-choice" data-action="food-plan-add" data-id="'+esc(f.id)+'"><span><strong>'+esc(f.name)+'</strong><small>'+fmt(f.calories)+' cal · '+fmt(f.protein)+'g protein</small></span><b>+</b></button>').join(''):'<p class="body-copy">No matching saved foods.</p>';
}
function refreshFoodPlanSearch(){
 const results=document.querySelector('[data-food-plan-results]');
 if(results)results.innerHTML=foodPlanSearchRows(foodPlanSearch);
}
function foodPlan(){
 const logged=foodDayTotals(chosenDate);
 const rows=foodPlanItems.map(item=>{const food=data.foods.find(f=>f.id===item.id);return food?{food,q:item.q}:null;}).filter(Boolean);
 const plannedCal=rows.reduce((n,x)=>n+x.food.calories*x.q,0),plannedProtein=rows.reduce((n,x)=>n+x.food.protein*x.q,0);
 const projectedCal=logged.calories+plannedCal,projectedProtein=logged.protein+plannedProtein;
 modal('Plan','<div class="food-plan"><div class="food-plan-totals">'+
  '<div><small>Calories after plan</small><strong>'+Math.round(projectedCal)+' / '+fmt(data.settings.calories)+'</strong></div>'+
  '<div><small>Protein after plan</small><strong>'+Math.round(projectedProtein)+'g / '+fmt(data.settings.protein)+'g</strong></div></div>'+
  '<p class="food-plan-difference">Selected: '+Math.round(plannedCal)+' calories · '+Math.round(plannedProtein)+'g protein · Remaining: '+Math.round(data.settings.calories-projectedCal)+' cal / '+Math.round(data.settings.protein-projectedProtein)+'g</p>'+
  '<div class="food-plan-items">'+(rows.length?rows.map(({food,q})=>'<div class="food-plan-item"><span><strong>'+esc(food.name)+'</strong><small>'+fmt(food.calories*q)+' cal · '+fmt(food.protein*q)+'g</small></span><div class="food-plan-quantity"><button type="button" data-action="food-plan-step" data-id="'+esc(food.id)+'" data-delta="-0.5" aria-label="Decrease servings">−</button><output>'+fmt(q)+'×</output><button type="button" data-action="food-plan-step" data-id="'+esc(food.id)+'" data-delta="0.5" aria-label="Increase servings">+</button><button type="button" data-action="food-plan-remove" data-id="'+esc(food.id)+'" aria-label="Remove '+esc(food.name)+'">×</button></div></div>').join(''):'<p class="body-copy">Choose foods to compare a possible rest-of-day plan.</p>')+'</div>'+
  '<label class="field"><span>Find saved foods</span><input type="search" name="foodPlanSearch" value="'+esc(foodPlanSearch)+'" placeholder="Search foods" autocomplete="off"></label>'+
  '<div class="food-plan-search-results" data-food-plan-results>'+foodPlanSearchRows(foodPlanSearch)+'</div>'+
  '<p class="hint">Comparisons are estimates. Nothing is logged until you choose Log selected.</p>'+
  '<div class="food-plan-actions">'+button('Suggest','food-plan-suggest','outline')+button('Log selected','food-plan-log','primary',rows.length?'':'disabled')+'</div></div>');
}
function foodSuggestions(state=null){
 const defaults={anchorId:'',preferIds:[],excludedIds:[],hiddenShapes:[],searchQuery:'',fromPlan:false};
 const next={...defaults,...(state||{})};next.preferIds=[...new Set(next.preferIds||[])];next.excludedIds=[...new Set(next.excludedIds||[])];next.hiddenShapes=[...new Set(next.hiddenShapes||[])];
 if(next.excludedIds.includes(next.anchorId))next.anchorId='';
 foodSuggestionState=next;
 const totals=foodDayTotals(chosenDate),calLeft=Math.max(0,data.settings.calories-totals.calories),proteinLeft=Math.max(0,data.settings.protein-totals.protein),recent=recentSuggestionFoods(),suggestions=suggestionCombos(next.anchorId,null,next);
 foodSuggestionState.suggestions=suggestions;
 const anchor=next.anchorId,anchorFood=data.foods.find(f=>f.id===anchor),excluded=next.excludedIds.map(id=>data.foods.find(f=>f.id===id)).filter(Boolean),preferred=next.preferIds.map(id=>data.foods.find(f=>f.id===id)).filter(Boolean);
 const feedbackSummary=(excluded.length||preferred.length)?'<div class="suggestion-feedback-summary">'+(preferred.length?'<div><small>Favoring</small>'+preferred.map(f=>'<button type="button" data-action="food-suggest-unprefer" data-id="'+esc(f.id)+'">'+esc(f.name)+' ×</button>').join('')+'</div>':'')+(excluded.length?'<div><small>Avoiding this round</small>'+excluded.map(f=>'<button type="button" data-action="food-suggest-restore" data-id="'+esc(f.id)+'">'+esc(f.name)+' ×</button>').join('')+'</div>':'')+'</div>':'';
 const selectedAnchor=anchorFood?'<div class="suggestion-selected-anchor"><span><small>Starting with</small><strong>'+esc(anchorFood.name)+'</strong></span><button type="button" class="text-btn" data-action="food-suggest-anchor" data-id="">Clear</button></div>':'';
 modal('Fill the rest of your day','<div class="food-suggestions"><div class="suggestion-target"><span><small>Calories left</small><strong>'+Math.round(calLeft)+'</strong></span><span><small>Protein left</small><strong>'+Math.round(proteinLeft)+'g</strong></span></div><div class="suggestion-anchor"><span class="buddy-mini-label">START WITH</span><label class="suggestion-search"><span>Find any saved food</span><input type="search" data-suggestion-search value="'+esc(next.searchQuery||'')+'" placeholder="Search Saved Foods"></label><div class="suggestion-search-results" data-suggestion-search-results>'+suggestionSearchRows(next.searchQuery,next.excludedIds)+'</div>'+selectedAnchor+'<div class="suggestion-anchor-recent"><small>Recent</small><div class="suggestion-chips"><button type="button" class="'+(!anchor?'selected':'')+'" data-action="food-suggest-anchor" data-id="">Anything</button>'+recent.filter(f=>!next.excludedIds.includes(f.id)).map(f=>'<button type="button" class="'+(anchor===f.id?'selected':'')+'" data-action="food-suggest-anchor" data-id="'+esc(f.id)+'">'+esc(f.name)+'</button>').join('')+'</div></div></div>'+feedbackSummary+'<p class="body-copy">Ranked from your remaining goals plus your own logging history. Search or Recent can force a specific starting food. Feedback below only changes this suggestion round.</p>'+(suggestions.length?'<div class="suggestion-list">'+suggestions.map((s,i)=>'<article class="suggestion-card suggestion-card-feedback"><div class="suggestion-card-copy"><span>'+s.items.map(x=>'<strong>'+(x.q===1?'':fmt(x.q)+'× ')+esc(x.food.name)+'</strong>').join('')+'</span><em>'+esc(s.reason)+'</em></div><div class="suggestion-card-macros">'+Math.round(s.calories)+' cal · '+Math.round(s.protein)+'g protein</div><div class="suggestion-card-actions"><button type="button" class="primary small" data-action="apply-food-suggestion" data-index="'+i+'">'+(next.fromPlan?'Try in plan':'Add')+'</button><button type="button" class="text-btn" data-action="food-suggest-more" data-index="'+i+'">More like this</button><button type="button" class="text-btn" data-action="food-suggest-avoid" data-index="'+i+'">Avoid…</button><button type="button" class="text-btn" data-action="food-suggest-skip" data-index="'+i+'">Skip</button></div></article>').join('')+'</div>':'<p class="empty">No combinations match the current feedback. Remove an avoided item or reset Start with to Anything.</p>')+'</div>');
}
function foodSuggestionAvoidPicker(index){
 const suggestion=foodSuggestionState?.suggestions?.[index];if(!suggestion)return;
 if(suggestion.items.length===1){foodSuggestions({...foodSuggestionState,excludedIds:[...(foodSuggestionState.excludedIds||[]),suggestion.items[0].food.id]});return;}
 const snapshot={...foodSuggestionState};
 modal('Avoid an item', '<div class="suggestion-avoid-picker"><p class="body-copy">Exclude one item from this suggestion round. This does not change the saved food itself.</p>'+suggestion.items.map(x=>'<button type="button" class="food-library-item" data-action="food-suggest-exclude" data-id="'+esc(x.food.id)+'"><span><strong>'+esc(x.food.name)+'</strong><small>Hide from current suggestions</small></span><b>×</b></button>').join('')+'</div>',()=>foodSuggestions(snapshot));
}

function food() {
  if(cooking.tab==='cooking')return cooking.tabs()+cooking.home();
  const totals=foodDayTotals(chosenDate),entries=foodEntriesNewestFirst(data.foodEntries.filter(x=>currentFoodTrackingDate(x)===chosenDate));
  const foods=sortFoods(data.foods,foodSort);
  return cooking.tabs()+'<section class="food-day"><button type="button" class="daily-food-card" data-action="food-log" aria-label="Open complete food log for '+esc(chosenDate)+'" aria-haspopup="dialog">'+foodTotals(totals)+'<span class="food-preview-heading"><strong>'+(chosenDate===currentTrackingDate()?"Today's food log":'Food log · '+esc(niceDate(chosenDate)))+'</strong><small>'+entries.length+' entr'+(entries.length===1?'y':'ies')+'</small></span><span class="food-preview">'+(entries.length?entries.map(e=>'<span class="food-preview-row"><strong>'+esc(e.name)+'</strong><small>'+foodEntryDetail(e)+'</small></span>').join(''):'<span class="food-preview-empty">Nothing logged for this date yet.</span>')+'</span><span class="food-log-open">'+'Edit food log'+' <span aria-hidden="true">↗</span></span></button><div class="food-add-row">'+button('+ Log food','new-food','primary small')+button('Plan','food-plan-open','outline small')+'</div></section>'+'<section><div class="section-head food-section-title"><h2>Saved foods</h2><div class="section-actions">'+foodSortControl(foodSort,'food-page')+button('Food Library','food-library','outline small')+'</div></div>'+(foods.length?'<div class="food-grid">'+foods.map(f=>foodQuickCard(f)).join('')+'</div>':empty('Saved foods appear here for quick logging. Use Food Library to create definitions without adding them to a day.'))+'</section>';
}
function savedWorkouts(){return Array.isArray(data.workoutTemplates)?data.workoutTemplates:Object.entries(templateExercises).map(([name,exercises],i)=>({id:'legacy-'+i,name,exercises}));}
function workoutByName(name){const list=savedWorkouts();return list.find(w=>w.name===name)||list[0];}
function exerciseDefinition(exerciseId){return data.exerciseDefinitions?.find(e=>e.id===exerciseId);}
function resolveWorkoutExercise(item){const def=exerciseDefinition(item.exerciseId);return def?{...def,repMin:item.repMin,repMax:item.repMax,targetSets:item.targetSets||2,restSeconds:item.restSeconds??90,...(item.cue?{cue:item.cue}:{})}:null;}
function workoutExercises(w){return (w?.exercises||[]).map(resolveWorkoutExercise).filter(Boolean);}
function exerciseCatalog(){const map=new Map();for(const e of data.exerciseDefinitions||[])map.set(e.name.toLowerCase()+'|'+e.equipment,e);for(const l of data.lifts){const e={name:l.exercise,equipment:l.equipment||'other'},key=e.name.toLowerCase()+'|'+e.equipment;if(!map.has(key))map.set(key,e);}return [...map.values()].sort((a,b)=>a.name.localeCompare(b.name)||a.equipment.localeCompare(b.equipment));}
function equipmentLabel(type){return ({machine:'Machine',cable:'Cable',dumbbell:'Dumbbell',bench:'Bench',calisthenics:'Calisthenics',other:'Other'})[type]||'Other';}
function equipmentGlyph(type){
 const icons={
  dumbbell:'<svg viewBox="0 0 120 72" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"><path d="M37 36h46"/><path d="M30 21v30M20 26v20M90 21v30M100 26v20"/></g></svg>',
  cable:'<svg viewBox="0 0 100 116" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><path d="M38 26L44 15Q50 8 56 15L62 26" stroke-width="5"/><circle cx="50" cy="52" r="26"/><circle cx="50" cy="52" r="19" stroke-width="3" opacity=".6"/><circle cx="50" cy="52" r="5" fill="currentColor" stroke="none"/><path d="M24 52L14 108M76 52V108" stroke-width="5"/></g></svg>',
  machine:'<svg viewBox="0 0 120 100" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"><path d="M25 89V15h66v74"/><rect x="31" y="28" width="13" height="47" rx="3"/><path d="M66 30v24M53 54h31M57 54v28M80 54v28M51 82h35"/></g></svg>',
  bench:'<svg viewBox="0 0 120 72" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="7" stroke-linecap="round"><path d="M24 37h72M35 37l-8 25M85 37l8 25"/></g></svg>',
  calisthenics:'<svg viewBox="0 0 120 90" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="6" stroke-linecap="round"><circle cx="60" cy="18" r="8"/><path d="M60 27v27M60 36L37 48M60 36l23 12M60 54L43 78M60 54l17 24"/></g></svg>',
  other:'<svg viewBox="0 0 80 80" aria-hidden="true"><circle cx="40" cy="40" r="24" fill="none" stroke="currentColor" stroke-width="6"/></svg>'
 };return icons[type]||icons.other;
}
function exerciseMatches(name){const normalize=v=>v.toLowerCase().replace(/[^a-z0-9]+/g,' ').trim(),wanted=normalize(name);if(wanted.length<2)return [];const wantedWords=new Set(wanted.split(' ').filter(Boolean));return exerciseCatalog().map(exercise=>{const candidate=normalize(exercise.name),words=new Set(candidate.split(' ').filter(Boolean)),shared=[...wantedWords].filter(word=>words.has(word)).length,union=new Set([...wantedWords,...words]).size;const score=wanted===candidate?1:candidate.startsWith(wanted)?.95:candidate.includes(wanted)?.9:wanted.includes(candidate)?.85:union?shared/union:0;return{exercise,score};}).filter(x=>x.score>=.35).sort((a,b)=>b.score-a.score||a.exercise.name.localeCompare(b.exercise.name)).slice(0,6).map(x=>x.exercise);}
function renderExerciseMatches(form){const box=form.querySelector('.exercise-matches'),matches=exerciseMatches(form.elements.exercise.value);box.innerHTML=matches.length?'<span class="food-match-label">Existing exercises</span>'+matches.map(e=>'<button type="button" class="food-match" data-action="choose-exercise-match" data-name="'+esc(e.name)+'" data-equipment="'+esc(e.equipment)+'"><span><strong>'+esc(e.name)+'</strong><small>'+equipmentLabel(e.equipment)+(lastLift(e.name,'',e.equipment)?.date?' · Last logged '+niceDate(lastLift(e.name,'',e.equipment).date):'')+'</small></span><b>Use</b></button>').join(''):'';}

/* One canonical exercise-card renderer, shared by Lifting, Buddy, Library, and Progress. */
function buddyMovementLabel(e){
 const type=buddyMovement(e);if(type==='neutral')return '';
 return '<span class="exercise-movement-label movement-'+type+'" aria-label="'+type+' movement"><b aria-hidden="true">'+(type==='push'?'↗':'↙')+'</b> '+type.toUpperCase()+'</span>';
}
function exerciseCardMarkup(e,{action,attrs='',modifier='',summary='',trailing='›',right='',setup=e.setup||''}={}){
 const equipment=esc(e.equipment||'other'),name=esc(e.name),movement=buddyMovement(e);
 return `<button type="button" class="exercise exercise-card ${esc(modifier)} equipment-${equipment} movement-${movement}" data-action="${esc(action)}" ${attrs}><span class="equipment-art" aria-hidden="true">${equipmentGlyph(e.equipment)}</span><span class="exercise-copy"><span class="exercise-card-type-row"><small class="equipment-label">${equipmentLabel(e.equipment)}</small>${buddyMovementLabel(e)}</span><span class="exercise-name-row"><strong>${name}</strong>${setup?`<small class="exercise-setup-inline">${esc(setup)}</small>`:''}</span>${summary?`<small class="exercise-card-summary">${summary}</small>`:''}</span>${right||`<b class="exercise-card-trailing" aria-hidden="true">${esc(trailing)}</b>`}</button>`;
}

function exerciseCardWithMuscles(e,card,{settings=false}={}){
 const routine=settings?workoutByName(workout):null;
 const item=routine?.exercises.find(x=>x.exerciseId===e.id);
 const targets=item?'<button type="button" class="routine-exercise-settings" data-action="routine-exercise-settings" data-routine="'+esc(routine.id)+'" data-id="'+esc(e.id)+'" aria-label="Edit rep targets, equipment and muscles for '+esc(e.name)+'">'+
  esc(item.targetSets||2)+' sets · '+esc(item.repMin||6)+'–'+esc(item.repMax||12)+' reps <span>EDIT</span></button>':'';
 return '<div class="exercise-muscle-wrapper'+(targets?' has-target-settings':'')+'">'+card+
 '<button type="button" class="exercise-muscle-peek" data-action="muscle-guide" data-name="'+esc(e.name)+'" data-equipment="'+esc(e.equipment||'other')+'" aria-label="Show muscle diagram for '+esc(e.name)+'" title="Muscle groups">'+muscleMiniMarkup(e)+'</button>'+targets+'</div>';
}
function openMuscleGuide(name,equipment='other',onBack=null){
 if(!name)return;
 const exercise=data.exerciseDefinitions?.find(e=>e.name.toLowerCase()===name.toLowerCase()&&e.equipment===equipment)||data.exerciseDefinitions?.find(e=>e.name.toLowerCase()===name.toLowerCase());
 modal(name+' · Muscles',muscleGuideMarkup(exercise||name),onBack);
}
function muscleRelatedExercises(group){
 return (data.exerciseDefinitions||[]).flatMap(e=>{
  const profile=exerciseMuscleProfile(e);
  const role=profile?.primary.includes(group)?'primary':profile?.secondary.includes(group)?'secondary':null;
  return role?[{name:e.name,equipment:e.equipment||'other',role}]:[];
 }).sort((a,b)=>a.name.localeCompare(b.name));
}
function openMuscleGroupDetail(group,name){
 if(!group||!name)return;
 modal(muscleGroupLabel(group),muscleGroupDetailsMarkup(group,muscleRelatedExercises(group)),()=>openMuscleGuide(name));
}
function exerciseCard(e){const prior=lastLift(e.name,'',e.equipment);return exerciseCardMarkup(e,{action:'new-lift',attrs:`data-name="${esc(e.name)}" data-equipment="${esc(e.equipment)}"`,summary:esc(prior?`Last: ${describeLift(prior)}`:'First time · start where you are'),trailing:'+'});}

function filteredExerciseLibrary(){
 let defs=[...(data.exerciseDefinitions||[])],q=exerciseLibrarySearch.trim().toLowerCase();
 if(q)defs=defs.filter(e=>e.name.toLowerCase().includes(q)||equipmentLabel(e.equipment).toLowerCase().includes(q)||(e.setup||'').toLowerCase().includes(q));
 if(exerciseLibraryFilter!=='all')defs=defs.filter(e=>e.equipment===exerciseLibraryFilter);
 return defs.sort((a,b)=>exerciseLibrarySort==='equipment'?a.equipment.localeCompare(b.equipment)||a.name.localeCompare(b.name):a.name.localeCompare(b.name)||a.equipment.localeCompare(b.equipment));
}
function exerciseLibraryRows(){
 const defs=filteredExerciseLibrary();
 return defs.length?defs.map(e=>exerciseCardMarkup(e,{action:'edit-exercise-def',attrs:`data-id="${esc(e.id)}"`,modifier:'library-exercise',summary:e.setup?'':esc('No setup saved')})).join(''):'<p class="empty">No exercises match these filters.</p>';
}
function refreshExerciseLibraryList(){
 const list=document.querySelector('.exercise-library-list'),count=document.querySelector('[data-exercise-library-count]');if(list)list.innerHTML=exerciseLibraryRows();if(count)count.textContent=filteredExerciseLibrary().length+' shown';
}
function exerciseLibrary(){
 const equipment=['all','machine','cable','dumbbell','bench','calisthenics','other'];
 modal('Exercise Library',`<div class="exercise-library"><div class="library-intro"><p class="body-copy">Canonical exercise definitions live here. Editing one changes the exercise used by every workout that references it, without logging anything today.</p><button type="button" class="primary small" data-action="new-exercise-def">+ New exercise</button></div><div class="library-search-row"><label class="library-search"><span>Search</span><input type="search" data-library-search="exercise" value="${esc(exerciseLibrarySearch)}" placeholder="Search exercises"></label><label class="sort-control"><span>Filter</span><select data-library-filter="exercise">${equipment.map(x=>`<option value="${x}" ${exerciseLibraryFilter===x?'selected':''}>${x==='all'?'All equipment':equipmentLabel(x)}</option>`).join('')}</select></label><label class="sort-control"><span>Sort</span><select data-sort-scope="exercise-library"><option value="name" ${exerciseLibrarySort==='name'?'selected':''}>A–Z</option><option value="equipment" ${exerciseLibrarySort==='equipment'?'selected':''}>Equipment</option></select></label></div><div class="library-result-count" data-exercise-library-count>${filteredExerciseLibrary().length} shown</div><div class="exercise-library-list">${exerciseLibraryRows()}</div></div>`);
}
// Exercise notes belong to the exercise definition, not a particular routine.
// Older workout-only notes are used as a read-only fallback until explicitly saved.
function sharedExerciseNotes(def){
 if(Object.prototype.hasOwnProperty.call(def,'notes'))return String(def.notes||'').slice(0,500);
 const key=exerciseHistoryKey(def.name,def.equipment);
 const last=[...(data.lifts||[])].filter(l=>exerciseHistoryKey(l.exercise,l.equipment||'other')===key&&typeof l.notes==='string'&&l.notes.trim())
  .sort((a,b)=>String(b.date).localeCompare(String(a.date)))[0];
 return String(last?.notes||'').slice(0,500);
}
function buddySessionNotes(e){
 const note=String(e?.notes||'').slice(0,500);
 if(!note)return '';
 // Preserve untouched legacy notes, but do not call them new session notes.
 return e?.notesEditedInSession===true||note!==sharedExerciseNotes(e)?note:'';
}
// Exercise-level guidance is shared across routines. Each visible anatomy
// region can be marked primary, supporting, or unselected. Original detailed
// imported metadata is preserved until the user actually edits this panel.
function exerciseProfileControls(def){
 const profile=exerciseMuscleProfile(def),primary=new Set(profile?.primary||[]),secondary=new Set(profile?.secondary||[]);
 const movement=def?.meta?.movement||buddyMovement(def||{name:'',equipment:'other'});
 const choices=[['neutral','Neutral / other'],['push','Push'],['pull','Pull']];
 const rows=Object.entries(muscleRegionLabels).map(([region,label])=>{
  const current=primary.has(region)?'primary':secondary.has(region)?'secondary':'';
  return '<label class="exercise-map-region"><span>'+esc(label)+'</span><select data-muscle-region="'+esc(region)+'" aria-label="'+esc(label)+' muscle involvement">'+
   [['','Not highlighted'],['primary','Primary'],['secondary','Supporting']].map(([value,title])=>
    '<option value="'+value+'"'+(current===value?' selected':'')+'>'+title+'</option>').join('')+'</select></label>';
 }).join('');
 return '<details class="exercise-map-editor"><summary>Muscle diagram and movement</summary>'+
  '<p class="hint">Choose the regions that should light up. These are broad SVG regions, not separate anatomical heads. Changes affect future diagrams, not past lifted sets.</p>'+
  '<label class="field"><span>Movement type</span><select name="movement" data-training-profile-editor>'+
  choices.map(([value,title])=>'<option value="'+value+'"'+(movement===value?' selected':'')+'>'+title+'</option>').join('')+'</select></label>'+
  '<div class="exercise-map-regions">'+rows+'</div></details>';
}
function editedExerciseMeta(form,previous){
 if(form.dataset.profileDirty!=='true')return previous;
 const primaryMuscles=[],secondaryMuscles=[];
 for(const select of form.querySelectorAll('select[data-muscle-region]')){
  const region=select.dataset.muscleRegion;
  if(select.value==='primary')primaryMuscles.push(region);
  else if(select.value==='secondary')secondaryMuscles.push(region);
 }
 return {...(previous||{}),movement:form.elements.movement.value,primaryMuscles,secondaryMuscles};
}
function exerciseDefinitionForm(def=null,returnTo='library'){
 const profile=def?.meta;
 const profileLabel=profile?'<details class="exercise-training-profile"><summary>Imported training profile</summary>'+
  '<p>'+[profile.movement,profile.pattern].filter(Boolean).map(x=>esc(x)).join(' · ')+'</p>'+
  (profile.primaryMuscles?.length?'<p><strong>Primary:</strong> '+esc(profile.primaryMuscles.join(', '))+'</p>':'')+
  (profile.secondaryMuscles?.length?'<p><strong>Secondary:</strong> '+esc(profile.secondaryMuscles.join(', '))+'</p>':'')+
  (profile.safetyNote?'<p><strong>Safety:</strong> '+esc(profile.safetyNote)+'</p>':'')+'</details>':'';
 const options=['machine','cable','dumbbell','bench','calisthenics','other'].map(x=>`<option value="${x}" ${x===(def?.equipment||'machine')?'selected':''}>${equipmentLabel(x)}</option>`).join('');
 modal(def?'Edit exercise':'New exercise',`<form class="form exercise-definition-form" data-form="exercise-definition"><input type="hidden" name="exerciseId" value="${esc(def?.id||'')}"><input type="hidden" name="returnTo" value="${esc(returnTo)}">${input('Exercise name','name',def?.name||'','text','maxlength="100" required')}<label class="field"><span>Equipment</span><select name="equipment">${options}</select></label><label class="field"><span>Setup / machine setting</span><input name="setup" type="text" maxlength="200" value="${esc(def?.setup||'')}" placeholder="Seat position, handle, machine setting…"></label><label class="field"><span>Shared exercise notes</span><textarea name="notes" rows="3" maxlength="500" placeholder="Form cues and reminders that apply in every routine">${esc(def?sharedExerciseNotes(def):'')}</textarea></label>${profileLabel}${exerciseProfileControls(def)}<p class="hint">Setup and notes follow this exercise across routines. Workout-specific rep ranges and planned sets stay in each routine.</p><div class="form-actions"><button class="primary" type="submit">Save exercise</button>${def?button('Delete exercise','exercise-def-delete-prompt','danger','data-id="'+esc(def.id)+'"'):''}</div></form>`,()=>returnTo==='routine'?workoutExercisePicker():exerciseLibrary());
}

const routinePresets=[
 {key:'blank',name:'Blank routine',description:'Build your own exercise list',exercises:[]},
 {key:'upper',name:'Upper body',description:'Pressing, pulling and arms',source:'Upper'},
 {key:'lower',name:'Lower body',description:'Legs, glutes and calves',source:'Lower'},
 {key:'full',name:'Full body',description:'Upper body, lower body and core',source:'Full body'},
 {key:'push',name:'Push day',description:'Chest, shoulders and triceps',ids:['exercise-machine-chest-press','exercise-machine-shoulder-press','exercise-cable-triceps-pushdown','exercise-dumbbell-lateral-raise']},
 {key:'pull',name:'Pull day',description:'Back and biceps',ids:['exercise-machine-lat-pulldown','exercise-machine-seated-row','exercise-dumbbell-bicep-curl']},
 {key:'legs',name:'Leg day',description:'Quads, hamstrings, glutes and calves',ids:['exercise-machine-seated-leg-press','exercise-machine-leg-curl','exercise-machine-leg-extension','exercise-machine-glute-kickback','exercise-machine-calf-extension']}
];
function nextRoutineName(base){
 const used=new Set((data.workoutTemplates||[]).map(w=>w.name.trim().toLowerCase()));
 const name=String(base||'New routine').trim().slice(0,70)||'New routine';
 if(!used.has(name.toLowerCase()))return name;
 let n=2;while(used.has((name+' '+n).toLowerCase()))n++;
 return name+' '+n;
}
function routinePresetExercises(preset){
 if(preset.source)return structuredClone(templateExercises[preset.source]||[]);
 if(Array.isArray(preset.ids))return preset.ids.filter(exerciseId=>data.exerciseDefinitions?.some(def=>def.id===exerciseId)).map(exerciseId=>({exerciseId,repMin:exerciseId==='exercise-machine-calf-extension'?10:6,repMax:exerciseId==='exercise-machine-calf-extension'?16:12,targetSets:2,restSeconds:90}));
 return [];
}
function routineStarterPicker(){
 modal('New routine','<div class="routine-library"><p class="body-copy">Start blank or use an editable framework. Nothing is saved until you confirm.</p><div class="routine-list">'+routinePresets.map(p=>'<button type="button" class="routine-starter" data-action="routine-starter" data-key="'+p.key+'"><span><strong>'+esc(p.name)+'</strong><small>'+esc(p.description)+'</small></span><b>＋</b></button>').join('')+'</div></div>',()=>routineManager());
}
function routineManager(){
 const items=savedWorkouts(),last=routineDeletedStack.at(-1);
 const undo=last?'<div class="routine-undo" role="status"><span><strong>'+esc(last.routine.name)+' deleted</strong><small>Undo is available until this tab is reloaded.</small></span><button type="button" data-action="routine-undo-delete">Undo</button></div>':'';
 modal('My routines','<div class="routine-library"><p class="body-copy">Edit, duplicate, or delete routines here. Choose a routine from the Lifting dropdown. Completed workout history is kept.</p><div class="routine-import-buttons"><button type="button" class="primary routine-create" data-action="routine-new">+ Create routine</button><button type="button" class="outline" data-action="lifting-transfer-open">Share / import</button></div>'+undo+'<div class="routine-list">'+(items.length?items.map(w=>'<div class="routine-library-row"><span><strong>'+esc(w.name)+'</strong><small>'+w.exercises.length+' exercise'+(w.exercises.length===1?'':'s')+'</small></span><div class="routine-row-actions"><button type="button" data-action="routine-edit" data-id="'+esc(w.id)+'">Edit</button><button type="button" data-action="routine-copy" data-id="'+esc(w.id)+'">Copy</button><button type="button" data-action="routine-export-one" data-id="'+esc(w.id)+'">Export</button><button type="button" class="routine-delete" data-action="routine-delete-prompt" data-id="'+esc(w.id)+'">Delete</button></div></div>').join(''):'<p class="empty">No routines yet. Create one from a starter framework or a blank list.</p>')+'</div></div>');
}
function downloadRoutineCSV(selectedId=null){
 try{
  const ids=selectedId?[selectedId]:null;
  const csv=exportRoutineCSV(data,ids);
  const routine=selectedId?(data.workoutTemplates||[]).find(w=>w.id===selectedId):null;
  const slug=(routine?.name||'all-routines').trim().toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'routine';
  const blob=new Blob(['\uFEFF'+csv],{type:'text/csv;charset=utf-8'}),link=document.createElement('a');
  link.href=URL.createObjectURL(blob);link.download='everyday-'+slug+'-'+localDate()+'.csv';link.click();
  setTimeout(()=>URL.revokeObjectURL(link.href),1000);
 }catch(error){alert(error.message);}
}

const LIFT_HISTORY_CSV_HEADER='recordType,date,exercise,equipment,group,set,weight,reps,unit,effort,notes';
function liftingTransferHub(){
 modal('Share & import lifting','<div class="lifting-transfer-hub">'+
 '<button type="button" class="outline" data-action="routine-share-open"><strong>Share routines</strong><small>Choose multiple routines and share one importable CSV or readable plan.</small></button>'+
 '<button type="button" class="outline" data-action="routine-import-open"><strong>Import routines</strong><small>Open someone’s workout-program CSV without importing their logs.</small></button>'+
 '<button type="button" class="outline" data-action="lift-history-import-open"><strong>Import past lifts</strong><small>Bring in previously recorded weights and reps from a file or pasted CSV.</small></button></div>');
}
function routineShareDefaultIds(routines,schedule){
 const valid=routines.filter(r=>r.exercises?.length);
 const scheduled=new Set((schedule||[]).map(x=>x.routineId));
 const scheduledRoutines=valid.filter(r=>scheduled.has(r.id));
 const upperLower=valid.filter(r=>/^(upper|lower)\s+[ab]$/i.test(r.name.trim()));
 if(upperLower.length===4&&new Set(upperLower.map(r=>r.name.trim().toLowerCase().replace(/\s+/g,' '))).size===4)return upperLower.map(r=>r.id);
 return (scheduledRoutines.length?scheduledRoutines:valid).map(r=>r.id);
}
function routineShareOpen(){
 const routines=savedWorkouts(),selected=new Set(routineShareDefaultIds(routines,data.workoutSchedule));
 const rows=routines.map(r=>{
  const exercises=workoutExercises(r),sets=exercises.reduce((n,e)=>n+(e.targetSets||2),0),days=(data.workoutSchedule||[]).filter(x=>x.routineId===r.id).map(x=>weekDays[x.day]).filter(Boolean);
  return '<label class="routine-share-choice"><input type="checkbox" data-routine-share-id="'+esc(r.id)+'" '+(selected.has(r.id)?'checked ':'')+(!exercises.length?'disabled ':'')+'><span><strong>'+esc(r.name)+'</strong><small>'+exercises.length+' exercises · '+sets+' planned sets'+(days.length?' · '+esc(days.join(', ')):'')+'</small></span></label>';
 }).join('');
 modal('Share routines','<div class="routine-share-form">'+
  '<p class="body-copy">Select the routines you want to send. The CSV can be imported into another Everyday account.</p>'+
  '<div class="routine-share-controls"><strong data-routine-share-count>'+selected.size+' selected</strong><div><button class="text-btn" type="button" data-action="routine-share-select-all">All</button><button class="text-btn" type="button" data-action="routine-share-clear">Clear</button></div></div>'+
  '<div class="routine-share-list">'+(rows||empty('Create a routine before sharing.'))+'</div>'+
  '<label class="routine-share-option"><input type="checkbox" data-routine-share-personal><span><strong>Include personal exercise setup and notes</strong><small>Off by default. Planned sets, rep ranges, rest times, cues, muscle profiles and schedule are included either way.</small></span></label>'+
  '<p class="hint">No logged weights, reps, workout history, food or body measurements are included.</p>'+
  '<div class="routine-share-actions"><button type="button" class="primary" data-action="routine-share-file">Share CSV</button><button type="button" class="outline" data-action="routine-share-download">Download CSV</button><button type="button" class="outline" data-action="routine-share-copy-csv">Copy CSV</button><button type="button" class="outline" data-action="routine-share-copy-plan">Copy readable plan</button></div>'+
  '<p class="hint" data-transfer-status role="status"></p><textarea class="routine-transfer-fallback" hidden readonly rows="6" aria-label="Copy this export manually"></textarea></div>',()=>liftingTransferHub());
 refreshRoutineShareCount();
}
function refreshRoutineShareCount(){
 const form=document.querySelector('.routine-share-form');if(!form)return;
 const count=form.querySelectorAll('[data-routine-share-id]:checked:not(:disabled)').length;
 form.querySelector('[data-routine-share-count]').textContent=count+' selected';
 form.querySelectorAll('.routine-share-actions button').forEach(b=>b.disabled=!count);
}
function routineShareData(current,ids,includePersonal=false){
 const selected=new Set(ids);const routines=(current.workoutTemplates||[]).filter(w=>selected.has(w.id)&&w.exercises?.length);
 if(!routines.length)throw Error('Select at least one nonempty routine.');
 const needed=new Set(routines.flatMap(w=>w.exercises.map(x=>x.exerciseId)));
 const defs=(current.exerciseDefinitions||[]).filter(d=>needed.has(d.id)).map(d=>{
  const clean={...d};if(!includePersonal){delete clean.setup;delete clean.notes;}return clean;
 });
 return {workoutTemplates:routines,exerciseDefinitions:defs,workoutSchedule:(current.workoutSchedule||[]).filter(x=>selected.has(x.routineId))};
}
function routineShareText(shared){
 const defs=new Map(shared.exerciseDefinitions.map(d=>[d.id,d]));
 return shared.workoutTemplates.map(w=>{
  const days=shared.workoutSchedule.filter(x=>x.routineId===w.id).map(x=>weekDays[x.day]).filter(Boolean);
  return [w.name+(days.length?' ('+days.join(', ')+')':''),...w.exercises.map((e,i)=>{
   const def=defs.get(e.exerciseId);if(!def)throw Error('Missing exercise definition for '+w.name+'.');
   const target=(e.targetSets||2)+' × '+(e.repMin??6)+'–'+(e.repMax??12)+' reps';
   const personal=[def.setup,def.notes].filter(Boolean).join(' · ');
   return (i+1)+'. '+def.name+' ('+equipmentLabel(def.equipment)+') — '+target+(e.restSeconds!=null?' · '+e.restSeconds+'s rest':'')+(e.cue?' · '+e.cue:'')+(personal?' · '+personal:'');
  })].join('\n');
 }).join('\n\n');
}
function transferStatus(message,value=null){
 const scope=document.querySelector('.routine-share-form,.lift-history-import-form');if(!scope)return;
 const status=scope.querySelector('[data-transfer-status]');if(status)status.textContent=message;
 const fallback=scope.querySelector('.routine-transfer-fallback');
 if(fallback){fallback.hidden=value===null;fallback.value=value??'';if(value!==null){fallback.focus();fallback.select();}}
}
async function transferCopy(value,message){
 try{
  if(typeof navigator.clipboard?.writeText!=='function')throw Error('Clipboard unavailable');
  await navigator.clipboard.writeText(value);transferStatus(message);
 }catch{transferStatus('Clipboard unavailable. Select and copy the text below.',value);}
}
function transferDownload(text,filename){
 const blob=new Blob(['\uFEFF'+text],{type:'text/csv;charset=utf-8'}),link=document.createElement('a');
 const url=URL.createObjectURL(blob);link.href=url;link.download=filename;link.click();setTimeout(()=>URL.revokeObjectURL(url),1200);
}
async function routineShareAction(action){
 try{
  const form=document.querySelector('.routine-share-form');if(!form)return;
  const ids=[...form.querySelectorAll('[data-routine-share-id]:checked:not(:disabled)')].map(x=>x.dataset.routineShareId);
  const shared=routineShareData(data,ids,Boolean(form.querySelector('[data-routine-share-personal]')?.checked));
  if(action==='routine-share-copy-plan'){await transferCopy(routineShareText(shared),'Readable plan copied.');return;}
  const csv=exportRoutineCSV(shared),filename='everyday-'+(shared.workoutTemplates.length===1?shared.workoutTemplates[0].name.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')||'routine':'routine-plan')+'-'+localDate()+'.csv';
  if(action==='routine-share-copy-csv'){await transferCopy(csv,'Importable routine CSV copied.');return;}
  if(action==='routine-share-file'&&typeof navigator.share==='function'&&typeof File==='function'){
   const file=new File(['\uFEFF'+csv],filename,{type:'text/csv'});
   if(typeof navigator.canShare==='function'&&navigator.canShare({files:[file]})){
    try{await navigator.share({files:[file],title:'Everyday workout plan'});transferStatus('Routine file shared.');return;}
    catch(error){if(error?.name==='AbortError')return;transferStatus('Could not open sharing. Use Download CSV or Copy CSV.');return;}
   }
  }
  transferDownload(csv,filename);transferStatus(action==='routine-share-file'?'File downloaded. Share it from Files.':'Routine CSV downloaded.');
 }catch(error){transferStatus(error.message);}
}
function liftHistoryPrompt(current){
 const definitions=new Map((current.exerciseDefinitions||[]).map(d=>[d.id,d]));
 const exercises=new Map();
 for(const routine of current.workoutTemplates||[])for(const item of routine.exercises||[]){
  const def=definitions.get(item.exerciseId);if(def)exercises.set(def.name+'|'+def.equipment,def);
 }
 const catalog=[...exercises.values()].map(d=>d.name+' ('+d.equipment+')').join('\n');
 return 'Convert my attached or pasted historical lifting notes into Everyday CSV. Return one copyable CSV with this exact header:\n'+LIFT_HISTORY_CSV_HEADER+
 '\nUse recordType lift; one row per completed set. Dates must be YYYY-MM-DD. Match exercise names and equipment to my routines below when possible. Use actual dates, weights and reps only; ask me about missing or ambiguous information, never invent values. Group all sets for one exercise in the same workout under a unique group ID; use set numbers 1, 2, etc. Separate multiple workouts on the same date with different group IDs. Equipment: machine, cable, dumbbell, bench, calisthenics, other. Weights must be in '+current.settings.unit+' (include '+current.settings.unit+' in the unit column); clarify or explicitly convert known source units. Leave effort and notes blank when unknown. Effort, if known, is an integer from 1 to 7. Quote CSV values when required. Do not include planned or missed sets.\n'+(catalog?'\nMy routine exercise names and equipment:\n'+catalog:'');
}
function liftHistoryImportOpen(){
 const unit=esc(data.settings.unit);
 pendingImport=null;importReadToken++;
 modal('Import past lifts','<form class="form lift-history-import-form" data-form="import"><input type="hidden" name="kind" value="csv"><input type="hidden" name="scope" value="lift-history">'+
  '<p class="body-copy">Add historical sets to your lifting log and exercise progression. Import only your own records. Weights must be in '+unit+'; dates and reps must reflect completed sets.</p>'+
  '<div class="lift-history-tools"><button type="button" class="outline small" data-action="lift-history-copy-prompt">Copy conversion prompt</button><button type="button" class="outline small" data-action="lift-history-copy-header">Copy CSV header</button><button type="button" class="outline small" data-action="lift-history-download-template">Download template</button></div>'+
  '<p class="hint">Have phone notes or screenshots? Copy the conversion prompt into ChatGPT with them, then paste the resulting CSV below. One row per set; each exercise/workout shares a group ID.</p>'+
  '<label class="field"><span>Choose lift CSV</span><input type="file" name="file" accept=".csv,text/csv"></label>'+
  '<label class="field"><span>Or paste lift CSV</span><textarea name="text" rows="6" maxlength="5000000" spellcheck="false" placeholder="'+esc(LIFT_HISTORY_CSV_HEADER)+'"></textarea></label>'+
  '<button class="primary" type="submit">Preview lift history</button><p class="hint" data-transfer-status role="status"></p><textarea class="routine-transfer-fallback" hidden readonly rows="6" aria-label="Copy this text manually"></textarea></form><div id="preview" role="status"></div>',()=>liftingTransferHub());
}
function liftHistoryCSV(raw,unit){
 const rows=parseCSV(String(raw||'').replace(/^\uFEFF/,''));
 if(!rows.length)throw Error('The lift CSV is empty.');
 const headers=rows.shift().map(x=>x.trim()),names=headers.map(x=>x.toLowerCase());
 const index=new Map(names.map((name,i)=>[name,i]));
 if(index.size!==headers.length)throw Error('CSV column names must be unique.');
 const find=(...keys)=>keys.find(k=>index.has(k));
 const exercise=find('exercise','name'),group=find('group','groupid');
 if(!['recordtype','date','equipment','weight','reps'].every(x=>index.has(x))||!exercise)throw Error('Lift CSV needs recordType, date, exercise, equipment, weight and reps columns.');
 if(!rows.length)throw Error('No historical lift sets are included.');
 if(!group){index.set('group',headers.length);headers.push('group');}
 const groupIndex=index.get(group||'group'),originalLength=group?headers.length:headers.length-1;
 const allowed=new Set(['machine','cable','dumbbell','bench','calisthenics','other']);
 const cleanRows=rows.map((row,i)=>{
  const line=i+2;
  if(row.length>originalLength)throw Error('Row '+line+': too many columns.');
  const value=key=>String(row[index.get(key)]??'').trim();
  const type=value('recordtype').toLowerCase().replace(/[ _-]+/g,'');
  if(!['lift','lifting','liftset'].includes(type))throw Error('Row '+line+': only historical lift rows are allowed.');
  const equipment=value('equipment').toLowerCase();
  if(!allowed.has(equipment))throw Error('Row '+line+': choose the correct equipment type.');
  const suppliedUnit=value('unit').toLowerCase().replace(/^lbs$/,'lb').replace(/^kgs$/,'kg');
  if(suppliedUnit&&suppliedUnit!==unit)throw Error('Row '+line+': weight unit must be '+unit+'. Convert the original values explicitly before importing.');
  const result=Array.from({length:headers.length},(_,j)=>row[j]??'');
  if(!String(result[groupIndex]||'').trim())result[groupIndex]='auto:'+JSON.stringify([value('date'),value(exercise).toLowerCase(),equipment]);
  return result;
 });
 const cell=v=>{const s=String(v??'');return /[",\r\n]/.test(s)||s.trim()!==s?'"'+s.replace(/"/g,'""')+'"':s;};
 return [headers,...cleanRows].map(row=>row.map(cell).join(',')).join('\r\n')+'\r\n';
}

function routineDeletePrompt(routine){
 if(!routine)return;
 if(data.activeWorkout?.workoutId===routine.id){alert('Finish or end the active workout before deleting its routine.');return;}
 modal('Delete routine?', '<div class="routine-delete-confirm"><p><strong>'+esc(routine.name)+'</strong> will be deleted from your routine library.</p><p class="hint">Your logged sets and completed workout history will not be deleted. You can undo this deletion until you reload Everyday.</p><button type="button" class="danger" id="routine-delete-confirm" data-action="routine-delete-confirm" data-id="'+esc(routine.id)+'" disabled>Delete routine · 3</button><button type="button" class="outline" data-action="close">Cancel</button></div>',()=>routineManager());
 const confirmButton=document.querySelector('#routine-delete-confirm');
 if(!confirmButton)return;
 for(let seconds=2;seconds>=0;seconds--){
  const delay=(3-seconds)*1000;
  setTimeout(()=>{if(!confirmButton.isConnected)return;if(seconds){confirmButton.textContent='Delete routine · '+seconds;}else{confirmButton.disabled=false;confirmButton.textContent='Delete routine';}},delay);
 }
}

function newRoutineEditor(name,exercises){
 workoutEditorState={id:null,isNew:true,name:nextRoutineName(name),color:routineDefaultColor('',name),exercises:structuredClone(exercises||[])};
 workoutTemplateForm(null,true);
}

function workoutEditorCapture(){
 const form=document.querySelector('form[data-form="workout-template"]');if(!form||!workoutEditorState)return;
 if(form.elements.workoutName)workoutEditorState.name=form.elements.workoutName.value;
 if(form.elements.workoutColor)workoutEditorState.color=form.elements.workoutColor.value;
 [...form.querySelectorAll('[data-workout-row]')].forEach(row=>{
   const i=Number(row.dataset.workoutRow),item=workoutEditorState.exercises[i];if(!item)return;
   const min=Number(row.querySelector('[name=repMin]')?.value),max=Number(row.querySelector('[name=repMax]')?.value),sets=Number(row.querySelector('[name=targetSets]')?.value),rest=Number(row.querySelector('[name=restSeconds]')?.value);
   if(Number.isInteger(min))item.repMin=min;if(Number.isInteger(max))item.repMax=max;if(Number.isInteger(sets))item.targetSets=sets;if(Number.isInteger(rest))item.restSeconds=rest;
 });
}
const liftingRepPresets=[[8,12],[10,16],[12,20]];
function liftingRepPresetMarkup(min,max){
 return '<div class="lifting-rep-presets" role="group" aria-label="Rep-range presets"><span>Quick rep range</span><div>'+
 liftingRepPresets.map(([a,b])=>'<button type="button" class="lifting-rep-preset'+(a===Number(min)&&b===Number(max)?' selected':'')+
 '" data-action="lifting-rep-preset" data-min="'+a+'" data-max="'+b+'" aria-pressed="'+String(a===Number(min)&&b===Number(max))+'">'+a+'–'+b+'</button>').join('')+'</div></div>';
}
function syncLiftingRepPresets(scope){
 if(!scope)return;
 const min=Number(scope.querySelector('[name=repMin]')?.value),max=Number(scope.querySelector('[name=repMax]')?.value);
 for(const button of scope.querySelectorAll('[data-action="lifting-rep-preset"]')){
 const selected=min===Number(button.dataset.min)&&max===Number(button.dataset.max);
 button.classList.toggle('selected',selected);button.setAttribute('aria-pressed',String(selected));
 }
}
function workoutEditorRow(item,i,total){
 const e=resolveWorkoutExercise(item);if(!e)return'';
 const cue=e.cue?'<p class="routine-import-cue"><strong>Routine cue:</strong> '+esc(e.cue)+'</p>':'';
 return `<section class="workout-template-row exercise-card-surface equipment-${esc(e.equipment)} movement-${buddyMovement(e)}" data-workout-row="${i}">${buddyMovementCorner(e)}<div class="workout-template-head"><div class="workout-template-title"><span class="equipment-mini">${equipmentGlyph(e.equipment)}</span><span><small>${equipmentLabel(e.equipment)}</small><strong>${esc(e.name)}</strong>${e.setup?`<em>Setup: ${esc(e.setup)}</em>`:''}<button type="button" class="routine-muscle-link routine-muscle-mini" data-action="routine-muscle-guide" data-index="${i}" aria-label="Show muscles for ${esc(e.name)}">${muscleMiniMarkup(e)}</button></span></div><div class="workout-order-actions"><button type="button" data-action="workout-move" data-index="${i}" data-direction="-1" ${i===0?'disabled':''} aria-label="Move ${esc(e.name)} up">↑</button><button type="button" data-action="workout-move" data-index="${i}" data-direction="1" ${i===total-1?'disabled':''} aria-label="Move ${esc(e.name)} down">↓</button><button type="button" class="remove" data-action="workout-remove" data-index="${i}" aria-label="Remove ${esc(e.name)}">×</button></div></div>'+cue+'<div class="workout-program-grid"><label class="field"><span>Min reps</span><input name="repMin" type="number" min="1" max="100" step="1" value="${item.repMin||6}"></label><label class="field"><span>Max reps</span><input name="repMax" type="number" min="1" max="100" step="1" value="${item.repMax||12}"></label><label class="field"><span>Planned sets</span><input name="targetSets" type="number" min="1" max="10" step="1" value="${item.targetSets||2}"></label><label class="field"><span>Rest (sec)</span><input name="restSeconds" type="number" min="0" max="1800" step="15" value="${item.restSeconds??90}"></label></div>${liftingRepPresetMarkup(item.repMin,item.repMax)}</section>`;
}
function workoutTemplateForm(name=null,preserve=false){
 if(!preserve){
   const w=workoutByName(name);if(!w)return;
   workoutEditorState={id:w.id,isNew:false,name:w.name,color:w.color||routineDefaultColor(w.id,w.name),exercises:structuredClone(w.exercises)};
 }
 if(!workoutEditorState)return;
 const state=workoutEditorState;
 modal(state.isNew?'Create routine':'Edit routine',`<form class="form workout-template-form" data-form="workout-template">${input('Routine name','workoutName',state.name,'text','maxlength="80" required')}<label class="field routine-color-control"><span>Routine color</span><input type="color" name="workoutColor" value="${esc(state.color||routineDefaultColor(state.id,state.name))}" aria-label="Routine color"></label><p class="hint">Planned sets are your starting target. A one-set exercise can optionally add a second set during Workout Buddy without changing this routine. Previous sets stay in workout history.</p><div class="workout-template-list">${state.exercises.length?state.exercises.map((item,i)=>workoutEditorRow(item,i,state.exercises.length)).join(''):'<p class="empty">This workout has no exercises yet.</p>'}</div><div class="workout-editor-actions"><button type="button" class="outline" data-action="workout-add-picker">+ Add exercise</button><button class="primary" type="submit">${state.isNew?'Create routine':'Save routine'}</button></div></form>`);
}
function routineExerciseSettings(routineId,exerciseId){
 const routine=savedWorkouts().find(w=>w.id===routineId),def=exerciseDefinition(exerciseId);
 const item=routine?.exercises.find(x=>x.exerciseId===exerciseId);
 if(!routine||!def||!item)return;
 const equipmentOptions=['machine','cable','dumbbell','bench','calisthenics','other'].map(type=>
  '<option value="'+type+'"'+(type===def.equipment?' selected':'')+'>'+equipmentLabel(type)+'</option>').join('');
 modal('Targets & exercise setup',
  '<form class="form routine-exercise-settings-form" data-form="routine-exercise-settings">'+
  '<input type="hidden" name="routineId" value="'+esc(routine.id)+'"><input type="hidden" name="exerciseId" value="'+esc(def.id)+'">'+
  '<p class="body-copy"><strong>'+esc(def.name)+'</strong> · '+esc(routine.name)+'</p>'+
  '<p class="hint">Targets belong to this routine; changing equipment or the muscle diagram changes the saved exercise shared by all routines. Completed sets and historical equipment are never rewritten.</p>'+
  '<div class="workout-program-grid">'+
  input('Min reps','repMin',item.repMin,'number','min="1" max="100" step="1" required')+
  input('Max reps','repMax',item.repMax,'number','min="1" max="100" step="1" required')+
  input('Planned sets','targetSets',item.targetSets||2,'number','min="1" max="10" step="1" required')+
  input('Rest (sec)','restSeconds',item.restSeconds??90,'number','min="0" max="1800" step="15" required')+
  '</div>'+liftingRepPresetMarkup(item.repMin,item.repMax)+'<label class="field"><span>Exercise equipment</span><select name="equipment">'+equipmentOptions+'</select></label>'+
  '<p class="hint">For a Smith-machine incline press, choose Bench if that is how you categorize the setup. This does not relabel past Machine logs.</p>'+
  exerciseProfileControls(def)+
  '<div class="form-actions"><button type="submit" class="primary">Save targets & exercise</button></div></form>');
}
function workoutExercisePicker(){
 if(!workoutEditorState)return;
 workoutEditorCapture();
 const used=new Set(workoutEditorState.exercises.map(x=>x.exerciseId)),defs=[...(data.exerciseDefinitions||[])].filter(e=>!used.has(e.id)).sort((a,b)=>a.name.localeCompare(b.name));
 const cards=defs.length?defs.map(e=>exerciseCardMarkup(e,{
   action:'workout-add-exercise',
   attrs:'data-id="'+esc(e.id)+'" data-search="'+esc((e.name+' '+equipmentLabel(e.equipment)+' '+(e.setup||'')).toLowerCase())+'"',
   modifier:'library-exercise workout-add-item',
   summary:e.setup?'':'No setup saved',
   trailing:'+'
 })).join(''):'<p class="empty">Every exercise in your library is already in this workout.</p>';
 modal('Add exercise','<div class="workout-add-picker"><button type="button" class="primary routine-add-new" data-action="routine-new-exercise">+ New exercise</button><label class="library-search"><span>Search Exercise Library</span><input type="search" data-workout-add-search placeholder="Search exercises"></label><div class="workout-add-list">'+cards+'</div></div>',()=>workoutTemplateForm(null,true));
}
const isoNow=()=>new Date().toISOString();
const buddySeconds=(a,b=isoNow())=>a&&b?Math.max(0,Math.round((new Date(b)-new Date(a))/1000)):0;
const buddyClock=value=>{value=Math.max(0,Math.floor(value||0));const h=Math.floor(value/3600),m=Math.floor(value%3600/60),s=value%60;return h?`${h}:${String(m).padStart(2,'0')}:${String(s).padStart(2,'0')}`:`${m}:${String(s).padStart(2,'0')}`;};
const buddyKey=e=>`${e.name.toLowerCase()}|${e.equipment}`;
const buddyFind=(s,key)=>s.exercises.find(e=>buddyKey(e)===key);
function buddyPrior(e){return lastLift(e.name,'',e.equipment,currentTrackingDate());}

function buddyMovement(e){
 if(['push','pull','neutral'].includes(e.meta?.movement))return e.meta.movement;
 const name=e.name.toLowerCase();
 if(/press|extension|tricep|push|kickback|fly|thrust/.test(name))return 'push';
 if(/row|pulldown|pull down|curl|deadlift|face pull|reverse pec|shrug|back extension/.test(name))return 'pull';
 return 'neutral';
}
function buddyMovementCorner(e){const type=buddyMovement(e);if(type==='neutral')return '';return '<span class="buddy-movement-corner" aria-label="'+type+' movement"><b>'+(type==='push'?'↗':'↙')+'</b>'+type.toUpperCase()+'</span>';}
function buddyHistory(e){
 const key=exerciseHistoryKey(e.name,e.equipment);
 return data.lifts.filter(l=>exerciseHistoryKey(l.exercise,l.equipment||'other')===key&&l.date<=(data.activeWorkout?.date||currentTrackingDate())&&l.buddySessionId!==data.activeWorkout?.id).sort((a,b)=>b.date.localeCompare(a.date));
}
function buddyLastTwo(lift){
 return (lift?.sets||[]).slice(-2).map(set=>fmt(set.weight)+' '+data.settings.unit+' × '+set.reps+(set.difficulty?' · '+effortText(set.difficulty):'')).join(' · ');
}
function buddyPreviousOrder(w){
 const previous=(data.workoutHistory||[]).filter(s=>s.workoutId===w.id||s.type===w.name).slice().sort((a,b)=>Date.parse(b.startedAt||0)-Date.parse(a.startedAt||0))[0];
 if(!previous)return[];
 if(Array.isArray(previous.performedOrder)&&previous.performedOrder.length)return previous.performedOrder;
 return(previous.exercises||[]).map(e=>({key:buddyKey(e),when:e.sets?.[0]?.startedAt||e.selectedAt||''})).filter(x=>x.when).sort((a,b)=>Date.parse(a.when)-Date.parse(b.when)).map(x=>x.key);
}
function buddyJournalScreen(head,e,backAction='buddy-journal-toggle'){
 const past=buddyHistory(e).slice(0,20);
 const rows=past.map(l=>'<article class="buddy-journal-row"><div><strong>'+esc(niceDate(l.date))+'</strong><small>'+esc((l.sets||[]).length+' sets')+'</small></div><p>'+esc(describeLift(l))+'</p>'+(l.notes?'<blockquote>'+esc(l.notes)+'</blockquote>':'')+'</article>').join('');
 return '<div class="buddy-screen">'+head+'<main class="buddy-main buddy-journal-view"><button class="buddy-back" data-action="'+backAction+'">‹ Back to exercise</button><h1>'+esc(e.name)+'</h1><p class="body-copy">Dated sets, effort, and notes from previous sessions.</p>'+(buddySessionNotes(e)?'<article class="buddy-journal-row"><strong>This session</strong><p>'+esc(buddySessionNotes(e))+'</p></article>':'')+(rows||'<p class="empty">No prior exercise logs yet.</p>')+'</main></div>';
}


/* Editing a completed exercise uses a temporary draft, never a second lift.
   Save updates the original session record and the same Buddy lift ID. */
function buddyCompletedEditorRead(){
 const state=buddyCompletedEditor,root=document.querySelector('#buddy-root .buddy-completed-editor');
 if(!state||!root)return;
 for(const row of root.querySelectorAll('.buddy-completed-edit-set')){
  const i=Number(row.dataset.index),set=state.sets[i];if(!set||!row.querySelector('[name=buddyWeight]'))continue;
  set.weight=Math.max(0,Number(row.querySelector('[name=buddyWeight]')?.value)||0);
  set.reps=Math.max(1,Math.floor(Number(row.querySelector('[name=buddyReps]')?.value)||1));
  const effort=Number(row.querySelector('[name=buddyDifficulty]')?.value)||0;
  if(effort>=1&&effort<=7)set.difficulty=effort;else delete set.difficulty;
 }
 const note=root.querySelector('[name=buddyCompletedNotes]');
 if(note)state.notes=note.value.slice(0,500);
 const setup=root.querySelector('[name=buddyCompletedSetup]');
 if(setup)state.setup=setup.value.slice(0,200);
}
function buddyCompletedEditorScreen(head,s){
 const state=buddyCompletedEditor,e=s.exercises.find(x=>buddyKey(x)===state?.key&&x.status==='done');
 if(!state||!e){buddyCompletedEditor=null;return '';}
 if(state.journalOpen)return buddyJournalScreen(head,{...e,notes:state.notes},'buddy-completed-journal-back');
 const range=buddyRepRange(e),notesButton='<button type="button" class="buddy-journal-chip" data-action="buddy-completed-journal">Journal ↗</button>';
 const sets=state.sets.map((set,i)=>{
  const summary=fmt(set.weight)+' '+esc(data.settings.unit)+' × '+set.reps+(set.difficulty?' · '+esc(effortText(set.difficulty)):'')+' · '+buddyClock(set.durationSeconds||0);
  return '<section class="buddy-completed-edit-set" data-index="'+i+'"><div class="buddy-completed-edit-set-heading"><strong>Set '+(i+1)+'</strong><span>'+summary+'</span></div>'+buddySetControlsMarkup(set)+'</section>';
 }).join('');
 const setup=state.setupEditing?'<div class="buddy-setup-editor"><input name="buddyCompletedSetup" maxlength="200" enterkeyhint="done" autocomplete="off" aria-label="Exercise setup" placeholder="Machine setting or setup" value="'+esc(state.setup||'')+'"><button type="button" data-action="buddy-completed-setup-toggle">Done</button></div>':'';
 const notes=state.notesOpen?'<div class="buddy-notes-wrap"><div class="buddy-notes-row"><span class="buddy-notes-heading">EXERCISE NOTES</span>'+notesButton+'</div><div class="buddy-notes-editor"><textarea name="buddyCompletedNotes" maxlength="500" rows="2" placeholder="Form, setup, pain, or anything worth remembering">'+esc(state.notes||'')+'</textarea><button type="button" class="buddy-notes-done" data-action="buddy-completed-notes-toggle">Done</button></div></div>':'<div class="buddy-notes-wrap"><div class="buddy-notes-row"><button type="button" class="buddy-notes-toggle '+(state.notes?'has-note':'')+'" data-action="buddy-completed-notes-toggle"><span><b>'+(state.notes?'Notes saved':'Add notes')+'</b>'+(state.notes?'<small>Tap to review or edit</small>':'')+'</span><strong aria-hidden="true">'+(state.notes?'✓':'＋')+'</strong></button>'+notesButton+'</div></div>';
 return '<div class="buddy-screen">'+head+'<main class="buddy-main buddy-exercise-view buddy-completed-editor"><button type="button" class="buddy-back" data-action="buddy-edit-completed-cancel">‹ Exercises</button><div class="buddy-exercise-title buddy-completed-edit-title">'+buddyExerciseHeading(e)+'<div class="buddy-meta-row"><div class="buddy-rep-range"><span>REP RANGE</span><strong>'+range.min+'–'+range.max+'</strong></div><button type="button" class="buddy-setup '+(state.setup?'has-setup':'')+'" data-action="buddy-completed-setup-toggle" aria-expanded="'+Boolean(state.setupEditing)+'"><span>SETUP</span>'+(state.setup?'<strong>'+esc(state.setup)+'</strong>':'')+'</button></div>'+setup+'</div><div class="buddy-completed-edit-body">'+sets+'</div>'+notes+'<button type="button" class="buddy-a" data-action="buddy-edit-completed-save"><b>Save changes</b></button></main></div>';
}

function buddyTargetSets(e){const sets=Number(e.targetSets);return Number.isInteger(sets)&&sets>=1&&sets<=10?sets:2;}
function buddyRepRange(e){return {min:Number(e.repMin)||(e.name==='Calf Extension'?10:6),max:Number(e.repMax)||(e.name==='Calf Extension'?16:12)};}
function buddyEffortButtons(value){return Object.entries(effortLabels).map(([n,label])=>`<button type="button" class="buddy-effort effort-${n} ${Number(value)===Number(n)?'selected':''}" data-action="buddy-effort" data-value="${n}" aria-pressed="${Number(value)===Number(n)}"><b>${n}</b><span>${label}</span></button>`).join('');}

/* Reuse the exact set controls in Workout Buddy and archived exercise editing. */
function buddySetControlsMarkup(d){
 const weightStep=data.settings.unit==='kg'?1.1:2.5;
 return `<div class="buddy-set-editor"><div class="buddy-number-field"><span>Weight</span><div class="buddy-stepper"><button type="button" data-action="buddy-adjust" data-field="weight" data-delta="-${weightStep}">−</button><button type="button" data-action="buddy-adjust" data-field="weight" data-delta="${weightStep}">+</button></div><div class="buddy-number-input"><input name="buddyWeight" type="number" min="0" step="${weightStep}" inputmode="decimal" value="${esc(d.weight)}"><small>${esc(data.settings.unit)}</small></div></div><div class="buddy-number-field"><span>Reps</span><div class="buddy-stepper"><button type="button" data-action="buddy-adjust" data-field="reps" data-delta="-1">−</button><button type="button" data-action="buddy-adjust" data-field="reps" data-delta="1">+</button></div><input name="buddyReps" type="number" min="1" step="1" inputmode="numeric" value="${esc(d.reps)}"></div><input type="hidden" name="buddyDifficulty" value="${d.difficulty||0}"></div><div class="buddy-effort-wrap"><span>EFFORT</span><div class="buddy-effort-grid">${buddyEffortButtons(d.difficulty)}</div></div>`;
}
function buddyReadPreviousSetEdit(){
 const s=data.activeWorkout,root=document.querySelector('#buddy-root .buddy-previous-edit-panel');
 if(!s||!root||!s.selected)return;
 const e=buddyFind(s,s.selected),i=Number(root.dataset.index),set=e?.sets?.[i],editor=root.querySelector('.buddy-set-editor');
 if(!set||!Number.isInteger(i)||i<0||i===e.reviewSetIndex||!editor)return;
 set.weight=Math.max(0,Number(editor.querySelector('[name=buddyWeight]')?.value)||0);
 set.reps=Math.max(1,Math.floor(Number(editor.querySelector('[name=buddyReps]')?.value)||1));
 const effort=Number(editor.querySelector('[name=buddyDifficulty]')?.value)||0;
 if(effort>=1&&effort<=7)set.difficulty=effort;else delete set.difficulty;
}
function buddyReadNotes(){const s=data.activeWorkout,field=document.querySelector('[name=buddyNotes]');if(!s||!field||!s.selected)return;const e=buddyFind(s,s.selected);if(e){e.notes=field.value.slice(0,500);e.notesEditedInSession=true;}}
// Uncommitted Setup text stays in the active workout's recoverable draft.
// The exercise definition only changes after explicitly pressing Save.
function buddyReadSetupDraft(){
 const s=data.activeWorkout,field=document.querySelector('#buddy-root [name=buddySetup]');
 if(!s||!s.selected||!field)return;
 const e=buddyFind(s,s.selected);
 if(e?.setupEditing)e.setupDraft=field.value.slice(0,200);
}
// Keep a bounded, flat history of reversible transitions; never nest undo snapshots.
const BUDDY_UNDO_LIMIT=30;
function buddyArchiveSession(session){
 const archived=structuredClone(session);
 delete archived.undoStack;delete archived.undo;
 return archived;
}
function buddyUndoSteps(s){
 if(!s)return [];
 if(Array.isArray(s.undoStack))return s.undoStack;
 return s.undo&&s.undo.label!=='finish exercise'?[s.undo]:[];
}
function buddyCaptureUndo(s,label,target=null){
 const snapshot={label,phase:s.phase,selected:s.selected,...(target?{target}:{}),exercises:structuredClone(s.exercises),performedOrder:structuredClone(s.performedOrder||[])};
 if(s.completedAt)snapshot.completedAt=s.completedAt;
 if(s.bikeCompletedAt)snapshot.bikeCompletedAt=s.bikeCompletedAt;
 s.undoStack=[...buddyUndoSteps(s).slice(-(BUDDY_UNDO_LIMIT-1)),snapshot];
 delete s.undo; // Migrate any single-step snapshot from pre-v103 sessions.
}
function buddyUndo(s){
 if(!canUndoBuddyTransition(s))return;
 const steps=buddyUndoSteps(s),u=steps.at(-1);
 s.phase=u.phase;s.selected=u.selected;
 // Undo workout progress, not independent notes, machine setup or UI drafts.
 const existing=new Map(s.exercises.map(e=>[buddyKey(e),e]));
 s.exercises=structuredClone(u.exercises);
 for(const e of s.exercises){
  const live=existing.get(buddyKey(e));if(!live)continue;
  for(const field of ['notes','notesEditedInSession','notesOpen','setup','setupDraft','setupEditing','showRecent']){
   if(Object.hasOwn(live,field))e[field]=structuredClone(live[field]);
   else delete e[field];
  }
 }
 s.performedOrder=structuredClone(u.performedOrder||[]);
 if(u.completedAt)s.completedAt=u.completedAt;else delete s.completedAt;
 if(u.bikeCompletedAt)s.bikeCompletedAt=u.bikeCompletedAt;else delete s.bikeCompletedAt;
 s.undoStack=steps.slice(0,-1);
 delete s.undo;
 // Finalized exercises are an undo boundary. Retain their lift identifiers;
 // only discard a Buddy lift if its exercise is no longer finalized.
 const doneKeys=new Set(s.exercises.filter(e=>e.status==='done').map(buddyKey));
 data.lifts=data.lifts.filter(l=>l.buddySessionId!==s.id||doneKeys.has(String(l.exercise||'').toLowerCase()+'|'+String(l.equipment||'other')));
 for(const e of s.exercises)if(e.status==='done')buddyUpsertLift(s,e);
}
function buddyUndoControl(s){const allowed=canUndoBuddyTransition(s);return '<button type="button" class="buddy-undo buddy-undo-header" data-action="buddy-undo" aria-label="Undo last workout action" title="Undo last workout action" '+(allowed?'':'disabled aria-disabled="true"')+'>↶ Undo</button>';}
function buddyDraft(e,index){return nextBuddySetDraft(e,index,buddyPrior(e));}
function buddyStart(type){const w=workoutByName(type);if(!w)return;buddyBikeUi=null;const order=buddyPreviousOrder(w),rank=new Map(order.map((key,i)=>[key,i]));const exercises=workoutExercises(w).sort((a,b)=>(rank.get(buddyKey(a))??999)-(rank.get(buddyKey(b))??999));data.activeWorkout={id:id(),workoutId:w.id,type:w.name,date:currentTrackingDate(),startedAt:isoNow(),phase:'bike',selected:null,performedOrder:[],exercises:exercises.map(e=>({exerciseId:e.id,name:e.name,equipment:e.equipment,repMin:e.repMin||6,repMax:e.repMax||12,targetSets:e.targetSets||2,restSeconds:e.restSeconds??90,...(e.setup?{setup:e.setup}:{}),notes:'',notesEditedInSession:true,status:'pending',sets:[]}))};persist();}
function buddyNextSetDescription(e,d){
 const last=buddyPrior(e)?.sets?.[e.sets.length];
 const current=fmt(d.weight)+' '+data.settings.unit+' × '+d.reps;
 return current+(last?' · Last: '+fmt(last.weight)+' '+data.settings.unit+' × '+last.reps:'');
}
function buddyRefreshSetSummaries(e){
 if(!e)return;
 const review=document.querySelector('#buddy-root [data-buddy-review-summary]');
 if(review&&Number.isInteger(e.reviewSetIndex)){
  const set=e.sets[e.reviewSetIndex];
  if(set)review.textContent=fmt(set.weight)+' '+data.settings.unit+' × '+set.reps;
 }
 const next=document.querySelector('#buddy-root [data-buddy-next-summary]');
 if(next&&e.sets.length<buddyTargetSets(e))
  next.textContent=buddyNextSetDescription(e,e.draft||buddyDraft(e,e.sets.length));
}
function buddyReadEditor(){
 buddyReadPreviousSetEdit();
 const s=data.activeWorkout,root=document.querySelector('#buddy-root .buddy-current-set-editor .buddy-set-editor');
 if(!s||!root||!s.selected)return;
 const e=buddyFind(s,s.selected);if(!e)return;
 const reviewing=Number.isInteger(e.reviewSetIndex),d=reviewing?e.sets[e.reviewSetIndex]:e.draft||buddyDraft(e,e.sets.length);
 if(!d)return;
 const capture=(editor,set)=>{
  set.weight=Math.max(0,Number(editor.querySelector('[name=buddyWeight]')?.value)||0);
  set.reps=Math.max(1,Number(editor.querySelector('[name=buddyReps]')?.value)||1);
  set.difficulty=Number(editor.querySelector('[name=buddyDifficulty]')?.value)||0;
 };
 capture(root,d);
 if(!reviewing)e.draft=d;
 // Next-set edits remain part of the active session draft only. Completed
 // workout archive repair and active Undo snapshots are unchanged.
 const nextRoot=reviewing?document.querySelector('#buddy-root .buddy-next-set-editor .buddy-set-editor'):null;
 if(nextRoot&&e.sets.length<buddyTargetSets(e)){
  const next=e.draft||buddyDraft(e,e.sets.length);
  capture(nextRoot,next);
  e.draft=next;
 }
 buddyRefreshSetSummaries(e);
}
function buddyExerciseHeading(e,showMini=true){
 return '<div class="buddy-exercise-hero"><div class="buddy-hero-copy"><span class="buddy-hero-kicker"><small>'+equipmentLabel(e.equipment)+'</small>'+buddyMovementLabel(e)+'</span><h1>'+esc(e.name)+'</h1></div>'+
 (showMini?'<button type="button" class="buddy-muscle-mini" data-action="muscle-guide" data-name="'+esc(e.name)+'" data-equipment="'+esc(e.equipment||'other')+'" aria-label="Show muscles for '+esc(e.name)+'">'+muscleMiniMarkup(e)+'</button>':'')+'</div>';
}
function buddyExerciseMuscleStage(e){
 // Share Home's spaced front/back layout, using this exercise's existing
 // warm-primary / cool-secondary anatomy mapping rather than recent workload.
 return '<div class="home-recovery-anatomy buddy-muscle-stage" role="img" aria-label="Muscles used by '+esc(e.name)+'">'+muscleExercisePairMarkup(e)+'</div>';
}
// v108 — single analog clock, fully transient. Continue alone saves warm-up.
let buddyBikeUi=null;
function buddyBikeUiFor(s){
 if(!buddyBikeUi||buddyBikeUi.sessionId!==s.id)buddyBikeUi={sessionId:s.id,remaining:300,startedAt:0,running:false,everStarted:false};
 return buddyBikeUi;
}
function buddyBikeSecondsLeft(ui){
 return ui.running?Math.max(0,ui.remaining-(Date.now()-ui.startedAt)/1000):ui.remaining;
}
function buddyBikeFormat(seconds){const total=Math.ceil(Math.max(0,seconds));return Math.floor(total/60)+':'+String(total%60).padStart(2,'0');}
function buddyBikeRefresh(){
 const ui=buddyBikeUi;if(!ui)return;
 const left=buddyBikeSecondsLeft(ui);
 if(left<=0&&ui.running){ui.running=false;ui.remaining=0;}
 const root=document.querySelector('#buddy-root .buddy-bike');if(!root)return;
 const display=root.querySelector('[data-bike-time]');if(display)display.textContent=buddyBikeFormat(left);
 const hand=root.querySelector('.bike-dial-second-hand');
 // A full 360 degrees every 60 seconds, using elapsed wall-clock time.
 if(hand)hand.style.transform='rotate('+((300-left)*6)+'deg)';
 root.classList.toggle('bike-ui-running',ui.running);
 const start=root.querySelector('[data-action="buddy-bike-start"]');
 if(start)start.textContent=ui.running?'Pause':left<=0?'Restart':!ui.everStarted?'Start':'Resume';
}
function buddyBikeClockMarkup(head,s){
 const ui=buddyBikeUiFor(s);
 const ticks=Array.from({length:12},(_,i)=>'<i style="--mark:'+i+'"></i>').join('');
 return '<div class="buddy-screen">'+head+'<main class="buddy-main buddy-bike"><div class="buddy-bike-content"><h1>Bike · 5 min</h1><div class="bike-dial-large" role="img" aria-label="Warm-up clock. Second hand makes one turn every minute"><div class="bike-dial-ticks" aria-hidden="true">'+ticks+'</div><span class="bike-dial-second-hand" aria-hidden="true"></span><span class="bike-dial-hub" aria-hidden="true"></span></div><strong class="bike-dial-readout" data-bike-time>'+buddyBikeFormat(buddyBikeSecondsLeft(ui))+'</strong><button type="button" class="bike-clock-start" data-action="buddy-bike-start">'+(ui.running?'Pause':ui.remaining<=0?'Restart':!ui.everStarted?'Start':'Resume')+'</button></div><button type="button" class="buddy-a" data-action="buddy-bike-done"><b>Continue</b></button></main></div>';
}

// Workout volume is derived from actual recorded sets, never targets or drafts.
function buddyWeightMoved(session){
 let total=0;
 for(const exercise of session.exercises||[]){
  for(const set of exercise.sets||[]){
   const weight=Number(set.weight),reps=Number(set.reps);
   if(Number.isFinite(weight)&&weight>=0&&Number.isFinite(reps)&&reps>0)total+=weight*reps;
  }
 }
 return total;
}
function buddyWeightMovedLabel(session){
 return new Intl.NumberFormat('en-US',{maximumFractionDigits:1}).format(buddyWeightMoved(session))+' '+data.settings.unit;
}
function buddyWeightMovedMarkup(session){
 const total=buddyWeightMoved(session),unit=data.settings.unit;
 const format=new Intl.NumberFormat('en-US',{maximumFractionDigits:1});
 return '<section class="buddy-volume-total" aria-label="Total weight moved"><span>Total weight moved</span><strong>'+format.format(total)+' <small>'+esc(unit)+'</small></strong>'+(unit==='kg'?'<small class="buddy-volume-equivalent">'+format.format(total*2.2046226218)+' lb</small>':'')+'<p>Weight × reps across all completed sets</p></section>';
}
function buddyRender(){
 const s=data.activeWorkout;if(!s)return'';const done=s.exercises.filter(e=>e.status==='done').length,total=s.exercises.length;
 const head=`<header class="buddy-head"><span><small>${esc(s.type.toUpperCase())}</small><strong>Workout Buddy</strong></span><span class="buddy-head-actions"><span class="buddy-elapsed" data-buddy-elapsed>${buddyClock(buddySeconds(s.startedAt))}</span>${buddyUndoControl(s)}<button type="button" class="buddy-exit" data-action="buddy-exit">Exit</button></span></header>`;
 if(buddyMuscleView&&buddyMuscleGroupView)return `<div class="buddy-screen">${head}<main class="buddy-main buddy-muscle-screen"><button type="button" class="buddy-back" data-action="buddy-muscle-group-back">‹ Back to muscles</button><h1>${esc(muscleGroupLabel(buddyMuscleGroupView))}</h1>${muscleGroupDetailsMarkup(buddyMuscleGroupView,muscleRelatedExercises(buddyMuscleGroupView))}</main></div>`;
 if(buddyMuscleView)return `<div class="buddy-screen">${head}<main class="buddy-main buddy-muscle-screen"><button type="button" class="buddy-back" data-action="buddy-muscle-back">‹ Back to workout</button><h1>${esc(buddyMuscleView)}</h1>${muscleGuideMarkup(data.exerciseDefinitions?.find(e=>e.name.toLowerCase()===buddyMuscleView.toLowerCase())||buddyMuscleView)}</main></div>`;
 if(s.phase==='bike')return buddyBikeClockMarkup(head,s);
 if(buddyCompletedEditor?.key)return buddyCompletedEditorScreen(head,s);
 if(s.phase==='picker'){
  const remaining=s.exercises.filter(e=>e.status!=='done');
  const completed=s.exercises.filter(e=>e.status==='done').sort((a,b)=>(s.performedOrder||[]).indexOf(buddyKey(a))-(s.performedOrder||[]).indexOf(buddyKey(b)));
  const completedStrip=completed.length?'<section class="buddy-picker-completed" aria-label="Completed exercises"><div class="buddy-picker-completed-head"><strong>Completed exercises</strong></div><div class="buddy-completed-exercise-strip">'+completed.map(e=>
    exerciseCardWithMuscles(e,exerciseCardMarkup(e,{action:'buddy-edit-completed',attrs:'data-key="'+esc(buddyKey(e))+'" aria-label="Edit completed '+esc(e.name)+' sets"',modifier:'buddy-exercise buddy-exercise-done',setup:'',summary:'<span class="buddy-card-setup">'+(e.setup?esc(e.setup):'&nbsp;')+'</span><span class="buddy-card-set-summaries">'+e.sets.slice(0,2).map(set=>'<span>'+fmt(set.weight)+' '+esc(data.settings.unit)+' × '+set.reps+' · '+(set.difficulty?effortText(set.difficulty):'No effort')+'</span>').join('')+'</span>',trailing:'✓'}))
   ).join('')+'</div></section>':'';
  return `<div class="buddy-screen">${head}<main class="buddy-main buddy-picker-screen"><div class="buddy-progress"><span>${done}/${total} exercises</span></div>${completedStrip}<div class="buddy-picker-head"><p class="eyebrow">REMAINING EXERCISES</p></div><div class="buddy-exercise-list">${remaining.map(e=>{const prior=buddyPrior(e);return exerciseCardWithMuscles(e,exerciseCardMarkup(e,{action:'buddy-choose',attrs:'data-key="'+esc(buddyKey(e))+'"',modifier:'buddy-exercise',summary:prior?esc('Last: '+buddyLastTwo(prior)):'No previous log'}));}).join('')}</div></main></div>`;
 }
 if(s.phase==='complete')return `<div class="buddy-screen">${head}<main class="buddy-main buddy-complete"><div><p class="eyebrow">CIRCUIT COMPLETE</p><h1>${esc(s.type)} finished</h1><p>${done} exercises · ${buddyClock(buddySeconds(s.startedAt,s.completedAt))} total</p></div>${buddyWeightMovedMarkup(s)}<button class="buddy-a" data-action="buddy-confirm-finish"><span>Ready to wrap up?</span><b>Finish workout</b></button><button class="buddy-secondary" data-action="buddy-back-picker">Back to exercises</button></main></div>`;
 const e=buddyFind(s,s.selected);if(!e)return'';
 if(e.journalOpen)return buddyJournalScreen(head,e);
 const reviewing=Number.isInteger(e.reviewSetIndex),i=reviewing?e.reviewSetIndex:e.sets.length,
  target=buddyTargetSets(e),d=reviewing?e.sets[e.reviewSetIndex]:(e.draft||buddyDraft(e,i)),
  prior=buddyPrior(e),running=Boolean(e.activeSetStartedAt),
  showRest=Boolean(e.restStartedAt&&!running)&&e.sets.length<target,
  left=showRest?Math.max(0,(e.restSeconds||90)-buddySeconds(e.restStartedAt)):0,range=buddyRepRange(e);
 const action=reviewing?(e.sets.length>=target?'Next exercise':`Start set ${e.sets.length+1}`):running?`Finish set ${i+1}`:`Start set ${i+1}`;
 const optionalSecond=reviewing&&e.sets.length===1&&target===1?
  '<div class="buddy-second-set-offer"><span>Want to try a second set?<small>Optional · today only</small></span><button type="button" data-action="buddy-add-second-set">Start set 2</button></div>':'';
 const setProgress=`<div class="buddy-set-status buddy-set-status-bars" role="status" aria-label="Set ${Math.min(i+1,target)} of ${target}"><div class="buddy-set-bars" aria-hidden="true">${Array.from({length:target},(_,n)=>`<i class="${n<i?'done':n===i?'current':''}"></i>`).join('')}</div></div>`;
 // Selecting an exercise does not start a timed set. Exercises already returns
 // to the picker, so do not show a redundant "Undo start exercise".
 // Undo remains in the header; no redundant toolbar on the exercise screen.
 const rest=showRest?`<span class="buddy-rest-in-action" role="timer" aria-label="Rest countdown"><small>REST</small><strong data-buddy-rest>${left?buddyClock(left):'Ready'}</strong></span>`:'';
 const muscleStage=buddyExerciseMuscleStage(e);
 if(running)return `<div class="buddy-screen buddy-set-active">${head}<main class="buddy-main buddy-exercise-view">${setProgress}<div class="buddy-exercise-title">${buddyExerciseHeading(e,false)}</div><div class="buddy-running-values"><div><small>WEIGHT</small><strong>${fmt(d.weight)} ${esc(data.settings.unit)}</strong></div><div><small>REPS</small><strong>${d.reps}</strong></div></div><div class="buddy-running-clock"><small>SET TIME</small><strong data-buddy-live-duration>${buddyClock(buddySeconds(e.activeSetStartedAt))}</strong></div>${muscleStage}<button class="buddy-a" data-action="buddy-a"><b>Finish set ${i+1}</b></button></main></div>`;
 // Every finished set belongs in COMPLETED SETS, including the set under review.
 const confirmedSets=reviewing?e.sets.slice(0,e.reviewSetIndex):e.sets;
 const completedSets=confirmedSets.length?`<div class="buddy-completed-sets">${confirmedSets.map((set,n)=>{
  const expanded=e.editPreviousSetIndex===n;
  return `<div class="buddy-previous-set"><button type="button" class="buddy-completed-set" data-action="buddy-previous-set-toggle" data-index="${n}" aria-expanded="${expanded}" aria-label="${expanded?'Close editing':'Edit'} set ${n+1}"><b>Set ${n+1}</b><span class="buddy-completed-summary">${fmt(set.weight)} ${esc(data.settings.unit)} × ${set.reps} · ${set.difficulty?effortText(set.difficulty):'No effort'} · <time>${buddyClock(set.durationSeconds||0)}</time><span class="buddy-previous-edit-affordance">${expanded?'Done':'Edit'} ${expanded?'⌃':'⌄'}</span></span></button>${expanded?`<div class="buddy-previous-edit-panel" data-index="${n}"><div class="buddy-set-entry-label">Edit Set ${n+1}</div>${buddySetControlsMarkup(set)}</div>`:''}</div>`;
 }).join('')}</div>`:'';
 const currentSetEditor=reviewing?
  `<details class="buddy-reviewed-set-preview" ${Number.isInteger(e.editPreviousSetIndex)?'':'open'}><summary><b>Set ${i+1}</b><small data-buddy-review-summary>${fmt(d.weight)} ${esc(data.settings.unit)} × ${d.reps}</small><span class="buddy-reviewed-expand">Edit ⌄</span></summary><div class="buddy-current-set-editor">${buddySetControlsMarkup(d)}</div></details>`:
  `<div class="buddy-current-set-editor"><div class="buddy-set-entry-label">Set ${i+1}</div>${buddySetControlsMarkup(d)}</div>`;
 // Following the finished set, the next set can be adjusted before it starts.
 // Keep it collapsed by default to emphasize the set just completed.
 const nextSetPreview=reviewing&&e.sets.length<target?(()=>{
  const next=e.draft||buddyDraft(e,e.sets.length),number=e.sets.length+1;
  return `<details class="buddy-next-set-preview"><summary><span class="buddy-next-set-summary"><b>Set ${number}</b><small data-buddy-next-summary>${esc(buddyNextSetDescription(e,next))}</small></span><span class="buddy-next-set-expand">Edit ⌄</span></summary><div class="buddy-next-set-editor">${buddySetControlsMarkup(next)}</div></details>`;
 })():'';
 const journalButton='<button type="button" class="buddy-journal-chip" data-action="buddy-journal-toggle">Journal ↗</button>';
 const sessionNote=buddySessionNotes(e);
 const notes=e.notesOpen?`<div class="buddy-notes-wrap"><div class="buddy-notes-row"><span class="buddy-notes-heading">EXERCISE NOTES</span>${journalButton}</div><div class="buddy-notes-editor"><textarea name="buddyNotes" maxlength="500" rows="2" placeholder="Form, pain, setup, anything worth remembering">${esc(sessionNote||'')}</textarea><button type="button" class="buddy-notes-done" data-action="buddy-notes-toggle">Done</button></div></div>`:`<div class="buddy-notes-wrap"><div class="buddy-notes-row"><button type="button" class="buddy-notes-toggle ${sessionNote?'has-note':''}" data-action="buddy-notes-toggle"><span><b>${sessionNote?'Notes saved':'Add notes'}</b>${sessionNote?'<small>Tap to review or edit</small>':''}</span><strong aria-hidden="true">${sessionNote?'✓':'＋'}</strong></button>${journalButton}</div></div>`;
 const recent=buddyHistory(e),lastSession=recent[0]||prior;
 const history=lastSession?'<div class="buddy-history-preview"><button type="button" class="buddy-last-toggle" data-action="buddy-toggle-history" aria-expanded="'+Boolean(e.showRecent)+'"><span><b>LAST · '+esc(niceDate(lastSession.date))+'</b><small>'+esc(buddyLastTwo(lastSession))+'</small></span><span class="buddy-last-chevron" aria-hidden="true">'+(e.showRecent?'⌃':'⌄')+'</span></button>'+(e.showRecent?'<div class="buddy-compact-history" role="region" aria-label="Earlier exercise history">'+recent.slice(1,3).map(l=>'<div><small>'+esc(niceDate(l.date))+'</small><span>'+esc(buddyLastTwo(l))+'</span></div>').join('')+(recent.length===1?'<small>No earlier workouts</small>':'')+'</div>':'')+'</div>':'';
 const setup=e.setupEditing?'<div class="buddy-setup-editor"><input name="buddySetup" maxlength="200" enterkeyhint="done" autocomplete="off" aria-label="Persistent exercise setup" placeholder="Machine setting or setup note" value="'+esc(e.setupDraft??e.setup??'')+'"><button type="button" data-action="buddy-setup-save">Save</button></div>':'';
 const historyRest=history?'<div class="buddy-history-rest-row">'+history+'</div>':'';
  return `<div class="buddy-screen">${head}<main class="buddy-main buddy-exercise-view"><button class="buddy-back" data-action="buddy-picker">‹ Exercises</button>${setProgress}<div class="buddy-exercise-title">${buddyExerciseHeading(e)}<div class="buddy-meta-row"><div class="buddy-rep-range"><span>REP RANGE</span><strong>${range.min}–${range.max}</strong></div><button type="button" class="buddy-setup ${e.setup?'has-setup':''}" data-action="buddy-setup-toggle" aria-expanded="${Boolean(e.setupEditing)}" title="Tap to edit exercise setup"><span>SETUP</span>${e.setup?`<strong>${esc(e.setup)}</strong>`:''}</button></div>${setup}</div>${historyRest}${completedSets}${currentSetEditor}${nextSetPreview}${notes}${optionalSecond}<button class="buddy-a${showRest?' buddy-a-with-rest':''}" data-action="${reviewing?'buddy-review-next':'buddy-a'}"><b>${action}</b>${rest}</button></main></div>`;

}
let buddyTicker=null;
// Set screens normally do not scroll. Allow a contained fallback if an unusually
// short viewport or extra accessibility text would otherwise clip controls.
function buddyFitViewport(){
 const view=document.querySelector('#buddy-root .buddy-exercise-view');
 if(!view)return;
 view.classList.remove('buddy-needs-scroll','buddy-tight-layout');
 // Keep one expanded set editor in view. Temporarily drop optional history
 // only if the screen remains too short; retain scroll as an accessibility fallback.
 if(view.scrollHeight>view.clientHeight+2&&
    view.querySelector('.buddy-reviewed-set-preview[open],.buddy-next-set-preview[open],.buddy-previous-edit-panel'))
  view.classList.add('buddy-tight-layout');
 if(view.scrollHeight>view.clientHeight+2)view.classList.add('buddy-needs-scroll');
}
// iOS WebKit shrinks the *visual* viewport when its keyboard opens, while a
// fixed 100dvh PWA can remain taller. Fit only during direct field editing.
function buddyActiveField(){
 const field=document.activeElement;
 return field?.closest?.('#buddy-root .buddy-exercise-view')&&field.matches('input:not([type="hidden"]),textarea')?field:null;
}
function buddyEnsureFieldVisible(field){
 if(!field?.isConnected||document.activeElement!==field)return;
 const view=field.closest('.buddy-exercise-view');
 if(!view)return;
 const limits=view.getBoundingClientRect(),rect=field.getBoundingClientRect();
 const bottom=limits.bottom-22,top=limits.top+10;
 if(rect.bottom>bottom)view.scrollTop+=rect.bottom-bottom;
 else if(rect.top<top)view.scrollTop-=top-rect.top;
}
function buddySyncInputViewport(){
 const screen=document.querySelector('#buddy-root .buddy-screen');
 if(!screen)return;
 const field=buddyActiveField(),viewport=window.visualViewport;
 screen.classList.toggle('buddy-keyboard-editing',Boolean(field));
 if(field&&viewport){
  screen.style.height=Math.max(220,Math.round(viewport.height))+'px';
  screen.style.top=Math.max(0,Math.round(viewport.offsetTop))+'px';
  screen.style.bottom='auto';
 }else{
  screen.style.height='';screen.style.top='';screen.style.bottom='';
 }
 buddyFitViewport();
 if(field)requestAnimationFrame(()=>buddyEnsureFieldVisible(field));
 else{
  const view=screen.querySelector('.buddy-exercise-view');
  if(view&&!view.classList.contains('buddy-needs-scroll'))view.scrollTop=0;
 }
}
document.querySelector('#buddy-root')?.addEventListener('focusin',event=>{
 if(event.target.matches?.('input:not([type="hidden"]),textarea'))buddySyncInputViewport();
});
// Restore the hit-testing origin only after editing, not while typing.
function buddyRestoreTouchOrigin(){
 if(!document.documentElement.classList.contains('buddy-active')||buddyActiveField())return;
 normalizeDocumentViewport();
}
document.querySelector('#buddy-root')?.addEventListener('focusout',()=>{
 requestAnimationFrame(()=>{buddySyncInputViewport();buddyRestoreTouchOrigin();});
});
window.addEventListener('resize',()=>{buddySyncInputViewport();buddyRestoreTouchOrigin();});
window.visualViewport?.addEventListener('resize',()=>{buddySyncInputViewport();buddyRestoreTouchOrigin();});
window.visualViewport?.addEventListener('scroll',()=>{buddySyncInputViewport();buddyRestoreTouchOrigin();});
document.addEventListener('visibilitychange',()=>{
 if(document.visibilityState==='visible'&&document.documentElement.classList.contains('buddy-active')){
  requestAnimationFrame(()=>{buddySyncInputViewport();buddyRestoreTouchOrigin();});
 }
});
// Prepare the touch origin on direct taps without altering the native target.
document.querySelector('#buddy-root')?.addEventListener('touchstart',()=>{
 if(!buddyActiveField())buddyRestoreTouchOrigin();
},{passive:true,capture:true});
function buddyOpen(){document.documentElement.classList.add('buddy-active');document.body.classList.add('buddy-active');document.querySelector('#buddy-root').innerHTML=buddyRender();if(data.activeWorkout?.phase==='bike')buddyBikeRefresh();buddyRestoreTouchOrigin();buddySyncInputViewport();clearInterval(buddyTicker);buddyTicker=setInterval(()=>{const s=data.activeWorkout;if(!s)return clearInterval(buddyTicker);const elapsed=document.querySelector('[data-buddy-elapsed]');if(elapsed)elapsed.textContent=buddyClock(buddySeconds(s.startedAt));if(s.phase==='bike')buddyBikeRefresh();if(s.phase==='exercise'){const e=buddyFind(s,s.selected),live=document.querySelector('[data-buddy-live-duration]');if(live&&e?.activeSetStartedAt)live.textContent=buddyClock(buddySeconds(e.activeSetStartedAt));if(e?.restStartedAt&&!e.activeSetStartedAt&&e.sets.length<buddyTargetSets(e)){const left=Math.max(0,(e.restSeconds||90)-buddySeconds(e.restStartedAt));const rest=document.querySelector('[data-buddy-rest]');if(rest)rest.textContent=left?buddyClock(left):'Ready';}}},data.activeWorkout?.phase==='bike'?200:1000);}
function buddyClose(){buddyMuscleView=null;buddyMuscleGroupView=null;buddyCompletedEditor=null;document.documentElement.classList.remove('buddy-active');document.body.classList.remove('buddy-active');document.querySelector('#buddy-root').innerHTML='';clearInterval(buddyTicker);buddyTicker=null;}
async function buddyPersist(){
 // Paint the state transition before waiting for Firebase/cloud persistence.
 // Existing local recovery and queue reconciliation remain in persist().
 if(data.activeWorkout)buddyOpen();
 return persist();
}
function buddyUpsertLift(s,e){if(!e.sets?.length)return;const record={exercise:e.name,equipment:e.equipment,date:s.date,sets:e.sets.map(x=>({weight:x.weight,reps:x.reps,...(x.difficulty?{difficulty:x.difficulty}:{})})),notes:buddySessionNotes(e),buddySessionId:s.id};const existing=data.lifts.find(l=>l.buddySessionId===s.id&&l.exercise===e.name&&(l.equipment||'other')===e.equipment);if(existing)Object.assign(existing,record);else data.lifts.push({id:id(),...record});}
function buddyCompleteExercise(s,e){e.status='done';e.completedAt=isoNow();delete e.activeSetStartedAt;delete e.restStartedAt;delete e.reviewSetIndex;delete e.draft;buddyUpsertLift(s,e);s.selected=null;s.phase=s.exercises.every(x=>x.status==='done')?'complete':'picker';if(s.phase==='complete')s.completedAt=isoNow();}
function buddyEndOptions(){modal('End workout',`<div class="buddy-end-options"><p class="body-copy">Save the workout to keep completed sets and timing, or delete this Workout Buddy session.</p><button type="button" class="primary" data-action="buddy-save-end">Save workout</button><button type="button" class="danger" data-action="buddy-delete-prompt">Delete workout</button><button type="button" class="outline" data-action="close">Cancel</button></div>`);}
function buddyDeletePrompt(){modal('Delete workout?',`<div class="buddy-delete-confirm"><p class="body-copy"><strong>Are you sure?</strong> This removes this Workout Buddy session and its Buddy-created lift records.</p><button type="button" id="buddy-delete-confirm" class="danger" data-action="buddy-delete-confirm" disabled>Delete workout · 3</button><button type="button" class="outline" data-action="close">Cancel</button></div>`);const btn=document.querySelector('#buddy-delete-confirm');if(!btn)return;setTimeout(()=>{if(btn.isConnected)btn.textContent='Delete workout · 2';},1000);setTimeout(()=>{if(btn.isConnected)btn.textContent='Delete workout · 1';},2000);setTimeout(()=>{if(btn.isConnected){btn.disabled=false;btn.textContent='Delete workout';}},3000);}


function buddyRoutinePicker(){
 const active=data.activeWorkout,choices=savedWorkouts().filter(r=>(r.exercises||[]).length>0);
 const rows=choices.map(r=>routineChoiceCard({action:active?'buddy-resume-from-picker':'buddy-start',workout:r.name,name:r.name,routineId:r.id,color:r.color,
  disabled:Boolean(active&&active.workoutId!==r.id)})).join('');
 modal('Choose a routine','<div class="buddy-start-list">'+
  (active&&!choices.some(r=>r.name===active.type)?button('Resume '+esc(active.type),'buddy-resume-from-picker','primary'):'')+
  (rows||'<p class="empty">Add exercises to a routine before starting Workout Buddy.</p>')+'</div>');
}
function gym() {
 const templates=savedWorkouts(),selected=workoutByName(workout);workout=selected?.name||'';const exercises=workoutExercises(selected);
 const routineTabs='<section class="gym-routine-controls" aria-label="Saved routines">'+
  '<div class="gym-routine-heading"><strong>Routines</strong><div class="lifting-transfer-heading-actions">'+button('Share / import','lifting-transfer-open','outline small')+button('Manage','routine-manage','outline small')+'</div></div>'+
  '<div class="gym-routine-tabs" role="group" aria-label="Choose routine">'+
  templates.map(r=>{const accent=/^#[0-9a-f]{6}$/i.test(r.color||'')?r.color:routineDefaultColor(r.id,r.name);
   return '<button type="button" class="gym-routine-tab'+(r.id===selected?.id?' selected':'')+'" data-action="gym-select-routine" data-id="'+esc(r.id)+'" style="--routine-accent:'+accent+'" aria-pressed="'+(r.id===selected?.id?'true':'false')+'">'+esc(r.name)+'</button>';
  }).join('')+'</div></section>';
 const plan=selected?plannedMuscleSets(exercises):{};
 const totalSets=exercises.reduce((n,e)=>n+Math.max(0,Number(e.targetSets)||0),0);
 const ranked=Object.entries(plan).filter(([,value])=>Number(value.effective)>0)
  .sort((a,b)=>(b[1].direct-a[1].direct)||(b[1].effective-a[1].effective));
 const muscleNames=ranked.slice(0,4).map(([id])=>'<span>'+esc(muscleGroupLabel(id))+'</span>').join('');
 const accent=selected&&/^#[0-9a-f]{6}$/i.test(selected.color||'')?selected.color: routineDefaultColor(selected?.id,selected?.name);
 const selectedCard=selected?'<section class="gym-selected-routine" style="--routine-accent:'+accent+'">'+
  '<div class="gym-selected-routine-copy"><div class="gym-selected-routine-meta">Selected routine</div><h2>'+esc(selected.name)+'</h2>'+
  '<p>'+exercises.length+' exercises · '+totalSets+' planned sets</p>'+
  (muscleNames?'<div class="gym-selected-muscles" aria-label="Muscles planned for this routine">'+muscleNames+'</div>':'<small class="gym-unmapped-routine">Muscle preview appears when exercises are mapped.</small>')+
  '</div>'+routinePlannedMusclesMarkup(plan)+'</section>':'';
 const active=Boolean(data.activeWorkout);
 const buddy='<section class="buddy-entry buddy-entry-compact'+(active?' buddy-entry-active':'')+'"><div class="buddy-entry-copy"><h2>Workout Buddy</h2>'+
  (active?'<p>'+esc(data.activeWorkout.type)+' workout in progress</p>':'')+'</div>'+
  '<div class="buddy-entry-actions">'+(active?button('Resume','buddy-launch','primary')+button('End workout','buddy-end','outline small'):button('Start','buddy-launch','primary'))+'</div></section>';
 return buddy+routineTabs+selectedCard+'<section class="routine-exercise-section"><div class="routine-exercise-tools">'+
  button('Exercises','exercise-library','outline small')+(selected?button('Edit workout','edit-workout','outline small'):'')+
  button('+ Custom','custom-lift','outline small')+'</div><div class="exercise-list">'+
  (exercises.length?exercises.map(e=>exerciseCardWithMuscles(e,exerciseCard(e),{settings:true})).join(''):empty('This routine is empty. Edit it to add exercises.'))+
  '</div></section>'+routineHistoryPanel();
}

function recentRoutineSessions(){
 return (data.workoutHistory||[]).filter(s=>s&&s.id&&Array.isArray(s.exercises))
 .slice().sort((a,b)=>{
   const time=x=>Date.parse(x.completedAt||x.endedAt||x.startedAt||'')||0;
   return time(b)-time(a)||String(b.date||'').localeCompare(String(a.date||''));
 });
}
function routineSessionCounts(s){
 const performed=(s.exercises||[]).filter(x=>Array.isArray(x.sets)&&x.sets.length);
 return {exercises:performed.length,sets:performed.reduce((n,e)=>n+e.sets.length,0)};
}
function routineFinishedDate(s){
 const finished=s.completedAt||s.endedAt||s.startedAt;
 const parsed=finished?new Date(finished):null;
 return parsed&&!Number.isNaN(parsed.getTime())?localDate(parsed):s.date||'';
}
function routineHistoryRow(s){
 const date=routineFinishedDate(s);
 const meta=routineDisplay(s);
 return routineChoiceCard({action:'routine-history-detail',id:s.id,name:meta.name,routineId:meta.routineId,color:meta.color,
  detail:buddyWeightMovedLabel(s)+' moved',date:date?niceDate(date):'Unknown date'});
}
function routineHistoryPanel(){
 const sessions=recentRoutineSessions();
 return '<section class="log-section routine-history-panel"><div class="section-head"><div><h2>Recent routines</h2></div>'+
 (sessions.length>3?button('View all','routine-history-all','outline small'):'')+'</div>'+
 (sessions.length?'<div class="routine-history-list">'+sessions.slice(0,3).map(routineHistoryRow).join('')+'</div>':empty('Completed Workout Buddy routines will appear here. Manual lifts remain available in History.'))+'</section>';
}
function routineHistoryAll(){
 const sessions=recentRoutineSessions();
 modal('Routine history','<div class="routine-history-all">'+(sessions.length?sessions.map(routineHistoryRow).join(''):empty('No saved Workout Buddy sessions yet.'))+'</div>');
}
function routineSessionExercisesInOrder(session){
 const ranks=new Map((session.performedOrder||[]).map((key,index)=>[key,index]));
 const entries=(session.exercises||[]).map((exercise,exerciseIndex)=>({exercise,exerciseIndex})).filter(x=>x.exercise.sets?.length);
 const firstSetTime=e=>{const t=Date.parse(e.sets?.[0]?.startedAt||'');return Number.isFinite(t)?t:null;};
 return entries.sort((a,b)=>{
  const aTime=firstSetTime(a.exercise),bTime=firstSetTime(b.exercise);
  if(aTime!==null&&bTime!==null&&aTime!==bTime)return aTime-bTime;
  const aRank=ranks.get(buddyKey(a.exercise)),bRank=ranks.get(buddyKey(b.exercise));
  if(aRank!==undefined&&bRank!==undefined&&aRank!==bRank)return aRank-bRank;
  if(aRank!==undefined&&bRank===undefined)return -1;
  if(bRank!==undefined&&aRank===undefined)return 1;
  if(aTime!==null&&bTime===null)return -1;
  if(bTime!==null&&aTime===null)return 1;
  return a.exerciseIndex-b.exerciseIndex;
 });
}
function routineHistoryDetail(id,fromFullHistory=false){
 const session=recentRoutineSessions().find(s=>s.id===id);if(!session)return;
 const c=routineSessionCounts(session);
 const exercises=routineSessionExercisesInOrder(session).map(({exercise:e,exerciseIndex})=>
  '<div class="routine-history-exercise"><div class="routine-history-exercise-head"><strong>'+esc(e.name||'Exercise')+'</strong><button type="button" class="outline small" data-action="routine-history-edit-exercise" data-id="'+esc(session.id)+'" data-exercise-index="'+exerciseIndex+'" data-from-full="'+fromFullHistory+'">Edit</button></div><small>'+e.sets.length+' sets</small>'+
  e.sets.map((set,i)=>'<div class="routine-history-set"><span>Set '+(i+1)+' · '+fmt(set.weight)+' '+esc(data.settings.unit)+' × '+set.reps+(set.difficulty?' · '+effortText(set.difficulty):'')+'</span></div>').join('')+
  (e.notes?'<p>'+esc(e.notes)+'</p>':'')+'</div>').join('');
 modal(routineDisplay(session).name,'<div class="routine-history-details"><p class="body-copy">'+(routineFinishedDate(session)?niceDate(routineFinishedDate(session)):'Unknown date')+
 ' · '+c.exercises+' exercises · '+c.sets+' sets'+(session.savedEarly?' · Saved early':'')+'</p>'+
 buddyWeightMovedMarkup(session)+
 (exercises||empty('No sets recorded in this session.'))+'</div>',fromFullHistory?()=>routineHistoryAll():null);
}
let routineHistoryEditDraft=null;
function routineHistoryCaptureDraft(){
 const state=routineHistoryEditDraft,form=document.querySelector('form[data-form="routine-history-exercise"]');
 if(!state||!form)return;
 const set=state.sets[state.setIndex],weight=form.elements.buddyWeight,reps=form.elements.buddyReps,effort=form.elements.buddyDifficulty;
 if(!set||!weight||!reps||!effort)return;
 set.weight=weight.value;set.reps=reps.value;
 const difficulty=Number(effort.value)||0;
 if(difficulty)set.difficulty=difficulty;else delete set.difficulty;
 state.notes=form.elements.historyExerciseNotes?.value.slice(0,500)||'';
}
function routineHistoryEditExercise(id,exerciseIndex,fromFullHistory=false){
 const session=(data.workoutHistory||[]).find(s=>s.id===id);
 const exercise=Number.isInteger(exerciseIndex)&&exerciseIndex>=0?session?.exercises?.[exerciseIndex]:null;
 if(!exercise?.sets?.length)return;
 routineHistoryEditDraft={sessionId:id,exerciseIndex,fromFullHistory,setIndex:0,
  sets:structuredClone(exercise.sets),notes:exercise.notes||''};
 routineHistoryRenderEditor();
}
function routineHistoryRenderEditor(){
 const state=routineHistoryEditDraft;if(!state)return;
 const session=(data.workoutHistory||[]).find(s=>s.id===state.sessionId),exercise=session?.exercises?.[state.exerciseIndex];
 if(!exercise){routineHistoryEditDraft=null;return;}
 const set=state.sets[state.setIndex];
 const tabs=state.sets.map((_,i)=>'<button type="button" class="'+(i===state.setIndex?'selected':'')+'" data-action="routine-history-select-set" data-index="'+i+'" aria-pressed="'+(i===state.setIndex)+'">Set '+(i+1)+'</button>').join('');
 modal('Edit · '+exercise.name,`<form class="form routine-history-editor" data-form="routine-history-exercise" novalidate><p class="body-copy">Adjust each set using the same controls as Workout Buddy. Changes are saved together.</p><div class="routine-history-edit-tabs" role="group" aria-label="Select set to edit">${tabs}</div>${buddySetControlsMarkup(set)}<label class="field"><span>Exercise notes</span><textarea name="historyExerciseNotes" rows="2" maxlength="500" placeholder="Form, setup, pain, anything worth remembering">${esc(state.notes)}</textarea></label><div class="form-actions"><button type="submit" class="primary">Save changes</button><button type="button" class="outline" data-action="routine-history-edit-cancel">Cancel</button></div></form>`,()=>{
  const current=routineHistoryEditDraft;
  routineHistoryEditDraft=null;
  if(current)routineHistoryDetail(current.sessionId,current.fromFullHistory);
 });
}


function describeLift(l){return l.sets.map(s=>`${fmt(s.weight)} ${data.settings.unit} × ${s.reps}${s.difficulty?` · ${effortText(s.difficulty)}`:''}`).join(' · ');}
const exerciseHistoryAliases=new Map([
 ['calf raise',['calf extension','machine']],['calf raises',['calf extension','machine']],['calf extension',['calf extension','machine']],
 ['leg press',['seated leg press','machine']],['seated leg press',['seated leg press','machine']],
 ['chest press',['chest press','machine']],['lat pulldown',['lat pulldown','machine']],['seated row',['seated row','machine']],
 ['shoulder press',['shoulder press','machine']],['triceps pushdown',['triceps pushdown','cable']],['lat pushdown',['triceps pushdown','cable']],
 ['bicep curl',['bicep curl','dumbbell']],['bicep curls',['bicep curl','dumbbell']],['leg curl',['leg curl','machine']],
 ['glute kickback',['glute kickback','machine']],['leg extension',['leg extension','machine']],['hip abduction',['hip abduction','machine']],
 ['torso rotation',['torso rotation','machine']],['abdominal crunch',['abdominal crunch','machine']],
 ['lateral raise',['lateral raise','dumbbell']],['lateral raises',['lateral raise','dumbbell']]
]);
function canonicalExerciseIdentity(name,equipment='other'){
 let clean=String(name||'').trim().toLowerCase().replace(/[^a-z0-9]+/g,' ').replace(/\s+/g,' ').trim(),inferred='other';
 for(const [prefix,type] of [['machine ','machine'],['cable ','cable'],['dumbbell ','dumbbell'],['db ','dumbbell']])if(clean.startsWith(prefix)){clean=clean.slice(prefix.length).trim();inferred=type;break;}
 const alias=exerciseHistoryAliases.get(clean),canonicalName=alias?.[0]||clean;
 let canonicalEquipment=['machine','cable','dumbbell','bench','calisthenics','other'].includes(equipment)?equipment:'other';
 if(canonicalEquipment==='other')canonicalEquipment=inferred!=='other'?inferred:(alias?.[1]||'other');
 return{name:canonicalName,equipment:canonicalEquipment};
}
const exerciseHistoryKey=(name,equipment='other')=>{const x=canonicalExerciseIdentity(name,equipment);return x.name+'|'+x.equipment;};
function lastLift(name,excludeId='',equipment='',throughDate=chosenDate){
 const wanted=exerciseHistoryKey(name,equipment||'other');
 return data.lifts.filter(l=>exerciseHistoryKey(l.exercise,l.equipment||'other')===wanted&&l.id!==excludeId&&l.date<=throughDate).sort((a,b)=>b.date.localeCompare(a.date))[0];
}
function exerciseProgressGroups(){
 const map=new Map();
 for(const lift of data.lifts){
   const identity=canonicalExerciseIdentity(lift.exercise,lift.equipment||'other'),key=exerciseHistoryKey(identity.name,identity.equipment),definition=(data.exerciseDefinitions||[]).find(e=>exerciseHistoryKey(e.name,e.equipment)===key),existing=map.get(key)||{key,name:definition?.name||lift.exercise,equipment:definition?.equipment||identity.equipment,lifts:[]};
   existing.lifts.push(lift);map.set(key,existing);
 }
 for(const group of map.values()){
   group.lifts.sort((a,b)=>a.date.localeCompare(b.date));
   group.latest=group.lifts.at(-1);
   group.definition=(data.exerciseDefinitions||[]).find(e=>exerciseHistoryKey(e.name,e.equipment)===group.key)||null;
 }
 return [...map.values()].sort((a,b)=>b.latest.date.localeCompare(a.latest.date)||a.name.localeCompare(b.name));
}
function bestLiftSet(lift){
 const sets=(lift?.sets||[]).filter(s=>Number.isFinite(s.weight)&&Number.isInteger(s.reps));
 if(!sets.length)return null;
 return [...sets].sort((a,b)=>b.weight-a.weight||b.reps-a.reps)[0];
}
function exerciseProgressChart(group){
 const points=group.lifts.map(l=>({date:l.date,set:bestLiftSet(l)})).filter(x=>x.set);
 if(!points.length)return'';
 const weighted=points.some(x=>x.set.weight>0),weightValues=points.map(x=>weighted?x.set.weight:x.set.reps),repValues=points.map(x=>x.set.reps);
 const wMin=Math.min(...weightValues),wMax=Math.max(...weightValues),wRange=Math.max(1,wMax-wMin),rMin=Math.min(...repValues),rMax=Math.max(...repValues),rRange=Math.max(1,rMax-rMin),w=300,h=108,p=12;
 const xFor=i=>points.length===1?w/2:p+i*(w-2*p)/(points.length-1);
 const weightCoords=weightValues.map((v,i)=>({x:xFor(i),y:h-p-(v-wMin)/wRange*(h-2*p)}));
 const repCoords=repValues.map((v,i)=>({x:xFor(i),y:h-p-(v-rMin)/rRange*(h-2*p),difficulty:points[i].set.difficulty||0}));
 const weightPoly=weightCoords.map(pt=>pt.x.toFixed(1)+','+pt.y.toFixed(1)).join(' ');
 const repSegments=[];
 for(let i=0;i<repCoords.length-1;i++){
   const a=repCoords[i],b=repCoords[i+1],mid=(a.x+b.x)/2,effort=b.difficulty||a.difficulty||0,color=effortChartColor(effort);
   const width=effort?5.8:4.8,opacity=effort?.96:.45;
   repSegments.push('<path class="exercise-rep-segment" d="M '+a.x.toFixed(1)+' '+a.y.toFixed(1)+' C '+mid.toFixed(1)+' '+a.y.toFixed(1)+' '+mid.toFixed(1)+' '+b.y.toFixed(1)+' '+b.x.toFixed(1)+' '+b.y.toFixed(1)+'" style="stroke:'+color+';opacity:'+opacity+';stroke-width:'+width+'"></path>');
 }
 const latest=points.at(-1).set,latestEffort=latest.difficulty?effortText(latest.difficulty):'No effort';
 const repLegend=points.length>1?'<span class="exercise-chart-legend-item rep"><i></i><span><b>Reps</b><small>'+latest.reps+' latest · color follows effort</small></span></span>':'';
 return '<div class="exercise-progress-chart"><div class="exercise-chart-head"><small>'+(weighted?'Top set weight':'Top set reps')+'</small><strong>'+fmt(weightValues.at(-1))+(weighted?' '+data.settings.unit:' reps')+'</strong></div><div class="exercise-chart-legend"><span class="exercise-chart-legend-item weight"><i></i><span><b>'+(weighted?'Weight':'Top reps')+'</b><small>Exact session values</small></span></span>'+repLegend+'<span class="exercise-chart-effort"><small>Latest effort</small><b>'+esc(latestEffort)+'</b></span></div><svg viewBox="0 0 '+w+' '+h+'" role="img" aria-label="'+esc(group.name)+' '+(weighted?'weight and reps':'reps')+' trend">'+repSegments.join('')+'<polyline class="exercise-weight-line" points="'+weightPoly+'" fill="none" vector-effect="non-scaling-stroke"></polyline>'+weightCoords.map(pt=>'<circle class="exercise-weight-dot" cx="'+pt.x.toFixed(1)+'" cy="'+pt.y.toFixed(1)+'" r="3"></circle>').join('')+'</svg><div class="exercise-chart-range"><span>'+niceDate(points[0].date)+'</span><span>'+niceDate(points.at(-1).date)+'</span></div><p class="exercise-chart-note">The smooth rep curve uses its own scale. Green means lighter effort and red means harder effort, matching Workout Buddy’s difficulty scale.</p></div>';
}

function exerciseRecentComparisonMarkup(group){
 const recent=group.lifts.slice(-2);
 if(recent.length<2)return '';
 const result=latestTopSetComparison(recent[1],recent[0],data.settings.unit);
 if(!result)return '';
 return '<section class="lifting-recent-comparison" aria-label="Recent lifting comparison"><div><strong>Recent top sets</strong>'+
  '<small>'+esc(niceDate(recent[0].date))+' → '+esc(niceDate(recent[1].date))+'</small></div>'+
  '<div class="lifting-recent-sets"><span><small>Previous</small><strong>'+fmt(result.previous.weight)+' '+esc(data.settings.unit)+' × '+result.previous.reps+'</strong></span>'+
  '<span><small>Latest</small><strong>'+fmt(result.current.weight)+' '+esc(data.settings.unit)+' × '+result.current.reps+'</strong></span></div>'+
  '<p>'+esc(result.comparison.label)+'</p><small>Top sets use highest load, then reps. Mixed load and rep changes are not treated as a strength record.</small></section>';
}
function exerciseProgressModal(name,equipment){
 const group=exerciseProgressGroups().find(g=>g.key===exerciseHistoryKey(name,equipment));if(!group)return;
 const best=[...group.lifts].map(l=>({lift:l,set:bestLiftSet(l)})).filter(x=>x.set).sort((a,b)=>b.set.weight-a.set.weight||b.set.reps-a.set.reps)[0];
 modal(group.name+' progress','<div class="exercise-progress-modal"><button type="button" class="routine-muscle-link" data-action="muscle-guide" data-name="'+esc(group.name)+'" data-equipment="'+esc(group.equipment)+'">View muscle diagram ↗</button><div class="exercise-progress-summary"><span><small>Equipment</small><strong>'+equipmentLabel(group.equipment)+'</strong></span><span><small>Sessions</small><strong>'+group.lifts.length+'</strong></span><span><small>Best set</small><strong>'+(best?fmt(best.set.weight)+' '+data.settings.unit+' × '+best.set.reps:'—')+'</strong></span></div>'+(group.definition?.setup?'<p class="exercise-progress-setup"><strong>Current setup:</strong> '+esc(group.definition.setup)+'</p>':'')+exerciseRecentComparisonMarkup(group)+exerciseProgressChart(group)+'<div class="exercise-progress-history">'+[...group.lifts].reverse().map(l=>'<div class="exercise-progress-session"><div><strong>'+niceDate(l.date)+'</strong><small>'+l.date+'</small></div><div class="exercise-progress-sets">'+l.sets.map((s,i)=>'<span><b>Set '+(i+1)+'</b> '+fmt(s.weight)+' '+data.settings.unit+' × '+s.reps+(s.difficulty?' · '+effortText(s.difficulty):'')+'</span>').join('')+'</div>'+(l.notes?'<p>'+esc(l.notes)+'</p>':'')+'</div>').join('')+'</div></div>');
}
function exerciseProgressLink(group){
 const set=bestLiftSet(group.latest);
 // Reuse the Lifting/Buddy card and independent muscle-preview tile.
 // Keep the latest top set in the summary, away from shared equipment art.
 const recent='Last '+niceDate(group.latest.date)+' · '+group.lifts.length+' session'+(group.lifts.length===1?'':'s');
 const best=set?'<span class="progress-exercise-best"><b>'+fmt(set.weight)+' '+esc(data.settings.unit)+' × '+fmt(set.reps)+'</b><small>Latest top set</small></span>':'';
 const summary='<span class="progress-exercise-recent">'+esc(recent)+'</span>'+best;
 return exerciseCardWithMuscles(group,exerciseCardMarkup(group,{
  action:'exercise-progress',attrs:'data-name="'+esc(group.name)+'" data-equipment="'+esc(group.equipment)+'"',
  modifier:'exercise-progress-link progress-exercise-card',summary,setup:''
 }));
}
function exerciseProgressPanel(){
 const groups=exerciseProgressGroups();
 if(!groups.length)return '<section class="panel progress-details exercise-progress-panel"><div class="section-head"><div><h2>Exercise progress</h2></div></div>'+empty('Log some lifts to build exercise history.')+'</section>';
 const shown=groups.slice(0,4);
 return '<section class="panel progress-details exercise-progress-panel"><div class="section-head"><div><h2>Exercise progress</h2></div><span class="progress-count">'+groups.length+' exercises</span></div><div class="exercise-progress-list">'+shown.map(exerciseProgressLink).join('')+'</div>'+(groups.length>4?'<button type="button" class="text-btn exercise-progress-all" data-action="exercise-progress-all">View all '+groups.length+' exercises</button>':'')+'</section>';
}
function syncExerciseProgressViewport(){const dialog=document.querySelector('.exercise-progress-all-modal');if(!dialog)return;const v=window.visualViewport;dialog.style.top=(v?v.offsetTop+v.height/2:window.innerHeight/2)+'px';dialog.style.maxHeight=Math.max(220,(v?v.height:window.innerHeight)-18)+'px';}
function exerciseProgressAll(){const groups=exerciseProgressGroups();modal('Exercise progress','<div class="exercise-progress-all-list exercise-progress-card-list">'+groups.map(exerciseProgressLink).join('')+'</div>');document.querySelector('.modal')?.classList.add('exercise-progress-all-modal');document.body.classList.add('exercise-progress-modal-open');syncExerciseProgressViewport();}
function validTime(value){return typeof value==='string'&&Number.isFinite(Date.parse(value));}
function workoutTiming(session){
 if(!session||!validTime(session.startedAt))return null;
 const end=session.completedAt||session.endedAt;if(!validTime(end))return null;
 const exercises=(session.exercises||[]).map(e=>{
  const sets=(e.sets||[]).filter(s=>validTime(s.startedAt)&&validTime(s.finishedAt)).slice().sort((a,b)=>Date.parse(a.startedAt)-Date.parse(b.startedAt));
  if(!sets.length)return null;
  const rests=[];for(let i=1;i<sets.length;i++){const seconds=Math.max(0,Math.round((Date.parse(sets[i].startedAt)-Date.parse(sets[i-1].finishedAt))/1000));if(Number.isFinite(seconds))rests.push(seconds);}
  return{name:e.name,first:sets[0].startedAt,last:sets.at(-1).finishedAt,rests,sets};
 }).filter(Boolean).sort((a,b)=>Date.parse(a.first)-Date.parse(b.first));
 const transitions=[];for(let i=1;i<exercises.length;i++){const seconds=Math.max(0,Math.round((Date.parse(exercises[i].first)-Date.parse(exercises[i-1].last))/1000));if(Number.isFinite(seconds))transitions.push(seconds);}
 const rests=exercises.flatMap(e=>e.rests),duration=Math.max(0,Math.round((Date.parse(end)-Date.parse(session.startedAt))/1000));
 return{session,duration,rests,transitions,exerciseCount:exercises.length};
}
const timingAverage=values=>values.length?Math.round(values.reduce((a,b)=>a+b,0)/values.length):null;
const timingText=seconds=>seconds==null?'—':buddyClock(seconds);
function workoutTimingPanel(){
 const sessions=(data.workoutHistory||[]).map(workoutTiming).filter(Boolean).sort((a,b)=>Date.parse(b.session.completedAt||b.session.endedAt)-Date.parse(a.session.completedAt||a.session.endedAt));
 if(!sessions.length)return `<section class="panel progress-details timing-panel"><div class="section-head"><div><h2>Workout timing</h2></div></div>${empty('Finish a Workout Buddy session to start building timing statistics.')}</section>`;
 const allRests=sessions.flatMap(x=>x.rests),allTransitions=sessions.flatMap(x=>x.transitions),latest=sessions[0],recent=sessions.slice(0,5);
 return `<section class="panel progress-details timing-panel"><div class="section-head"><div><h2>Workout timing</h2></div><span class="progress-count">${sessions.length} session${sessions.length===1?'':'s'}</span></div><div class="timing-summary"><div><small>Latest workout</small><strong>${timingText(latest.duration)}</strong></div><div><small>Average workout</small><strong>${timingText(timingAverage(sessions.map(x=>x.duration)))}</strong></div><div><small>Average rest</small><strong>${timingText(timingAverage(allRests))}</strong></div><div><small>Average transition</small><strong>${timingText(timingAverage(allTransitions))}</strong></div></div><details class="progress-disclosure timing-disclosure"><summary><span>Recent timed workouts</span><small>${recent.length}</small></summary><div class="timing-history">${recent.map(x=>`<div class="timing-row"><span><strong>${esc(x.session.type||'Workout')}</strong><small>${niceDate(x.session.date)} · ${x.exerciseCount} exercise${x.exerciseCount===1?'':'s'}${x.session.savedEarly?' · Saved early':''}</small></span><span><b>${timingText(x.duration)}</b><small>rest ${timingText(timingAverage(x.rests))} · move ${timingText(timingAverage(x.transitions))}</small></span></div>`).join('')}</div></details></section>`;
}
function weightSmoothPath(points){
 if(!points.length)return'';
 if(points.length===1)return'M '+points[0].x.toFixed(1)+' '+points[0].y.toFixed(1);
 if(points.length===2)return'M '+points[0].x.toFixed(1)+' '+points[0].y.toFixed(1)+' L '+points[1].x.toFixed(1)+' '+points[1].y.toFixed(1);
 let path='M '+points[0].x.toFixed(1)+' '+points[0].y.toFixed(1);
 for(let i=0;i<points.length-1;i++){
  const p0=points[i-1]||points[i],p1=points[i],p2=points[i+1],p3=points[i+2]||p2;
  const c1x=p1.x+(p2.x-p0.x)/6,c1y=p1.y+(p2.y-p0.y)/6,c2x=p2.x-(p3.x-p1.x)/6,c2y=p2.y-(p3.y-p1.y)/6;
  path+=' C '+c1x.toFixed(1)+' '+c1y.toFixed(1)+' '+c2x.toFixed(1)+' '+c2y.toFixed(1)+' '+p2.x.toFixed(1)+' '+p2.y.toFixed(1);
 }
 return path;
}
function weightTrendSeries(points,history=points){
 return points.map(point=>{
  const firstDay=shiftDate(point.date,-6),slice=history.filter(item=>item.date>=firstDay&&item.date<=point.date);
  const value=slice.reduce((sum,item)=>sum+item.value,0)/slice.length;
  return{...point,trend:value};
 });
}
function weightProgressChart(weights,allWeights=weights){
 const points=[...weights].sort((a,b)=>a.date.localeCompare(b.date)).map(item=>({date:item.date,value:Number(item.value)})).filter(item=>Number.isFinite(item.value));
 if(!points.length)return'';
 // The first visible point still uses up to seven days of prior readings.
 const history=[...allWeights].sort((a,b)=>a.date.localeCompare(b.date)).map(item=>({date:item.date,value:Number(item.value)})).filter(item=>Number.isFinite(item.value));
 const trend=weightTrendSeries(points,history),values=points.map(x=>x.value),trendValues=trend.map(x=>x.trend),all=[...values,...trendValues];
 const minValue=Math.min(...all),maxValue=Math.max(...all),spread=Math.max(data.settings.unit==='kg'?.45:1,maxValue-minValue),padY=Math.max(data.settings.unit==='kg'?.25:.5,spread*.16);
 const yMin=minValue-padY,yMax=maxValue+padY,yRange=Math.max(.001,yMax-yMin),w=320,h=132,pX=13,pY=14;
 const firstTime=Date.parse(points[0].date+'T12:00:00'),lastTime=Date.parse(points.at(-1).date+'T12:00:00'),timeRange=Math.max(1,lastTime-firstTime);
 const xFor=date=>points.length===1?w/2:pX+(Date.parse(date+'T12:00:00')-firstTime)/timeRange*(w-2*pX);
 const yFor=value=>h-pY-(value-yMin)/yRange*(h-2*pY);
 const actualCoords=points.map(item=>({x:xFor(item.date),y:yFor(item.value),...item}));
 const trendCoords=trend.map(item=>({x:xFor(item.date),y:yFor(item.trend),...item}));
 const actualLine=actualCoords.map(pt=>pt.x.toFixed(1)+','+pt.y.toFixed(1)).join(' ');
 const latest=points.at(-1),latestTrend=trend.at(-1),change=points.length>1?round(latest.value-points[0].value):null;
 const changeText=change==null?'First weigh-in':change===0?'No net change':(change>0?'+':'')+fmt(change)+' '+data.settings.unit+' since '+niceDate(points[0].date);
 const trendLabel=points.length>=3?fmt(latestTrend.trend)+' '+data.settings.unit:'Building trend';
 const trendPath=points.length>=2?'<path class="weight-trend-line" d="'+weightSmoothPath(trendCoords)+'"></path>':'';
 return '<div class="weight-progress-chart"><div class="weight-chart-head"><span><small>LATEST</small><strong>'+fmt(latest.value)+' '+esc(data.settings.unit)+'</strong></span><span><small>7-DAY AVERAGE</small><strong>'+trendLabel+'</strong></span></div><div class="weight-chart-legend"><span class="weight-chart-key actual"><i></i><b>Actual weigh-ins</b></span><span class="weight-chart-key trend"><i></i><b>7-day average</b></span></div><svg viewBox="0 0 '+w+' '+h+'" role="img" aria-label="Individual weight history with seven-day average">'+trendPath+(actualCoords.length>1?'<polyline class="weight-actual-line" points="'+actualLine+'"></polyline>':'')+actualCoords.map(pt=>'<circle class="weight-actual-dot" cx="'+pt.x.toFixed(1)+'" cy="'+pt.y.toFixed(1)+'" r="'+(points.length>60?'2.25':'3.6')+'"><title>'+niceDate(pt.date)+' · '+fmt(pt.value)+' '+esc(data.settings.unit)+'</title></circle>').join('')+'</svg><div class="weight-chart-range"><span>'+niceDate(points[0].date)+'</span><span>'+esc(changeText)+'</span><span>'+niceDate(points.at(-1).date)+'</span></div></div>';
}
function shiftDate(date,days){const d=new Date(date+'T12:00:00');d.setDate(d.getDate()+days);return localDate(d);}
function foodProgressWindow(period=foodProgressPeriod,offset=foodProgressOffset){
 const today=currentTrackingDate(),base=new Date(today+'T12:00:00');let start,end,label,granularity;
 if(period==='week'){
   start=shiftDate(startOfWeek(today,FIXED_WEEK_START),offset*7);end=offset===0?today:shiftDate(start,6);
   label=(offset===0?'Week to date · ':'')+niceDate(start)+' – '+niceDate(end);granularity='day';
 }else if(period==='month'){
   const d=new Date(base.getFullYear(),base.getMonth()+offset,1,12);start=localDate(d);end=localDate(new Date(d.getFullYear(),d.getMonth()+1,0,12));
   if(offset===0)end=today;
   label=(offset===0?'Month to date · ':'')+d.toLocaleDateString(undefined,{month:'long',year:'numeric'});granularity='day';
 }else if(period==='quarter'){
   const currentQuarter=Math.floor(base.getMonth()/3),index=currentQuarter+offset,qYear=base.getFullYear()+Math.floor(index/4),q=((index%4)+4)%4;
   const d=new Date(qYear,q*3,1,12),last=new Date(qYear,q*3+3,0,12);start=localDate(d);end=localDate(last);
   if(offset===0)end=today;
   label=(offset===0?'Quarter to date · ':'')+'Q'+(q+1)+' '+qYear;granularity='week';
 }else{
   const year=base.getFullYear()+offset;start=year+'-01-01';end=offset===0?today:year+'-12-31';label=(offset===0?'Year to date · ':'')+String(year);granularity='month';
 }
 return{period,offset,start,end,label,granularity,isCurrent:offset===0};
}
function foodProgressPoints(window){
 const byDate=new Map();
 for(const entry of data.foodEntries){
   const day=currentFoodTrackingDate(entry);
   if(day<window.start||day>window.end)continue;
   const current=byDate.get(day)||{calories:0,protein:0};
   current.calories+=entry.calories*entry.quantity;current.protein+=entry.protein*entry.quantity;byDate.set(day,current);
 }
 if(window.granularity==='day'){
   return [...byDate].sort(([a],[b])=>a.localeCompare(b)).map(([date,totals])=>({
     date,label:niceDate(date),calories:totals.calories,protein:totals.protein,loggedDays:1,
     calPct:data.settings.calories?totals.calories/data.settings.calories*100:0,
     proteinPct:data.settings.protein?totals.protein/data.settings.protein*100:0
   }));
 }
 const buckets=new Map();
 for(const [date,totals] of byDate){
   let key,label;
   if(window.granularity==='week'){
     key=startOfWeek(date,FIXED_WEEK_START);const clippedStart=key<window.start?window.start:key,rawEnd=endOfWeek(key),clippedEnd=rawEnd>window.end?window.end:rawEnd;
     label=niceDate(clippedStart)+' – '+niceDate(clippedEnd);
   }else{
     key=date.slice(0,7);label=new Date(date+'T12:00:00').toLocaleDateString(undefined,{month:'short'});
   }
   const bucket=buckets.get(key)||{key,label,calories:0,protein:0,loggedDays:0};
   bucket.calories+=totals.calories;bucket.protein+=totals.protein;bucket.loggedDays++;buckets.set(key,bucket);
 }
 return [...buckets.values()].sort((a,b)=>a.key.localeCompare(b.key)).map(bucket=>{
   const calories=bucket.calories/bucket.loggedDays,protein=bucket.protein/bucket.loggedDays;
   return{date:bucket.key,label:bucket.label,calories,protein,loggedDays:bucket.loggedDays,
     calPct:data.settings.calories?calories/data.settings.calories*100:0,
     proteinPct:data.settings.protein?protein/data.settings.protein*100:0};
 });
}
function recentFoodChart(window,points=foodProgressPoints(window)){
 if(!points.length)return'<div class="food-progress-chart-empty">'+empty('No food logs in '+esc(window.label)+'.')+'</div>';
 const maxPct=Math.max(120,...points.flatMap(p=>[p.calPct,p.proteinPct])),w=320,h=118,pX=13,pY=13;
 const xFor=(point,index)=>points.length===1?w/2:pX+index*(w-2*pX)/(points.length-1),yFor=pct=>h-pY-Math.min(maxPct,Math.max(0,pct))/maxPct*(h-2*pY);
 const cal=points.map((p,i)=>({x:xFor(p,i),y:yFor(p.calPct),...p})),protein=points.map((p,i)=>({x:xFor(p,i),y:yFor(p.proteinPct),...p}));
 const line=coords=>coords.map(pt=>pt.x.toFixed(1)+','+pt.y.toFixed(1)).join(' '),goalY=yFor(100).toFixed(1);
 const aggregate=window.granularity!=='day',pointTitle=(pt,metric)=>pt.label+' · '+(aggregate?'avg ':'')+(metric==='cal'?Math.round(pt.calories)+' cal · '+Math.round(pt.calPct)+'% of calorie goal':Math.round(pt.protein)+'g protein · '+Math.round(pt.proteinPct)+'% of protein goal')+(aggregate?' · '+pt.loggedDays+' logged day'+(pt.loggedDays===1?'':'s'):'');
 return '<div class="food-progress-chart"><div class="food-chart-legend"><span class="food-chart-key calories"><i></i><b>Calories</b></span><span class="food-chart-key protein"><i></i><b>Protein</b></span><span class="food-chart-key goal"><i></i><b>100% goal</b></span></div><svg viewBox="0 0 '+w+' '+h+'" role="img" aria-label="'+esc(window.label)+' calorie and protein progress"><line class="food-goal-line" x1="'+pX+'" x2="'+(w-pX)+'" y1="'+goalY+'" y2="'+goalY+'"></line>'+(cal.length>1?'<polyline class="food-calorie-line" points="'+line(cal)+'"></polyline><polyline class="food-protein-line" points="'+line(protein)+'"></polyline>':'')+cal.map(pt=>'<circle class="food-calorie-dot" cx="'+pt.x.toFixed(1)+'" cy="'+pt.y.toFixed(1)+'" r="3.2"><title>'+esc(pointTitle(pt,'cal'))+'</title></circle>').join('')+protein.map(pt=>'<circle class="food-protein-dot" cx="'+pt.x.toFixed(1)+'" cy="'+pt.y.toFixed(1)+'" r="3.2"><title>'+esc(pointTitle(pt,'protein'))+'</title></circle>').join('')+'</svg><div class="food-chart-range"><span>'+esc(points[0].label)+'</span><span>'+esc(points.at(-1).label)+'</span></div><p class="food-chart-note">'+(aggregate?'Quarter and year views average every day with food entries, regardless of calories. Days without entries are missing, not zero.':'Each point is an exact logged day relative to your calorie and protein goals.')+'</p></div>';
}
function foodProgressControls(window){
 const periods=[['week','Week'],['month','Month'],['quarter','Quarter'],['year','Year']];
 return '<div class="food-period-controls"><div class="food-period-tabs" role="group" aria-label="Nutrition chart period">'+periods.map(([value,label])=>'<button type="button" data-action="food-progress-period" data-period="'+value+'" class="'+(foodProgressPeriod===value?'active':'')+'" aria-pressed="'+(foodProgressPeriod===value)+'">'+label+'</button>').join('')+'</div><div class="food-period-nav"><button type="button" data-action="food-progress-nav" data-delta="-1" aria-label="Previous '+esc(foodProgressPeriod)+'">‹</button><strong>'+esc(window.label)+'</strong><button type="button" data-action="food-progress-nav" data-delta="1" aria-label="Next '+esc(foodProgressPeriod)+'" '+(foodProgressOffset>=0?'disabled':'')+'>›</button></div>'+(foodProgressOffset!==0?'<button type="button" class="text-btn food-period-current" data-action="food-progress-current">Current '+esc(foodProgressPeriod)+'</button>':'')+'</div>';
}
function measurementHistoryAll(){
 const dates=[...new Set([...data.weights,...(data.bodyFat||[])].map(entry=>entry.date))].sort().reverse();
 const rows=dates.map(date=>{
  const weights=data.weights.filter(item=>item.date===date),
   bodyFat=(data.bodyFat||[]).filter(item=>item.date===date);
  const weight=weights[0],fat=bodyFat[0],extras=weights.length+bodyFat.length>2;
  return '<div class="list-row measurement-history-row"><span><strong>'+esc(niceDate(date))+
   '</strong><small>'+esc(date)+'</small>'+
   '<small>Weight: '+(weight?fmt(weight.value)+' '+esc(data.settings.unit):'—')+
   ' · Body fat: '+(fat?fmt(fat.value)+'%':'—')+'</small>'+
   (extras?'<small>Additional same-day readings are preserved.</small>':'')+'</span>'+
   button('Edit','edit-measurement','text-btn','data-date="'+esc(date)+'"')+'</div>';
 }).join('');
 modal('All measurements','<div class="measurement-history-list">'+
  (rows||empty('No weight or body-fat measurements yet.'))+'</div>'+
  '<div class="form-actions">'+button('+ Measurement','weight','outline')+
   button('Close','close','outline')+'</div>');
}
function weightHistoryAll(){measurementHistoryAll();}
function bodyFatHistoryAll(){measurementHistoryAll();}
function measurementEditForm(date){
 const w=data.weights.find(item=>item.date===date),b=(data.bodyFat||[]).find(item=>item.date===date);
 modal('Edit dated measurements','<form class="form" data-form="measurement-pair">'+
  '<input type="hidden" name="originalDate" value="'+esc(date)+'">'+
  '<div class="measurement-fields">'+
   input('Weight ('+esc(data.settings.unit)+')','weightValue',w?.value??'','number','min="0.1" step="0.1" inputmode="decimal"')+
   input('Body fat %','bodyFatValue',b?.value??'','number','min="0.1" max="100" step="0.1" inputmode="decimal"')+
  '</div>'+input('Date','date',date,'date','required')+
  '<p class="hint">Weight and body-fat remain independently recorded. Clear one field to remove only that measurement. Unchanged readings retain their original IDs and Health source details.</p>'+
  '<div class="form-actions"><button type="submit" class="primary">Save dated entry</button>'+
   button('Delete date','delete-measurement','danger','data-date="'+esc(date)+'"')+
   button('Cancel','close','outline')+'</div></form>');
}
function weightGoalForm(){
 const unit=esc(data.settings.unit);
 modal('Weight goal','<form class="form" data-form="weight-goal">'+
  input('Goal weight ('+unit+')','goalWeight',data.settings.goalWeight??'','number','min="1" max="1000" step="0.1" inputmode="decimal"')+
  input('Desired weekly loss ('+unit+') · optional','goalWeeklyPace',data.settings.goalWeeklyPace??'','number','min="0.1" max="20" step="0.1" inputmode="decimal"')+
  '<p class="hint">Leave either field blank to clear it. Your goal is used only for progress estimates. No calorie target will be changed automatically.</p>'+
  '<div class="form-actions"><button type="submit" class="primary">Save goal</button>'+
  button('Cancel','close','outline')+'</div></form>');
}
const PROGRESS_VIEWS=[['body','Body'],['lifting','Lifting'],['nutrition','Nutrition']];
function progressMetric(label,value){
 return '<div class="progress-stat"><small>'+esc(label)+'</small><strong>'+esc(value)+'</strong></div>';
}
function progressTabs(){
 return '<div class="progress-switcher" role="group" aria-label="Progress section">'+PROGRESS_VIEWS.map(([key,label])=>'<button type="button" class="'+(progressView===key?'selected':'')+'" data-action="progress-view" data-view="'+key+'" aria-pressed="'+(progressView===key)+'">'+label+'</button>').join('')+'</div>';
}
function bodyProgress(){
 const today=currentTrackingDate(),unit=data.settings.unit;
 const weights=[...data.weights].sort((a,b)=>b.date.localeCompare(a.date));
 const bodyFat=[...(data.bodyFat||[])].sort((a,b)=>b.date.localeCompare(a.date));
 const firstWeightDay=weightChartDays===0?null:shiftDate(today,-(weightChartDays-1));
 const chartWeights=weights.filter(item=>item.date<=today&&(!firstWeightDay||item.date>=firstWeightDay));
 const weeks=weeklyWeights(weights.filter(item=>item.date<=today),data.settings.heightInches,unit,FIXED_WEEK_START).slice(0,6);
 const currentWeek=startOfWeek(today,FIXED_WEEK_START);
 const range=w=>niceDate(w.week)+' – '+niceDate(w.week===currentWeek?today:endOfWeek(w.week));
 const weekly=weeks.length?'<details class="progress-disclosure"><summary><span>Weekly averages</span><small>'+fmt(weeks[0].average)+' '+esc(unit)+'</small></summary><div class="week-list">'+weeks.map(w=>'<div class="week-row" data-week="'+w.week+'"><span><strong>'+esc(range(w))+'</strong><small>'+w.count+' weigh-in'+(w.count===1?'':'s')+(w.week===currentWeek?' · Week to date':'')+'</small></span><span class="week-values"><strong>'+fmt(w.average)+' '+esc(unit)+'</strong></span></div>').join('')+'</div></details>':'';
 const chart=chartWeights.length?weightProgressChart(chartWeights,weights):'<div class="weight-chart-empty">'+empty('No weigh-ins during the selected period.')+'</div>';
 const chartControls='<div class="weight-range-tabs" role="group" aria-label="Weight chart timeframe">'+[7,30,90,0].map(days=>'<button type="button" data-action="weight-chart-window" data-days="'+days+'" class="'+(weightChartDays===days?'selected':'')+'" aria-pressed="'+(weightChartDays===days)+'">'+(days===0?'All':days+' days')+'</button>').join('')+'</div>';
 const latestFat=bodyFat.find(item=>item.date<=today);
 const fatSummary='<div class="progress-measurement-row"><span><small>Latest body fat</small><strong>'+(latestFat?fmt(latestFat.value)+'%':'—')+'</strong><small>'+(latestFat?esc(niceDate(latestFat.date)):'No entries yet')+'</small></span>'+button('+ Body fat','body-fat','outline small')+'</div>';
 return '<section class="panel progress-trend"><div class="section-head"><h2>Weight trend</h2>'+button('+ Weigh in','weight','primary small')+'</div>'+chartControls+chart+progressIntelligenceHTML(data,today)+'</section>'+
  '<section class="panel progress-details progress-measurements"><div class="section-head"><h2>Measurements</h2>'+button('History','weight-all','text-btn')+'</div>'+fatSummary+weekly+'</section>';
}
function liftingProgress(){
 const today=currentTrackingDate(),start=shiftDate(today,-6);
 const recent=(data.lifts||[]).filter(l=>l.date>=start&&l.date<=today&&l.sets?.length);
 const dates=new Set(recent.map(l=>l.date)),exercises=new Set(recent.map(l=>exerciseHistoryKey(l.exercise,l.equipment||'other')));
 const sets=recent.reduce((sum,l)=>sum+l.sets.length,0);
 return '<section class="panel progress-details progress-activity"><div class="section-head"><h2>Training activity</h2><span class="progress-count">Last 7 days</span></div><div class="progress-stat-grid progress-stat-three">'+
  progressMetric('Training days',dates.size)+progressMetric('Logged sets',sets)+progressMetric('Exercises',exercises.size)+'</div></section>'+exerciseProgressPanel()+workoutTimingPanel();
}
function nutritionProgress(){
 const window=foodProgressWindow(),points=foodProgressPoints(window);
 const logged=points.reduce((sum,p)=>sum+p.loggedDays,0);
 const totalDays=Math.round((Date.parse(window.end+'T00:00:00Z')-Date.parse(window.start+'T00:00:00Z'))/86400000)+1;
 const avgCal=logged?Math.round(points.reduce((sum,p)=>sum+p.calories*p.loggedDays,0)/logged).toLocaleString():'—';
 const avgProtein=logged?Math.round(points.reduce((sum,p)=>sum+p.protein*p.loggedDays,0)/logged).toLocaleString()+' g':'—';
 const recentDays=[...new Set(data.foodEntries.map(currentFoodTrackingDate))].filter(day=>day>=window.start&&day<=window.end).sort().reverse().slice(0,7);
 const daily=recentDays.length?'<details class="progress-disclosure recent-food-disclosure"><summary><span>Recent logged days</span><small>'+recentDays.length+'</small></summary><div class="recent-food-days">'+recentDays.map(day=>{const t=foodDayTotals(day);return '<button type="button" class="day-link" data-action="go-date" data-date="'+day+'"><span>'+esc(niceDate(day))+'</span><strong>'+Math.round(t.calories)+' cal · '+Math.round(t.protein)+'g</strong></button>';}).join('')+'</div></details>':'';
 return '<section class="panel progress-details food-progress-panel"><div class="section-head"><h2>Calories &amp; protein</h2>'+button('All dates ↗','history','text-btn')+'</div>'+foodProgressControls(window)+
  '<div class="progress-stat-grid">'+progressMetric('Avg calories / logged day',logged?avgCal+' kcal':'—')+progressMetric('Avg protein / logged day',avgProtein)+'</div>'+
  '<p class="progress-coverage">'+logged+' / '+totalDays+' days logged'+(window.isCurrent?' · includes today if logged':'')+'</p>'+recentFoodChart(window,points)+daily+'</section>';
}
function progress(){
 const views={body:bodyProgress,lifting:liftingProgress,nutrition:nutritionProgress};
 return '<div class="progress-page">'+progressTabs()+'<div class="progress-view" aria-label="'+esc(PROGRESS_VIEWS.find(([key])=>key===progressView)?.[1]||'Body')+' progress">'+(views[progressView]||bodyProgress)()+'</div></div>';
}

function history() {
  const nonFoodDates=[...data.lifts,...data.weights,...(data.bodyFat||[])];
  const dates=[...new Set([...nonFoodDates.map(x=>x.date),...data.foodEntries.map(currentFoodTrackingDate)])].sort().reverse();
  return `<div class="page-head"><h1>History<span class="accent">.</span></h1></div><div class="date-row">${input('Jump to date','date',chosenDate,'date','required')}${button('Open food','food','outline small')}</div>${dates.length?dates.map(date=>{const t=foodDayTotals(date), lifts=data.lifts.filter(x=>x.date===date).length, w=data.weights.find(x=>x.date===date),bf=(data.bodyFat||[]).filter(x=>x.date===date).at(-1);return `<button class="history-day" data-action="go-date" data-date="${date}"><strong>${niceDate(date)}</strong><span>${Math.round(t.calories)} cal · ${Math.round(t.protein)}g protein<br>${lifts} lift${lifts===1?'':'s'}${w?` · ${fmt(w.value)} ${data.settings.unit}`:''}${bf?` · ${fmt(bf.value)}% BF`:''}</span><b>↗</b></button>`}).join(''):empty('Your logged days will show up here.')}`;
}

function dataDiagnostics(){
 const issues=[],warnings=[];
 let usage={sections:{},totalBytes:0};
 try{
  usage=accountSectionUsage(data);
  for(const [section,record]of Object.entries(usage.sections)){
   if(record.bytes>MAX_CLOUD_BYTES)issues.push(section+' account section exceeds its cloud limit. Export a full backup and reduce this section before saving.');
   else if(record.percent>=90)warnings.push(section+' account section is '+record.percent.toFixed(1)+'% full. Export a backup and review growth.');
  }
 }catch(error){issues.push('Current data cannot be encoded: '+error.message);}
 const defs=data.exerciseDefinitions||[],defIds=new Set(defs.map(e=>e.id));
 for(const w of data.workoutTemplates||[])for(const item of w.exercises||[])if(!defIds.has(item.exerciseId))issues.push(w.name+' references a missing exercise: '+item.exerciseId);
 const foodGroups=new Map();for(const f of data.foods){const key=f.name.trim().toLowerCase();if(!foodGroups.has(key))foodGroups.set(key,[]);foodGroups.get(key).push(f);}
 for(const items of foodGroups.values())if(items.length>1)warnings.push('Possible duplicate saved food: '+items[0].name+' ('+items.length+')');
 const exerciseGroups=new Map();for(const e of defs){const key=exerciseHistoryKey(e.name,e.equipment);if(!exerciseGroups.has(key))exerciseGroups.set(key,[]);exerciseGroups.get(key).push(e);}
 for(const items of exerciseGroups.values())if(items.length>1)warnings.push('Duplicate exercise definition: '+items[0].name+' / '+equipmentLabel(items[0].equipment));
 const invalidFoodTimes=data.foodEntries.filter(e=>e.t!=null&&(!Number.isInteger(e.t)||e.t<0||e.t>47)).length;if(invalidFoodTimes)issues.push(invalidFoodTimes+' food entr'+(invalidFoodTimes===1?'y has':'ies have')+' an invalid time slot.');
 const workoutRefs=(data.workoutTemplates||[]).reduce((n,w)=>n+(w.exercises?.length||0),0);
 const counts={foods:data.foods.length,foodEntries:data.foodEntries.length,lifts:data.lifts.length,weights:data.weights.length,bodyFat:(data.bodyFat||[]).length,exerciseDefinitions:defs.length,workoutTemplates:(data.workoutTemplates||[]).length,workoutRefs,workoutHistory:(data.workoutHistory||[]).length,transactions:(data.transactions||[]).length};
 return{issues,warnings,usage,counts};
}

function googleSyncUsagePanel(){
 const usage=accountSectionUsage(data),sections=usage.sections;
 const status=demoMode?'Demo records: not synced':offlineWorkspace?'Offline workspace: not synced':
  account?(cloudPending||cloudBusy?'Connected; changes may still be pending':'Connected; account storage estimates'):
   'Device-only: estimated payload sizes if synced';
 const names={settings:'Account settings',catalog:'Food catalog',routines:'Workout definitions',
  financeConfig:'Retired finance archive'};
 const keys=Object.keys(sections),staticKeys=['settings','catalog','routines','financeConfig'],
  monthly=keys.filter(name=>name.startsWith('month-')).sort().reverse(),
  displayed=[...staticKeys,...monthly.slice(0,12)];
 const rows=displayed.map(key=>{
  const entry=sections[key]||{bytes:0,percent:0},
   label=names[key]||key.replace('month-','Month '),
   pct=entry.percent,usedKiB=entry.bytes/1024;
  return '<div class="storage-meter"><p><strong>'+esc(label)+' · '+
   usedKiB.toFixed(1)+' KiB</strong> / '+(MAX_CLOUD_BYTES/1024).toFixed(1)+' KiB</p>'+
   '<div role="progressbar" aria-label="'+esc(label)+' cloud payload usage" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+
   Math.min(100,pct).toFixed(1)+'"><span style="width:'+Math.min(100,pct).toFixed(1)+'%"></span></div></div>';
 }).join('');
 return '<section class="panel spaced google-sync-usage"><div class="section-head"><h2>Cloud file sizes</h2>'+
  '<span class="version-badge">'+monthly.length+' months</span></div>'+
  rows+(monthly.length>12?'<p class="hint">Showing the 12 most recent monthly files. '+(monthly.length-12)+' older monthly files are still stored and included in exports.</p>':'')+
  '<p class="hint">'+esc(status)+'. '+staticKeys.length+' account files + '+monthly.length+
  ' month files. Each file has its own 800,000-byte safety limit; these Firebase limits are separate from your browser quota. Full-history JSON exports combine the files without a combined 800 KB limit.</p></section>';
}
function dataHealthPanel(){
 const d=dataDiagnostics(),status=d.issues.length?'Needs attention':d.warnings.length?'Review suggested':'Looks healthy',tone=d.issues.length?'bad':d.warnings.length?'warn':'good';
 return '<section class="panel spaced data-health-panel"><div class="section-head"><div><h2>Diagnostics</h2></div><span class="health-status '+tone+'">'+status+'</span></div><div class="diagnostic-counts"><span><strong>'+d.counts.foodEntries+'</strong><small>food logs</small></span><span><strong>'+d.counts.lifts+'</strong><small>lift logs</small></span><span><strong>'+d.counts.weights+'</strong><small>weights</small></span><span><strong>'+d.counts.bodyFat+'</strong><small>body fat</small></span></div>'+button('View diagnostic details','data-health-details','outline small')+'<p class="hint">Diagnostics are read-only. Nothing is repaired, deleted, or merged automatically.</p></section>';
}
function dataHealthDetails(){
 const d=dataDiagnostics();
 const sizes=Object.entries(d.usage.sections).map(([section,entry])=>[
  section.replace('month-','Month ')+' cloud JSON',
  (entry.bytes/1024).toFixed(1)+' KiB / '+(MAX_CLOUD_BYTES/1024).toFixed(1)+' KiB'
 ]);
 const rows=[...sizes,['Total account JSON',(d.usage.totalBytes/1024).toFixed(1)+' KiB (no combined cap)'],['Saved foods',d.counts.foods],['Food entries',d.counts.foodEntries],['Exercise definitions',d.counts.exerciseDefinitions],['Workout templates',d.counts.workoutTemplates],['Workout exercise references',d.counts.workoutRefs],['Lift entries',d.counts.lifts],['Weight entries',d.counts.weights],['Body-fat entries',d.counts.bodyFat],['Financial transactions',d.counts.transactions],['Workout Buddy history',d.counts.workoutHistory]];
 modal('Data diagnostics','<div class="diagnostic-details"><div class="diagnostic-table">'+rows.map(([k,v])=>'<div><span>'+esc(k)+'</span><strong>'+esc(v)+'</strong></div>').join('')+'</div><section><h3>Errors</h3>'+(d.issues.length?'<ul>'+d.issues.map(x=>'<li>'+esc(x)+'</li>').join(''):'<p class="empty">No structural errors found.</p>')+'</section><section><h3>Things to review</h3>'+(d.warnings.length?'<ul>'+d.warnings.map(x=>'<li>'+esc(x)+'</li>').join(''):'<p class="empty">No duplicate definitions detected.</p>')+'</section></div>');
}

function offlineWorkspacePanel(){
  if(demoMode)return '';
  if(offlineWorkspace){
    const status=offlineWorkspace.dirty?'Changes since last export':'No changes since last export/load';
    return '<section class="panel spaced offline-workspace-panel active"><div class="section-head"><div><h2>Workspace active</h2></div><span class="workspace-status '+(offlineWorkspace.dirty?'dirty':'clean')+'">'+(offlineWorkspace.dirty?'Export needed':'Up to date')+'</span></div><p class="body-copy"><strong>'+esc(offlineWorkspace.filename)+'</strong><br>'+esc(status)+'. All edits are saved only on this device while this workspace is active. Firebase and Apple Health are paused.</p><div class="offline-workspace-actions">'+button('Export updated JSON','offline-export','primary')+button('Replace workspace JSON','offline-replace','outline')+button('Exit offline mode','offline-exit','outline')+'</div><p class="hint">After exiting, use the normal Restore JSON backup flow if you want these changes applied to your account. Nothing syncs automatically. For travel, add Everyday to your iPhone Home Screen and open it once online after updates; the cached app can reopen without internet.</p></section>';
  }
  return '<section class="panel spaced offline-workspace-panel"><h2>Work from a backup</h2><p class="body-copy">Load an Everyday JSON backup into a separate local workspace. You can use the normal tracker, including Workout Buddy, edit everything, and export a new JSON without writing to Firebase.</p>'+button('Start offline JSON workspace','offline-start','outline')+'<p class="hint">This is a deliberate mode, not an automatic network fallback. Your current device or cloud data stays untouched. For a trip, add Everyday to your iPhone Home Screen, open it once while online, and keep the JSON backup downloaded in Files on the phone.</p></section>';
}
function offlineWorkspaceModal(replace=false){
  const warning=offlineWorkspace?.dirty&&replace?'<div class="import-alert"><strong>Unexported workspace changes</strong><p>Replacing the workspace will discard them. Export first if you want to keep them.</p></div>':'';
  modal(replace?'Replace offline workspace':'Start offline workspace',warning+'<form class="form" data-form="offline-workspace"><input type="hidden" name="replace" value="'+(replace?'yes':'no')+'"><label class="field"><span>Choose an Everyday .json backup</span><input type="file" name="file" accept=".json,application/json" required></label><button type="submit" class="primary">'+(replace?'Replace workspace':'Open offline workspace')+'</button></form><div id="offline-workspace-preview" role="status"></div>');
}
function exitOfflineWorkspace(){
  if(!offlineWorkspace)return;
  clearInterval(offlineExitTimer);offlineExitTimer=null;
  const dirty=offlineWorkspace.dirty;
  modal('Exit offline mode',`<div class="offline-exit-confirm"><div class="import-alert"><strong>${dirty?'Workspace changes need a home':'Before you leave the workspace'}</strong><p>${dirty?'There are changes since your last JSON export. Exporting now is the safest way to keep them before returning to your normal account.':'You can export a fresh JSON before returning to your normal account.'}</p></div><button type="button" class="primary" data-action="offline-exit-export">Export JSON & exit</button><button type="button" class="danger" data-action="offline-exit-without" disabled>Exit without exporting · 3</button><button type="button" class="outline" data-action="close">Cancel</button><p class="hint">The no-export option unlocks after 3 seconds to protect against an accidental double-tap. Exported JSON can later be restored through Import data.</p></div>`);
  let seconds=3;
  offlineExitTimer=setInterval(()=>{
    seconds--;
    const btn=document.querySelector('[data-action="offline-exit-without"]');
    if(!btn){clearInterval(offlineExitTimer);offlineExitTimer=null;return;}
    if(seconds>0){btn.textContent='Exit without exporting · '+seconds;return;}
    clearInterval(offlineExitTimer);offlineExitTimer=null;btn.disabled=false;btn.textContent='Exit without exporting';
  },1000);
}
async function performOfflineWorkspaceExit(){
  if(!offlineWorkspace)return;
  clearInterval(offlineExitTimer);offlineExitTimer=null;
  try{localStorage.removeItem(OFFLINE_WORKSPACE_KEY);}catch{}
  offlineWorkspace=null;pendingImport=null;close(true);cloudMessage=account?'Returning to your cloud account…':'Only on this device · sign in for cloud saving';
  if(account){data=emptyData();render();await loadAccount();}
  else{data=structuredClone(deviceData);chosenDate=currentTrackingDate();render();promptWeight();}
}
function storageProtectionPanel(){
  const status=storageProtection.persisted===true?'Protected':storageProtection.supported?'Best effort':'Unavailable',tone=storageProtection.persisted===true?'good':storageProtection.supported?'warn':'bad';
  const usage=Number.isFinite(storageProtection.usage)?Math.round(storageProtection.usage/1024)+' KB used':'Usage unavailable';
  const quota=Number.isFinite(storageProtection.quota)?' · '+Math.round(storageProtection.quota/1024/1024)+' MB quota':'';
  const detail=storageProtection.persisted===true?'iOS/browser storage eviction protection is active for this app origin.':storageProtection.supported?'Everyday asked for persistent storage, but the browser has not granted it yet. Home Screen use can improve WebKit’s decision.':'This browser does not expose the persistent-storage API.';
  return '<section class="panel spaced"><div class="section-head"><div><h2>Offline protection</h2></div><span class="health-status '+tone+'">'+status+'</span></div><p class="body-copy">'+esc(detail)+'</p><p class="hint">'+esc(usage+quota+(storageProtection.error?' · '+storageProtection.error:''))+'</p>'+(storageProtection.supported&&storageProtection.persisted!==true?button('Ask for persistent storage','storage-persist','outline small'):'')+'</section>';
}

// Money is retired. Preserve the legacy cloud data until an explicit export
// and separately confirmed deletion; changing app versions never clears it.
function financeArchiveOwner(){
 return demoMode?'demo':offlineWorkspace?'workspace:'+offlineWorkspace.filename:account?.uid?'account:'+account.uid:'device';
}
function financeArchiveMatchesExport(){
 if(!financeExportSignature||financeExportOwner!==financeArchiveOwner())return false;
 try{return JSON.stringify(exportSection(data,'finances').data)===financeExportSignature;}
 catch{return false;}
}
function financeResetPanel(){
 // A successfully erased Finance archive should no longer appear in Settings.
 // Compare the complete canonical section to the exact reset baseline, not
 // merely its transaction count (old settings/rules can still contain data).
 const cleared=resetFinanceData(data);
 if(JSON.stringify(exportSection(data,'finances').data)===JSON.stringify(exportSection(cleared,'finances').data))return '';
 const txCount=data.transactions?.length||0,ruleCount=data.classificationRules?.length||0;
 const plan=data.budgetPlan||{},scheduleCount=plan.schedules?.length||0,limitCount=plan.categoryLimits?.length||0;
 const exported=financeArchiveMatchesExport();
 return '<section class="panel spaced finance-reset-panel" aria-label="Retired Money archive"><h2>Money archive</h2>'+
  '<p class="body-copy">Everyday is now for Food, Lifting and Progress. The Money tab is gone, but your old financial data stays preserved until you choose to remove it.</p>'+
  '<p class="hint">Stored: '+txCount+' transactions · '+ruleCount+' categorization rules · '+scheduleCount+' recurring paydays or bills · '+limitCount+' budget limits. The export includes the complete retired Finance section, including bank metadata and budget settings.</p>'+
  (financeResetNotice?'<p role="status">'+esc(financeResetNotice)+'</p>':'')+
  button('Export current finances JSON','section-export','outline','data-section="finances"')+
  (exported?'<p class="hint" role="status">Download started. Check the JSON file is saved and that the Command migration is complete before deleting.</p>'+
   button('Optional: delete archived finances','finance-reset-prompt','danger'):
   '<p class="hint">After you initiate an export, an optional delete button appears here. Downloading never removes any data.</p>')+
  '<p class="hint">Old backups and legacy cloud migration snapshots may still contain past financial data. Keep this archive until the separate Command reconciliation and recovery checks are complete.</p></section>';
}
function financeResetPrompt(){
 if(financeResetSaving||importSaving)return;
 if(!financeArchiveMatchesExport()){alert('Export the current financial archive first. The data or account changed since your last export.');return;}
 if(account&&!offlineWorkspace&&!demoMode&&(!session?.ready||cloudBusy||cloudPending||cloudRecoveryConflict)){
  alert('Finish syncing the account before deleting its financial archive. Nothing has been deleted.');return;
 }
 financeResetReadyAt=Date.now()+3000;
 modal('Delete retired Money records?', '<div class="buddy-delete-confirm"><p class="body-copy"><strong>Deletion is irreversible in the active Everyday account.</strong> All transactions, categorization rules, budget limits, scheduled paydays and bills, balances and review markers will be removed. Food, Lifting, Progress and account preferences stay intact.</p>'+
  '<p class="hint">Confirm the downloaded JSON exists and the Command data has been reconciled first. Older backups and cloud migration snapshots may still retain finances.</p>'+
  '<label class="field finance-archive-verify"><input type="checkbox" data-finance-archive-verify> I saved the Finance JSON and verified my replacement copy.</label>'+
  '<p role="alert" data-finance-reset-error hidden></p>'+
  '<button type="button" id="finance-reset-confirm" class="danger" data-action="finance-reset-confirm" disabled>Delete archived finances · 3</button>'+
  button('Cancel','close','outline')+'</div>');
 const confirmButton=document.querySelector('#finance-reset-confirm');
 for(let second=1;second<=3;second++)setTimeout(()=>{
  if(!confirmButton?.isConnected)return;
  const left=3-second,verified=Boolean(document.querySelector('[data-finance-archive-verify]')?.checked);
  confirmButton.disabled=Boolean(left)||!verified;
  confirmButton.textContent=left?'Delete archived finances · '+left:'Delete archived finances';
 },second*1000);
}
async function financeResetConfirm(){
 const btn=document.querySelector('#finance-reset-confirm');
 if(!btn||btn.disabled||Date.now()<financeResetReadyAt||financeResetSaving||importSaving||
   !document.querySelector('[data-finance-archive-verify]')?.checked||!financeArchiveMatchesExport())return;
 const active=session,owner=account?.uid,workspace=Boolean(offlineWorkspace);
 if(owner&&!workspace&&!demoMode&&(!active?.ready||cloudBusy||cloudPending||cloudRecoveryConflict)){
  const warning=document.querySelector('[data-finance-reset-error]');
  if(warning){warning.hidden=false;warning.textContent='Cloud sync is not ready. Nothing has been deleted. Cancel and retry after syncing.';}
  return;
 }
 const candidate=resetFinanceData(data);
 financeResetSaving=true;importSaving=true;
 if(owner&&!workspace&&!demoMode)cloudBusy=true;
 btn.disabled=true;btn.textContent='Deleting Finance data…';
 try{
  // Save the candidate before replacing the in-memory notebook, so a failed
  // cloud write never makes an unsaved destructive reset look successful.
  if(demoMode)storeDemoWorkspace(candidate);
  else if(workspace)storeOfflineWorkspace(candidate,true);
  else if(owner)await active.save(candidate);
  else save(candidate);
  if(owner&&(session!==active||account?.uid!==owner))return;
  data=candidate;
  if(owner&&!workspace&&!demoMode){
   try{cloudConfirmed=writeCloudConfirmed(owner,active.revision,candidate);}catch{
    cloudConfirmed={uid:owner,revision:active.revision,updatedAt:isoNow(),data:structuredClone(candidate)};
   }
   try{clearCloudRecovery(owner);}catch{}
   cloudRecovery=null;cloudRecoveryConflict=null;cloudPending=false;
   cloudMessage='Saved to your account';
  }else if(!workspace&&!demoMode)deviceData=structuredClone(candidate);
  financeHistoryQuery='';financeHistoryKind='all';financeHistoryMonth='all';
  financeHistoryCategory='all';financeHistoryReview='all';financeHistorySort='newest';financeHistoryVisible=50;
  financeExportSignature='';financeExportOwner='';
  financeNotice='';financeResetNotice='Retired Money records cleared from active Everyday data.';
  close(true);render();
 }catch(error){
  if(owner&&(session!==active||account?.uid!==owner))return;
  btn.disabled=false;btn.textContent='Delete archived finances';
  const warning=document.querySelector('[data-finance-reset-error]');
  if(warning){warning.hidden=false;warning.textContent='Finance was not reset. '+(owner?describeCloudError(error):error.message);}
 }finally{
  financeResetSaving=false;importSaving=false;
  if(!owner||session===active)cloudBusy=false;
  refreshSyncIndicators();
 }
}

function releaseHistoryPanel(){
 const entries=RELEASE_HISTORY.map(item=>'<details class="release-history-entry"><summary><strong>v'+esc(item.version)+'</strong>'+(item.title&&item.title!=='v'+item.version?'<span>'+esc(item.title.replace(/^v[\d.]+\s*[—–:-]?\s*/,''))+'</span>':'')+'</summary>'+
  (item.summary?'<p>'+esc(item.summary)+'</p>':'<p>Additional details were not preserved in the recorded release notes.</p>')+'</details>').join('');
 return '<section class="panel spaced release-history-panel"><h2>Changelog</h2><details class="release-history-root"><summary>Full version history <small>'+RELEASE_HISTORY.length+' documented releases</small></summary><div class="release-history-list">'+entries+'</div></details></section>';
}
function settings() {
 return `<div class="page-head settings-page-head"><div class="settings-title-row"><div><h1>Settings<span class="accent">.</span></h1></div><div class="settings-version-controls"><span class="version-badge">${APP_VERSION}</span><button type="button" class="settings-refresh" data-action="app-reload-latest" aria-label="Reload latest app" title="Reload latest app">↻</button></div></div></div>${accountPanel()}${googleSyncUsagePanel()}${monthExportPanel()}${offlineWorkspacePanel()}${storageProtectionPanel()}${healthPanel()}${appearancePanel()}<section class="panel spaced exercise-guide-settings"><h2>Exercise guide</h2><p class="body-copy">Upper A, Lower A, Upper B and Lower B: detailed setup, form cues, common mistakes and demonstration videos.</p>${button('Open four-day guide','exercise-guide-open','outline')}</section>${weekSettingsPanel()}<section class="panel"><h2>Your goals</h2><form data-form="settings" class="form"><div class="form-grid">${input('Daily calories','calories',data.settings.calories,'number','min="1" step="1" required')}${input('Daily protein (g)','protein',data.settings.protein,'number','min="1" step="1" required')}${input('Height (inches)','heightInches',data.settings.heightInches,'number','min="1" step="0.01" required')}<label class="field"><span>Weight unit</span><select name="unit"><option value="lb" ${data.settings.unit==='lb'?'selected':''}>Pounds (lb)</option><option value="kg" ${data.settings.unit==='kg'?'selected':''}>Kilograms (kg)</option></select></label></div><button class="primary" type="submit">Save goals</button></form><p class="hint">Changing weight units converts weigh-ins, lift logs, active Workout Buddy sets and saved workout history. BMI uses height in inches.</p></section>${dataHealthPanel()}${financeResetPanel()}<section class="panel spaced"><h2>Import & backup</h2>${button('Import data','import-data','outline')}${button(offlineWorkspace?'Export workspace JSON':'Export JSON backup','export','outline')}${button('Export Nutrition JSON','section-export','outline','data-section="nutrition"')}${button('Export Lifting JSON','section-export','outline','data-section="lifting"')}${button('Import separate JSON files','section-import-open','outline')}</section>${releaseHistoryPanel()}`;
}
function normalizeDocumentViewport(){
 // The app shell scrolls its own main content. The document itself must remain
 // at (0,0), including when iOS restores a standalone PWA after backgrounding.
 const root=document.scrollingElement;
 if(root&&root.scrollTop!==0)root.scrollTop=0;
 if(document.documentElement.scrollTop!==0)document.documentElement.scrollTop=0;
 if(document.body.scrollTop!==0)document.body.scrollTop=0;
 if(window.scrollY!==0)window.scrollTo(0,0);
}
function recoverStandaloneViewport(){
 if(document.visibilityState==='hidden'||document.documentElement.classList.contains('buddy-active'))return;
 // Don't disturb an in-progress keyboard edit or its visual-viewport position.
 if(document.activeElement?.matches?.('input,select,textarea,[contenteditable="true"]'))return;
 normalizeDocumentViewport();
 // Force WebKit to reconcile the current shell/nav geometry without
 // re-rendering, losing internal page scroll or resetting workout state.
 document.querySelector('#app')?.getBoundingClientRect();
}
function scheduleStandaloneViewportRecovery(){
 requestAnimationFrame(()=>{
  recoverStandaloneViewport();
  requestAnimationFrame(recoverStandaloneViewport);
 });
 // Standalone iOS sometimes reports the old viewport for its first frame.
 setTimeout(recoverStandaloneViewport,180);
}
document.addEventListener('focusout',event=>{
 // iOS can leave the document's visual origin displaced after native select menus.
 // Only reset document scrolling; never replace the active screen or modal contents.
 if(event.target?.matches?.('select'))requestAnimationFrame(normalizeDocumentViewport);
},true);
function modal(title,body,onBack=null,{hideTitle=false}={}) {modalBack=onBack;document.querySelector('#overlay').innerHTML=`<div class="scrim" data-action="close"></div><div class="modal${hideTitle?' modal-titleless':''}" tabindex="-1" role="dialog" aria-modal="true" aria-label="${esc(title)}"><div class="modal-top">${hideTitle?'':`<h2>${esc(title)}</h2>`}${button('✕','close','close-btn','aria-label="Close"')}</div>${body}</div>`;document.querySelector('.modal')?.focus({preventScroll:true});}
function close(all=false) {if(financeResetSaving&&!all)return;pendingDeviceMigration=null;financeResetReadyAt=0;
 const focused=document.activeElement;if(focused?.closest?.('.modal'))focused.blur();if(!all&&foodBatch.length&&document.querySelector('form[data-form="food"]')&&!confirm('Discard '+foodBatch.length+' unsaved food'+(foodBatch.length===1?'':'s')+'?'))return;foodBatch=[];document.body.classList.remove('exercise-progress-modal-open');importReadToken++;clearInterval(offlineExitTimer);offlineExitTimer=null;const back=modalBack;modalBack=null;document.querySelector('#overlay').innerHTML='';normalizeDocumentViewport();pendingImport=null;if(!all&&back)back();if(latestRelease)showReleaseNotice();}
function filteredFoodLibrary(){
 let foods=sortFoods(data.foods,foodLibrarySort),q=foodLibrarySearch.trim().toLowerCase();
 if(q)foods=foods.filter(f=>f.name.toLowerCase().includes(q)||foodKindLabel(f.kind).toLowerCase().includes(q)||foodAccuracyLabel(f.accuracy).toLowerCase().includes(q)||(f.tags||[]).some(tag=>tag.includes(q))||(f.pinned&&'pinned'.includes(q)));
 if(foodLibraryFilter==='food')foods=foods.filter(f=>(f.kind||'food')==='food');
 else if(foodLibraryFilter==='drink')foods=foods.filter(f=>f.kind==='drink');
 else if(foodLibraryFilter==='ingredient')foods=foods.filter(f=>hasFoodTag(f,'ingredient'));
 else if(foodLibraryFilter==='pinned')foods=foods.filter(f=>f.pinned===true);
 else if(foodLibraryFilter==='label')foods=foods.filter(f=>f.accuracy==='label');
 else if(foodLibraryFilter==='estimate')foods=foods.filter(f=>f.accuracy==='estimate');
 return foods;
}
function foodLibraryRows(){
 const foods=filteredFoodLibrary();
 return foods.length?foods.map(f=>'<button type="button" class="food-library-item" data-action="edit-food-def" data-id="'+esc(f.id)+'"><span><strong>'+esc(f.name)+(f.pinned?' <em class="pin-mark">★</em>':'')+'</strong><small>'+esc(foodMetaSummary(f))+' · '+fmt(f.calories)+' cal · '+fmt(f.protein)+'g protein</small></span><b>›</b></button>').join(''):'<p class="empty">No saved foods match these filters.</p>';
}
function refreshFoodLibraryList(){
 const list=document.querySelector('.food-library-list'),count=document.querySelector('[data-food-library-count]');if(list)list.innerHTML=foodLibraryRows();if(count)count.textContent=filteredFoodLibrary().length+' shown';
}
function foodLibrary(){
 modal('Food Library','<div class="food-library"><div class="library-intro"><p class="body-copy">Edit reusable food definitions here without adding anything to the selected day. Pin frequent items for one-tap access and mark whether nutrition is label-exact or estimated.</p><button type="button" class="primary small" data-action="new-food-def">+ New saved food</button></div><div class="library-search-row"><label class="library-search"><span>Search</span><input type="search" data-library-search="food" value="'+esc(foodLibrarySearch)+'" placeholder="Search saved foods"></label><label class="sort-control"><span>Filter</span><select data-library-filter="food"><option value="all" '+(foodLibraryFilter==='all'?'selected':'')+'>All</option><option value="pinned" '+(foodLibraryFilter==='pinned'?'selected':'')+'>Favorites</option><option value="food" '+(foodLibraryFilter==='food'?'selected':'')+'>Food</option><option value="drink" '+(foodLibraryFilter==='drink'?'selected':'')+'>Drink</option><option value="ingredient" '+(foodLibraryFilter==='ingredient'?'selected':'')+'>Ingredients</option><option value="label" '+(foodLibraryFilter==='label'?'selected':'')+'>Label exact</option><option value="estimate" '+(foodLibraryFilter==='estimate'?'selected':'')+'>Estimated</option></select></label>'+foodSortControl(foodLibrarySort,'food-library')+'</div><div class="library-result-count" data-food-library-count>'+filteredFoodLibrary().length+' shown</div><div class="food-library-list">'+foodLibraryRows()+'</div></div>');
}
function servingFields(food){
 const s=food?.serving;
 return '<details class="food-serving-details" '+(s?'open':'')+'><summary>Serving size & food state (optional)</summary><p class="hint">The calories and protein above both describe this amount. Leave blank to keep an unspecified serving.</p><div class="form-grid">'+input('Reference amount','servingAmount',s?.amount??'','number','min="0.000001" step="any"')+'<label class="field"><span>Unit</span><select name="servingUnit">'+['serving','item','g','kg','oz','lb','ml','l'].map(u=>'<option '+(s?.unit===u?'selected':'')+'>'+u+'</option>').join('')+'</select></label></div>'+input('Description, e.g. 1 cup or 1 egg','servingText',s?.text||'','text','maxlength="120"')+'<label class="field"><span>Food state</span><select name="servingState">'+[['','Unspecified'],['raw','Raw'],['cooked','Cooked'],['drained','Drained'],['as-sold','As sold']].map(([v,n])=>'<option value="'+v+'" '+(s?.state===v?'selected':'')+'>'+n+'</option>').join('')+'</select></label><div class="form-grid">'+input('Grams in this serving, if known','servingGrams',s?.grams??'','number','min="0.000001" step="any"')+input('Milliliters in this serving, if known','servingMl',s?.milliliters??'','number','min="0.000001" step="any"')+'</div><p class="hint">Use label or measured equivalents. Raw and cooked weights are not interchangeable.</p></details>';
}
function servingFromForm(v){
 if(v.servingAmount===''){
  if(v.servingText||v.servingState||v.servingGrams||v.servingMl)throw Error('Enter the reference amount for these serving details.');
  return undefined;
 }
 return normalizeServing({amount:Number(v.servingAmount),unit:v.servingUnit,text:v.servingText,state:v.servingState,...(v.servingGrams!==''?{grams:Number(v.servingGrams)}:{}),...(v.servingMl!==''?{milliliters:Number(v.servingMl)}:{})});
}
function foodDefinitionForm(food=null,origin='food'){
 const tags=new Set(food?.tags||[]),back=origin==='library'?()=>foodLibrary():null;
 modal(food?'Edit saved food':'New saved food','<form class="form" data-form="food-definition"><input type="hidden" name="foodId" value="'+esc(food?.id||'')+'"><input type="hidden" name="origin" value="'+esc(origin)+'">'+input('Food name','name',food?.name||'','text','maxlength="100" required')+foodScanActions()+'<div class="form-grid">'+input('Calories per serving','calories',food?.calories??'','number','min="0" step="0.1" required')+input('Protein (g) per serving','protein',food?.protein??'','number','min="0" step="0.1" required')+'</div>'+servingFields(food)+'<div class="form-grid"><label class="field"><span>Type</span><select name="kind"><option value="food" '+(food?.kind!=='drink'?'selected':'')+'>Food</option><option value="drink" '+(food?.kind==='drink'?'selected':'')+'>Drink</option></select></label><label class="field"><span>Nutrition accuracy</span><select name="accuracy"><option value="" '+(!food?.accuracy?'selected':'')+'>Unspecified</option><option value="label" '+(food?.accuracy==='label'?'selected':'')+'>Label exact</option><option value="estimate" '+(food?.accuracy==='estimate'?'selected':'')+'>Estimated</option></select></label></div><label class="tag-check"><input type="checkbox" name="pinned" value="yes" '+(food?.pinned?'checked':'')+'><span><strong>Favorite</strong><small>Displays this food in the Home Eat favorites.</small></span></label><label class="tag-check"><input type="checkbox" name="ingredient" value="yes" '+(tags.has('ingredient')?'checked':'')+'><span><strong>Ingredient</strong><small>Useful as part of meals or recipes. This does not exclude it from suggestions.</small></span></label><div class="form-actions"><button class="primary" type="submit">Save definition</button>'+(food?button('Delete saved food','delete-food-def','danger','data-id="'+esc(food.id)+'" data-origin="'+esc(origin)+'"'):'')+'</div></form><p class="hint">Label exact means the nutrition came from a package, manufacturer, or restaurant listing. Estimated means the values are an approximation. Historical food-log entries keep their original nutrition.</p>',back);
}

const foodCSVColumns=['recordType','date','name','calories','protein','quantity','time','saveAsFood'];
const csvQuote=value=>'"'+String(value??'').replaceAll('"','""')+'"';
const foodMatchKey=value=>String(value||'').trim().replace(/\s+/g,' ').toLowerCase();
function foodHasExactDefinition(name,calories,protein){
 if(!foodMatchKey(name)||String(calories??'').trim()===''||String(protein??'').trim()==='')return false;
 const cal=Number(calories),pro=Number(protein);
 if(!Number.isFinite(cal)||cal<0||!Number.isFinite(pro)||pro<0)return false;
 return [...data.foods,...data.foodEntries].some(item=>foodMatchKey(item.name)===foodMatchKey(name)&&Number(item.calories)===cal&&Number(item.protein)===pro);
}
function foodCanSaveNew(name,calories,protein){
 return Boolean(foodMatchKey(name)&&String(calories??'').trim()!==''&&String(protein??'').trim()!==''&&
 Number.isFinite(Number(calories))&&Number(calories)>=0&&Number.isFinite(Number(protein))&&Number(protein)>=0&&
 !foodHasExactDefinition(name,calories,protein));
}
function updateFoodSaveOption(form){
 const option=form?.querySelector('.save-new-food-option');if(!option)return;
 const fields=form.elements,name=fields.name.value,calories=fields.calories.value,protein=fields.protein.value;
 if(fields.cardId.value){
  const original=data.foods.find(item=>item.id===fields.cardId.value);
  if(!original||foodMatchKey(original.name)!==foodMatchKey(name)||Number(original.calories)!==Number(calories)||Number(original.protein)!==Number(protein))fields.cardId.value='';
 }
 const eligible=foodCanSaveNew(name,calories,protein);
 option.hidden=!eligible;
 if(!eligible)fields.saveAsFood.checked=false;
}
// Blank CSV times inherit the shared control; explicit CSV dates stay intact.
function resolveQueuedFood(item,sharedDate,sharedTime){
 if(!item.inheritTime)return item;
 const record={...item.record};
 if(item.inheritDate!==false)record.date=sharedDate;
 if(sharedTime!==''&&sharedTime!=null)record.t=Number(sharedTime);else delete record.t;
 return {...item,record};
}
function syncFoodBatchSharedTime(form){
 if(!form?.elements?.foodTime)return;
 const v=form.elements,count=foodBatch.filter(item=>item.inheritTime).length;
 const label=v.foodTime.closest('[data-time-stepper]')?.querySelector(':scope > span');
 if(label)label.textContent=count?'Shared time ('+count+' food'+(count===1?'':'s')+')':'Time';
 for(const row of form.querySelectorAll('[data-food-batch-item]')){
  const item=foodBatch[Number(row.dataset.index)];if(!item?.inheritTime)continue;
  const effective=resolveQueuedFood(item,v.date.value,v.foodTime.value).record;
  const time=row.querySelector('[data-time-value]'),date=row.querySelector('[data-food-batch-field="date"]');
  if(time){time.value=effective.t==null?'':String(effective.t);syncTimeControl(time);}
  if(date)date.value=effective.date;
  const summary=row.querySelector('[data-food-batch-summary-time]');
  if(summary)summary.textContent=foodTimeLabel(effective.t)+' · Shared time';
 }
}
function foodFormCSV(form){
 const v=form.elements,entries=foodBatch.map(item=>resolveQueuedFood(item,v.date.value,v.foodTime.value)).map(item=>({record:item.record,saveAsFood:item.saveAsFood&&!foodHasExactDefinition(item.record.name,item.record.calories,item.record.protein)}));
 const hasMain=String(v.name.value||'').trim()||String(v.calories.value||'').trim()||String(v.protein.value||'').trim();
 if(hasMain||!entries.length){
  const record={name:v.name.value,calories:v.calories.value,protein:v.protein.value,quantity:v.quantity.value,date:v.date.value};
  if(v.foodTime.value!=='')record.t=Number(v.foodTime.value);
  entries.push({record,saveAsFood:Boolean(v.saveAsFood?.checked&&!v.saveAsFood.closest('[hidden]')&&foodCanSaveNew(record.name,record.calories,record.protein))});
 }
 const rows=entries.map(item=>{
  const v=item.record,t=v.t,hhmm=t==null?'':String(Math.floor(Number(t)*30/60)).padStart(2,'0')+':'+String(Number(t)*30%60).padStart(2,'0');
  return ['foodLog',v.date,v.name,v.calories,v.protein,v.quantity,hhmm,item.saveAsFood?'true':'false'].map(csvQuote).join(',');
 });
 return foodCSVColumns.join(',')+'\n'+rows.join('\n');
}
function parseFoodFormCSV(raw){
 const rows=parseCSV(raw.replace(/^\uFEFF/,''));if(!rows.length)throw Error('The CSV is empty.');
 const first=rows[0].map(x=>x.trim().toLowerCase()),header=first.includes('name')&&first.includes('calories')&&first.includes('protein');
 const names=header?first:foodCSVColumns.map(x=>x.toLowerCase()),values=header?rows.slice(1):rows;
 if(!values.length)throw Error('Paste at least one food row after the header.');
 if(values.length>50)throw Error('Paste at most 50 foods at a time.');
 return values.map((row,i)=>{
  const get=k=>String(row[names.indexOf(k)]??'').trim(),type=get('recordtype').toLowerCase();
  if(type&&!['foodlog','foodentry','meal'].includes(type))throw Error('Row '+(i+1)+': expected a foodLog CSV row.');
  const name=get('name'),date=get('date'),calText=get('calories'),proText=get('protein'),qtyText=get('quantity'),cal=Number(calText),protein=Number(proText),quantity=qtyText?Number(qtyText):1,tm=get('time')||get('foodtime');
  if(!name||name.length>100||!/^\d{4}-\d{2}-\d{2}$/.test(date)||calText===''||proText===''||!Number.isFinite(cal)||cal<0||!Number.isFinite(protein)||protein<0||!Number.isFinite(quantity)||quantity<=0)
   throw Error('Row '+(i+1)+': check the date, food name, calories, protein and positive servings.');
  let t=null;
  if(tm){
   const m=/^(\d{1,2}):(00|30)$/.exec(tm);
   t=m?Number(m[1])*2+(m[2]==='30'?1:0):Number(tm);
   if(!Number.isInteger(t)||t<0||t>47)throw Error('Row '+(i+1)+': time must be HH:00, HH:30 or a slot 0–47.');
  }
  const saveText=get('saveasfood').toLowerCase();
  if(saveText&&!['true','false'].includes(saveText))throw Error('Row '+(i+1)+': saveAsFood must be true or false.');
  const record={name,calories:cal,protein,quantity,date};if(t!==null)record.t=t;
  const card=data.foods.find(f=>foodMatchKey(f.name)===foodMatchKey(name)&&Number(f.calories)===cal&&Number(f.protein)===protein);
  return {record,cardId:card?.id||'',saveAsFood:saveText==='true'&&foodCanSaveNew(name,cal,protein),...(t===null?{inheritTime:true,inheritDate:false}:{})};
 });
}
function pasteFoodFormCSV(form,raw){
 const items=parseFoodFormCSV(raw);
 if(items.length===1&&!foodBatch.length){
  const item=items[0],r=item.record,fields=form.elements;
  fields.cardId.value=item.cardId;fields.name.value=r.name;fields.calories.value=String(r.calories);fields.protein.value=String(r.protein);fields.date.value=r.date;if(r.t!=null)fields.foodTime.value=String(r.t);
  fields.quantity.value=String(r.quantity);syncTimeControl(fields.foodTime);form.querySelector('[data-food-quantity-display]').textContent=fmt(r.quantity);
  if(fields.saveAsFood)fields.saveAsFood.checked=item.saveAsFood;
  if(form.querySelector('.food-matches'))renderFoodMatches(form);
  updateFoodSaveOption(form);syncFoodServingPresets(form.querySelector(':scope > .food-quantity-field'));
 }else{
  foodBatch.push(...items);refreshFoodBatchView();
 }
 return items.length;
}
function syncFoodServingPresets(container){
 if(!container)return;
 const value=Number(container.querySelector('[name="quantity"],[data-food-batch-field="quantity"]')?.value);
 container.querySelectorAll('.food-quantity-presets button').forEach(button=>button.setAttribute('aria-pressed',String(Number(button.dataset.amount)===value)));
}
function foodDraftFromForm(form,optional=false){
 const v=Object.fromEntries(new FormData(form)),name=String(v.name||'').trim(),calText=String(v.calories??'').trim(),proteinText=String(v.protein??'').trim();
 if(optional&&!name&&!calText&&!proteinText)return null;
 const calories=Number(calText),protein=Number(proteinText),quantity=Number(v.quantity||1),time=v.foodTime===''||v.foodTime==null?null:Number(v.foodTime);
 if(!name||name.length>100||calText===''||proteinText===''||!Number.isFinite(calories)||calories<0||!Number.isFinite(protein)||protein<0||!Number.isFinite(quantity)||quantity<=0||!/^\d{4}-\d{2}-\d{2}$/.test(v.date)||(time!=null&&(!Number.isInteger(time)||time<0||time>47))){
  foodFormError(form,'Check the food name, calories, protein, servings, date and time.');return false;
 }
 const record={name,calories,protein,quantity,date:v.date};
 if(time!=null)record.t=time;
 return {record,cardId:v.cardId||'',saveAsFood:v.saveAsFood==='on'&&foodCanSaveNew(name,calories,protein)};
}
function foodBatchMarkup(){
 if(!foodBatch.length)return '';
 const total=foodBatch.reduce((sum,item)=>sum+(Number(item.record.calories)||0)*(Number(item.record.quantity)||0),0);
 return '<section class="food-batch-list" aria-label="Foods ready to save"><div class="food-batch-heading"><strong>Foods to log ('+foodBatch.length+')</strong><small>'+fmt(total)+' cal · unsaved</small></div>'+
 foodBatch.map((item,i)=>{
  const r=item.record,cal=Number(r.calories)||0,pro=Number(r.protein)||0,qty=Number(r.quantity)||0,eligible=foodCanSaveNew(r.name,r.calories,r.protein);
  const amountButtons=[0.5,1,2].map(n=>'<button type="button" data-action="food-batch-quantity" data-amount="'+n+'" aria-pressed="'+(qty===n)+'">'+(n===.5?'½':n)+'</button>').join('');
  return '<details class="food-batch-item" data-food-batch-item data-index="'+i+'">'+
   '<summary class="food-batch-summary"><span><strong data-food-batch-summary-name>'+esc(r.name||'Unnamed food')+'</strong><small data-food-batch-summary-macros>'+fmt(qty)+' serving'+(qty===1?'':'s')+' · '+fmt(cal*qty)+' cal · '+fmt(pro*qty)+'g protein</small><small data-food-batch-summary-time>'+esc(foodTimeLabel(r.t))+(item.inheritTime?' · Shared time':'')+'</small></span><span class="food-batch-chevron" aria-hidden="true">⌄</span></summary>'+
   '<div class="food-batch-editor"><label class="field"><span>Food name</span><input data-food-batch-field="name" type="text" maxlength="100" value="'+esc(r.name)+'"></label>'+
   '<div class="form-grid"><label class="field"><span>Calories per serving</span><input data-food-batch-field="calories" type="number" min="0" step="0.1" value="'+esc(r.calories)+'"></label><label class="field"><span>Protein (g) per serving</span><input data-food-batch-field="protein" type="number" min="0" step="0.1" value="'+esc(r.protein)+'"></label></div>'+
   '<div class="field food-quantity-field"><span>Servings</span><div class="food-quantity-line"><div class="food-quantity-quick"><button type="button" data-action="food-batch-quantity-step" data-delta="-0.5" aria-label="Subtract half serving">−</button><strong data-food-batch-quantity-display>'+fmt(qty)+'</strong><button type="button" data-action="food-batch-quantity-step" data-delta="0.5" aria-label="Add half serving">+</button></div><div class="food-quantity-presets">'+amountButtons+'</div></div><input type="hidden" data-food-batch-field="quantity" value="'+esc(r.quantity)+'"></div>'+
   '<div class="food-datetime-grid"><label class="field"><span>Date</span><input type="date" data-food-batch-field="date" value="'+esc(r.date)+'"></label>'+
   timeControl('foodBatchTime'+i,r.t??null)+'</div>'+
   '<label class="save-new-food-option" data-food-batch-save-option '+(eligible?'':'hidden')+'><input data-food-batch-save type="checkbox" '+(eligible&&item.saveAsFood?'checked':'')+'><span><strong>Save as new food</strong><small>Also add this definition to the Food Library.</small></span></label>'+
   '<button type="button" class="outline food-batch-delete" data-action="food-batch-remove" data-index="'+i+'">Remove food</button></div></details>';
 }).join('')+'</section>';
}
function refreshFoodBatchView(){
 const form=document.querySelector('form[data-form="food"]');if(!form)return;
 const holder=form.querySelector('[data-food-batch]');if(holder)holder.innerHTML=foodBatchMarkup();
 syncFoodBatchSharedTime(form);
 const save=form.querySelector('[data-food-submit]');if(save){save.textContent=foodBatch.length?'Save foods':'Save';save.formNoValidate=true;}
}
function syncFoodBatchRow(row,changed){
 const i=Number(row.dataset.index),item=foodBatch[i];if(!item)return;
 const field=k=>row.querySelector('[data-food-batch-field="'+k+'"]'),r=item.record;
 r.name=field('name').value;r.calories=field('calories').value;r.protein=field('protein').value;r.quantity=field('quantity').value;r.date=field('date').value;
 const time=row.querySelector('[data-time-value]').value;if(time==='')delete r.t;else r.t=Number(time);
 if(changed?.matches('[data-food-batch-field="date"],[data-time-value]'))item.inheritTime=false;
 const eligible=foodCanSaveNew(r.name,r.calories,r.protein),check=row.querySelector('[data-food-batch-save]'),option=row.querySelector('[data-food-batch-save-option]');
 option.hidden=!eligible;if(!eligible)check.checked=false;item.saveAsFood=eligible&&check.checked;
 if(item.cardId){
  const card=data.foods.find(f=>f.id===item.cardId);
  if(!card||foodMatchKey(card.name)!==foodMatchKey(r.name)||Number(card.calories)!==Number(r.calories)||Number(card.protein)!==Number(r.protein))item.cardId='';
 }
 const qty=Number(r.quantity)||0,cal=Number(r.calories)||0,pro=Number(r.protein)||0;
 row.querySelector('[data-food-batch-summary-name]').textContent=r.name||'Unnamed food';
 row.querySelector('[data-food-batch-summary-macros]').textContent=fmt(qty)+' serving'+(qty===1?'':'s')+' · '+fmt(qty*cal)+' cal · '+fmt(qty*pro)+'g protein';
 row.querySelector('[data-food-batch-summary-time]').textContent=foodTimeLabel(r.t)+(item.inheritTime?' · Shared time':'');
 syncFoodBatchSharedTime(row.closest('form[data-form="food"]'));
 const summary=row.closest('[data-food-batch]')?.querySelector('.food-batch-heading small');
 if(summary)summary.textContent=fmt(foodBatch.reduce((sum,x)=>sum+(Number(x.record.calories)||0)*(Number(x.record.quantity)||0),0))+' cal · unsaved';
}
function validateQueuedFood(item,i){
 const r=item.record,name=String(r.name||'').trim(),calText=String(r.calories??'').trim(),proText=String(r.protein??'').trim(),qtyText=String(r.quantity??'').trim(),cal=Number(calText),protein=Number(proText),quantity=Number(qtyText);
 if(!name||name.length>100||calText===''||proText===''||qtyText===''||!Number.isFinite(cal)||cal<0||!Number.isFinite(protein)||protein<0||!Number.isFinite(quantity)||quantity<=0||!/^\d{4}-\d{2}-\d{2}$/.test(r.date)||r.t!=null&&(!Number.isInteger(Number(r.t))||Number(r.t)<0||Number(r.t)>47))
  throw Error('Food '+(i+1)+' in the queue needs a valid name, calories, protein, servings, date and time.');
 const record={name,calories:cal,protein,quantity,date:r.date};if(r.t!=null)record.t=Number(r.t);
 return {...item,record,saveAsFood:Boolean(item.saveAsFood&&foodCanSaveNew(name,cal,protein))};
}
function commitFoodDraft(target,draft){
 const {record,cardId,saveAsFood}=draft;
 let card=target.foods.find(f=>f.id===cardId)||target.foods.find(f=>foodNameKey(f.name)===foodNameKey(record.name)&&f.calories===record.calories&&f.protein===record.protein);
 if(!card&&saveAsFood){card={id:id(),name:record.name,calories:record.calories,protein:record.protein,kind:'food',tags:[],pinned:false,accuracy:'',lastUsed:new Date().toISOString()};target.foods.push(card);}
 else if(card)card.lastUsed=new Date().toISOString();
 const entry={id:id(),...record};target.foodEntries.push(entry);return {entry,savedCard:card};
}

function foodForm(entry=null,card=null,options={}) {
  if(!options.keepBatch){foodBatch=[];foodEntryReturnPage=options.returnPage||page;}
  const onBack=document.querySelector('.full-food-log')?()=>foodLog():null;
  const seed=options.seed||null,dateValue=entry?.date||options.date||(chosenDate===currentTrackingDate()?localDate():chosenDate),timeValue=entry?(entry.t??null):(options.timeSlot!==undefined?options.timeSlot:(chosenDate===currentTrackingDate()?currentFoodSlot():null)),newManual=!entry&&!card;
  modal(entry?'Edit food log':card?'Food Entry':'Add food',`<form class="form" data-form="food"><input type="hidden" name="entryId" value="${esc(entry?.id||'')}"><input type="hidden" name="cardId" value="${esc(card?.id||'')}"><div data-food-batch>${foodBatchMarkup()}</div>${input('Food name','name',entry?.name||card?.name||seed?.name||'','text','maxlength="100" autocomplete="off" required')}${foodScanActions()}${newManual?'<div class="food-matches" role="listbox" aria-label="Matching saved foods"></div>'+referenceFoodMarkup():''}<div class="form-grid">${input('Calories per serving','calories',entry?.calories??card?.calories??seed?.calories??'','number','min="0" step="0.1" required')}${input('Protein (g) per serving','protein',entry?.protein??card?.protein??seed?.protein??'','number','min="0" step="0.1" required')}</div><div class="field food-quantity-field"><span>Servings</span><input type="hidden" name="quantity" value="${esc(entry?.quantity??seed?.quantity??options.quantity??1)}"><div class="food-quantity-line"><div class="food-quantity-quick"><button type="button" data-action="food-quantity-step" data-delta="-0.5" aria-label="Subtract half serving">−</button><strong data-food-quantity-display>${fmt(entry?.quantity??seed?.quantity??options.quantity??1)}</strong><button type="button" data-action="food-quantity-step" data-delta="0.5" aria-label="Add half serving">+</button></div><div class="food-quantity-presets"><button type="button" data-action="food-quantity" data-amount="0.5">½</button><button type="button" data-action="food-quantity" data-amount="1">1</button><button type="button" data-action="food-quantity" data-amount="2">2</button></div></div></div><div class="food-datetime-grid">${input('Date','date',dateValue,'date','required')}${timeControl("foodTime",timeValue)}</div>${newManual?'<label class="save-new-food-option" hidden><input type="checkbox" name="saveAsFood"><span><strong>Save as new food</strong><small>Add this definition to the Food Library for future use.</small></span></label>':''}<div class="food-csv-block"><div class="food-csv-actions" role="group" aria-label="Food CSV clipboard"><button type="button" class="outline food-csv-copy" data-action="food-csv-copy">Copy CSV</button><button type="button" class="outline food-csv-paste" data-action="food-csv-paste">Paste CSV</button></div><p class="food-csv-status" data-food-csv-status role="status" aria-live="polite" hidden></p></div><div class="form-actions${!entry?' food-entry-actions':''}">${!entry?button('+ Add another food','food-add-another','outline'):''}<button class="primary" type="submit" data-food-submit formnovalidate>${foodBatch.length?'Save foods':'Save'}</button>${entry?button('Delete log','delete-entry','danger',`data-id="${esc(entry.id)}"`):''}</div><p class="hint" data-food-save-status role="status" aria-live="polite" hidden></p></form>`,onBack);
  updateFoodSaveOption(document.querySelector('form[data-form="food"]'));
  syncFoodServingPresets(document.querySelector('form[data-form="food"] > .food-quantity-field'));
  syncFoodBatchSharedTime(document.querySelector('form[data-form="food"]'));
}
function showFoodUndo(entryId,name,count=1,editing=false){
 clearTimeout(foodUndoTimer);clearTimeout(foodUndoExitTimer);
 const root=document.querySelector('#overlay');if(!root)return null;
 const summary=editing?'Food log updated':count===1?'Added '+name:'Added '+count+' foods';
 root.innerHTML='<div class="food-undo-toast" role="status"><span class="food-save-copy"><strong>'+esc(summary)+'</strong><small data-food-save-result>Saving…</small></span>'+
  (entryId?'<button type="button" data-action="undo-food-add" data-id="'+esc(entryId)+'">Undo</button>':'')+'</div>';
 const shown=root.querySelector('.food-undo-toast');
 shown.dataset.summary=summary;
 foodUndoTimer=setTimeout(()=>{
  if(!shown.isConnected)return;
  shown.classList.add('leaving');
  foodUndoExitTimer=setTimeout(()=>{if(shown.isConnected)shown.remove();if(latestRelease)showReleaseNotice();},340);
 },5000);
 return shown;
}
function settleFoodSaveToast(toast,saved){
 if(!toast?.isConnected)return;
 const label=toast.querySelector('[data-food-save-result]');if(!label)return;
 if(!saved){
  if(account&&cloudRecovery){label.textContent='On device · sync pending';return;}
  label.textContent='Save not confirmed · export backup';toast.setAttribute('role','alert');return;
 }
 const destination=account?(cloudPending||cloudRecoveryConflict||!session?.ready?'On device · sync pending':'Saved to account'):
  offlineWorkspace?'Saved to workspace':demoMode?'Saved in demo':'Saved on device';
 label.textContent=destination;
}
async function persistFoodToast(toast){
 try{settleFoodSaveToast(toast,await persist());}
 catch{settleFoodSaveToast(toast,false);}
}
function liftForm(lift=null,name='',equipment='other') {
 const exercise=lift?.exercise||name,type=lift?.equipment||equipment||'other',prior=lastLift(exercise,lift?.id,type);
 const def=data.exerciseDefinitions?.find(x=>x.name.toLowerCase()===exercise.toLowerCase()&&x.equipment===type);
 const program=def?workoutByName(workout)?.exercises.find(x=>x.exerciseId===def.id):null;
 const count=Math.max(1,Math.min(10,program?.targetSets||2)),recommended=program?.repMin||8;
 const sets=lift?.sets||prior?.sets||Array.from({length:count},()=>({weight:0,reps:recommended}));
 const options=['machine','cable','dumbbell','bench','calisthenics','other'].map(x=>`<option value="${x}" ${x===type?'selected':''}>${equipmentLabel(x)}</option>`).join('');
 const targetHint=program?'<p class="lift-target-hint"><strong>Routine target: '+program.repMin+'–'+program.repMax+' reps · '+count+' sets</strong><span>Rest '+(program.restSeconds??90)+' sec · Edit targets and equipment from the exercise card.</span></p>':
  '<p class="lift-target-hint">This lift has no saved target in the selected routine. Set one from its routine card.</p>';
 modal(lift?'Edit lift':'Log lift',`<form class="form lift-form" data-form="lift"><input type="hidden" name="liftId" value="${esc(lift?.id||'')}">${input('Exercise','exercise',exercise,'text','maxlength="100" autocomplete="off" required')}${!lift?'<div class="exercise-matches" role="listbox" aria-label="Matching exercises"></div>':''}<label class="field"><span>Equipment for this log</span><select name="equipment">${options}</select></label><p class="hint">Equipment changes here apply only to this entry, not the saved exercise or past lifts.</p>${input('Date','date',lift?.date||(page==='gym'?currentTrackingDate():chosenDate),'date','required')}${prior?`<p class="prior">Last time · ${niceDate(prior.date)}<br><strong>${describeLift(prior)}</strong></p>`:''}${targetHint}<div class="section-head"><h3>Sets</h3>${button('+ Add set','add-set','text-btn')}</div><div id="sets">${sets.map((s,i)=>setRow(i,s)).join('')}</div><div class="form-grid"><label class="field lift-notes"><span>Notes (optional)</span><textarea name="notes" rows="1" maxlength="500" placeholder="Form, setup, pain, anything worth remembering">${esc(lift?.notes||'')}</textarea></label></div><div class="form-actions"><button class="primary" type="submit">Save lift</button>${lift?button('Delete lift','delete-lift','danger',`data-id="${esc(lift.id)}"`):''}</div></form>`);document.querySelector('.modal')?.classList.add('lift-dialog');
}
function setRow(i,s={weight:'',reps:'',difficulty:''}) {return `<div class="set-row"><span>${i+1}</span>${input('Weight ('+data.settings.unit+')','weight',s.weight,'number','min="0" step="0.5" inputmode="decimal" required')}${input('Reps','reps',s.reps,'number','min="1" step="1" inputmode="numeric" required')}<label class="field effort-field"><span>Effort</span><select name="difficulty" class="effort-select effort-${Number(s.difficulty)||0}" aria-label="Set ${i+1} effort">${effortOptions(s.difficulty)}</select></label>${button('−','remove-set','remove-set','aria-label="Remove set"')}</div>`;}
function checkInMetric(label,name,value,reading,day,kind,optional=false){
 const source=reading?(reading.date===day?'Already logged today':reading.date===shiftDate(day,-1)?'From yesterday · '+niceDate(reading.date):'Last recorded · '+niceDate(reading.date)):'No earlier reading';
 const minimum='min="0.1" step="0.1" inputmode="decimal"'+(kind==='bodyFat'?' max="100"':'')+(optional?'':' required');
 const steps=[-0.5,-0.1,0.1,0.5].map(step=>'<button type="button" data-action="weight-adjust" data-field="'+name+'" data-step="'+step+'"'+(stepCheckInValue(value,step,kind)===null?' disabled':'')+' aria-label="Adjust '+esc(label)+' by '+(step<0?'minus ':'plus ')+Math.abs(step).toFixed(1)+'">'+(step<0?'−':'+')+Math.abs(step).toFixed(1)+'</button>').join('');
 return '<div class="weight-checkin-metric">'+input(label,name,value,'number',minimum)+'<p class="weight-checkin-source">'+esc(source)+'</p><div class="weight-checkin-steps" role="group" aria-label="Adjust '+esc(label)+'">'+steps+'</div></div>';
}
function refreshWeightAdjustButtons(form){
 for(const control of form.querySelectorAll('[data-action="weight-adjust"]')){
  const field=form.elements.namedItem(control.dataset.field);
  const kind=control.dataset.field==='bodyFatValue'?'bodyFat':'weight';
  control.disabled=stepCheckInValue(field?.value,Number(control.dataset.step),kind)===null;
 }
}
function weightForm(w=null,prompt=false) {
 const day=w?.date||currentTrackingDate(),checkIn=prompt&&!w;
 const priorWeight=checkIn?checkInReading(data.weights,day):null;
 const priorFat=checkIn?checkInReading(data.bodyFat,day):null;
 const weightValue=w?.value??(checkIn?(priorWeight?.value??''):'');
 const weightInput=input('Weight ('+esc(data.settings.unit)+')','value',weightValue,'number','min="0.1" step="0.1" inputmode="decimal" required');
 const bodyFatInput=w?'':input('Body fat % (optional)','bodyFatValue',checkIn?(priorFat?.value??''):'','number','min="0.1" max="100" step="0.1" inputmode="decimal"');
 const fields=checkIn?'<div class="weight-checkin-fields">'+checkInMetric('Weight ('+data.settings.unit+')','value',weightValue,priorWeight,day,'weight')+checkInMetric('Body fat % (optional)','bodyFatValue',priorFat?.value??'',priorFat,day,'bodyFat',true)+'</div>':w?weightInput:'<div class="measurement-fields">'+weightInput+bodyFatInput+'</div>';
 modal(w?'Edit weigh-in':prompt?'Daily check-in':'Log your weight','<form class="form'+(checkIn?' weight-checkin-form':'')+'" data-form="weight"><input type="hidden" name="weightId" value="'+esc(w?.id||'')+'">'+fields+
  input('Date','date',day,'date','required')+'<div class="form-actions"><button class="primary" type="submit">'+(w?'Save weigh-in':'Save measurements')+'</button>'+(w?button('Delete','delete-weight','danger','data-id="'+esc(w.id)+'"'):button('Enter later','later','outline'))+'</div></form><p class="hint">'+(prompt?'Last saved readings are only a starting point. Nothing is logged until Save. Enter later skips until the next tracking day. ':'')+'Body fat is optional and saved separately from weight. Same-day weigh-ins replace the earlier weight value.</p>');
}
function bodyFatForm(b=null){modal(b?'Edit body fat':'Log body fat',`<form class="form" data-form="body-fat"><input type="hidden" name="bodyFatId" value="${esc(b?.id||'')}">${input('Body fat %','value',b?.value??'','number','min="0.1" max="100" step="0.1" required')}${input('Date','date',b?.date||currentTrackingDate(),'date','required')}<div class="form-actions"><button class="primary" type="submit">Save body fat</button>${b?button('Delete','delete-body-fat','danger',`data-id="${esc(b.id)}"`):''}</div></form><p class="hint">Body fat is its own measurement stream. It does not require or modify a weight record.</p>`);}
function importHub(){
 modal('Import data','<div class="import-source-grid"><button type="button" class="outline" data-action="routine-import-open"><strong>Workout routine CSV</strong><small>Review exercise matches and safely update programs</small></button><button type="button" class="outline" data-action="lift-history-import-open"><strong>Past lifting history</strong><small>Import previously logged weights and reps</small></button><button type="button" class="outline" data-action="import-csv"><strong>CSV file</strong><small>Mixed Everyday records or legacy food CSV</small></button><button type="button" class="outline" data-action="paste-csv"><strong>Paste CSV</strong><small>Paste CSV text directly</small></button><button type="button" class="outline" data-action="restore"><strong>JSON backup</strong><small>Preview a full backup replacement</small></button><button type="button" class="outline" data-action="paste-json"><strong>Paste JSON</strong><small>Paste a complete Everyday backup</small></button></div><p class="hint">Universal CSV supports saved foods, food logs, exercises, workout templates, lift sets, weights, body fat, and prepared financial transactions. Every import still goes through the same review screen. Separate section JSON imports are available in Settings.</p>');
}
function importModal(kind,source='file') {
 pendingImport=null;importReadToken++;const paste=source==='paste',title=(paste?'Paste ':'Import ')+(kind==='csv'?'CSV':'JSON');
 modal(title,`<form class="form" data-form="import"><input type="hidden" name="kind" value="${kind}"><input type="hidden" name="source" value="${source}">${paste?'<label class="field"><span>Paste '+kind.toUpperCase()+'</span><textarea name="text" rows="12" maxlength="5000000" spellcheck="false" required placeholder="Paste '+kind.toUpperCase()+' here"></textarea></label>':'<label class="field"><span>Choose a .'+kind+' file</span><input type="file" name="file" accept="'+(kind==='csv'?'.csv,text/csv':'.json,application/json')+'" required></label>'}<button type="submit" class="primary">Preview import</button></form><div id="preview" role="status"></div>`);
}
app.addEventListener('keydown',event=>{if(event.key==='Enter'&&event.target.matches?.('[data-reference-search],[data-reference-grams]')){event.preventDefault();return;}if(event.key==='Escape'&&document.querySelector('.modal')){event.preventDefault();close();}});
document.addEventListener('keydown',event=>{if(event.key==='Enter'&&!event.isComposing&&event.target.matches?.('[name=buddySetup]')){event.preventDefault();event.target.closest('.buddy-setup-editor')?.querySelector('[data-action="buddy-setup-save"]')?.click();}});
app.addEventListener('input',event=>{
 if(event.target.matches('form[data-form="food"] [name="date"]'))syncFoodBatchSharedTime(event.target.form);
 if(handleReferenceInput(event.target))return;
 if(event.target.matches('[name="name"],[name="calories"],[name="protein"]')){
  const note=event.target.closest('form[data-form="food"]')?.querySelector('[data-reference-note]');if(note)note.hidden=true;
 }
 if(event.target.matches?.('[data-ingredient-picker-search],[data-common-ingredient-search],[data-pantry-ingredient-search]')){cooking.onSearch(event.target);return;}
 if(event.target.matches?.('[name="repMin"],[name="repMax"]'))syncLiftingRepPresets(event.target.closest('.workout-template-row,.routine-exercise-settings-form'));
 if(event.target.closest('[data-food-batch-item]')){syncFoodBatchRow(event.target.closest('[data-food-batch-item]'),event.target);return;}
 if(event.target.closest('form[data-form="recipe"],form[data-form="cooking-session"],form[data-form="batch-portion"]')){cooking.onInput(event.target.form);return;}
 if(event.target.closest('form.weight-checkin-form')&&event.target.matches('[name="value"],[name="bodyFatValue"]'))refreshWeightAdjustButtons(event.target.form);
 if(event.target.matches('[data-finance-history-search]')){
  financeHistoryQuery=event.target.value;financeHistoryVisible=50;refreshFinanceHistoryList();return;
 }
 if(event.target.matches('[data-suggestion-search]')){refreshSuggestionSearch();return;}if(event.target.matches('[data-library-search]')){if(event.target.dataset.librarySearch==='food'){foodLibrarySearch=event.target.value;refreshFoodLibraryList();}else{exerciseLibrarySearch=event.target.value;refreshExerciseLibraryList();}return;}if(event.target.matches('[data-workout-add-search]')){const q=event.target.value.trim().toLowerCase();document.querySelectorAll('.workout-add-item').forEach(row=>row.hidden=q&&!row.dataset.search.includes(q));return;}if(event.target.matches('.lift-notes textarea')){const field=event.target;field.style.height='0px';field.style.height=field.scrollHeight+'px';requestAnimationFrame(()=>field.scrollIntoView({block:'nearest',behavior:'smooth'}));}if(event.target.name==='name'&&event.target.closest('form[data-form="food"]')?.querySelector('.food-matches'))renderFoodMatches(event.target.form);if(event.target.closest('form[data-form="food"]')&&event.target.matches('[name="name"],[name="calories"],[name="protein"]'))updateFoodSaveOption(event.target.form);if(event.target.name==='exercise'&&event.target.closest('form[data-form="lift"]')?.querySelector('.exercise-matches'))renderExerciseMatches(event.target.form);});
function syncLiftViewport(){const dialog=document.querySelector('.lift-dialog');if(!dialog)return;const vv=window.visualViewport;if(vv)dialog.style.maxHeight=Math.max(260,vv.height-8)+'px';const field=document.activeElement;if(field?.closest?.('.lift-dialog')&&field.matches('input,textarea,select'))requestAnimationFrame(()=>field.scrollIntoView({block:'nearest',behavior:'smooth'}));}
app.addEventListener('focusin',event=>{if(!event.target.closest('.lift-dialog')||!event.target.matches('input,textarea,select'))return;setTimeout(syncLiftViewport,220);});
app.addEventListener('change',event=>{
 if(event.target.closest('[data-food-batch-item]')){syncFoodBatchRow(event.target.closest('[data-food-batch-item]'),event.target);return;}
 if(event.target.matches('[data-routine-share-id]')){refreshRoutineShareCount();return;}
 if(routineImport.onChange(event.target))return;
 const editor=event.target.closest('form[data-form="exercise-definition"],form[data-form="routine-exercise-settings"]');
 if(editor&&event.target.matches('[data-muscle-region],[data-training-profile-editor]'))editor.dataset.profileDirty='true';
 if(event.target.matches('[data-enrichment-choice]')&&pendingImport?.kind==='enrichment'){
  const txId=event.target.dataset.id;
  if(event.target.checked)pendingImport.selectedIds.add(txId);else pendingImport.selectedIds.delete(txId);
  showImportReview(pendingImport);return;
 }
 if(event.target.matches('[data-finance-archive-verify]')){
  const confirmButton=document.querySelector('#finance-reset-confirm');
  if(confirmButton)confirmButton.disabled=!event.target.checked||Date.now()<financeResetReadyAt;
  return;
 }
 if(event.target.matches('.effort-select'))event.target.className='effort-select effort-'+(event.target.value||0);if(event.target.closest('.buddy-set-editor')){if(event.target.closest('.routine-history-editor'))routineHistoryCaptureDraft();else{buddyReadEditor();persist();}}if(event.target.matches('[name=buddyNotes]')){buddyReadNotes();persist();}});
if(window.visualViewport){window.visualViewport.addEventListener('resize',()=>{setTimeout(syncLiftViewport,40);syncExerciseProgressViewport();});window.visualViewport.addEventListener('scroll',()=>{syncLiftViewport();syncExerciseProgressViewport();});}
app.addEventListener('change',event=>{
 if(event.target.matches('[data-bank-sort]')&&pendingImport?.kind==='bank'){
   bankCandidateSort=event.target.value;showImportReview(pendingImport);return;
  }
  if(event.target.matches('[data-bank-search]')&&pendingImport?.kind==='bank'){
   bankCandidateSearch=event.target.value;showImportReview(pendingImport);return;
  }
  if(event.target.matches('[data-budget-month]')){budgetMonth=event.target.value;render();return;}
 if(event.target.dataset.financeInsightPeriod){financeInsightPeriod=event.target.value;render();return;}
 if(event.target.dataset.financeHistoryFilter){
  const field=event.target.dataset.financeHistoryFilter,value=event.target.value;
  if(field==='kind')financeHistoryKind=value;
  else if(field==='month')financeHistoryMonth=value;
  else if(field==='category')financeHistoryCategory=value;
  else if(field==='review')financeHistoryReview=value;
  else if(field==='sort')financeHistorySort=value;
  financeHistoryVisible=50;refreshFinanceHistoryList();return;
 }
 if(event.target.dataset.libraryFilter){if(event.target.dataset.libraryFilter==='food'){foodLibraryFilter=event.target.value;refreshFoodLibraryList();}else{exerciseLibraryFilter=event.target.value;refreshExerciseLibraryList();}return;}if(event.target.dataset.sortScope){const scope=event.target.dataset.sortScope;if(scope==='food-page'){foodSort=event.target.value;render();}else if(scope==='food-library'){foodLibrarySort=event.target.value;foodLibrary();}else if(scope==='exercise-library'){exerciseLibrarySort=event.target.value;exerciseLibrary();}return;}if(event.target.name==='date'&&event.target.closest('form[data-form="food"]')&&!event.target.form.elements.entryId.value){const time=event.target.form.elements.foodTime;if(time){time.value=event.target.value===localDate()?String(currentFoodSlot()):'';syncTimeControl(time);}return;}if(event.target.name==='file'){pendingImport=null;const token=++importReadToken;const preview=document.querySelector('#preview')||document.querySelector('#offline-workspace-preview');if(preview)preview.textContent='';const bankForm=event.target.closest('form[data-form="finance-bank-import"]');if(bankForm)void inferSelectedBankLabel(bankForm,event.target.files?.[0],token);return;}if(event.target.name==='appearance'){
  data.preferences.theme=event.target.value;window.everydayTheme?.set(event.target.value);applyCurrentAppearance();
  void persist();return;
 }if(event.target.name==='date' && event.target.closest('.food-log-date')){if(event.target.value){chosenDate=event.target.value;render();foodLog();}return;}
 if(event.target.name==='date' && event.target.closest('.tracking-date') && !event.target.closest('.modal')) {if(event.target.value) {chosenDate=event.target.value;render();}}});
document.addEventListener('input',event=>{
 if(event.target.closest('form[data-form="appearance-custom"]')&&['background','surface','primary','secondary'].includes(event.target.name)){
  document.querySelector('.appearance-live-preview')?.style.setProperty('--preview-'+event.target.name,event.target.value);return;
 }
 if(event.target.name==='foodPlanSearch'){foodPlanSearch=event.target.value;refreshFoodPlanSearch();return;}
 if(event.target.name!=='homeFoodSearch')return;
 const query=event.target.value.trim().toLowerCase();
 for(const row of document.querySelectorAll('.home-food-pick'))row.hidden=!row.dataset.search.includes(query);
});
document.addEventListener('click',event=>{
 const summary=event.target.closest('#buddy-root .buddy-reviewed-set-preview>summary,#buddy-root .buddy-next-set-preview>summary');
 if(!summary)return;
 event.preventDefault();
 buddyReadEditor();
 const panel=summary.parentElement,opening=!panel.open;
 if(opening){
  const other=document.querySelector('#buddy-root '+(panel.classList.contains('buddy-next-set-preview')?'.buddy-reviewed-set-preview':'.buddy-next-set-preview'));
  if(other)other.open=false;
  const s=data.activeWorkout,e=s?.selected?buddyFind(s,s.selected):null;
  if(panel.classList.contains('buddy-reviewed-set-preview')&&Number.isInteger(e?.editPreviousSetIndex)){
   e.editPreviousSetIndex=null;buddyOpen();void persist();return;
  }
 }
 panel.open=opening;
 const s=data.activeWorkout,e=s?.selected?buddyFind(s,s.selected):null;
 buddyRefreshSetSummaries(e);
 buddySyncInputViewport();
 void persist();
});
document.addEventListener('click',async event=>{
  const el=event.target.closest('[data-action]'); if(!el)return;const action=el.dataset.action;if((!authChecked&&!offlineWorkspace&&!demoMode&&action!=='offline-start'&&!canPreviewCachedFoodAction(action,el))||importSaving)return;
  if(action==='food-workspace'||action.startsWith('recipe-')||action.startsWith('cooking-')||action.startsWith('ingredient-')||action.startsWith('pantry-')){await cooking.handleAction(action,el);return;}
  if(action==='exercise-guide-open'){
   modal('Four-day exercise guide','<div class="exercise-guide-container"><iframe src="./exercise-guide.html?v=153" title="Upper A, Lower A, Upper B and Lower B exercise instructions" loading="eager"></iframe></div>');
   document.querySelector('#overlay .modal')?.classList.add('exercise-guide-dialog');
   return;
  }
  if(action==='appearance-inspect'){
   const inspecting=document.documentElement.dataset.themeInspect!=='on';
   document.documentElement.dataset.themeInspect=inspecting?'on':'off';
   el.textContent=inspecting?'Hide color outlines':'Highlight themed areas';
   el.setAttribute('aria-pressed',String(inspecting));return;
  }
  if(action==='appearance-palette'||action==='appearance-skin'){
   const appearance=normalizeAppearance(data.preferences?.appearance);
   if(action==='appearance-palette'){
    if(!PALETTES.some(p=>p.id===el.dataset.id)&&!appearance.customPalettes.some(p=>p.id===el.dataset.id))return;
    appearance.paletteId=el.dataset.id;
   }else{
    const skin=SKINS.find(s=>s.id===el.dataset.id);if(!skin)return;
    appearance.skinId=skin.id;
    if(skin.id!=='none')appearance.paletteId=skin.paletteId;
   }
   data.preferences.appearance=appearance;applyCurrentAppearance();render();void persist();return;
  }
  if(action==='appearance-custom-new'){appearanceCustomEditor();return;}
  if(action==='appearance-custom-edit'){appearanceCustomEditor(el.dataset.id);return;}
  if(action==='appearance-custom-delete'){
   const appearance=normalizeAppearance(data.preferences?.appearance),old=appearance.customPalettes.find(p=>p.id===el.dataset.id);
   if(!old||!confirm('Delete custom palette "'+old.name+'"?'))return;
   appearance.customPalettes=appearance.customPalettes.filter(p=>p.id!==old.id);
   if(appearance.paletteId===old.id)appearance.paletteId='forest';
   data.preferences.appearance=appearance;applyCurrentAppearance();render();void persist();return;
  }
  if(action==='demo-start'||action==='demo-reset'){if(account||offlineWorkspace)return;if(demoMode&&action==='demo-start')return;if(demoMode&&action==='demo-reset'&&!confirm('Reset all demo entries to the original sample?'))return;const fixture=createDemoData();try{storeDemoWorkspace(fixture);}catch{alert('This device could not open the demo workspace.');return;}demoMode=true;data=fixture;chosenDate=DEMO_LAST_DATE;page='home';cloudMessage='Demo mode · saved separately on this device';close(true);render();return;}
  if(action==='demo-exit'){if(!demoMode)return;if(data.activeWorkout&&!confirm('Exit demo during an active workout? The demo session will be discarded.'))return;demoMode=false;try{localStorage.removeItem(DEMO_WORKSPACE_KEY);}catch{}data=structuredClone(deviceData);chosenDate=currentTrackingDate();page='home';cloudMessage='Only on this device · sign in for cloud saving';close(true);render();promptWeight();return;}
  if(action==='sign-in'){if(demoMode)return alert('Exit demo mode before signing in.');if(offlineWorkspace)return alert('Exit the offline JSON workspace before changing cloud sign-in.');if(!cloudApi)return;try{await cloudApi.signIn();}catch(error){cloudMessage=describeCloudError(error);render();}return;}
  if(action==='sign-out'){if(offlineWorkspace)return alert('Exit the offline JSON workspace before changing cloud sign-in.');if(cloudBusy||cloudPending)return alert('Finish saving, or export your changes and load cloud data, before signing out.');const uid=account?.uid;try{await cloudApi.signOut();if(uid)clearCloudLocal(uid);}catch(error){cloudMessage=describeCloudError(error);render();}return;}
  if(action==='account'){page='settings';render();return;}
  if(action==='offline-start'){if(demoMode)return alert('Exit demo mode before starting an offline JSON workspace.');if(!offlineWorkspace&&account&&(cloudBusy||cloudPending))return alert('Finish or resolve the current cloud save before opening a separate workspace.');void refreshStorageProtection(true);offlineWorkspaceModal(false);return;}
  if(action==='offline-replace'){offlineWorkspaceModal(true);return;}
  if(action==='offline-export'){if(!offlineWorkspace)return;downloadJsonBackup(offlineOutputName(),true);return;}
  if(action==='offline-exit'){exitOfflineWorkspace();return;}
  if(action==='offline-exit-export'){if(!offlineWorkspace)return;downloadJsonBackup(offlineOutputName(),false,data);await performOfflineWorkspaceExit();return;}
  if(action==='offline-exit-without'){if(!offlineWorkspace||el.disabled)return;await performOfflineWorkspaceExit();return;}
  if(action==='cloud-load'){if(offlineWorkspace)return;if(cloudBusy)return;if(cloudPending){if(!confirm('Discard these unsaved device changes and load the latest cloud version? Export first if you want to keep them.'))return;if(account?.uid)clearCloudRecovery(account.uid);cloudRecovery=null;cloudRecoveryConflict=null;cloudPending=false;}await loadAccount();return;}
  if(action==='cloud-retry'){if(offlineWorkspace)return;if(!session?.ready){await loadAccount();return;}await persist();return;}
  if(action==='cloud-recovery-export'){const recovery=cloudRecoveryConflict||cloudRecovery;if(!recovery)return;downloadJsonBackup('everyday-device-recovery-'+localDate()+'.json',false,recovery.data);return;}
  if(action==='cloud-recovery-discard'){if(!account?.uid||!cloudRecoveryConflict)return;if(!confirm('Discard the saved device recovery copy and keep the cloud version?'))return;clearCloudRecovery(account.uid);cloudRecovery=null;cloudRecoveryConflict=null;cloudPending=false;cloudMessage=session?.ready?'Loaded from your account':'Using the last confirmed device copy';render();return;}
  if(action==='storage-persist'){await refreshStorageProtection(true);return;}
  if(action==='migrate-device'){
    if(offlineWorkspace||demoMode||!account||!session?.ready||cloudBusy||cloudPending)return;
    try{
      const {candidate,summary}=planDeviceMigration(data,deviceData);
      pendingDeviceMigration={candidate,summary,uid:account.uid,revision:session.revision,cloudCopy:structuredClone(data),deviceCopy:structuredClone(deviceData)};
      const labels=[['foods','Saved foods'],['foodEntries','Food entries'],['lifts','Lift logs'],['weights','Weigh-ins'],['bodyFat','Body-fat entries'],['transactions','Financial transactions'],['exerciseDefinitions','Exercise definitions'],['workoutTemplates','Workout routines'],['workoutHistory','Saved Workout Buddy sessions']];
      const rows=labels.filter(([key])=>summary.added[key]||summary.skipped[key])
        .map(([key,label])=>'<div class="list-row"><span><strong>'+esc(label)+'</strong><small>'+summary.added[key]+' to copy · '+summary.skipped[key]+' already present or kept in cloud</small></span></div>').join('');
      const newRoutines=candidate.workoutTemplates.filter(w=>!data.workoutTemplates.some(old=>old.id===w.id));
      const newSessions=(candidate.workoutHistory||[]).filter(w=>!(data.workoutHistory||[]).some(old=>old.id===w.id));
      const newDefinitions=candidate.exerciseDefinitions.filter(e=>!data.exerciseDefinitions.some(old=>old.id===e.id));
      const names=(label,items,fn)=>items.length?'<details class="import-previous"><summary>'+label+' ('+items.length+')</summary><ul>'+items.slice(0,30).map(item=>'<li>'+esc(fn(item))+'</li>').join('')+'</ul>'+(items.length>30?'<p class="hint">Showing first 30 only</p>':'')+'</details>':'';
      const details=names('Routines being added',newRoutines,x=>x.name)+names('Saved sessions being added',newSessions,x=>(x.type||'Workout')+' · '+(x.date||x.startedAt||'No date'))+names('Exercises being added',newDefinitions,x=>x.name);
      const changes=Object.values(summary.added).reduce((n,x)=>n+x,0)+summary.filledSetups+(summary.activeWorkout==='imported'?1:0);
      const warnings=(summary.filledSetups?'<p class="hint">'+summary.filledSetups+' missing cloud exercise setups will be filled from the device copy.</p>':'')+(summary.idConflicts?'<p class="hint">'+summary.idConflicts+' conflicting IDs will be safely reassigned.</p>':'')+
       (summary.renamedRoutines?'<p class="hint">'+summary.renamedRoutines+' routine names will gain a “(device)” suffix to keep both versions.</p>':'')+
       (summary.setupConflicts?'<p class="hint">'+summary.setupConflicts+' matching exercise setups differ. The cloud setup is kept; the original device backup retains its version.</p>':'');
      modal('Review device copy','<div class="migration-review"><p class="body-copy"><strong>Copy into '+esc(account.email)+'</strong>. Existing cloud entries stay untouched. Your original device notebook remains available separately.</p>'+
        '<p class="body-copy">Original units: '+esc(summary.unitFrom)+' · Cloud units: '+esc(summary.unitTo)+(summary.unitFrom!==summary.unitTo?' (all device workout weights will be converted)':'')+'</p>'+
        (rows||'<p class="body-copy">No additional record entries identified.</p>')+
        '<p class="body-copy"><strong>Active workout:</strong> '+esc(summary.activeWorkout)+'.</p>'+warnings+details+
        '<p class="hint">'+(changes?'Review the counts, then copy.':'Nothing new to copy. You can mark this device copy reviewed.')+' No cloud record is deleted or replaced.</p>'+
        '<div class="form-actions">'+button(changes?'Copy '+changes+' items to cloud':'Mark as reviewed','migrate-device-confirm','primary')+
        button('Export original device JSON','migrate-device-export','outline')+button('Cancel','close','outline')+'</div></div>');
    }catch(error){
      pendingDeviceMigration=null;
      modal('Device copy paused','<p class="body-copy">'+esc(error.message)+'</p><p class="hint">Nothing has changed in your cloud or original device notebook.</p><div class="form-actions">'+button('Export original device JSON','migrate-device-export','outline')+button('Close','close','outline')+'</div>');
    }
    return;
  }
  if(action==='migrate-device-export'){downloadJsonBackup('everyday-original-device-'+localDate()+'.json',false,deviceData);return;}
  if(action==='migrate-device-confirm'){
    const plan=pendingDeviceMigration;
    if(!plan||!account||!session?.ready||cloudBusy||cloudPending)return;
    if(plan.uid!==account.uid||plan.revision!==session.revision||!sameCloudData(plan.cloudCopy,data)||!sameCloudData(plan.deviceCopy,deviceData)){
      pendingDeviceMigration=null;
      modal('Review expired','<p class="body-copy">The account or notebook changed after the preview. No migration was performed. Open the device copy review again before saving.</p>'+button('Close','close','outline'));
      return;
    }
    pendingDeviceMigration=null;close(true);
    if(sameCloudData(plan.candidate,data)){
      try{localStorage.setItem('everyday-migrated:'+account.uid,'yes');}catch{}
      render();return;
    }
    data=plan.candidate;
    if(await persist()){try{localStorage.setItem('everyday-migrated:'+account.uid,'yes');}catch{}render();}
    return;
  }
  if(!offlineWorkspace&&account&&(cloudRecoveryConflict||(!session?.ready&&!hasLocalCloudFallback()))&&!['home','food','gym','progress','finances','history','settings','account','export','close','finance-insights-open','finance-insights-back','finance-transactions-open','budget-open','budget-back','edit-workout','workout-move','workout-remove','workout-add-picker','workout-add-exercise','food-library','exercise-library','exercise-progress','exercise-progress-all','data-health-details','food-suggest','food-suggest-anchor','food-suggest-more','food-suggest-skip','food-suggest-avoid','food-suggest-exclude','food-suggest-restore','food-suggest-unprefer'].includes(action))return;
  if(action==='classification-select-all'||action==='classification-select-none'){
   if(pendingImport?.kind!=='enrichment')return;
   const ids=pendingImport.groups.flatMap(g=>g.rows.map(row=>row.record.id));
   pendingImport.selectedIds=new Set(action==='classification-select-all'?ids:[]);
   showImportReview(pendingImport);return;
  }
  if(action==='classification-back'){page='financeTransactions';render();return;}
  if(action==='classification-rules-open'){page='classificationRules';render();return;}
  if(action==='classification-review-open'){page='classificationReview';classificationReviewVisible=50;render();return;}
  if(action==='classification-review-more'){classificationReviewVisible+=50;render();return;}
  if(action==='classification-new'){classificationRuleForm();return;}
  if(action==='classification-edit'){classificationRuleForm((data.classificationRules||[]).find(r=>r.id===el.dataset.id));return;}
  if(action==='classification-toggle'||action==='classification-delete'){
   const old=(data.classificationRules||[]).find(r=>r.id===el.dataset.id);if(!old)return;
   if(action==='classification-delete'&&!confirm('Delete this merchant classification rule?'))return;
   const next=structuredClone(data);
   if(action==='classification-delete')next.classificationRules=next.classificationRules.filter(r=>r.id!==old.id);
   else next.classificationRules=next.classificationRules.map(r=>r.id===old.id?{...r,enabled:!r.enabled}:r);
   try{data=normalizeData(next);await persist();}catch(error){alert(error.message);}render();return;
  }
  if(action==='classification-preview'){
   const proposals=classificationRuleProposals(data.transactions||[],data.classificationRules||[]);
   const plan=prepareRuleReview(data,proposals);if(!plan.candidate)return alert('Cannot preview suggestions.');
   pendingImport=plan;plan.filename='Saved merchant rules';showImportReview(plan);return;
  }
  if(action==='money-weeks'){moneyWeeks=el.dataset.weeks==='2'?2:1;render();return;}
  if(action==='money-review-unresolved'){pendingImport=prepareSavedBankReview(data);bankCandidateSearch='';bankCandidateSort='amount';showImportReview(pendingImport);return;}
  if(action==='bank-choice-new'||action==='bank-choice-defer'){
   if(pendingImport?.kind!=='bank')return;
   try{bankChoose(pendingImport,data,el.dataset.id,action==='bank-choice-new'?'new':'defer');showImportReview(pendingImport);}catch(error){alert(error.message);}return;
  }
  if(action==='bank-match-select'){
   if(pendingImport?.kind!=='bank')return;
   const bank=pendingImport.bankRecords.find(row=>row.id===el.dataset.id),receipt=data.transactions.find(tx=>tx.id===el.dataset.receipt);
   if(!bank||!receipt)return;
   const diff=bank.amountCents-receipt.amountCents;
   if(!diff){try{bankChoose(pendingImport,data,bank.id,'match',receipt.id);showImportReview(pendingImport);}catch(error){alert(error.message);}return;}
   modal('Review bank difference','<form class="form" data-form="bank-match-confirm">'+
    '<input type="hidden" name="bankId" value="'+esc(bank.id)+'"><input type="hidden" name="receiptId" value="'+esc(receipt.id)+'">'+
    '<p class="body-copy">Receipt '+budgetMoney(receipt.amountCents)+' · Bank '+budgetMoney(bank.amountCents)+
    ' · Difference '+(diff>0?'+':'−')+budgetMoney(Math.abs(diff))+'. Confirm one purchase.</p>'+
    '<label class="field"><span>Category for difference</span><select name="adjustmentCategory">'+
    FINANCE_CATEGORIES.filter(x=>!['Income','Transfers'].includes(x)).map(c=>'<option value="'+esc(c)+'">'+esc(c)+'</option>').join('')+
    '</select></label><label class="field"><span>Explanation (optional)</span>'+
    '<input type="text" name="adjustmentNote" maxlength="500" placeholder="Leave unknown if uncertain"></label>'+
    '<p class="hint">No cause is assumed. Receipt items remain unchanged; the bank amount becomes final.</p>'+
    '<button type="submit" class="primary">Confirm match</button></form>');return;
  }
  if(action==='money-paycheck-received'){
   const rule=data.budgetPlan.schedules.find(x=>x.id===el.dataset.id),date=el.dataset.date;
   if(!rule||rule.kind!=='income')return;
   const amount=data.budgetPlan.paycheckAmounts?.[rule.id+'|'+date]??rule.amountCents;
   modal('Record actual paycheck','<form class="form" data-form="money-paycheck-received">'+
    '<input type="hidden" name="ruleId" value="'+esc(rule.id)+'"><input type="hidden" name="date" value="'+esc(date)+'">'+
    '<p class="body-copy">'+esc(rule.name)+' · '+esc(budgetDateLong(date))+'</p>'+
    input('Actual deposit (USD)','actualAmount',(amount/100).toFixed(2),'text','required inputmode="decimal"')+
    '<p class="hint">This check only; future scheduled amounts stay unchanged. No extra income ledger entry.</p>'+
    '<button type="submit" class="primary">Mark received</button></form>');return;
  }
  if(action==='money-link-bill'){
   const rule=data.budgetPlan.schedules.find(e=>e.id===el.dataset.id);
   if(!rule||rule.kind!=='expense')return;
   const due=el.dataset.date,dayMs=Date.parse(due+'T00:00:00Z');
   const near=data.transactions.filter(tx=>tx.kind==='expense'&&tx.bankDescription&&!tx.billKey)
    .map(tx=>({tx,days:Math.abs(Date.parse((tx.postedDate||tx.date)+'T00:00:00Z')-dayMs)/86400000,
     difference:tx.amountCents-rule.amountCents}))
    .filter(row=>row.days<=21).sort((a,b)=>a.days-b.days||Math.abs(a.difference)-Math.abs(b.difference)).slice(0,40);
   modal('Link posted bill charge','<p class="body-copy">'+esc(rule.name)+' · Due '+esc(budgetDateLong(due))+
    ' · Expected '+budgetMoney(rule.amountCents)+'. Choose a bank charge only when it represents this bill. The actual posted amount will replace the expected bill amount for this occurrence.</p>'+
    (near.length?near.map(row=>'<div class="bank-candidate"><span><strong>'+esc(row.tx.merchant||row.tx.description)+
     '</strong><small>'+esc(row.tx.accountLabel||'unspecified')+' · Posted '+esc(budgetDateLong(row.tx.postedDate||row.tx.date))+
     '</small><small>'+budgetMoney(row.tx.amountCents)+' · Difference '+(row.difference>=0?'+':'−')+
      budgetMoney(Math.abs(row.difference))+'</small></span>'+
     button('Link','money-link-charge-confirm','outline small','data-id="'+esc(rule.id)+'" data-date="'+esc(due)+
     '" data-txid="'+esc(row.tx.id)+'"')+'</div>').join(''):
    '<p class="hint">No unlinked posted bank charges within 21 days of this bill. Import your bank statement or use transaction history to locate it.</p>')+
    '<div class="form-actions">'+button('Cancel','close','outline')+'</div>');return;
  }
  if(action==='money-link-charge-confirm'){
   try{
    const rule=data.budgetPlan.schedules.find(e=>e.id===el.dataset.id);
    const tx=data.transactions.find(t=>t.id===el.dataset.txid);
    if(!rule||rule.kind!=='expense'||!tx||!tx.bankDescription||tx.kind!=='expense'||tx.billKey)
     throw Error('This bank charge is no longer eligible for linking.');
    const candidate=structuredClone(data);
    candidate.transactions.find(t=>t.id===tx.id).billKey=rule.id+'|'+el.dataset.date;
    const checked=normalizeData(candidate);
    if(account&&!offlineWorkspace)encodeState(checked);
    data=checked;close(true);render();
    void persist().catch(error=>{financeNotice='Bill link is saved locally; review cloud sync before leaving.';refreshSyncIndicators();});
   }catch(error){alert(error.message);}return;
  }
    if(action==='money-move-bill'){
   const key=el.dataset.id+'|'+el.dataset.date,view=paycheckWindows(data.budgetPlan,data.transactions||[],localDate(),2);
   modal('Assign bill to paycheck','<p class="body-copy">Due '+esc(budgetDateLong(el.dataset.date))+'</p><div class="form-actions">'+
    view.periods.map((p,i)=>button(i===0?'This check':'Next check','money-bill-assign','outline',
     'data-key="'+esc(key)+'" data-start="'+esc(p.start)+'"')).join('')+
    button('Use due date','money-bill-default','outline','data-key="'+esc(key)+'"')+'</div>');return;
  }
  if(action==='money-bill-assign'||action==='money-bill-default'){
   try{const plan=structuredClone(data.budgetPlan),key=el.dataset.key;
    if(action==='money-bill-default')delete plan.billAssignments[key];else plan.billAssignments[key]=el.dataset.start;
    await budgetCommit(plan);close(true);render();}catch(error){alert(error.message);}return;
  }
  if(action==='budget-open'){budgetFeedback='';page='financeBudget';render();return;}
   if(action==='finance-transactions-open'){page='financeTransactions';render();return;}
  if(action==='home-log-finance'){financeQuickModal();return;}
  if(action==='home-add-menu'){
    if(homeDashboardView==='nutrition'){chosenDate=demoMode?DEMO_LAST_DATE:currentTrackingDate();foodForm(null,null,{returnPage:'food'});return;}
    // Money is retired from Home.
    if(data.activeWorkout){buddyOpen();return;}
    buddyRoutinePicker();return;
   }
   if(action==='home-food-customize'){homeFoodCustomize();return;}
   if(action==='home-food-pick-toggle'){
    const foodId=el.dataset.id,pos=homeFoodDraft.indexOf(foodId);
    if(pos>=0)homeFoodDraft.splice(pos,1);
    else homeFoodDraft.push(foodId);
    updateHomeFoodNumbers();return;
   }
   if(action==='home-food-customize-reset'||action==='home-food-customize-save'){
     if(homeFoodSaveBusy)return;
     const ids=action==='home-food-customize-reset'?defaultHomeFoodIds():[...homeFoodDraft];
     // Empty favorites are valid: Home shows an invitation to mark saved foods.
     const status=document.querySelector('[data-home-food-save-status]');
     const controls=[...document.querySelectorAll('[data-action="home-food-customize-save"],[data-action="home-food-customize-reset"]')];
     homeFoodSaveBusy=true;
     controls.forEach(button=>{button.disabled=true;});
     if(status)status.textContent=account?'Saving card order to your Google account…':'Saving card order on this device…';
     data.preferences.homeFoodIds=ids;
     try{
      const localSaved=await persist();
      if(account&&(cloudPending||cloudRecoveryConflict||!session?.ready)){
       if(status?.isConnected)status.textContent=localSaved||cloudRecovery?
        'Saved on this device, but NOT confirmed in Firebase. Keep the PWA installed and retry Save cards when connected.':
        'Firebase did not confirm the save and the device recovery could not be verified. Export a backup before leaving.';
       return;
      }
      if(!localSaved){
       if(status?.isConnected)status.textContent='Cards were not saved. Export a backup and retry.';
       return;
      }
      homeFoodDraft=[];homeFoodPage=0;close(true);selectHomeDashboard('nutrition');
     }finally{
      homeFoodSaveBusy=false;
      controls.forEach(button=>{if(button.isConnected)button.disabled=false;});
     }
     return;
    }
    if(action==='budget-back'){page='finances';render();return;}
  if(action==='budget-balance'){
   const p=data.budgetPlan;
   modal('Update available cash','<form class="form" data-form="budget-balance">'+
    input('Available balance (USD; negative permitted)','balance',p.balanceCents===null?'':(p.balanceCents/100).toFixed(2),'text','required inputmode="decimal"')+
    input('Balance is accurate at end of','balanceAsOf',localDate(),'date','required max="'+localDate()+'"')+
    '<p class="hint">Manually entered value only. Nothing is read from Bank of America or inferred from expenses.</p><button type="submit" class="primary">Use this balance</button></form>');return;
  }
  if(action==='budget-event-options'){
   const plan=data.budgetPlan,rule=plan.schedules.find(x=>x.id===el.dataset.id),date=el.dataset.date;
   if(!rule||!budgetOccurrences(plan,date,date).some(x=>x.id===rule.id))return;
   modal('Plan for '+budgetDateLong(date),'<p class="body-copy"><strong>'+esc(rule.name)+'</strong> · '+
    (rule.kind==='income'?'Expected income ':'Planned payment ')+formatFinanceAmount(rule.amountCents)+'</p>'+
    '<p class="hint">Skip only this date or edit the recurring rule. Neither changes your bank transactions.</p>'+
    '<div class="form-actions">'+button('Skip this date','budget-mark-skipped','outline','data-id="'+esc(rule.id)+'" data-date="'+esc(date)+'"')+
    button('Edit schedule','budget-schedule-edit','outline','data-id="'+esc(rule.id)+'"')+
    button('Cancel','close','text-btn')+'</div>');return;
  }
  if(action==='money-setup-payday'){budgetScheduleForm(null,'payday');return;}
  if(action==='money-setup-bill'){budgetScheduleForm(null,'bill');return;}
  if(action==='budget-schedule-new'){budgetScheduleForm();return;}
  if(action==='budget-schedule-edit'){budgetScheduleForm(data.budgetPlan.schedules.find(x=>x.id===el.dataset.id));return;}
  if(action==='budget-schedule-delete'){
   if(!confirm('Remove this scheduled item and its payment markers? Bank transactions remain untouched.'))return;
   try{const plan=structuredClone(data.budgetPlan);plan.schedules=plan.schedules.filter(x=>x.id!==el.dataset.id);await budgetCommit(plan);render();}catch(e){alert(e.message);}return;
  }
  if(['budget-mark-paid','budget-mark-skipped','budget-mark-pending'].includes(action)){
   try{const plan=structuredClone(data.budgetPlan),rule=plan.schedules.find(x=>x.id===el.dataset.id);
    if(!rule)return;const status=action.slice('budget-mark-'.length);
    if(status==='pending'){delete rule.occurrences[el.dataset.date];if(rule.kind==='income')delete plan.paycheckAmounts[rule.id+'|'+el.dataset.date];}
     else rule.occurrences[el.dataset.date]=status;
    await budgetCommit(plan);
    budgetFeedback=status==='pending'?'Returned to unmarked.':status==='skipped'?'Skipped this date only.':
      (rule.kind==='income'?'Marked received.':'Marked paid.')+' This does not change the bank ledger.';
    if(document.querySelector('.modal'))close(true);
    render();}catch(e){alert(e.message);}return;
  }
  if(action==='budget-limit-new'){budgetLimitForm();return;}
  if(action==='budget-limit-edit'){budgetLimitForm(data.budgetPlan.categoryLimits.find(x=>x.category===el.dataset.category));return;}
  if(action==='budget-limit-delete'){
   if(!confirm('Remove this monthly category limit? Transactions stay unchanged.'))return;
   try{const plan=structuredClone(data.budgetPlan);plan.categoryLimits=plan.categoryLimits.filter(x=>x.category!==el.dataset.category);await budgetCommit(plan);render();}catch(e){alert(e.message);}return;
  }
  if(action==='finance-insights-open'){page='financeInsights';render();return;}
  if(action==='finance-insights-back'){page='financeTransactions';render();return;}
  if(action==='finance-history-open'){page='financeHistory';financeHistoryQuery='';financeHistoryKind='all';financeHistoryMonth='all';financeHistoryCategory='all';financeHistoryReview='all';financeHistorySort='newest';financeHistoryVisible=50;render();return;}
  if(action==='finance-review-open'){page='financeHistory';financeHistoryReview='needs-review';financeHistoryKind='all';financeHistoryMonth='all';financeHistoryCategory='all';financeHistoryQuery='';financeHistoryVisible=50;render();return;}
  if(action==='finance-history-back'){page='financeTransactions';render();return;}
  if(action==='finance-history-more'){financeHistoryVisible+=50;refreshFinanceHistoryList();return;}
   if(action==='finance-history-preset'){
    const preset=el.dataset.preset;
    if(!['all','expense','income','transfer','review'].includes(preset))return;
    financeHistoryKind=preset==='review'?'all':preset;
    financeHistoryReview=preset==='review'?'needs-review':'all';
    // Quick filters are a fresh path through the ledger; don't invisibly
    // intersect them with older month/category selections.
    financeHistoryMonth='all';financeHistoryCategory='all';
    financeHistoryVisible=50;refreshFinanceHistoryList();return;
   }
  if(action==='home-dashboard-select'){selectHomeDashboard(el.dataset.view);return;}
  if(action==='workout-schedule-open'){workoutScheduleForm();return;}
  if(action==='workout-schedule-save'){
   const controls=[...document.querySelectorAll('.workout-schedule-day select')],scheduled=[];
   for(const [day,ctrl]of controls.entries())if(ctrl.value)scheduled.push({day,routineId:ctrl.value});
   data.workoutSchedule=scheduled;close(true);selectHomeDashboard('lifting');void persist();return;
  }
  if(action==='workout-schedule-clear'){data.workoutSchedule=[];close(true);selectHomeDashboard('lifting');void persist();return;}
  if(action==='home-food-page'){homeFoodPage=(homeFoodPage+(Number(el.dataset.step)||1)+Math.max(1,Math.ceil(homeFoodPicks().length/6)))%Math.max(1,Math.ceil(homeFoodPicks().length/6));selectHomeDashboard('nutrition');return;}
  if(action==='home-food-plan'){chosenDate=demoMode?DEMO_LAST_DATE:currentTrackingDate();foodPlanItems=[];foodPlanSearch='';foodPlan();return;}
  if(action==='progress-view'){
   const view=el.dataset.view;if(PROGRESS_VIEWS.some(([key])=>key===view)&&view!==progressView){
    progressView=view;const main=app.querySelector('.shell > main');if(main)main.scrollTop=0;render();
   }return;
  }
  if(action==='progress-goal'){weightGoalForm();return;}
  if(action==='weight-chart-window'){
   const days=Number(el.dataset.days);if([0,7,30,90].includes(days)){weightChartDays=days;render();}return;
  }
  if(action==='home-calendar-month'){homeCalendarMonth=calendarShiftMonth(homeCalendarMonth,Number(el.dataset.delta)||0);selectHomeDashboard('lifting');return;}
  if(action==='home-calendar-day'){
   const date=el.dataset.date;if(!/^\d{4}-\d{2}-\d{2}$/.test(date))return;
   const sessions=recentRoutineSessions().filter(session=>routineFinishedDate(session)===date);
   const lifts=(data.lifts||[]).filter(l=>l.date===date&&!l.buddySessionId);
   const plan=workoutPlanForDate(date),projected=Boolean(plan);
   if(!sessions.length&&!lifts.length&&!projected)return;
   modal(niceDate(date),'<div class="home-calendar-details">'+
    (sessions.map(session=>routineHistoryRow(session)).join(''))+
    (lifts.map(lift=>'<div class="home-calendar-lift"><strong>'+esc(lift.exercise)+'</strong><small>'+lift.sets.length+' sets · manually logged</small></div>').join(''))+
    (!sessions.length&&!lifts.length&&projected?'<p class="body-copy">'+esc(plan.label)+(plan.source==='schedule'?' · Weekly schedule, not logged yet.':' · Based on recent history; not scheduled.')+'</p>':'')+'</div>');
   return;
  }
  if(action==='home-sync-review'){
   const warning=cloudSaveWarning();
   if(warning)modal('Cloud sync and recovery',warning);
   else{page='settings';render();}
   return;
  }
  if(action==='home-favorite-log'){
   const item=el.dataset.origin==='add-saved'?data.foods.find(f=>f.id===el.dataset.id):data.foodEntries.find(e=>e.id===el.dataset.id);
   if(!item)return;chosenDate=demoMode?DEMO_LAST_DATE:currentTrackingDate();
   if(el.dataset.origin==='add-saved')foodForm(null,item,{returnPage:'home'});
   else foodForm(null,null,{seed:item,date:localDate(),timeSlot:currentFoodSlot(),returnPage:'home'});
   return;
  }
  if(['home','food','gym','progress','history','settings'].includes(action)){page=action;render();return;}
  if(action==='app-reload-latest'){
    if(!safeToUpdate()){alert('Finish saving or close an active workout or editor before refreshing the app. Your records have not been changed.');return;}
    try{
      const response=await fetch('./version.json?manual='+Date.now(),{cache:'no-store'});
      if(!response.ok)throw Error('Version check failed');
      const reg=await navigator.serviceWorker?.getRegistration?.().catch(()=>null);
      await reg?.update?.().catch(()=>{});
      captureCriticalLocalState();
      const url=new URL(location.href);url.searchParams.set('appUpdate',String(Date.now()));
      location.replace(url.href);
    }catch{alert('The latest app could not be reached. Check the connection and try again.');}
    return;
  }
  if(action==='close'){if(!financeResetSaving)close();return;}
  if(action.startsWith('health-')){await healthAction(action);return;}
  if(action==='today'){chosenDate=currentTrackingDate();render();return;}
  if(action==='go-date'){chosenDate=el.dataset.date;page='food';render();return;}
  if(action==='muscle-guide'){
    if(document.body.classList.contains('buddy-active')){buddyReadEditor();buddyReadNotes();buddyMuscleView=el.dataset.name;buddyMuscleGroupView=null;buddyOpen();}
    else openMuscleGuide(el.dataset.name,el.dataset.equipment);
    return;
  }
  if(action==='buddy-muscle-back'){buddyMuscleView=null;buddyMuscleGroupView=null;buddyOpen();return;}
  if(action==='buddy-muscle-group-back'){buddyMuscleGroupView=null;buddyOpen();return;}
  if(action==='muscle-group-detail'){
    const group=el.dataset.group,name=el.dataset.exercise;
    if(document.body.classList.contains('buddy-active')){if(!buddyMuscleView)return;buddyMuscleGroupView=group;buddyOpen();}
    else openMuscleGroupDetail(group,name);
    return;
  }
  if(action==='muscle-related-exercise'){
    const name=el.dataset.name,equipment=el.dataset.equipment||'other';if(!name)return;
    if(document.body.classList.contains('buddy-active')){buddyMuscleView=name;buddyMuscleGroupView=null;buddyOpen();}
    else openMuscleGuide(name,equipment);
    return;
  }
   if(action==='routine-muscle-guide'){
    if(!workoutEditorState)return;
    workoutEditorCapture();
    const i=Number(el.dataset.index),item=workoutEditorState.exercises[i],e=item&&resolveWorkoutExercise(item);
    if(!e)return;
    openMuscleGuide(e.name,e.equipment,()=>workoutTemplateForm(null,true));
    return;
  }
  if(action==='routine-history-all'){routineHistoryAll();return;}
  if(action==='routine-history-detail'){routineHistoryDetail(el.dataset.id,el.dataset.fromFull==='true'||Boolean(el.closest('.routine-history-all')));return;}
  if(action==='routine-history-edit-exercise'){routineHistoryEditExercise(el.dataset.id,Number(el.dataset.exerciseIndex),el.dataset.fromFull==='true');return;}
  if(action==='routine-history-select-set'){
    const state=routineHistoryEditDraft,index=Number(el.dataset.index);
    if(!state||!Number.isInteger(index)||index<0||index>=state.sets.length)return;
    routineHistoryCaptureDraft();state.setIndex=index;routineHistoryRenderEditor();return;
  }
  if(action==='routine-history-edit-cancel'){
    const state=routineHistoryEditDraft;routineHistoryEditDraft=null;
    if(state)routineHistoryDetail(state.sessionId,state.fromFullHistory);return;
  }
  if(action==='exercise-progress'){exerciseProgressModal(el.dataset.name,el.dataset.equipment);return;}
  if(action==='exercise-progress-all'){exerciseProgressAll();return;}
  if(action==='data-health-details'){dataHealthDetails();return;}
  if(action==='workout'){workout=el.dataset.workout;render();return;}

  if(action==='buddy-exit'){buddyReadEditor();buddyReadNotes();buddyReadSetupDraft();buddyClose();page='gym';render();void persist();return;}
  if(action==='buddy-end'){if(!data.activeWorkout)return;buddyEndOptions();return;}
  if(action==='buddy-save-end'){const s=data.activeWorkout;if(!s)return;s.exercises.forEach(e=>buddyUpsertLift(s,e));s.endedAt=isoNow();s.savedEarly=true;data.workoutHistory.push(buddyArchiveSession(s));data.activeWorkout=null;close(true);buddyClose();page='gym';render();void persist();return;}
  if(action==='buddy-delete-prompt'){if(!data.activeWorkout)return;buddyDeletePrompt();return;}
  if(action==='buddy-delete-confirm'){const s=data.activeWorkout;if(!s)return;data.lifts=data.lifts.filter(l=>l.buddySessionId!==s.id);data.activeWorkout=null;close(true);buddyClose();page='gym';render();void persist();return;}
  if(action==='exercise-library'){exerciseLibrary();return;}
  if(action==='new-exercise-def'){exerciseDefinitionForm();return;}
  if(action==='routine-new-exercise'){if(!workoutEditorState)return;exerciseDefinitionForm(null,'routine');return;}
  if(action==='edit-exercise-def'){exerciseDefinitionForm(data.exerciseDefinitions?.find(x=>x.id===el.dataset.id));return;}
  if(action==='exercise-def-delete-prompt'){
   const definition=data.exerciseDefinitions?.find(x=>x.id===el.dataset.id);if(!definition)return;
   const usages=(data.workoutTemplates||[]).filter(r=>r.exercises?.some(e=>e.exerciseId===definition.id));
   const active=Boolean(data.activeWorkout?.exercises?.some(e=>e.exerciseId===definition.id));
   modal('Delete exercise?', '<p class="body-copy">Delete <strong>'+esc(definition.name)+'</strong> ('+esc(equipmentLabel(definition.equipment))+') from the Exercise Library?</p>'+
    '<p class="hint">'+(usages.length?usages.length+' routine'+(usages.length===1?'':'s')+' will have this exercise removed. ':'')+'Past lift logs and completed workout history will not be deleted.'+(active?' End the active workout before deleting this exercise.':'')+'</p>'+
    '<div class="form-actions">'+button('Delete exercise','exercise-def-delete-confirm','danger','data-id="'+esc(definition.id)+'" '+(active?'disabled':''))+button('Cancel','close','outline')+'</div>',
    ()=>exerciseDefinitionForm(definition));
   return;
  }
  if(action==='exercise-def-delete-confirm'){
   const definition=data.exerciseDefinitions?.find(x=>x.id===el.dataset.id);if(!definition)return;
   if(data.activeWorkout?.exercises?.some(e=>e.exerciseId===definition.id))return alert('End your active workout before removing this exercise.');
   const candidate=structuredClone(data);
   candidate.exerciseDefinitions=candidate.exerciseDefinitions.filter(x=>x.id!==definition.id);
   for(const routine of candidate.workoutTemplates||[])routine.exercises=routine.exercises.filter(x=>x.exerciseId!==definition.id);
   try{data=normalizeData(candidate);}catch(error){alert('Exercise could not be deleted: '+error.message);return;}
   if(workoutEditorState)workoutEditorState.exercises=workoutEditorState.exercises.filter(x=>x.exerciseId!==definition.id);
   close(true);render();exerciseLibrary();void persist();return;
  }
  if(action==='gym-select-routine'){const selected=savedWorkouts().find(r=>r.id===el.dataset.id);if(selected){const tabs=document.querySelector('.gym-routine-tabs'),left=tabs?.scrollLeft??0;workout=selected.name;render();const next=document.querySelector('.gym-routine-tabs');if(next)next.scrollLeft=left;}return;}
  if(action==='routine-manage'){routineManager();return;}
  if(action==='lifting-transfer-open'){liftingTransferHub();return;}
  if(action==='routine-share-open'){routineShareOpen();return;}
  if(action==='routine-share-select-all'||action==='routine-share-clear'){
   document.querySelectorAll('[data-routine-share-id]:not(:disabled)').forEach(input=>{input.checked=action==='routine-share-select-all';});refreshRoutineShareCount();return;
  }
  if(['routine-share-file','routine-share-download','routine-share-copy-csv','routine-share-copy-plan'].includes(action)){await routineShareAction(action);return;}
  if(action==='lift-history-import-open'){liftHistoryImportOpen();return;}
  if(action==='lift-history-copy-prompt'){await transferCopy(liftHistoryPrompt(data),'Conversion prompt copied.');return;}
  if(action==='lift-history-copy-header'){await transferCopy(LIFT_HISTORY_CSV_HEADER+'\n','CSV header copied.');return;}
  if(action==='lift-history-download-template'){transferDownload(LIFT_HISTORY_CSV_HEADER+'\r\n','everyday-lift-history-template.csv');transferStatus('Blank CSV template downloaded. Add only completed sets.');return;}
  if(action==='routine-import-open'){routineImport.open();return;}
   if(action==='routine-export-all'){downloadRoutineCSV();return;}
   if(action==='routine-export-one'){downloadRoutineCSV(el.dataset.id);return;}
  if(action==='routine-new'){routineStarterPicker();return;}
  if(action==='routine-starter'){const preset=routinePresets.find(p=>p.key===el.dataset.key);if(!preset)return;newRoutineEditor(preset.name,routinePresetExercises(preset));return;}
  if(action==='routine-exercise-settings'){routineExerciseSettings(el.dataset.routine,el.dataset.id);return;}
   if(action==='lifting-rep-preset'){
    const min=Number(el.dataset.min),max=Number(el.dataset.max);
    if(!liftingRepPresets.some(([a,b])=>a===min&&b===max))return;
    const scope=el.closest('.workout-template-row,.routine-exercise-settings-form');
    const lo=scope?.querySelector('[name=repMin]'),hi=scope?.querySelector('[name=repMax]');
    if(!lo||!hi)return;
    lo.value=String(min);hi.value=String(max);syncLiftingRepPresets(scope);return;
   }
  if(action==='routine-edit'){const w=savedWorkouts().find(w=>w.id===el.dataset.id);if(!w)return;workoutTemplateForm(w.name);return;}
  if(action==='routine-copy'){const w=savedWorkouts().find(w=>w.id===el.dataset.id);if(!w)return;newRoutineEditor(w.name+' copy',w.exercises);return;}
  if(action==='routine-delete-prompt'){const w=savedWorkouts().find(w=>w.id===el.dataset.id);if(w)routineDeletePrompt(w);return;}
  if(action==='routine-delete-confirm'){
    if(el.disabled)return;
    const index=(data.workoutTemplates||[]).findIndex(w=>w.id===el.dataset.id);
    if(index<0)return;
    const deleted=data.workoutTemplates[index];
    if(data.activeWorkout?.workoutId===deleted.id)return alert('End the active workout before deleting this routine.');
    routineDeletedStack.push({routine:structuredClone(deleted),index,wasSelected:workout===deleted.name});
    data.workoutTemplates.splice(index,1);
    if(workout===deleted.name)workout=data.workoutTemplates[0]?.name||'';
    close(true);render();routineManager();void persist();return;
  }
  if(action==='routine-undo-delete'){
    const undo=routineDeletedStack.at(-1);if(!undo)return;
    if(data.workoutTemplates.some(w=>w.id===undo.routine.id)){routineDeletedStack.pop();routineManager();return;}
    const restored=structuredClone(undo.routine);
    if(data.workoutTemplates.some(w=>w.name.trim().toLowerCase()===restored.name.trim().toLowerCase()))restored.name=nextRoutineName(restored.name);
    data.workoutTemplates.splice(Math.min(undo.index,data.workoutTemplates.length),0,restored);
    routineDeletedStack.pop();
    if(undo.wasSelected)workout=restored.name;
    render();routineManager();void persist();return;
  }
  if(action==='edit-workout'){workoutTemplateForm(workout);return;}
  if(action==='workout-move'){workoutEditorCapture();const i=Number(el.dataset.index),d=Number(el.dataset.direction),j=i+d;if(!workoutEditorState||!Number.isInteger(i)||!Number.isInteger(j)||j<0||j>=workoutEditorState.exercises.length)return;[workoutEditorState.exercises[i],workoutEditorState.exercises[j]]=[workoutEditorState.exercises[j],workoutEditorState.exercises[i]];workoutTemplateForm(null,true);return;}
  if(action==='workout-remove'){workoutEditorCapture();const i=Number(el.dataset.index);if(!workoutEditorState||!Number.isInteger(i)||i<0||i>=workoutEditorState.exercises.length)return;workoutEditorState.exercises.splice(i,1);workoutTemplateForm(null,true);return;}
  if(action==='workout-add-picker'){workoutExercisePicker();return;}
  if(action==='workout-add-exercise'){const def=data.exerciseDefinitions?.find(x=>x.id===el.dataset.id);if(!def||!workoutEditorState||workoutEditorState.exercises.some(x=>x.exerciseId===def.id))return;workoutEditorState.exercises.push({exerciseId:def.id,repMin:def.name==='Calf Extension'?10:6,repMax:def.name==='Calf Extension'?16:12,targetSets:2,restSeconds:90});workoutTemplateForm(null,true);return;}
  if(action==='buddy-launch'){if(data.activeWorkout){buddyOpen();return;}buddyRoutinePicker();return;}
  if(action==='buddy-resume-from-picker'){close(true);buddyOpen();return;}
  if(action==='buddy-start'){close(true);void refreshStorageProtection(true);buddyStart(el.dataset.workout);buddyOpen();return;}
  if(action==='buddy-bike-start'){
   const s=data.activeWorkout;if(s?.phase!=='bike')return;
   const ui=buddyBikeUiFor(s);
   if(ui.running){ui.remaining=buddyBikeSecondsLeft(ui);ui.running=false;}
   else{if(ui.remaining<=0)ui.remaining=300;ui.startedAt=Date.now();ui.running=true;ui.everStarted=true;}
   buddyBikeRefresh();return;
  }
  if(action==='buddy-bike-done'){const s=data.activeWorkout;if(!s||s.phase!=='bike')return;buddyCaptureUndo(s,'bike finished');s.phase='picker';s.bikeCompletedAt=isoNow();await buddyPersist();return;}
  if(action==='buddy-edit-completed'){
   const s=data.activeWorkout,e=s&&buddyFind(s,el.dataset.key);
   if(!e||e.status!=='done')return;
   buddyCompletedEditor={key:buddyKey(e),sets:structuredClone(e.sets),notes:buddySessionNotes(e),setup:e.setup||'',notesOpen:false,setupEditing:false,journalOpen:false};
   buddyOpen();return;
  }
   if(action==='buddy-completed-notes-toggle'){
   const edit=buddyCompletedEditor;if(!edit)return;
   buddyCompletedEditorRead();
   const opening=!edit.notesOpen;
   if(!opening){document.querySelector('#buddy-root [name=buddyCompletedNotes]')?.blur();}
   edit.notesOpen=opening;buddyOpen();
   if(opening)document.querySelector('#buddy-root [name=buddyCompletedNotes]')?.focus({preventScroll:true});
   return;
  }
  if(action==='buddy-completed-setup-toggle'){
   const edit=buddyCompletedEditor;if(!edit)return;
   buddyCompletedEditorRead();
   const opening=!edit.setupEditing;
   if(!opening)document.querySelector('#buddy-root [name=buddyCompletedSetup]')?.blur();
   edit.setupEditing=opening;buddyOpen();
   if(opening)document.querySelector('#buddy-root [name=buddyCompletedSetup]')?.focus({preventScroll:true});
   return;
  }
  if(action==='buddy-edit-completed-cancel'){buddyCompletedEditor=null;buddyOpen();return;}
  if(action==='buddy-completed-journal'){buddyCompletedEditorRead();if(buddyCompletedEditor){buddyCompletedEditor.journalOpen=true;buddyOpen();}return;}
  if(action==='buddy-completed-journal-back'){if(buddyCompletedEditor){buddyCompletedEditor.journalOpen=false;buddyOpen();}return;}
  if(action==='buddy-edit-completed-save'){
   const s=data.activeWorkout,edit=buddyCompletedEditor,e=s&&edit?s.exercises.find(x=>buddyKey(x)===edit.key&&x.status==='done'):null;
   if(!e)return;
   buddyCompletedEditorRead();
   if(edit.sets.length!==e.sets.length)return; // Do not rewrite workout shape or timing.
   e.sets=structuredClone(edit.sets);
   e.notes=edit.notes;
   e.notesEditedInSession=true;
   const setup=String(edit.setup||'').trim().slice(0,200);
   if(setup)e.setup=setup;else delete e.setup;
   const def=data.exerciseDefinitions?.find(x=>x.id===e.exerciseId);
   if(def){if(setup)def.setup=setup;else delete def.setup;}
   buddyUpsertLift(s,e); // Reuses the original session lift record ID.
   buddyCompletedEditor=null;await buddyPersist();return;
  }
  if(action==='buddy-choose'){const s=data.activeWorkout,e=s&&buddyFind(s,el.dataset.key);if(!e)return;buddyCaptureUndo(s,'start exercise',buddyKey(e));e.status='active';e.selectedAt=isoNow();if(!Number.isInteger(e.reviewSetIndex))e.draft=buddyDraft(e,e.sets.length);s.selected=el.dataset.key;s.phase='exercise';if(!Array.isArray(s.performedOrder))s.performedOrder=[];if(!s.performedOrder.includes(buddyKey(e)))s.performedOrder.push(buddyKey(e));await buddyPersist();return;}
  if(action==='buddy-setup-toggle'||action==='buddy-setup-save'||action==='buddy-journal-toggle'||action==='buddy-toggle-history'){
   buddyReadEditor();buddyReadNotes();
   const s=data.activeWorkout,e=s&&s.selected?buddyFind(s,s.selected):null;
   if(!e||e.activeSetStartedAt)return;
   if(action==='buddy-setup-toggle'){
     if(e.setupEditing){
       // Closing the editor without Save means cancel the incomplete change.
       delete e.setupDraft;e.setupEditing=false;
     }else{
       e.setupDraft=e.setup||'';e.setupEditing=true;
     }
     // Draw and focus within this same user tap: awaiting cloud/device save
     // first prevents iOS from opening the software keyboard reliably.
     buddyOpen();
     if(e.setupEditing){
       const field=document.querySelector('#buddy-root [name=buddySetup]');
       field?.focus({preventScroll:true});
       field?.select();
     }
     await persist();return;
   }
   if(action==='buddy-setup-save'){
     buddyReadSetupDraft();
     const setup=String(e.setupDraft??e.setup??'').trim().slice(0,200);
     const def=data.exerciseDefinitions?.find(x=>x.id===e.exerciseId);
     if(setup){e.setup=setup;if(def)def.setup=setup;}else{delete e.setup;if(def)delete def.setup;}
     e.setupEditing=false;delete e.setupDraft;
   }else if(action==='buddy-journal-toggle')e.journalOpen=!e.journalOpen;
   else e.showRecent=!e.showRecent;
   await buddyPersist();return;
 }
  if(action==='buddy-add-second-set'){
   buddyReadEditor();buddyReadNotes();
   const s=data.activeWorkout,e=s&&s.selected?buddyFind(s,s.selected):null;
   if(!e||e.status!=='active'||e.activeSetStartedAt||e.sets.length!==1||buddyTargetSets(e)!==1||!Number.isInteger(e.reviewSetIndex))return;
   // Session-only progression: existing routine defaults/history are untouched.
   // Reuse the normal next-set Undo semantics, including restoring targetSets=1.
   buddyCaptureUndo(s,'start next set');
   e.targetSets=2;delete e.reviewSetIndex;
   e.draft=buddyDraft(e,e.sets.length);e.activeSetStartedAt=isoNow();e.restStartedAt=null;e.status='active';
   await buddyPersist();return;
  }
  if(action==='buddy-previous-set-toggle'){
   buddyReadEditor();buddyReadNotes();
   const s=data.activeWorkout,e=s&&s.selected?buddyFind(s,s.selected):null,i=Number(el.dataset.index);
   const lastEditable=Number.isInteger(e?.reviewSetIndex)?e.reviewSetIndex:e?.sets?.length;
   if(!e||e.activeSetStartedAt||!Number.isInteger(i)||i<0||i>=lastEditable)return;
   e.editPreviousSetIndex=e.editPreviousSetIndex===i?null:i;
   await buddyPersist();return;
  }
   if(action==='buddy-review-next'){buddyReadEditor();buddyReadNotes();const s=data.activeWorkout,e=s&&s.selected?buddyFind(s,s.selected):null;if(!e||!Number.isInteger(e.reviewSetIndex))return;const finished=e.sets.length>=buddyTargetSets(e);buddyCaptureUndo(s,finished?'finish exercise':'start next set');delete e.reviewSetIndex;if(finished){buddyCompleteExercise(s,e);}else{e.draft=e.draft||buddyDraft(e,e.sets.length);e.activeSetStartedAt=isoNow();e.restStartedAt=null;e.status='active';}await buddyPersist();return;}
  if(action==='buddy-adjust'){const root=el.closest('.buddy-set-editor');if(!root)return;const field=el.dataset.field==='weight'?'buddyWeight':'buddyReps',input=root.querySelector('[name='+field+']');if(!input)return;const delta=Number(el.dataset.delta)||0,current=Number(input.value)||0,next=el.dataset.field==='weight'?Math.max(0,Math.round((current+delta)*10)/10):Math.max(1,Math.round(current+delta));input.value=next;if(el.closest('.routine-history-editor'))routineHistoryCaptureDraft();else if(!el.closest('.buddy-completed-editor')){buddyReadEditor();persist();}return;}
  if(action==='buddy-effort'){const root=el.closest('.buddy-completed-edit-set,.buddy-previous-edit-panel,.buddy-current-set-editor,.buddy-next-set-editor,.routine-history-editor,.buddy-exercise-view'),input=root?.querySelector('[name=buddyDifficulty]');if(!input)return;input.value=el.dataset.value;root.querySelectorAll('.buddy-effort').forEach(btn=>{const selected=btn===el;btn.classList.toggle('selected',selected);btn.setAttribute('aria-pressed',selected?'true':'false');});if(root.matches('.routine-history-editor'))routineHistoryCaptureDraft();else if(!root.closest('.buddy-completed-editor')){buddyReadEditor();persist();}return;}
  if(action==='buddy-notes-toggle'){
   buddyReadNotes();
   const s=data.activeWorkout,e=s&&s.selected?buddyFind(s,s.selected):null;
   if(!e)return;
   const opening=!e.notesOpen;
   if(!opening){
     // End native iOS editing before replacing the editor's DOM. WebKit may
     // otherwise retain the keyboard's zoom/visual-viewport offset.
     const noteField=document.querySelector('#buddy-root [name=buddyNotes]');
     if(noteField===document.activeElement)noteField.blur();
   }
   e.notesOpen=opening;
   if(opening){
     // Keep a keyboard-opening focus in the direct click stack on iPhone.
     buddyOpen();
     document.querySelector('#buddy-root [name=buddyNotes]')?.focus({preventScroll:true});
     await persist();
   }else{
     await buddyPersist();
     requestAnimationFrame(()=>{buddySyncInputViewport();buddyRestoreTouchOrigin();});
   }
   return;
 }
  if(action==='buddy-undo'){buddyReadEditor();buddyReadNotes();const s=data.activeWorkout;if(!canUndoBuddyTransition(s))return;buddyMuscleView=null;buddyMuscleGroupView=null;buddyCompletedEditor=null;buddyUndo(s);await buddyPersist();return;}
  if(action==='buddy-picker'){buddyReadEditor();buddyReadNotes();const s=data.activeWorkout;if(s){/* Opening Exercises is navigation, never an Undo step. */s.phase='picker';s.selected=null;}await buddyPersist();return;}
  if(action==='buddy-back-picker'){const s=data.activeWorkout;if(s){s.phase='picker';delete s.completedAt;/* Preserve reversible workout transitions. */}await buddyPersist();return;}
  if(action==='buddy-a'){buddyReadEditor();buddyReadNotes();const s=data.activeWorkout,e=s&&s.selected?buddyFind(s,s.selected):null;if(!e||Number.isInteger(e.reviewSetIndex))return;const i=e.sets.length,d=e.draft||buddyDraft(e,i);buddyCaptureUndo(s,e.activeSetStartedAt?`finish set ${i+1}`:`start set ${i+1}`);if(!e.activeSetStartedAt){e.draft=d;e.activeSetStartedAt=isoNow();e.restStartedAt=null;e.status='active';await buddyPersist();return;}const finishedAt=isoNow();e.sets.push({weight:d.weight,reps:d.reps,...(d.difficulty?{difficulty:d.difficulty}:{}),startedAt:e.activeSetStartedAt,finishedAt,durationSeconds:buddySeconds(e.activeSetStartedAt,finishedAt)});delete e.activeSetStartedAt;delete e.draft;e.reviewSetIndex=e.sets.length-1;e.restStartedAt=finishedAt;e.restSeconds=Number.isInteger(e.restSeconds)?e.restSeconds:90;await buddyPersist();return;}
  if(action==='buddy-confirm-finish'){const s=data.activeWorkout;if(!s)return;s.completedAt=s.completedAt||isoNow();data.workoutHistory.push(buddyArchiveSession(s));data.activeWorkout=null;buddyClose();page='gym';render();void persist();return;}

  if(action==='food-progress-period'){foodProgressPeriod=el.dataset.period||'week';foodProgressOffset=0;render();return;}
  if(action==='food-progress-nav'){foodProgressOffset=Math.min(0,foodProgressOffset+Number(el.dataset.delta||0));render();return;}
  if(action==='food-progress-current'){foodProgressOffset=0;render();return;}
  if(action==='weight-adjust'){
   const form=el.closest('form.weight-checkin-form'),field=form?.elements.namedItem(el.dataset.field);
   if(!field)return;
   const kind=el.dataset.field==='bodyFatValue'?'bodyFat':'weight';
   const next=stepCheckInValue(field.value,Number(el.dataset.step),kind);
   if(next===null)return;
   field.value=next;field.dispatchEvent(new window.Event('input',{bubbles:true}));return;
  }
  if(action==='weight-all'){weightHistoryAll();return;}
  if(action==='bodyfat-all'){bodyFatHistoryAll();return;}
  if(action==='weight'){weightForm();return;}
  if(action==='body-fat'){bodyFatForm();return;}
  if(action==='later'){markWeightPromptSeen(currentTrackingDate());close(true);return;}
  if(action==='edit-measurement'){measurementEditForm(el.dataset.date);return;}
  if(action==='edit-weight'){const entry=data.weights.find(x=>x.id===el.dataset.id);if(entry)measurementEditForm(entry.date);return;}
  if(action==='edit-body-fat'){const entry=(data.bodyFat||[]).find(x=>x.id===el.dataset.id);if(entry)measurementEditForm(entry.date);return;}
  if(action==='delete-measurement'){
   if(!confirm('Delete all saved weight and body-fat readings on '+el.dataset.date+'? This cannot be undone.'))return;
   data.weights=data.weights.filter(x=>x.date!==el.dataset.date);
   data.bodyFat=(data.bodyFat||[]).filter(x=>x.date!==el.dataset.date);
   close(true);render();void persist();return;
  }
  if(action==='food-log'){foodLog();return;}
  if(action==='food-log-today'){chosenDate=currentTrackingDate();render();foodLog();return;}
  if(action==='food-library'){foodLibrary();return;}
  if(action==='food-plan-open'){foodPlanItems=[];foodPlanSearch='';foodPlan();return;}
  if(action==='food-plan-add'){
   const f=data.foods.find(food=>food.id===el.dataset.id);if(!f)return;
   const existing=foodPlanItems.find(item=>item.id===f.id);
   if(existing)existing.q=Math.min(20,existing.q+1);else foodPlanItems.push({id:f.id,q:1});
   foodPlan();return;
  }
  if(action==='food-plan-step'){
   const item=foodPlanItems.find(x=>x.id===el.dataset.id);if(!item)return;
   item.q=Math.round((item.q+Number(el.dataset.delta))*100)/100;
   if(item.q<0.25)foodPlanItems=foodPlanItems.filter(x=>x!==item);
   else item.q=Math.min(20,item.q);
   foodPlan();return;
  }
  if(action==='food-plan-remove'){foodPlanItems=foodPlanItems.filter(x=>x.id!==el.dataset.id);foodPlan();return;}
  if(action==='food-plan-suggest'){foodSuggestions({fromPlan:true});return;}
  if(action==='food-plan-log'){
   if(!foodPlanItems.length)return;
   const candidate=structuredClone(data),date=chosenDate===currentTrackingDate()?localDate():chosenDate;
   for(const item of foodPlanItems){
    const food=candidate.foods.find(f=>f.id===item.id);
    if(!food||!Number.isFinite(item.q)||item.q<=0)continue;
    commitFoodDraft(candidate,{record:{name:food.name,calories:food.calories,protein:food.protein,quantity:item.q,date},cardId:food.id,saveAsFood:false});
   }
   data=candidate;foodPlanItems=[];foodPlanSearch='';close(true);page='food';render();void persist();return;
  }
  if(action==='food-suggest'){foodSuggestions();return;}
  if(action==='food-suggest-anchor'){if(!foodSuggestionState)return;foodSuggestions({...foodSuggestionState,anchorId:el.dataset.id||''});return;}
  if(action==='food-suggest-more'){const s=foodSuggestionState?.suggestions?.[Number(el.dataset.index)];if(!s)return;foodSuggestions({...foodSuggestionState,preferIds:[...(foodSuggestionState.preferIds||[]),...s.items.map(x=>x.food.id)]});return;}
  if(action==='food-suggest-skip'){const s=foodSuggestionState?.suggestions?.[Number(el.dataset.index)];if(!s)return;foodSuggestions({...foodSuggestionState,hiddenShapes:[...(foodSuggestionState.hiddenShapes||[]),suggestionShape(s)]});return;}
  if(action==='food-suggest-avoid'){foodSuggestionAvoidPicker(Number(el.dataset.index));return;}
  if(action==='food-suggest-exclude'){if(!foodSuggestionState)return;foodSuggestions({...foodSuggestionState,excludedIds:[...(foodSuggestionState.excludedIds||[]),el.dataset.id]});return;}
  if(action==='food-suggest-restore'){if(!foodSuggestionState)return;foodSuggestions({...foodSuggestionState,excludedIds:(foodSuggestionState.excludedIds||[]).filter(id=>id!==el.dataset.id)});return;}
  if(action==='food-suggest-unprefer'){if(!foodSuggestionState)return;foodSuggestions({...foodSuggestionState,preferIds:(foodSuggestionState.preferIds||[]).filter(id=>id!==el.dataset.id)});return;}
  if(action==='apply-food-suggestion'){
    const suggestion=foodSuggestionState?.suggestions?.[Number(el.dataset.index)];if(!suggestion)return;
    if(foodSuggestionState?.fromPlan){
     for(const row of suggestion.items){const existing=foodPlanItems.find(x=>x.id===row.food.id);if(existing)existing.q=Math.min(20,existing.q+row.q);else foodPlanItems.push({id:row.food.id,q:row.q});}
     foodSuggestionState=null;foodPlan();return;
    }
    const date=chosenDate===currentTrackingDate()?localDate():chosenDate,timeSlot=chosenDate===currentTrackingDate()?currentFoodSlot():null;
    foodBatch=suggestion.items.map(item=>({record:{name:item.food.name,calories:item.food.calories,protein:item.food.protein,quantity:item.q,date},cardId:item.food.id,saveAsFood:false,inheritTime:true}));
    foodSuggestionState=null;foodForm(null,null,{keepBatch:true,date,timeSlot});return;
  }
  if(action==='new-food-def'){foodDefinitionForm(null,'library');return;}
  if(action==='edit-food-def'){foodDefinitionForm(data.foods.find(x=>x.id===el.dataset.id),'library');return;}
  if(action==='delete-food-def'){const origin=el.dataset.origin||'library';data.foods=data.foods.filter(x=>x.id!==el.dataset.id);close(true);if(origin==='library')foodLibrary();else render();void persist();return;}
  if(action==='time-step'||action==='time-clear'||action==='time-now'){
    const input=el.closest('[data-time-stepper]')?.querySelector('[data-time-value]');
    if(!input)return;
    const isMinutes=input.closest('[data-time-stepper]').dataset.timeUnit==='minutes';
    const step=isMinutes?30:1,max=isMinutes?1440:48;
    let next;
    if(action==='time-clear'){if(isMinutes)return;next='';}
    else if(action==='time-now'){if(isMinutes)return;next=String(currentFoodSlot());}
    else{
      const current=input.value===''?(isMinutes?data.settings.dayResetMinutes??360:currentFoodSlot()):Number(input.value),delta=Number(el.dataset.delta);
      if(isMinutes)next=String((current+delta*step+max)%max);
      else{
        const dateField=input.closest('[data-food-batch-item]')?.querySelector('[data-food-batch-field="date"]')||input.form?.elements.date,date=dateField?.value;
        if(date){const stepped=stepFoodDateTime(date,current,delta);next=String(stepped.t);
          if(dateField)dateField.value=stepped.date;
          }
        else next=String((current+delta+max)%max);
      }
    }
    input.value=next;syncTimeControl(input);
    if(action==='time-now'){
      const dateField=input.closest('[data-food-batch-item]')?.querySelector('[data-food-batch-field="date"]')||input.form?.elements.date;
      if(dateField)dateField.value=localDate();
    }
    if(input.closest('[data-food-batch-item]'))syncFoodBatchRow(input.closest('[data-food-batch-item]'),input);
    else if(input.name==='foodTime')syncFoodBatchSharedTime(input.form);
    /* Clipboard CSV generated only on Copy. */
    
    return;
  }
  if(action==='food-quantity'||action==='food-quantity-step'){const form=el.closest('form[data-form="food"]');if(!form)return;const hidden=form.elements.quantity,old=Number(hidden.value)||1,value=action==='food-quantity'?Number(el.dataset.amount):Math.max(.25,Math.round((old+Number(el.dataset.delta))*100)/100);if(!Number.isFinite(value)||value<=0)return;hidden.value=String(value);form.querySelector('[data-food-quantity-display]').textContent=fmt(value);syncFoodServingPresets(form.querySelector(':scope > .food-quantity-field'));return;}
  if(action==='food-batch-quantity'||action==='food-batch-quantity-step'){
    const row=el.closest('[data-food-batch-item]');if(!row)return;
    const hidden=row.querySelector('[data-food-batch-field="quantity"]'),old=Number(hidden.value)||1,value=action==='food-batch-quantity'?Number(el.dataset.amount):Math.max(.25,Math.round((old+Number(el.dataset.delta))*100)/100);
    if(!Number.isFinite(value)||value<=0)return;
    hidden.value=String(value);row.querySelector('[data-food-batch-quantity-display]').textContent=fmt(value);
    syncFoodServingPresets(row.querySelector('.food-quantity-field'));syncFoodBatchRow(row,hidden);return;
  }
  if(action==='food-scan-barcode'||action==='food-scan-label'){
    const form=el.closest('form[data-form="food"],form[data-form="food-definition"]');
    if(!form)return;
    scanTarget=form;foodScanner.open(action==='food-scan-barcode'?'barcode':'label');
    return;
  }
  if(action==='reference-food-open'||action==='reference-food-select'||action==='reference-food-apply'){
    const form=el.closest('form[data-form="food"]');if(!form)return;
    if(action==='reference-food-open'){void openReferenceSearch(form);return;}
    if(action==='reference-food-select'){selectReferenceFood(form,el.dataset.id);return;}
    try{
      const result=applyReferenceFood(form);if(!result)return;
      const fields=form.elements;fields.cardId.value='';fields.name.value=result.name;
      fields.calories.value=String(result.calories);fields.protein.value=String(result.protein);fields.quantity.value='1';
      if(fields.saveAsFood)fields.saveAsFood.checked=false;
      const matches=form.querySelector('.food-matches');if(matches)matches.innerHTML='';
      const scanNote=form.querySelector('[data-food-scan-note]');if(scanNote)scanNote.hidden=true;
      form.querySelector('[data-food-quantity-display]').textContent='1';
      syncFoodServingPresets(form.querySelector(':scope > .food-quantity-field'));
      updateFoodSaveOption(form);
    }catch(error){foodFormError(form,error.message);}
    return;
  }
  if(action==='food-csv-copy'||action==='food-csv-paste'){
    const form=el.closest('form[data-form="food"]'),status=form?.querySelector('[data-food-csv-status]');
    if(!form)return;
    const notify=(message,failed=false)=>{
     if(!status?.isConnected)return;
     status.hidden=false;status.textContent=message;status.classList.toggle('error',failed);
    };
    const clipboard=navigator.clipboard;
    if(!clipboard){
     notify('Clipboard unavailable in this browser. Open Everyday over HTTPS in Safari or the installed PWA.',true);return;
    }
    try{
     if(action==='food-csv-copy'){
      if(typeof clipboard.writeText!=='function')throw Error('Clipboard copying is unavailable.');
      await clipboard.writeText(foodFormCSV(form));
      notify('CSV copied to clipboard.');
     }else{
      if(typeof clipboard.readText!=='function')throw Error('Clipboard pasting is unavailable.');
      // Clipboard read starts synchronously within the user tap.
      const raw=await clipboard.readText();
      if(!raw.trim())throw Error('Clipboard is empty. Copy a foodLog CSV row first.');
      const count=pasteFoodFormCSV(form,raw);
      notify(count>1||foodBatch.length?count+' food'+(count===1?'':'s')+' added to the unsaved list. Expand any food to edit.':'CSV pasted. Review the details, then save.');
     }
    }catch(error){
     notify(error?.name==='NotAllowedError'?
      'Clipboard permission denied. Allow Paste when iOS prompts, then try again.':
      (error?.message||'Could not access the clipboard.'),true);
    }
    return;
  }
  if(action==='food-add-another'){
    const form=el.closest('form[data-form="food"]');if(!form||form.elements.entryId.value)return;
    const draft=foodDraftFromForm(form);if(!draft)return;
    foodBatch.push(draft);foodForm(null,null,{keepBatch:true,date:draft.record.date,timeSlot:draft.record.t??null});return;
  }
  if(action==='food-batch-remove'){
    const i=Number(el.dataset.index);if(!Number.isInteger(i)||i<0||i>=foodBatch.length)return;
    foodBatch.splice(i,1);refreshFoodBatchView();return;
  }
  if(action==='home-log-food'){chosenDate=demoMode?DEMO_LAST_DATE:currentTrackingDate();foodForm();return;}
  if(action==='new-food'){foodForm();return;}
  if(action==='food-relog'){
   const previous=data.foodEntries.find(e=>e.id===el.dataset.id);if(!previous)return;
   if(previous.preparedBatchId){cooking.openPortionForBatch(previous.preparedBatchId);return;}
   foodForm(null,null,{seed:previous,date:chosenDate===currentTrackingDate()?localDate():chosenDate,
    timeSlot:chosenDate===currentTrackingDate()?currentFoodSlot():null});
   return;
  }
  if(action==='choose-food-match'){const form=el.closest('form[data-form="food"]'),food=data.foods.find(x=>x.id===el.dataset.id);if(!form||!food)return;const refNote=form.querySelector('[data-reference-note]');if(refNote)refNote.hidden=true;form.elements.cardId.value=food.id;form.elements.name.value=food.name;form.elements.calories.value=food.calories;form.elements.protein.value=food.protein;const saveOption=form.elements.saveAsFood?.closest('.save-new-food-option');if(saveOption)saveOption.hidden=true;form.querySelector('.food-matches').innerHTML='<div class="food-match-selected"><span><strong>'+esc(food.name)+'</strong><small>Using saved food · '+fmt(food.calories)+' cal · '+fmt(food.protein)+'g protein</small></span><button type="button" class="text-btn" data-action="clear-food-match">Change</button></div>';updateFoodSaveOption(form);return;}
  if(action==='clear-food-match'){const form=el.closest('form[data-form="food"]');form.elements.cardId.value='';const saveOption=form.elements.saveAsFood?.closest('.save-new-food-option');if(saveOption){saveOption.hidden=false;form.elements.saveAsFood.checked=true;}renderFoodMatches(form);updateFoodSaveOption(form);form.elements.name.focus();return;}
  if(action==='edit-card'){foodDefinitionForm(data.foods.find(x=>x.id===el.dataset.id),'food');return;}
  if(action==='toggle-favorite'){const f=data.foods.find(x=>x.id===el.dataset.id);if(!f)return;f.pinned=!f.pinned;render();void persist();return;}
  if(action==='undo-food-add'){clearTimeout(foodUndoTimer);clearTimeout(foodUndoExitTimer);data.foodEntries=data.foodEntries.filter(x=>x.id!==el.dataset.id);document.querySelector('#overlay').innerHTML='';render();void persist();return;}
  if(action==='edit-entry'){const entry=data.foodEntries.find(x=>x.id===el.dataset.id);if(entry?.preparedBatchId)cooking.openLoggedPortion(entry);else if(entry)foodForm(entry);return;}
  if(action==='add-saved'){const f=data.foods.find(x=>x.id===el.dataset.id);if(f){if(page==='home')chosenDate=demoMode?DEMO_LAST_DATE:currentTrackingDate();foodForm(null,f,{returnPage:page});}return;}
  if(action==='custom-lift'){liftForm();return;}
  if(action==='choose-exercise-match'){const form=el.closest('form[data-form="lift"]'),name=el.dataset.name,equipment=el.dataset.equipment;if(!form||!name)return;form.elements.exercise.value=name;form.elements.equipment.value=equipment;form.querySelector('.exercise-matches').innerHTML='<div class="food-match-selected"><span><strong>'+esc(name)+'</strong><small>'+equipmentLabel(equipment)+' · Using canonical exercise</small></span><button type="button" class="text-btn" data-action="clear-exercise-match">Change</button></div>';return;}
  if(action==='clear-exercise-match'){const form=el.closest('form[data-form="lift"]');renderExerciseMatches(form);form.elements.exercise.focus();return;}
  if(action==='new-lift'){liftForm(null,el.dataset.name,el.dataset.equipment);return;}
  if(action==='edit-lift'){liftForm(data.lifts.find(x=>x.id===el.dataset.id));return;}
  if(action==='add-set'){const wrap=document.querySelector('#sets'),last=wrap.lastElementChild;wrap.insertAdjacentHTML('beforeend',setRow(wrap.children.length,{weight:last?.querySelector('[name=weight]')?.value||0,reps:last?.querySelector('[name=reps]')?.value||8,difficulty:last?.querySelector('[name=difficulty]')?.value||''}));const row=wrap.lastElementChild;requestAnimationFrame(()=>row.querySelector('[name=weight]')?.focus());return;}
  if(action==='remove-set'){const wrap=document.querySelector('#sets');if(wrap.children.length>1){el.closest('.set-row').remove();[...wrap.children].forEach((r,i)=>r.firstElementChild.textContent=i+1);}return;}
  if(action.startsWith('delete-')) {if(!confirm('Delete this item?'))return;const key={'delete-entry':'foodEntries','delete-card':'foods','delete-lift':'lifts','delete-weight':'weights','delete-body-fat':'bodyFat'}[action];data[key]=data[key].filter(x=>x.id!==el.dataset.id);close(true);render();void persist();return;}
  if(action==='finance-bofa-import'){financeBankModal();return;}
   if(action==='finance-export-enrichment'){financeExportEnrichment();return;}
   if(action==='finance-enrichment-paste'){financeEnrichmentPaste();return;}
   if(action==='finance-edit'){financeEditForm(data.transactions.find(tx=>tx.id===el.dataset.id));return;}
   if(action==='finance-paste-csv'){financeCsvPaste();return;}
   if(action==='finance-csv-example'){financeCsvExample();return;}
   if(action==='finance-delete'){
     const record=data.transactions.find(tx=>tx.id===el.dataset.id);
     if(!record||!confirm('Delete this transaction?'))return;
     const candidate=structuredClone(data);candidate.transactions=candidate.transactions.filter(tx=>tx.id!==record.id);
     data=candidate;financeNotice='Transaction removed.';close(true);render();void persist();return;
   }
   if(action==='finance-reset-prompt'){financeResetPrompt();return;}
   if(action==='finance-reset-confirm'){await financeResetConfirm();return;}
   if(action==='import-data'){importHub();return;}
  if(action==='import-csv'){importModal('csv','file');return;}
  if(action==='paste-csv'){importModal('csv','paste');return;}
  if(action==='restore'){importModal('json','file');return;}
  if(action==='paste-json'){importModal('json','paste');return;}
  if(action==='export-month'){
   const month=document.querySelector('[data-month-export]')?.value;
   if(month)try{downloadMonthBackup(month);}catch(error){alert(error.message);}
   return;
  }
  if(action==='section-export'){
   if(ACCOUNT_SECTIONS.includes(el.dataset.section)){
    const exported=downloadSectionBackup(el.dataset.section);
    if(el.dataset.section==='finances'){
     financeExportSignature=JSON.stringify(exported.data);
     financeExportOwner=financeArchiveOwner();
     financeResetNotice='Finance JSON download initiated; confirm the file is saved before deleting.';
     if(page==='settings')render();
    }
   }return;
  }
  if(action==='section-import-open'){sectionImportModal();return;}
  if(action==='export'){downloadJsonBackup(offlineWorkspace?offlineOutputName():`everyday-backup-${localDate()}.json`,Boolean(offlineWorkspace));return;}
  if(action==='import-more'){expandImportGroup(el);return;}
  if(action==='choose-import'){importModal(el.dataset.kind,el.dataset.source||'file');return;}
  if(action==='commit-import'){await commitImport();return;}
});
app.addEventListener('submit',async event=>{
  const form=event.target;if(!form.dataset.form)return;event.preventDefault();
  // A cached food preview is read-only until the account has finished loading.
  // Enter-key form submissions must obey the same protection as Save.
  if((!authChecked&&!demoMode&&!offlineWorkspace)||(form.dataset.form==='food'&&!canCommitFoodEntry())){
    if(form.dataset.form==='food'){
      updatePendingFoodForm();
      const status=form.querySelector('[data-food-save-status]');
      if(status){status.hidden=false;status.dataset.state='account-pending';status.textContent=!authChecked?
        'Still confirming your account. This food has not been logged. Tap Save after loading finishes.':
        'This food has not been logged because your account is still loading. Check the sync warning, then try Save again.';}
    }
    return;
  }
  // Ordinary food, workout and finance logs remain usable when iOS suspends an
  // in-flight cloud request. persist() journals them to device recovery first.
  // Full-file imports still require a stable cloud revision for safe previewing.
  const stableCloudForms=new Set(['finance-bank-import','import','section-import','routine-import']);
  if(importSaving||(!offlineWorkspace&&account&&stableCloudForms.has(form.dataset.form)&&
      (cloudBusy||cloudPending||!session?.ready||cloudRecoveryConflict))){
    let status=form.querySelector('[data-save-blocked]');
    if(!status){status=document.createElement('p');status.className='finance-error';status.setAttribute('role','alert');status.dataset.saveBlocked='';form.prepend(status);}
    status.textContent=importSaving?'Finish the current import first.':
      'Bank and backup imports need a fully synchronized account. Resolve the cloud save warning or retry syncing before importing. Ordinary logging remains available and is saved on this device.';
    return;
  }
  const v=Object.fromEntries(new FormData(form));
  if(form.dataset.form==='routine-import'){await routineImport.onSubmit(form);return;}
  if(form.dataset.form==='section-import'){
   const files=[...(form.querySelector('[name=files]')?.files||[])],preview=form.parentElement.querySelector('#preview');
   if(!files.length)return;
   pendingImport=null;const token=++importReadToken;
   if(preview)preview.textContent='Validating the selected section files…';
   try{
    if(files.length>3)throw Error('Select at most three section files.');
    const parsed=[],seen=new Set();
    for(const file of files){
     if(file.size>5_000_000)throw Error('A section JSON file exceeds 5 MB.');
     const raw=await file.text();
     if(new TextEncoder().encode(raw).length>5_000_000)throw Error('A section JSON file exceeds 5 MB.');
     const value=JSON.parse(raw);
     if(!ACCOUNT_SECTIONS.includes(value?.section)||seen.has(value.section))
      throw Error('Use one unique Nutrition, Lifting or Finances section per file.');
     seen.add(value.section);parsed.push(value);
    }
    if(token!==importReadToken||!form.isConnected)return;
    const ordered=[...parsed].sort((a,b)=>ACCOUNT_SECTIONS.indexOf(a.section)-ACCOUNT_SECTIONS.indexOf(b.section));
    let candidate=structuredClone(data);
    const incomingNutrition=ordered.find(file=>file.section==='nutrition');
    const hasLifting=ordered.some(file=>file.section==='lifting');
    if(incomingNutrition&&hasLifting&&incomingNutrition.data?.settings?.unit!==candidate.settings.unit){
     // The matching Lifting file replaces the old lifting records; do not interpret
     // existing saved sets under the incoming Nutrition weight unit during staging.
     candidate.lifts=[];candidate.workoutHistory=[];candidate.activeWorkout=null;
    }
    const changed=[];
    for(const file of ordered){
     candidate=applySection(candidate,file);
     const section=file.section;
     const summary=SECTION_KEYS[section].map(key=>{
      const value=file.data[key];
      return key+': '+(Array.isArray(value)?value.length+' records':key==='activeWorkout'?(value?'active':'none'):'included');
     }).join(' · ');
     changed.push({key:section,label:section[0].toUpperCase()+section.slice(1)+' JSON',from:0,to:1,
      detail:'Replaces only this section. '+summary});
    }
    if(!offlineWorkspace&&account)encodeState(candidate);
    const plan={kind:'sections',base:JSON.stringify(data),candidate,groups:[],errors:[],warnings:[
     'Selected sections REPLACE their existing contents. Unselected sections are preserved. Save a full JSON backup before confirming.'
    ],duplicates:0,replaced:0,removed:0,added:0,unchanged:0,changeCount:changed.length,settingChanges:[],
     otherChanges:changed,promptChanged:false,filename:files.map(x=>x.name).join(', '),source:'sections'};
    pendingImport=plan;showImportReview(plan);
   }catch(error){if(token===importReadToken&&form.isConnected&&preview){preview.textContent=error.message;preview.setAttribute('role','alert');}}
   return;
  }
  if(form.dataset.form==='bank-match-confirm'){
   if(pendingImport?.kind!=='bank')return;
   try{bankChoose(pendingImport,data,v.bankId,'match',v.receiptId,v.adjustmentCategory,v.adjustmentNote);
    showImportReview(pendingImport);}catch(error){alert(error.message);}return;
  }
  if(form.dataset.form==='money-paycheck-received'){
   try{const plan=structuredClone(data.budgetPlan),rule=plan.schedules.find(x=>x.id===v.ruleId);
    if(!rule||rule.kind!=='income')throw Error('Paycheck schedule no longer exists.');
    plan.paycheckAmounts[rule.id+'|'+v.date]=parseFinanceAmount(v.actualAmount);
    rule.occurrences[v.date]='paid';
    await budgetCommit(plan);close(true);render();}catch(error){alert(error.message);}return;
  }
  if(form.dataset.form==='money-scenario'){
   try{const view=paycheckWindows(data.budgetPlan,data.transactions,localDate(),moneyWeeks);
    const period=moneyWeeks===2?combinePaycheckPeriods(view.periods):view.periods[0];
    if(!period)throw Error('Set up a payday first.');
    const amount=parseFinanceAmount(v.amount),after=paycheckWhatIf(period,amount);
    modal('What-if purchase','<p class="body-copy">Spend '+budgetMoney(amount)+' now → '+budgetMoney(after)+
     ' left from this check.</p><p class="hint">'+(period.received?'Based on recorded check and spending.':
     'Provisional: this check is not marked received.')+
     ' Not a live bank balance. No purchase saved.</p>'+button('Close','close','outline'));
   }catch(error){alert(error.message);}return;
  }
  if(form.dataset.form==='finance-bank-import'){
    const file=form.querySelector('[name=file]')?.files?.[0],preview=form.parentElement.querySelector('#preview');
    if(!file)return;
    pendingImport=null;const token=++importReadToken;
    if(preview)preview.textContent='Reading Bank of America CSV…';
    try{
      if(file.size>5_000_000)throw Error('The bank file must be under 5 MB.');
      const text=await file.text();if(new TextEncoder().encode(text).length>5_000_000)throw Error('Bank CSV is too large.');
      if(token!==importReadToken||!form.isConnected)return;
      const statementLabel=String(v.statementLabel||'').trim()||inferBofaStatementLabel(text);
      if(!statementLabel)throw Error('Cannot infer a statement date range from this CSV. Enter a statement/batch label manually.');
      const labelField=form.elements.statementLabel;
      if(!labelField.value.trim()){labelField.value=statementLabel;labelField.dataset.autoLabel=statementLabel;}
      const plan=prepareBankImport(text,data,{accountLabel:v.accountLabel,statementLabel});
      plan.filename=file.name||'Bank of America CSV';plan.source='bank';
      if(!offlineWorkspace&&account&&plan.candidate){try{encodeState(plan.candidate);}catch(e){plan.errors.push(e.message);plan.candidate=null;}}
      pendingImport=plan;showImportReview(plan);
    }catch(error){if(token===importReadToken&&form.isConnected&&preview){preview.textContent=error.message;preview.setAttribute('role','alert');}}
    return;
  }
  if(form.dataset.form==='budget-balance'){
    try{const plan=structuredClone(data.budgetPlan);plan.balanceCents=budgetDollar(v.balance);
     plan.balanceAsOf=v.balanceAsOf;await budgetCommit(plan);budgetFeedback='';close(true);render();}
    catch(error){alert(error.message);}return;
   }
   if(form.dataset.form==='budget-limit'){
    try{const plan=structuredClone(data.budgetPlan);
     plan.categoryLimits=plan.categoryLimits.filter(x=>x.category!==v.previousCategory&&x.category!==v.category);
     plan.categoryLimits.push({category:v.category,amountCents:parseFinanceAmount(v.budgetAmount)});
     await budgetCommit(plan);budgetFeedback='';close(true);render();}
    catch(error){alert(error.message);}return;
   }
   if(form.dataset.form==='budget-schedule'){
    try{const plan=structuredClone(data.budgetPlan);
     const existing=plan.schedules.find(x=>x.id===v.budgetId);
     const row={id:existing?.id||id(),name:String(v.budgetName||'').trim(),kind:v.budgetKind,
      amountCents:parseFinanceAmount(v.budgetAmount),frequency:v.budgetFrequency,startDate:v.budgetStartDate,
      ...(v.budgetEndDate?{endDate:v.budgetEndDate}:{}),
      occurrences:existing?.occurrences||{}};
     plan.schedules=existing?plan.schedules.map(x=>x.id===existing.id?row:x):[...plan.schedules,row];
     await budgetCommit(plan);budgetFeedback='';close(true);render();}
    catch(error){alert(error.message);}return;
   }
   if(form.dataset.form==='budget-scenario'){
    try{
     const current=budgetForecast(data.budgetPlan,localDate(),35);
     if(!current.configured||current.stale||!data.budgetPlan.schedules.length)throw Error('Update today’s balance and enter scheduled bills before forecasting.');
     const planned=parseFinanceAmount(v.scenarioAmount),next=forecastPurchase(data.budgetPlan,localDate(),35,planned);
     modal('Planned purchase','<p class="body-copy">If you spent '+formatFinanceAmount(planned)+' now, your lowest projected cash balance would be <strong>'+
      budgetMoney(next.minimumCents)+'</strong>, and the 35-day end balance would be <strong>'+budgetMoney(next.endCents)+'</strong>.</p>'+
      (next.shortfall?'<p class="budget-warning">This scenario forecasts a shortfall.</p>':'')+
      '<p class="hint">Only a manual projection. Expected paychecks are assumed to arrive and missing bills are excluded. This purchase is not saved.</p>'+
      button('Close','close','outline'));}
    catch(error){alert(error.message);}return;
   }
   if(form.dataset.form==='classification-rule'){
    try{
     const existing=(data.classificationRules||[]).find(rule=>rule.id===v.ruleId);
     const rule={id:existing?.id||id(),name:String(v.name||'').trim(),matchText:String(v.matchText||'').trim(),
      matchField:String(v.matchField||'any'),category:String(v.category||'').trim(),
      subcategory:String(v.subcategory||'').trim(),merchant:String(v.merchant||'').trim(),
      enabled:existing?.enabled!==false};
     if(String(v.ruleAmount||'').trim())rule.amountCents=parseFinanceAmount(v.ruleAmount);
     const next=structuredClone(data);next.classificationRules=normalizeClassificationRules(
       existing?next.classificationRules.map(r=>r.id===existing.id?rule:r):[...next.classificationRules,rule]);
     const checked=normalizeData(next);if(account&&!offlineWorkspace)encodeState(checked);
     data=checked;close(true);page='classificationRules';render();void persist();
    }catch(error){alert(error.message);}return;
   }
  if(form.dataset.form==='finance'||form.dataset.form==='finance-edit'){
     if(form.dataset.financeSubmitting==='true')return;
     const editing=form.dataset.form==='finance-edit',existing=editing?data.transactions.find(tx=>tx.id===v.transactionId):null;
     if(editing&&!existing)return alert('This transaction no longer exists.');
     if(!editing&&data.transactions.length>=50000)return alert('Financial transaction limit reached. Export a backup.');
     const showError=message=>{
       let status=form.querySelector('[data-finance-error]');
       if(!status){status=document.createElement('p');status.dataset.financeError='';status.className='finance-error';status.setAttribute('role','alert');form.prepend(status);}
       status.textContent=message;
     };
     let record;
     try{record=financeRecordFromForm(v,existing);}catch(error){showError(error.message);return;}
     const candidate=structuredClone(data);
     if(editing)candidate.transactions=candidate.transactions.map(tx=>tx.id===existing.id?record:tx);
     else candidate.transactions.push(record);
     try{normalizeData(candidate);if(account&&!offlineWorkspace)encodeState(candidate);}
     catch(error){showError(error.message);return;}
     // Prevent two submissions of the same form while persisting to device/cloud.
     form.dataset.financeSubmitting='true';
     const saveButton=form.querySelector('button[type="submit"]');
     if(saveButton)saveButton.disabled=true;
     data=candidate;financeNotice=editing?'Transaction updated.':'Transaction added.';
     const quick=form.dataset.quickFinance==='true';
     close(true);render();
     if(quick)homeSavedToast('Transaction saved on this device');
     void persist().then(saved=>{
      if(!saved){financeNotice='Entry saved locally; cloud sync needs attention.';refreshSyncIndicators();}
     }).catch(()=>{financeNotice='Entry remains in this session; export a backup if sync fails.';refreshSyncIndicators();});
     return;
   }
   if(form.dataset.form==='offline-workspace'){
    const file=form.querySelector('[name=file]').files[0],replace=v.replace==='yes',preview=document.querySelector('#offline-workspace-preview');if(!file)return;
    if(replace&&offlineWorkspace?.dirty&&!confirm('Replace this workspace and discard its changes since the last export?'))return;
    try{
      if(file.size>5_000_000)throw Error('The file must be under 5 MB.');
      const raw=JSON.parse(await file.text()),candidate=normalizeData(raw);encodeData(candidate);
      const next={filename:(file.name||'everyday-backup.json').slice(0,180),dirty:false,exportedAt:'',data:structuredClone(candidate)};
      localStorage.setItem(OFFLINE_WORKSPACE_KEY,JSON.stringify({version:1,filename:next.filename,dirty:false,exportedAt:'',data:encodeData(candidate)}));
      offlineWorkspace=next;data=structuredClone(candidate);chosenDate=currentTrackingDate();page='home';cloudMessage='Offline JSON workspace · cloud saving paused';close(true);render();promptWeight();
    }catch(error){if(preview){preview.textContent=error instanceof SyntaxError?'This file is not valid JSON.':error.message;preview.setAttribute('role','alert');}}
    return;
  }
  if(form.dataset.form==='routine-exercise-settings'){
    const name=String(v.equipment||'other'),minimum=Number(v.repMin),maximum=Number(v.repMax),sets=Number(v.targetSets),rest=Number(v.restSeconds);
    if(!['machine','cable','dumbbell','bench','calisthenics','other'].includes(name)||
       !Number.isInteger(minimum)||minimum<1||!Number.isInteger(maximum)||maximum<minimum||maximum>100||
       !Number.isInteger(sets)||sets<1||sets>10||!Number.isInteger(rest)||rest<0||rest>1800)
      return alert('Check reps, sets, rest time and equipment.');
    const candidate=structuredClone(data),routine=candidate.workoutTemplates.find(w=>w.id===v.routineId),
      item=routine?.exercises.find(e=>e.exerciseId===v.exerciseId),def=candidate.exerciseDefinitions.find(e=>e.id===v.exerciseId);
    if(!item||!def)return alert('Exercise or routine not found. Reopen its settings.');
    if(candidate.exerciseDefinitions.some(e=>e.id!==def.id&&e.name.trim().toLowerCase()===def.name.trim().toLowerCase()&&e.equipment===name))
      return alert('An exercise with this name and equipment already exists. Use it in the routine instead of duplicating it.');
    Object.assign(item,{repMin:minimum,repMax:maximum,targetSets:sets,restSeconds:rest});
    def.equipment=name;
    const profile=editedExerciseMeta(form,def.meta);
    if(form.dataset.profileDirty==='true')def.meta=profile;
    try{data=normalizeData(candidate);}catch(error){return alert(error.message);}
    close(true);render();void persist();return;
  }
  if(form.dataset.form==='exercise-definition'){
    const name=v.name.trim(),equipment=v.equipment||'other',setup=(v.setup||'').trim(),notes=String(v.notes||''),existing=data.exerciseDefinitions?.find(x=>x.id===v.exerciseId);
    if(!name||name.length>100||!['machine','cable','dumbbell','bench','calisthenics','other'].includes(equipment)||setup.length>200||notes.length>500)return alert('Check the exercise definition.');
    const duplicate=data.exerciseDefinitions?.find(x=>x.id!==v.exerciseId&&x.name.toLowerCase()===name.toLowerCase()&&x.equipment===equipment);
    if(duplicate)return alert('That exercise already exists with this equipment.');
    let created=null;
    if(existing){
      Object.assign(existing,{name,equipment});
      if(setup)existing.setup=setup;else delete existing.setup;
      existing.notes=notes;
      if(form.dataset.profileDirty==='true')existing.meta=editedExerciseMeta(form,existing.meta);
      // Preserve historical lift names and equipment; a definition edit is not a rewrite of past workouts.
    }else{
      created={id:id(),name,equipment,...(setup?{setup}:{}),notes};
      if(form.dataset.profileDirty==='true')created.meta=editedExerciseMeta(form,null);
      data.exerciseDefinitions.push(created);
    }
    if(v.returnTo==='routine'&&created&&workoutEditorState&&!workoutEditorState.exercises.some(e=>e.exerciseId===created.id)){
      workoutEditorState.exercises.push({exerciseId:created.id,repMin:6,repMax:12,targetSets:2,restSeconds:90});
    }
    close(true);void persist();
    if(v.returnTo==='routine'&&workoutEditorState)workoutTemplateForm(null,true);else render();
    return;
  }
  if(form.dataset.form==='workout-template'){
    workoutEditorCapture();if(!workoutEditorState)return;
    const state=workoutEditorState,name=state.name.trim();
    if(!name||name.length>80)return alert('Enter a routine name (up to 80 characters).');
    if((data.workoutTemplates||[]).some(w=>w.id!==state.id&&w.name.trim().toLowerCase()===name.toLowerCase()))return alert('A routine already has that name.');
    if(state.isNew&&(data.workoutTemplates||[]).length>=100)return alert('The routine library is at its 100-routine limit.');
    const seen=new Set();
    for(const item of state.exercises){
      const def=data.exerciseDefinitions?.find(x=>x.id===item.exerciseId);
      if(!def||seen.has(item.exerciseId)||!Number.isInteger(item.repMin)||!Number.isInteger(item.repMax)||item.repMin<1||item.repMax<item.repMin||item.repMax>100||!Number.isInteger(item.targetSets)||item.targetSets<1||item.targetSets>10||!Number.isInteger(item.restSeconds)||item.restSeconds<0||item.restSeconds>1800)return alert('Check the routine exercises, reps, sets and rest times.');
      seen.add(item.exerciseId);
    }
    const color=/^#[0-9a-f]{6}$/i.test(state.color||'')?state.color:routineDefaultColor(state.id,name);
    if(state.isNew)data.workoutTemplates.push({id:id(),name,color,exercises:structuredClone(state.exercises)});
    else{
      const existing=data.workoutTemplates?.find(w=>w.id===state.id);if(!existing)return alert('This routine was not found.');
      existing.name=name;existing.color=color;existing.exercises=structuredClone(state.exercises);
      if(data.activeWorkout?.workoutId===existing.id)data.activeWorkout.type=name;
    }
    workout=name;workoutEditorState=null;close(true);render();void persist();return;
  }
  if(form.dataset.form==='appearance-custom'){
   try{
    const previous=normalizeAppearance(data.preferences?.appearance),current=previous.customPalettes.find(p=>p.id===v.paletteId);
    if(!current&&previous.customPalettes.length>=20)throw Error('You can save up to 20 custom palettes.');
    const nextId=current?.id||('custom-'+id().replace(/[^a-z0-9-]/gi,'').slice(0,40).toLowerCase());
    const item={id:nextId,name:String(v.paletteName||'').trim(),colors:Object.fromEntries(['background','surface','primary','secondary'].map(key=>[key,String(v[key]||'')]))};
    const candidate={...previous,paletteId:nextId,customPalettes:current?previous.customPalettes.map(p=>p.id===nextId?item:p):[...previous.customPalettes,item]};
    data.preferences.appearance=normalizeAppearance(candidate);
    close(true);render();void persist();
   }catch(error){alert(error.message);}
   return;
  }
  if(form.dataset.form==='weight-goal'){
   const weightText=String(v.goalWeight??'').trim(),paceText=String(v.goalWeeklyPace??'').trim();
   const weight=weightText?Number(weightText):null,pace=paceText?Number(paceText):null;
   if((weight!==null&&(!Number.isFinite(weight)||weight<=0||weight>1000))||
      (pace!==null&&(!Number.isFinite(pace)||pace<=0||pace>20)))
     return alert('Enter positive goal values or leave the fields blank.');
   const candidate=structuredClone(data);
   candidate.settings.goalWeight=weight===null?null:Math.round(weight*10)/10;
   candidate.settings.goalWeeklyPace=pace===null?null:Math.round(pace*10)/10;
   try{data=normalizeData(candidate);}catch(error){return alert(error.message);}
   close(true);render();void persist();return;
  }
  if(form.dataset.form==='week-settings'){const dayResetMinutes=Number(v.dayResetMinutes);if(!Number.isInteger(dayResetMinutes)||dayResetMinutes<0||dayResetMinutes>1410||dayResetMinutes%30!==0)return;const oldToday=currentTrackingDate();data.settings.weekStart=FIXED_WEEK_START;data.settings.dayResetMinutes=dayResetMinutes;if(chosenDate===oldToday)chosenDate=currentTrackingDate();render();void persist();return;}
  if(form.dataset.form==='settings') {const calories=Number(v.calories),protein=Number(v.protein),heightInches=Number(v.heightInches);if([calories,protein,heightInches].some(x=>!Number.isFinite(x)||x<=0))return alert('Enter positive goals and height.');if(v.unit!==data.settings.unit){try{data=convertNotebookWeightUnit(data,v.unit);}catch(error){return alert(error.message);}}data.settings={...data.settings,calories,protein,heightInches,unit:v.unit};render();void persist();return;}
  if(form.dataset.form==='recipe'||form.dataset.form==='recipe-import'||form.dataset.form==='cooking-session'||form.dataset.form==='ingredient-definition'||form.dataset.form==='batch-portion'||form.dataset.form==='pantry-item'||form.dataset.form==='pantry-import'){await cooking.onSubmit(form,v);return;}
  if(form.dataset.form==='food-definition'){let serving;try{serving=servingFromForm(v);}catch(error){alert(error.message);return;}const name=v.name.trim(),calories=Number(v.calories),protein=Number(v.protein),kind=v.kind==='drink'?'drink':'food',tags=v.ingredient==='yes'?['ingredient']:[],pinned=v.pinned==='yes',accuracy=['label','estimate'].includes(v.accuracy)?v.accuracy:'',origin=v.origin||'food',existing=data.foods.find(x=>x.id===v.foodId);if(!name||name.length>100||v.calories.trim()===''||v.protein.trim()===''||!Number.isFinite(calories)||calories<0||!Number.isFinite(protein)||protein<0)return alert('Check the food definition.');const duplicate=data.foods.find(x=>x.id!==v.foodId&&x.name.toLowerCase()===name.toLowerCase()&&x.calories===calories&&x.protein===protein);if(duplicate)return alert('That saved food already exists.');if(existing)Object.assign(existing,{name,calories,protein,kind,tags,pinned,accuracy,serving,lastUsed:existing.lastUsed||new Date().toISOString()});else data.foods.push({id:id(),name,calories,protein,kind,tags,pinned,accuracy,...(serving?{serving}:{}),lastUsed:new Date().toISOString()});close(true);if(origin==='library')foodLibrary();else render();void persist();return;}
  if(form.dataset.form==='food') {
    if(form.dataset.foodSubmitting==='true')return;
    const draft=foodDraftFromForm(form,foodBatch.length>0);
    if(draft===false||(!draft&&!foodBatch.length))return;
    const edited=data.foodEntries.find(x=>x.id===v.entryId);
    if(edited){
      if(!draft)return;
      const candidate=structuredClone(data),target=candidate.foodEntries.find(x=>x.id===edited.id);
      if(!target)return foodFormError(form,'This food log no longer exists. Reopen it and try again.');
      Object.assign(target,draft.record);if(draft.record.t==null)delete target.t;
      form.dataset.foodSubmitting='true';data=candidate;chosenDate=currentFoodTrackingDate(target);
      close(true);page=foodEntryReturnPage;render();
      const toast=showFoodUndo(null,target.name,1,true);
      void persistFoodToast(toast);return;
    }
    let prepared;
    try{prepared=foodBatch.map(item=>resolveQueuedFood(item,v.date,v.foodTime)).map(validateQueuedFood);}catch(error){foodFormError(form,error.message);return;}
    if(draft)prepared.push(draft);
    if(!prepared.length)return;
    let candidate,last;
    try{
      candidate=structuredClone(data);
      for(const item of prepared)last=commitFoodDraft(candidate,item);
    }catch(error){foodFormError(form,'The food could not be prepared: '+(error?.message||'Unknown error'));return;}
    form.dataset.foodSubmitting='true';data=candidate;chosenDate=currentFoodTrackingDate(last.entry);
    foodBatch=[];close(true);page=foodEntryReturnPage;render();
    const toast=showFoodUndo(prepared.length===1?last.entry.id:null,last.entry.name,prepared.length);
    void persistFoodToast(toast);
    return;
  }
  if(form.dataset.form==='routine-history-exercise'){
    const state=routineHistoryEditDraft;if(!state)return;
    routineHistoryCaptureDraft();
    const session=(data.workoutHistory||[]).find(s=>s.id===state.sessionId),exercise=session?.exercises?.[state.exerciseIndex];
    if(!exercise||exercise.sets.length!==state.sets.length)return alert('This saved exercise has changed. Close and reopen its editor.');
    const corrected=[];
    for(const set of state.sets){
      const weight=Number(set.weight),reps=Number(set.reps),difficulty=Number(set.difficulty)||0;
      if(set.weight===''||set.reps===''||!Number.isFinite(weight)||weight<0||!Number.isInteger(reps)||reps<1||!Number.isInteger(difficulty)||difficulty<0||difficulty>7)
        return alert('Check each set for a valid weight, reps and effort.');
      const next={...set,weight,reps};if(difficulty)next.difficulty=difficulty;else delete next.difficulty;
      corrected.push(next);
    }
    exercise.sets=corrected;
    exercise.notes=state.notes;
    buddyUpsertLift(session,exercise);
    const {sessionId,fromFullHistory}=state;
    routineHistoryEditDraft=null;
    routineHistoryDetail(sessionId,fromFullHistory);void persist();
    return;
  }
  if(form.dataset.form==='lift') {const rows=[...form.querySelectorAll('.set-row')],sets=rows.map(r=>{const difficulty=Number(r.querySelector('[name=difficulty]').value);const set={weight:Number(r.querySelector('[name=weight]').value),reps:Number(r.querySelector('[name=reps]').value)};if(Number.isInteger(difficulty)&&difficulty>=1&&difficulty<=7)set.difficulty=difficulty;return set;});if(!v.exercise.trim()||!v.date||!sets.length||sets.some(s=>!Number.isFinite(s.weight)||s.weight<0||!Number.isInteger(s.reps)||s.reps<1))return alert('Check the exercise, date, and sets.');const item=data.lifts.find(x=>x.id===v.liftId);const record={exercise:v.exercise.trim(),equipment:v.equipment||'other',date:v.date,sets,notes:v.notes.trim()};if(item){Object.assign(item,record);delete item.difficulty;}else data.lifts.push({id:id(),...record});chosenDate=v.date;close(true);render();void persist();return;}
  if(form.dataset.form==='measurement-pair'){
   const oldDate=v.originalDate,newDate=v.date;
   const weightRaw=String(v.weightValue??'').trim(),fatRaw=String(v.bodyFatValue??'').trim();
   if(!newDate||(!weightRaw&&!fatRaw))return alert('Enter at least one measurement or use Delete date.');
   const weightValue=weightRaw?Number(weightRaw):null,fatValue=fatRaw?Number(fatRaw):null;
   if(weightValue!==null&&(!Number.isFinite(weightValue)||weightValue<=0))return alert('Enter a positive weight.');
   if(fatValue!==null&&(!Number.isFinite(fatValue)||fatValue<0.1||fatValue>100))return alert('Enter a body-fat percentage from 0.1 to 100.');
   if(newDate!==oldDate&&[...data.weights,...(data.bodyFat||[])].some(entry=>entry.date===newDate))
    return alert('Measurements already exist on the new date. Edit that date separately to avoid overwriting readings.');
   const candidate=structuredClone(data);
   for(const [key,value]of [['weights',weightValue],['bodyFat',fatValue]]){
    const entries=candidate[key],item=entries.find(x=>x.date===oldDate);
    if(value===null){if(item)entries.splice(entries.indexOf(item),1);continue;}
    if(item){
     if(item.value!==value||item.date!==newDate){
      item.value=value;item.date=newDate;delete item.source;delete item.recordedAt;
     }
    }else entries.push({id:id(),date:newDate,value});
   }
   try{data=normalizeData(candidate);}catch(error){return alert(error.message);}
   close(true);render();void persist();return;
  }
  if(form.dataset.form==='weight') {
  const value=Number(v.value),bodyFatRaw=String(v.bodyFatValue??'').trim();
  const bodyFatValue=bodyFatRaw===''?null:Number(bodyFatRaw);
  if(!Number.isFinite(value)||value<=0||!v.date)return alert('Enter a positive weight and date.');
  if(bodyFatValue!==null&&(!Number.isFinite(bodyFatValue)||bodyFatValue<0.1||bodyFatValue>100))return alert('Enter a body-fat percentage from 0.1 to 100, or leave it blank.');
  const item=data.weights.find(x=>x.id===v.weightId)||data.weights.find(x=>x.date===v.date),next={date:v.date,value};
  if(item){if(item.value!==value||item.date!==v.date){Object.assign(item,next);delete item.source;delete item.recordedAt;}}
  else data.weights.push({id:id(),...next});
  if(bodyFatValue!==null){
   // The daily form shares the date but keeps measurements in separate streams.
   // Replace an existing measurement for that date rather than duplicating a Shortcut import.
   const bodyFatItem=(data.bodyFat||[]).find(x=>x.date===v.date);
   if(bodyFatItem){if(bodyFatItem.value!==bodyFatValue){bodyFatItem.value=bodyFatValue;delete bodyFatItem.source;delete bodyFatItem.recordedAt;}}
   else data.bodyFat.push({id:id(),date:v.date,value:bodyFatValue});
  }
  if(v.date===currentTrackingDate())markWeightPromptSeen(currentTrackingDate());
  close(true);render();void persist();return;
 }
  if(form.dataset.form==='body-fat'){const value=Number(v.value);if(!Number.isFinite(value)||value<=0||value>100||!v.date)return alert('Enter a body-fat percentage from 0.1 to 100 and a date.');const item=(data.bodyFat||[]).find(x=>x.id===v.bodyFatId);const next={date:v.date,value};if(item){Object.assign(item,next);delete item.source;delete item.recordedAt;}else data.bodyFat.push({id:id(),...next});close(true);persist();return;}
  if(form.dataset.form==='import') {
    const liftHistory=v.scope==='lift-history',selectedFile=form.querySelector('[name=file]')?.files?.[0];
    const pasted=liftHistory?Boolean(String(v.text||'').trim()):v.source==='paste',file=pasted?null:selectedFile;
    pendingImport=null;const token=++importReadToken,preview=form.parentElement.querySelector('#preview');preview.textContent=pasted?'Reading pasted text…':'Reading file…';
    try{
      if(liftHistory&&pasted&&selectedFile)throw Error('Choose either a file or pasted CSV, not both.');
      if(!pasted&&!file)throw Error('Choose a CSV file or paste the CSV text.');
      if(file?.size>5_000_000)throw Error('The file must be under 5 MB.');
      const raw=pasted?String(v.text||''):await file.text();if(new TextEncoder().encode(raw).length>5_000_000)throw Error('The import must be under 5 MB.');if(token!==importReadToken||!form.isConnected)return;
      const input=liftHistory?liftHistoryCSV(raw,data.settings.unit):raw;
      const plan=prepareImport(v.kind,input,data);plan.filename=pasted?'Pasted '+(liftHistory?'lift history CSV':v.kind.toUpperCase()):(file.name||'Selected file');plan.source=pasted?'paste':'file';if(liftHistory)plan.liftHistoryImport=true;
      if(!offlineWorkspace&&account&&plan.candidate){try{encodeState(plan.candidate);}catch(e){plan.errors.push(e.message);plan.candidate=null;}}
      pendingImport=plan;showImportReview(plan);
    }catch(error){if(token===importReadToken&&form.isConnected){pendingImport=null;preview.textContent=error.message;preview.setAttribute('role','alert');}}
    return;
  }
});

render();
startCloud();
void refreshStorageProtection(true);
if(!globalThis.Capacitor?.isNativePlatform?.()&&'serviceWorker' in navigator && location.protocol==='https:'){navigator.serviceWorker.register('./sw.js?v=155.5',{updateViaCache:'none'}).then(reg=>reg.update()).catch(()=>{});navigator.serviceWorker.addEventListener('controllerchange',()=>{if(latestRelease)showReleaseNotice();else void checkLatestRelease();});}

function accountBanner(){
  if(demoMode)return '<div class="account-banner demo-banner" role="status"><span>Demo mode<small>Fictional sample records · no account connected</small></span>'+button('Exit demo','demo-exit','outline small')+'</div>';
  if(offlineWorkspace)return '<div class="account-banner offline-workspace-banner" role="status"><span>Offline JSON workspace<small>'+esc(offlineWorkspace.filename)+' · '+(offlineWorkspace.dirty?'changes since export':'saved locally')+'</small></span>'+button('Workspace','account','text-btn')+'</div>';
  // Account controls live in Settings via the shared header gear.
  // Demo and offline workspace indicators above remain visible for safety.
  return '';
}
function homeSyncWarning(){
 if(!account||demoMode||offlineWorkspace)return '';
 const problem=cloudRecoveryConflict?'A recovery copy needs review':cloudPending&&!cloudBusy?'Changes are not yet synced':'';
 return problem?'<div class="home-sync-warning" role="alert"><strong>'+esc(problem)+'</strong>'+
   button('Review','home-sync-review','home-sync-review-btn')+'</div>':'';
}
function cloudSaveWarning(){
  if(demoMode||offlineWorkspace||!account)return '';
  if(cloudRecoveryConflict)return `<div class="save-warning" role="alert"><strong>A device recovery copy needs review.</strong><p>The cloud changed after this device recovery was created, so Everyday did not overwrite either copy. Export the recovery JSON before discarding it if you may need those changes.</p>${button('Export device recovery','cloud-recovery-export','outline small')}${button('Keep cloud · discard recovery','cloud-recovery-discard','outline small')}</div>`;
  if(cloudPending&&!cloudBusy)return `<div class="save-warning" role="alert"><strong>Changes are safe on this device but not confirmed online.</strong><p>${esc(cloudMessage)}</p>${button(session?.ready?'Retry cloud save':'Reconnect & sync','cloud-retry','outline small')}${button('Export unsaved backup','export','outline small')}${button('Load latest cloud data','cloud-load','outline small')}</div>`;
  return '';
}
function accountPanel(){
  if(demoMode)return '<section class="panel demo-account-panel"><h2>Demo data</h2><p class="body-copy">Demo data is separate from your saved records.</p>'+button('Reset demo data','demo-reset','outline')+button('Exit demo','demo-exit','outline')+'</section>';
  if(offlineWorkspace){
    const cloudLine=account?'Signed in as '+account.email+'. Cloud loading and saving resume after you exit this workspace.':'Cloud account access is paused while this workspace is active.';
    return '<section class="panel"><h2>Cloud account paused</h2><p class="body-copy">'+esc(cloudLine)+'</p><p class="hint">Workspace edits cannot overwrite Firebase by accident. Export the workspace JSON, exit offline mode, then use the normal restore preview to apply it deliberately.</p></section>';
  }
  let migrated=false;try{migrated=localStorage.getItem('everyday-migrated:'+account?.uid)==='yes';}catch{}
  return `<section class="panel"><h2>${account?'Your account':'Save across devices'}</h2><p class="body-copy">${account?esc(account.email):'Sign in with Google to keep food, lifting and weight logs in your own cloud account. Each person gets separate records.'}</p>${account?`${button('Refresh from cloud','cloud-load','outline')}${button('Sign out','sign-out','outline')}${hasDeviceMigrationContent(deviceData)?`<p class="body-copy">${migrated?'Original device data was copied before. Review again to find routines or Workout Buddy sessions older migrations may have missed.':'Original device notebook found. Review additions before copying logs, routines and Workout Buddy sessions into this account. The device notebook remains separate.'}</p>${button(migrated?'Review original device notebook':'Review & copy device notebook','migrate-device',migrated?'outline':'primary')}`:''}`:cloudReady?button('Sign in with Google','sign-in','primary'):`<p>${esc(cloudMessage)}</p>`}${!account?button('Load demo data','demo-start','outline'):''}</section>`;
}
function adoptLegacyDevicePreferences(){
 if(data.preferences?.legacyImported===true)return false;
 const prefs={...data.preferences};
 try{
  const dash=localStorage.getItem(HOME_DASHBOARD_KEY);
  if(HOME_DASHBOARD_VIEWS.includes(dash))prefs.homeDashboard=dash;
  const raw=localStorage.getItem(HOME_FOOD_IDS_KEY);
  if(raw!==null){
   const ids=JSON.parse(raw);
   if(prefs.homeFoodIds==null&&Array.isArray(ids)&&ids.length<=250&&ids.every(v=>typeof v==='string'&&v.length<=160))
    prefs.homeFoodIds=[...new Set(ids)];
  }
  const theme=localStorage.getItem('everyday-theme');
  if(['system','light','dark'].includes(theme))prefs.theme=theme;
 }catch{}
 prefs.legacyImported=true;
 data.preferences=prefs;
 return true;
}
function clearLegacyPreferenceKeys(){
 for(const key of [HOME_DASHBOARD_KEY,HOME_FOOD_IDS_KEY,'everyday-theme']){
  try{localStorage.removeItem(key);}catch{}
 }
}
function applyCurrentAccountPreferences(){
 homeDashboardView=readHomeDashboard();
 window.everydayTheme?.set(data.preferences?.theme||'system');applyCurrentAppearance();
}
async function loadAccount(){
  let migratePreferences=false;
  if(offlineWorkspace||demoMode)return;const active=session;if(!active)return;const loadingEpoch=userInteractionEpoch;cloudBusy=true;cloudMessage='Loading your cloud logs…';renderFromBackground(loadingEpoch);
  try{
    const cloudLoaded=await active.load();if(session!==active)return;
    const needsArchivedCleanup=Boolean(active.archiveCleanupRequired)||(cloudLoaded.workoutHistory||[]).some(s=>s&&typeof s==='object'&&('undoStack' in s||'undo' in s));
    const loaded=normalizeData(cloudLoaded);
    const recovery=readCloudRecovery(active.uid);cloudRecovery=recovery;cloudRecoveryConflict=null;
    try{cloudConfirmed=writeCloudConfirmed(active.uid,active.revision,loaded);}catch{cloudConfirmed={uid:active.uid,revision:active.revision,updatedAt:isoNow(),data:structuredClone(loaded)};}
    if(recovery&&sameCloudData(recovery.data,loaded)){
      clearCloudRecovery(active.uid);cloudRecovery=null;data=loaded;cloudPending=false;cloudMessage='Loaded from your account';
    }else if(recovery&&recovery.revision===active.revision){
      data=structuredClone(recovery.data);cloudPending=true;cloudMessage='Recovered unsaved changes from this device · ready to sync';
    }else if(recovery){
      data=loaded;cloudRecoveryConflict=recovery;cloudPending=false;cloudMessage='Loaded cloud data · device recovery needs review';
    }else{
      data=loaded;cloudPending=false;cloudMessage='Loaded from your account';
    }
    // Automatically resave safely compacted archive history using revision checks.
    if(needsArchivedCleanup&&!cloudRecoveryConflict&&!cloudPending){
      cloudPending=true;cloudMessage='Cleaning obsolete workout history · syncing…';
    }
    if(!cloudRecoveryConflict)migratePreferences=adoptLegacyDevicePreferences();
    applyCurrentAccountPreferences();
    if(userInteractionEpoch===loadingEpoch)chosenDate=currentTrackingDate();
  }
  catch(error){
    if(session===active){
      const recovery=readCloudRecovery(active.uid),confirmed=readCloudConfirmed(active.uid),fallback=recovery||confirmed;
      cloudRecovery=recovery;cloudConfirmed=confirmed;cloudRecoveryConflict=null;
      if(fallback){data=structuredClone(fallback.data);applyCurrentAccountPreferences();if(userInteractionEpoch===loadingEpoch)chosenDate=currentTrackingDate();cloudPending=Boolean(recovery);cloudMessage=recovery?'Cloud unavailable · recovered unsaved device changes':'Cloud unavailable · using last confirmed device copy';}
      else cloudMessage=describeCloudError(error);
    }
  }
  finally{if(session===active){
   cloudBusy=false;renderFromBackground(loadingEpoch);
   if(migratePreferences&&active.ready&&!cloudRecoveryConflict){
    void persist().then(saved=>{if(saved&&!cloudPending)clearLegacyPreferenceKeys();});
   }else if(active.ready&&cloudPending&&!cloudRecoveryConflict){
    // A matching-revision recovery is safe to retry without discarding it.
    // Don't leave the user staring at "ready to sync" after every reload.
    setTimeout(()=>{if(session===active)resumePendingCloudSave();},0);
   }
   if(active.ready){void syncHealth();promptWeight();}
   else if(hasLocalCloudFallback())promptWeight();
  }}
}
function promptWeight(){if(demoMode)return;const day=currentTrackingDate();if(shouldPrompt(data)&&!weightPromptSeen(day))setTimeout(()=>{const currentDay=currentTrackingDate();if(!shouldPrompt(data)||weightPromptSeen(currentDay)||cloudBusy||cloudPending||!(offlineWorkspace||!account||session?.ready)||document.querySelector('.modal'))return;markWeightPromptSeen(currentDay);weightForm(null,true);},300);}
async function startCloud(){
  const startupEpoch=userInteractionEpoch;
  try{
    const cloud=await import('./cloud.js?v=154.4');describeCloudError=cloud.cloudError;
    cloudApi=await cloud.connectCloud(async(user,nextSession)=>{
      const previousUid=account?.uid;
      const previouslyShownUid=previousUid||(!authChecked?startupAccountCache?.uid:null);
      const ownerChanged=previouslyShownUid!==(user?.uid||null);
      session?.close();session=nextSession;account=user;authChecked=true;cloudPending=false;cloudBusy=false;pendingImport=null;
      // A genuine account switch invalidates old drafts. A same-owner refresh
      // must instead preserve the currently open form and screen.
      if(previousUid&&previousUid!==user?.uid)clearCloudLocal(previousUid);
      cloudConfirmed=null;cloudRecovery=null;cloudRecoveryConflict=null;
      // Never carry another account's snapshot into the new session.
      const cached=user?(readCloudRecovery(user.uid)||readCloudConfirmed(user.uid)):null;
      if(user){
       try{localStorage.setItem(STARTUP_ACCOUNT_KEY,user.uid);}catch{}
       cloudRecovery=readCloudRecovery(user.uid);
       cloudConfirmed=readCloudConfirmed(user.uid);
      }else{try{localStorage.removeItem(STARTUP_ACCOUNT_KEY);}catch{}}
      startupAccountCache=cached?{uid:user.uid,record:cached}:null;
      healthState={enabled:false,status:''};healthCheckedAt=0;
      if(offlineWorkspace){data=structuredClone(offlineWorkspace.data);cloudMessage='Offline JSON workspace · cloud saving paused';render();promptWeight();return;}
      if(demoMode&&user){demoMode=false;try{localStorage.removeItem(DEMO_WORKSPACE_KEY);}catch{}}
      if(demoMode&&!user){cloudMessage='Demo mode · saved separately on this device';render();return;}
      data=user?(cached?structuredClone(cached.data):emptyData()):structuredClone(deviceData);
      applyCurrentAccountPreferences();
      if(ownerChanged)render();
      if(user)await loadAccount();else{cloudMessage='Only on this device · sign in for cloud saving';renderFromBackground(startupEpoch);promptWeight();}
    });
    cloudReady=true;renderFromBackground(startupEpoch);if(!offlineWorkspace&&!demoMode)void syncHealth();
  }catch(error){authChecked=true;cloudMessage=offlineWorkspace?'Offline JSON workspace · cloud unavailable, local editing still works':'Cloud login unavailable. Device logs still work. Reload to retry.';render();promptWeight();}
}
window.addEventListener('beforeunload',event=>{captureCriticalLocalState();if(!offlineWorkspace&&(cloudPending||cloudBusy)){event.preventDefault();event.returnValue='';}});
window.addEventListener('pagehide',()=>captureCriticalLocalState());
function resumePendingCloudSave(){
 if(demoMode||offlineWorkspace||!account||cloudBusy||!cloudPending||cloudRecoveryConflict||navigator.onLine===false)return;
 // A failed cloud connection must not cause repeated saves on every iOS
 // visibility tick. The manual Retry button remains immediately available.
 const now=Date.now();
 if(now-cloudAutoRetryAt<15000)return;
 cloudAutoRetryAt=now;
 if(session?.ready)void persist();
 else if(hasLocalCloudFallback())void loadAccount();
}
window.addEventListener('online',()=>{void checkLatestRelease();resumePendingCloudSave();});
document.addEventListener('visibilitychange',()=>{
 if(document.visibilityState==='visible')resumePendingCloudSave();
});

function appearanceMix(a,b,ratio){
 const part=(value,i)=>parseInt(value.slice(1+i*2,3+i*2),16);
 return '#'+[0,1,2].map(i=>Math.round(part(a,i)*(1-ratio)+part(b,i)*ratio).toString(16).padStart(2,'0')).join('');
}
function appearanceReadable(bg){
 const rgb=[0,2,4].map(i=>parseInt(bg.slice(1+i,3+i),16)/255).map(n=>n<=0.04045?n/12.92:((n+0.055)/1.055)**2.4);
 return rgb[0]*0.2126+rgb[1]*0.7152+rgb[2]*0.0722>0.31?'#15211c':'#f3f5f1';
}
function appearanceRoles(colors,isOriginalForest=false){
 // Preserve the actual OG footer/control colors rather than approximating
 // them by spreading the accent evenly across every surface.
 const readable=appearanceReadable(colors.surface);
 return{
  shell:colors.background,panel:colors.surface,
  support:isOriginalForest?'#253e2d':appearanceMix(colors.surface,colors.secondary,0.17),
  control:isOriginalForest?'#2d4835':appearanceMix(colors.surface,colors.secondary,0.24),
  border:isOriginalForest?'#34483a':appearanceMix(colors.surface,readable,0.10),
  muted:isOriginalForest?'#9bbba4':appearanceMix(readable,colors.surface,0.40),
  raised:appearanceMix(colors.surface,readable,0.055)
 };
}
function applyCurrentAppearance(){
 const choice=normalizeAppearance(data.preferences?.appearance),colors=appearancePalette(choice).colors,root=document.documentElement;
 const roles=appearanceRoles(colors,choice.paletteId==='forest');
 root.dataset.skin=choice.skinId;
 root.dataset.appearance=choice.paletteId==='forest'&&choice.skinId==='none'?'default':'customized';
 const props={
  '--ap-bg':colors.background,'--ap-surface':colors.surface,'--ap-primary':colors.primary,'--ap-secondary':colors.secondary,
  '--ap-input':appearanceMix(colors.background,colors.surface,0.5),
  '--ap-support':roles.support,'--ap-control':roles.control,
  '--ap-border':roles.border,'--ap-muted':roles.muted,
  '--ap-on-bg':appearanceReadable(colors.background),'--ap-on-surface':appearanceReadable(colors.surface),
  '--ap-on-primary':appearanceReadable(colors.primary),
  '--ap-raised':roles.raised
 };
 for(const [name,value]of Object.entries(props))root.style.setProperty(name,value);
 // Include Android's in-scope theme-color override (used by supported
 // WebAPK/Chrome versions for system chrome, including some navigation bars).
 // The manifest itself is static on GitHub Pages, so use a neutral fallback.
 window.everydayTheme?.refresh?.();
}
function appearanceSwatches(colors){
 return '<span class="appearance-swatches" aria-hidden="true">'+['background','surface','primary','secondary'].map(key=>'<i style="background:'+colors[key]+'"></i>').join('')+'</span>';
}
function appearancePlacementPreview(colors,isForest){
 const roles=appearanceRoles(colors,isForest);
 const values={shell:roles.shell,panel:roles.panel,support:roles.support,control:roles.control,accent:colors.primary,border:roles.border,muted:roles.muted,ink:appearanceReadable(colors.surface)};
 const style=Object.entries(values).map(([key,value])=>'--preview-'+key+':'+value).join(';');
 return '<div class="appearance-placement-preview" style="'+style+'">'+
  '<div class="appearance-placement-header"><strong>Everyday<span>.</span></strong><span class="appearance-placement-gear" aria-hidden="true">⚙</span></div>'+
  '<div class="appearance-placement-card"><div class="appearance-placement-body"><strong>Favorite food</strong><span class="appearance-placement-menu" aria-hidden="true">⋯</span></div>'+
  '<div class="appearance-placement-macros"><span><small>CALORIES</small><b>230</b></span><span><small>PROTEIN</small><b>42 g</b></span></div></div>'+
  '<div class="appearance-placement-nav"><span class="selected">Eat</span><span>Lift</span><span>Progress</span></div>'+
  '</div><div class="appearance-placement-legend">'+
  [['Page',roles.shell],['Cards',roles.panel],['Footer',roles.support],['Controls',roles.control],['Accent',colors.primary]].map(([label,color])=>'<span><i style="background:'+color+'"></i>'+label+'</span>').join('')+
  '</div>';
}
function appearancePanel(){
 const chosen=normalizeAppearance(data.preferences?.appearance);
 const selectedPalette=appearancePalette(chosen),inspecting=document.documentElement.dataset.themeInspect==='on';
 const gallery=(items,kind)=>'<div class="appearance-gallery">'+items.map(item=>{
  const selected=(kind==='palette'?chosen.paletteId:chosen.skinId)===item.id;
  const colors=kind==='palette'?item.colors:PALETTES.find(p=>p.id===item.paletteId).colors;
  return '<button type="button" class="appearance-choice'+(selected?' selected':'')+'" data-action="appearance-'+kind+'" data-id="'+esc(item.id)+'" aria-pressed="'+selected+'">'+
   appearanceSwatches(colors)+'<strong>'+esc(item.name)+'</strong><small>'+esc(item.description||'Saved custom palette')+'</small>'+
   (selected?'<span class="appearance-current">Selected</span>':'')+'</button>';
 }).join('')+'</div>';
 const custom=chosen.customPalettes;
 return '<section class="panel appearance-section"><h2>Appearance</h2>'+
  '<label class="field spaced"><span>Display mode</span><select name="appearance">'+[['system','System — follow device'],['dark','Dark'],['light','Light']].map(([value,label])=>'<option value="'+value+'" '+(data.preferences.theme===value?'selected':'')+'>'+label+'</option>').join('')+'</select></label>'+
  '<p class="hint">Enchanted Forest restores the original dark card, green macro strip and muted menu chips. Every palette uses that same color placement in Dark mode.</p>'+appearancePlacementPreview(selectedPalette.colors,chosen.paletteId==='forest')+'<div class="appearance-inspector-tools">'+'<button type="button" class="outline small appearance-inspector-toggle" data-action="appearance-inspect" aria-pressed="'+inspecting+'">'+(inspecting?'Hide color outlines':'Highlight themed areas')+'</button>'+'<p class="hint">Temporary outlines show page, panels, support strips, small controls and selected accents across the app. Dark mode only; nothing is saved.</p>'+'<div class="appearance-inspector-legend">'+[['Page','#c084fc'],['Panels','#5cc8ff'],['Support','#ffc078'],['Controls','#5ce0c3'],['Selected','#ffe36e']].map(([label,color])=>'<span><i style="background:'+color+'"></i>'+label+'</span>').join('')+'</div></div>'+
  '<div class="appearance-heading"><h3>Color palettes</h3><small>Change colors without changing layout</small></div>'+gallery(PALETTES,'palette')+
  '<div class="appearance-heading"><h3>Skins</h3><small>Decorative treatments · available all year</small></div>'+gallery(SKINS,'skin')+
  '<div class="appearance-heading"><h3>My palettes</h3><small>Save up to 20 named combinations</small></div>'+
  (custom.length?'<div class="appearance-gallery">'+custom.map(item=>'<div class="appearance-custom-tile">'+
   '<button type="button" class="appearance-choice'+(chosen.paletteId===item.id?' selected':'')+'" data-action="appearance-palette" data-id="'+esc(item.id)+'" aria-pressed="'+(chosen.paletteId===item.id)+'">'+appearanceSwatches(item.colors)+'<strong>'+esc(item.name)+'</strong>'+(chosen.paletteId===item.id?'<span class="appearance-current">Selected</span>':'')+'</button>'+
   '<div class="appearance-custom-actions">'+button('Edit','appearance-custom-edit','outline small','data-id="'+esc(item.id)+'"')+button('Delete','appearance-custom-delete','outline small','data-id="'+esc(item.id)+'"')+'</div></div>').join('')+'</div>':'<p class="hint">No custom palettes yet.</p>')+
  button('+ Create palette','appearance-custom-new','outline')+
  '<p class="hint">Choosing a skin starts with its matching colors. You can then choose another palette without losing the skin. Your selections sync in account settings and full backups.</p></section>';
}
function appearanceCustomEditor(paletteId=''){
 const appearance=normalizeAppearance(data.preferences?.appearance),existing=appearance.customPalettes.find(p=>p.id===paletteId);
 if(!existing&&appearance.customPalettes.length>=20)return alert('You can save up to 20 custom palettes.');
 const palette=existing||appearancePalette(appearance),colors=palette.colors;
 const colorInput=(label,key)=>'<label class="field"><span>'+label+'</span><input type="color" name="'+key+'" value="'+colors[key]+'" required></label>';
 modal(existing?'Edit custom palette':'New custom palette',
  '<form class="form appearance-custom-form" data-form="appearance-custom">'+
  '<input type="hidden" name="paletteId" value="'+esc(existing?.id||'')+'">'+
  input('Palette name','paletteName',existing?.name||'My palette','text','maxlength="36" required')+
  '<div class="appearance-color-inputs">'+colorInput('Background','background')+colorInput('Cards','surface')+colorInput('Primary accent','primary')+colorInput('Secondary accent','secondary')+'</div>'+
  '<div class="appearance-live-preview" style="--preview-bg:'+colors.background+';--preview-surface:'+colors.surface+';--preview-primary:'+colors.primary+';--preview-secondary:'+colors.secondary+'">'+
  '<strong>Everyday preview</strong><div class="appearance-preview-card"><small>CALORIES</small><b>1,420 / 1,600</b><i></i></div>'+
  '<div class="appearance-preview-card"><small>PROTEIN</small><b>112g / 130g</b><i class="secondary"></i></div></div>'+
  '<div class="form-actions"><button class="primary" type="submit">Save palette</button>'+button('Cancel','close','outline')+'</div></form>');
}


function dateHeader(label,accessibleLabel=label){
  return `<div class="date-row tracking-date">${input(label,'date',chosenDate,'date','required aria-label="'+esc(accessibleLabel||'Tracking date')+'"')}${button('Today','today','outline small','aria-label="Go to today"')}</div>`;
}

function weekSettingsPanel(){
  return `<section class="panel spaced"><h2>Your calendar</h2><form data-form="week-settings" class="form"><p class="body-copy"><strong>Weeks start Friday.</strong></p>${timeControl("dayResetMinutes",data.settings.dayResetMinutes??360,{label:"Day resets at",minutes:true,optional:false})}<button class="primary" type="submit">Save calendar settings</button></form><p class="hint">The reset time defines your tracking day. With a 6:00 AM reset, a 2:30 AM food log still belongs to the previous day.</p></section>`;
}

function importRecord(key,item,unit){
  const r=item.record;
  const title=key==='foods'||key==='foodEntries'?r.name:key==='lifts'?r.exercise:key==='transactions'?r.description:key==='bodyFat'?`${fmt(r.value)}% body fat`:`${fmt(r.value)} ${unit}`;
  const foodEntryDetails=key==='foodEntries'?`${r.date}${r.t!=null?' · '+foodTimeLabel(r.t):''} · ${fmt(r.calories*r.quantity)} cal · ${fmt(r.protein*r.quantity)}g protein${r.quantity!==1?` · ${fmt(r.quantity)} servings · ${fmt(r.calories)} cal / ${fmt(r.protein)}g each`:''}`:'';
  const details=key==='foods'?`${fmt(r.calories)} cal · ${fmt(r.protein)}g protein per serving${r.lastUsed?' · Last used '+r.lastUsed:''}`:key==='foodEntries'?foodEntryDetails:key==='lifts'?`${r.date} · ${r.sets.map(set=>`${fmt(set.weight)} ${unit} × ${set.reps}${set.difficulty?` · effort ${set.difficulty}`:''}`).join(' · ')}`:key==='weights'?r.date:key==='bodyFat'?`${r.date} · Body-fat measurement`:key==='transactions'?`${r.date}${r.time?' '+r.time:''} · ${r.kind} · $${(r.amountCents/100).toFixed(2)} · ${r.category}${r.merchant?' · '+r.merchant:''}`:r.date;
  const badges=(item.badges||[]).filter(Boolean),attention=badges.some(b=>/duplicate|Replaces|Removed|Multiple|differs/i.test(b))||item.libraryAction==='nutrition-diff';
  const rowRef=item.sourceRow?`<small class="import-row-ref">CSV row ${item.sourceRow}</small>`:'';
  const rawBank=key==='transactions'&&r.bankDescription?`<small class="finance-raw-description">Bank: ${esc(r.bankDescription)}</small>`:'';
  const sourceBank=key==='transactions'&&r.accountLabel?`<small>${esc(r.accountLabel)} · ${esc(r.statementLabel||'')}</small>`:'';
  const itemization=key==='transactions'&&r.itemization?`<small class="finance-itemized">${esc(r.itemization)}</small>`:'';
  const libraryEffect=key==='foodEntries'&&item.libraryDetail?`<div class="import-library-effect ${esc(item.libraryAction||'')}"><span aria-hidden="true">${item.libraryAction==='one-off'?'○':item.libraryAction==='existing'?'✓':item.libraryAction==='nutrition-diff'?'!':'+'}</span><strong>${esc(item.libraryDetail)}</strong></div>`:'';
  const badgeHtml=badges.length?`<div class="import-badges">${badges.map(b=>`<span class="import-badge ${/duplicate|Replaces|Removed|Multiple|differs/i.test(b)?'attention':''}">${esc(b)}</span>`).join('')}</div>`:'';
  return `<div class="list-row import-record"><div><strong>${esc(title)}</strong><small>${esc(details)}</small>${rowRef}${rawBank}${sourceBank}${itemization}${libraryEffect}${key==='lifts'&&r.notes?`<p class="import-note">${esc(r.notes)}</p>`:''}${badgeHtml}${item.previous?`<details class="import-previous"><summary>Existing record being replaced</summary>${importRecord(key,{record:item.previous,badges:[]},pendingImport.currentSettings.unit)}</details>`:''}</div></div>`;
}
function visibleImportRows(group,removed=false){
  const rows=removed?group.removedRows:group.rows;
  return pendingImport?.kind==='csv'&&group.key==='foods'&&!removed?rows.filter(row=>!row.implicit):rows;
}
function renderImportRows(groupKey,rows,unit){
  if(pendingImport?.kind==='csv'&&groupKey==='foodEntries'){
    const dates=new Map();
    for(const row of rows){const date=currentFoodTrackingDate(row.record);if(!dates.has(date))dates.set(date,[]);dates.get(date).push(row);}
    return [...dates].map(([date,dateRows])=>`<section class="import-date-block"><p class="import-date-label">${esc(niceDate(date))}<span>${dateRows.length} entr${dateRows.length===1?'y':'ies'}</span></p>${dateRows.map(row=>importRecord(groupKey,row,unit)).join('')}</section>`).join('');
  }
  return rows.map(row=>importRecord(groupKey,row,unit)).join('');
}

function importGroup(group,removed=false){
  const rows=visibleImportRows(group,removed);if(!rows.length)return'';
  const key=group.key+(removed?'-removed':''),unit=removed?pendingImport.currentSettings.unit:pendingImport.kind==='json'?pendingImport.settings.unit:data.settings.unit;
  const title=removed?'Removed '+group.label:(pendingImport.kind==='json'?'Changed '+group.label:group.key==='foods'?'Food Library changes':group.key==='foodEntries'?'Food entries':group.label);
  const open=pendingImport.kind==='csv'&&group.key==='foods'&&!removed?'':' open';
  return '<details class="import-group import-group-'+group.key+'"'+open+'><summary>'+esc(title)+'<span>'+rows.length+'</span></summary><div id="import-'+key+'">'+renderImportRows(group.key,rows.slice(0,50),unit)+'</div>'+(rows.length>50?button('Show next '+Math.min(50,rows.length-50)+' (50 of '+rows.length+' shown)','import-more','outline small','data-group="'+group.key+'" data-removed="'+removed+'" data-shown="50"'):'')+'</details>';
}

function expandImportGroup(el){
  if(!pendingImport)return;const g=pendingImport.groups.find(g=>g.key===el.dataset.group);if(!g)return;
  const removed=el.dataset.removed==='true',rows=visibleImportRows(g,removed),shown=Number(el.dataset.shown),next=Math.min(shown+50,rows.length);
  const unit=removed?pendingImport.currentSettings.unit:pendingImport.kind==='json'?pendingImport.settings.unit:data.settings.unit;
  document.querySelector('#import-'+g.key+(removed?'-removed':'')).insertAdjacentHTML('beforeend',renderImportRows(g.key,rows.slice(shown,next),unit));
  if(next===rows.length)el.remove();else{el.dataset.shown=next;el.textContent='Show next '+Math.min(50,rows.length-next)+' ('+next+' of '+rows.length+' shown)';}
}

function bankPreviewRecord(row,group){
 const bank=row.record,selected=group==='matched'?row.receipt:null;
 const candidates=(bank.kind==='expense'&&bank.bankDirection==='debit'?bankReceiptCandidates(bank,data.transactions,bankCandidateSort,bankCandidateSearch):[]).slice(0,30);
 const suggested=group==='review'?candidates[0]?.tx:null,compared=selected||suggested;
 const difference=compared?bank.amountCents-compared.amountCents:0;
 const candidatesHtml=candidates.length?candidates.map(c=>
  '<div class="bank-candidate"><span><strong>'+esc(c.tx.merchant||c.tx.description)+'</strong>'+
  '<small>Account '+esc(c.tx.accountLabel||'unspecified')+' · Purchased '+esc(budgetDateLong(c.tx.purchaseDate||c.tx.date))+
  (c.tx.postedDate?' · Posted '+esc(budgetDateLong(c.tx.postedDate)):' · Not posted')+'</small>'+
  '<small>Receipt '+budgetMoney(c.tx.amountCents)+' · Difference '+(c.differenceCents>=0?'+':'−')+
   budgetMoney(Math.abs(c.differenceCents))+' · '+c.days+' day'+(c.days===1?'':'s')+' apart</small></span>'+
  button('Match','bank-match-select','outline small','data-id="'+esc(bank.id)+'" data-receipt="'+esc(c.tx.id)+'"')+'</div>').join(''):
  '<p class="hint">No matching search results. Try another merchant search or clear the filter.</p>';
 return '<div class="bank-review-row">'+
  '<div class="bank-review-pair"><div class="bank-review-bank"><small>Bank charge</small><strong>'+
  esc(bank.bankDescription)+'</strong><small>Account '+esc(bank.accountLabel)+' · Posted '+
  esc(budgetDateLong(bank.date))+'</small><b>'+budgetMoney(bank.amountCents)+'</b>'+
  (row.badges?.length?'<small>'+esc(row.badges.join(' · '))+'</small>':'')+'</div>'+
  (compared?'<div class="bank-review-receipt"><small>'+(selected?'Matched receipt':'Possible receipt · not yet linked')+
   '</small><strong>'+esc(compared.merchant||compared.description)+'</strong>'+
   '<small>Account '+esc(compared.accountLabel||'unspecified')+' · Purchased '+
   esc(budgetDateLong(compared.purchaseDate||compared.date))+
   (compared.postedDate?' · Posted '+esc(budgetDateLong(compared.postedDate)):' · Not posted')+'</small>'+
   '<b>Receipt '+budgetMoney(compared.amountCents)+'</b>'+
   '<small>Difference '+(difference>=0?'+':'−')+budgetMoney(Math.abs(difference))+'</small>'+
   (selected&&row.automatic?'<small>Automatic suggestion · verify before confirming</small>':'')+
   (suggested?button('Match this receipt','bank-match-select','outline small',
    'data-id="'+esc(bank.id)+'" data-receipt="'+esc(suggested.id)+'"'):'')+'</div>':'')+
   '</div>'+
   '<div class="bank-review-actions">'+button('Import separately','bank-choice-new','outline small','data-id="'+esc(bank.id)+'"')+
   button('Leave unresolved','bank-choice-defer','outline small','data-id="'+esc(bank.id)+'"')+'</div>'+
   '<details class="bank-candidate-details"><summary>All candidates · choose or override</summary>'+
   '<div class="bank-candidate-list">'+candidatesHtml+'</div></details></div>';
}
function bankReviewMarkup(plan){
 const review=plan.bankReview||{matched:[],needsReview:[],newRows:[]};
 const group=(name,rows,key)=>'<details class="import-group bank-review-group" open><summary>'+name+' ('+rows.length+')</summary>'+
  (rows.length?rows.map(row=>bankPreviewRecord(row,key)).join(''):'<p class="hint">None</p>')+'</details>';
 return '<section class="bank-review-controls"><label class="field"><span>Sort receipts</span><select data-bank-sort>'+
  '<option value="amount"'+(bankCandidateSort==='amount'?' selected':'')+'>Closest amount</option>'+
  '<option value="date"'+(bankCandidateSort==='date'?' selected':'')+'>Closest date</option></select></label>'+
  '<label class="field"><span>Search receipt merchants</span><input type="search" data-bank-search value="'+esc(bankCandidateSearch)+
  '" placeholder="Walmart, restaurant…"></label></section>'+
  group('Matched',review.matched,'matched')+group('Needs review',review.needsReview,'review')+
  group('New',review.newRows,'new')+
  '<p class="hint">Matched charges update their original receipt, not create a second purchase. Unresolved rows are saved for later review. Check automatic matches before confirming.</p>';
}
function showImportReview(plan,saveError=''){
  const json=plan.kind==='json',incomingCount=json?plan.groups.reduce((n,g)=>n+g.total,0):(plan.display?.count??plan.changeCount);
  const bankInfo=plan.kind==='bank'&&plan.bankDetails?
   '<section class="finance-bank-review"><strong>'+esc(plan.bankDetails.accountLabel)+' · '+esc(plan.bankDetails.statementLabel)+'</strong>'+
   '<small>'+esc(plan.bankDetails.format)+' · '+plan.bankDetails.negative+' withdrawals · '+plan.bankDetails.positive+' credits · '+plan.bankDetails.skipped+' non-transaction rows skipped'+(plan.bankDetails.zeroAmountSkipped?' (including '+plan.bankDetails.zeroAmountSkipped+' $0.00 notices)':'')+'</small>'+
   '<p>Bank date is the posted date. Review transfer and refund classifications before confirming.</p></section>':'';

  const labels={calories:'Daily calories',protein:'Daily protein (g)',heightInches:'Height (inches)',unit:'Weight unit',weekStart:'Week starts on',dayResetMinutes:'Day resets at'};
  const settingValue=(key,value)=>key==='weekStart'?weekDays[value]:key==='dayResetMinutes'?clockLabel(value):typeof value==='object'?JSON.stringify(value):String(value);
  const settingsChanges=plan.settingChanges.map(change=>'<div class="list-row import-record"><div><strong>'+esc(labels[change.key]||change.key)+'</strong><small>'+esc(settingValue(change.key,change.from))+' → '+esc(settingValue(change.key,change.to))+'</small><span class="import-badge attention">Replaces setting</span></div></div>').join('');
  const promptChange=plan.promptChanged?'<div class="list-row import-record"><div><strong>Daily weight-prompt date</strong><small>'+esc(plan.currentPromptDate||'Not set')+' → '+esc(plan.promptDate||'Not set')+'</small><span class="import-badge attention">Changes</span></div></div>':'';
  const otherChanges=plan.otherChanges.map(change=>'<div class="list-row import-record"><div><strong>'+esc(change.label)+'</strong><small>'+esc(change.detail||change.from+' → '+change.to)+'</small><span class="import-badge attention">Changes</span></div></div>').join('');
  if(plan.kind==='enrichment'&&!plan.selectedIds)
    plan.selectedIds=new Set(plan.groups.flatMap(g=>g.rows.map(row=>row.record.id)));
  const changedGroups=plan.kind==='bank'?bankReviewMarkup(plan):plan.kind==='enrichment'?
    '<section class="finance-batch-select"><p>'+plan.selectedIds.size+' of '+
    plan.groups.reduce((n,g)=>n+g.rows.length,0)+' proposed changes selected</p>'+
    button('Select all','classification-select-all','outline small')+
    button('Select none','classification-select-none','outline small')+'</section>'+
    plan.groups.flatMap(g=>g.rows).map(row=>{
     const tx=row.record,original=row.previous||{},fields=['kind','description','category','subcategory','merchant','note','purchaseDate','time','itemization'];
     const changes=fields.filter(field=>String(tx[field]||'')!==String(original[field]||'')).map(field=>
      '<div class="finance-review-diff"><small>'+esc(field)+': '+esc(String(original[field]||'(empty)'))+
      ' → '+esc(String(tx[field]||'(empty)'))+'</small></div>').join('');
     return '<label class="list-row import-record finance-batch-row"><input type="checkbox" data-enrichment-choice data-id="'+
       esc(tx.id)+'"'+(plan.selectedIds.has(tx.id)?' checked':'')+'>'+
       '<span><strong>'+esc(tx.description)+'</strong><small>'+esc(tx.date)+' · '+formatFinanceAmount(tx.amountCents)+'</small>'+
       changes+'</span></label>';
    }).join(''):
    plan.groups.map(g=>importGroup(g)).join('');
  const removedGroups=json?plan.groups.map(g=>importGroup(g,true)).join(''):'';
  const changesBody=plan.changeCount?settingsChanges+promptChange+otherChanges+changedGroups+removedGroups:'<p class="empty">No data changes detected in this file.</p>';
  const errors=plan.errors.length?'<div class="import-alert" role="alert"><strong>Cannot import · '+plan.errors.length+' issue'+(plan.errors.length===1?'':'s')+'</strong><p>Fix the file and preview it again. No records will be committed.</p><ul>'+plan.errors.map(e=>'<li>'+esc(e)+'</li>').join('')+'</ul></div>':'';
  const warnings=plan.warnings.length?'<details class="import-alert import-needs-review" open><summary>Needs review · '+plan.warnings.length+' warning'+(plan.warnings.length===1?'':'s')+'</summary><ul>'+plan.warnings.map(w=>'<li>'+esc(w)+'</li>').join('')+'</ul></details>':'';
  const saveAlert=saveError?'<div class="import-alert" role="alert"><strong>Import was not saved</strong><p>'+esc(saveError)+'</p><p>Your current in-memory records are unchanged.</p></div>':'';
  const cleanStatus=!saveError&&!plan.errors.length&&!plan.warnings.length?'<div class="import-clean-status"><span>✓</span><strong>No conflicts detected</strong></div>':'';
  const library=plan.display?.foodLibrarySummary;
  const libraryBits=!json&&library?[library.newSaved?library.newSaved+' new Saved Food'+(library.newSaved===1?'':'s'):'',library.existing?library.existing+' existing Saved Food'+(library.existing===1?'':'s'):'',library.oneOff?library.oneOff+' one-off entr'+(library.oneOff===1?'y':'ies'):'',library.nutritionDiff?library.nutritionDiff+' nutrition difference'+(library.nutritionDiff===1?'':'s'):''].filter(Boolean):[];
  const csvHead=!json?'<section class="import-human-summary"><p class="eyebrow">'+(plan.kind==='enrichment'?'READY TO CLARIFY':'READY TO IMPORT')+'</p><h3>'+esc(plan.display?.label||((plan.display?.count??plan.changeCount)+' items to import'))+'</h3>'+(libraryBits.length?'<p>'+esc(libraryBits.join(' · '))+'</p>':'')+'</section>':'';
  const jsonSummary=json?'<div class="import-summary import-summary-compact"><p class="eyebrow">JSON BACKUP</p><p>'+incomingCount+' incoming tracked records · '+plan.unchanged+' unchanged items omitted'+(plan.duplicates?' · '+plan.duplicates+' possible duplicates':'')+'</p><strong>This confirmation replaces all current data with the reviewed backup.</strong></div>':'';
  modal('Review import','<p class="import-filename">'+esc(plan.filename)+'</p><div class="import-scroll" tabindex="0" aria-label="Import changes">'+bankInfo+csvHead+saveAlert+errors+warnings+cleanStatus+jsonSummary+'<section class="import-changes">'+(json?'<div class="import-changes-head"><p class="eyebrow">CHANGES</p><h3>'+plan.changeCount+' proposed change'+(plan.changeCount===1?'':'s')+'</h3></div>':'')+changesBody+'</section></div><div class="import-footer"><p>'+(json?'Confirmation replaces the current data with this backup. Unchanged items are omitted from the preview.':'Review each proposed change. The existing notebook is not modified until you confirm.')+'</p><div class="form-actions">'+(plan.candidate?button(json?'Confirm replacement':plan.kind==='enrichment'?'Apply clarifications':'Confirm import','commit-import',json?'danger filled':'primary'):button('Choose another file',plan.liftHistoryImport?'lift-history-import-open':plan.kind==='bank'?'finance-bofa-import':plan.kind==='enrichment'?'finance-enrichment-paste':'choose-import','primary',plan.kind==='bank'||plan.kind==='enrichment'?'':'data-kind="'+plan.kind+'" data-source="'+esc(plan.source||'file')+'"'))+button('Cancel','close','outline')+'</div></div>');
  document.querySelector('.modal').classList.add('import-dialog');
}

async function commitImport(){
  const plan=pendingImport;if(!plan?.candidate||importSaving)return;
  if(plan.base!==JSON.stringify(data)){plan.errors.push('Current data changed. Cancel and preview this file again.');plan.candidate=null;showImportReview(plan);return;}
  const active=session,owner=account?.uid,candidate=structuredClone(plan.candidate),workspaceMode=Boolean(offlineWorkspace);
  if(plan.kind==='enrichment'&&plan.selectedIds){
   if(!plan.selectedIds.size)return alert('Select at least one change to apply.');
   const originals=new Map(data.transactions.map(tx=>[tx.id,tx]));
   candidate.transactions=candidate.transactions.map(tx=>plan.selectedIds.has(tx.id)?tx:structuredClone(originals.get(tx.id)||tx));
  }
  close(true);importSaving=true;cloudBusy=!workspaceMode&&Boolean(account);render();
  try{
    if(workspaceMode){
      data=candidate;storeOfflineWorkspace(data,true);cloudMessage='Offline JSON workspace · saved on this device';
    }else if(account)await active.save(candidate);else save(candidate);
    if(!workspaceMode&&(session!==active||account?.uid!==owner))return;
    data=candidate;
    if(!workspaceMode&&!account)deviceData=structuredClone(candidate);
    else if(!workspaceMode&&owner){
      // Full and section imports bypass persist(), so they must acknowledge
      // cloud confirmation and retire any old device recovery as well.
      try{cloudConfirmed=writeCloudConfirmed(owner,active.revision,candidate);}catch{
       cloudConfirmed={uid:owner,revision:active.revision,updatedAt:isoNow(),data:structuredClone(candidate)};
      }
      clearCloudRecovery(owner);cloudRecovery=null;cloudRecoveryConflict=null;
      cloudPending=false;cloudMessage='Saved to your account';
    }
    importSaving=false;cloudBusy=false;render();
    alert(plan.kind==='json'?(workspaceMode?'Workspace JSON replaced.':'Backup restored.'):`${plan.display?.count??plan.changeCount} item${(plan.display?.count??plan.changeCount)===1?'':'s'} imported.`);
  }catch(error){
    if(!workspaceMode&&(session!==active||account?.uid!==owner))return;
    importSaving=false;cloudBusy=false;render();pendingImport=plan;showImportReview(plan,workspaceMode?error.message:describeCloudError(error));
  }finally{importSaving=false;if(!workspaceMode&&session===active)cloudBusy=false;}
}

function healthPanel(){
  if(offlineWorkspace||!account)return '';
  return `<section class="panel spaced"><h2>Weight & body fat sync</h2><p class="body-copy">Use an iPhone Shortcut to send your latest weight and, when available, body-fat percentage. Everyday checks when you open or return to the app. Your Home Screen icon stays the same.</p><p role="status">${esc(healthState.status||'Not connected. Weight access is granted in Shortcuts on your iPhone.')}</p>${healthState.enabled?`${button('Check Health','health-check','outline')}${button('Shortcut setup','health-setup','outline')}${button('Disconnect','health-disconnect','text-btn')}`:button('Connect Health Shortcut','health-enable','primary')}<p class="hint">Weight and body fat sync independently and may have different dates. Either measurement may be submitted by itself. Existing manual readings of the same type/date are kept. Everyday does not write back to Apple Health.</p></section>`;
}
async function syncHealth(force=false){
 if(demoMode)return;
  if(offlineWorkspace||!cloudApi?.health||!account||!session?.ready||cloudBusy||cloudPending||importSaving||document.querySelector('.modal'))return;
  if(!force&&(page==='settings'||document.activeElement?.matches('input,textarea,select')||Date.now()-healthCheckedAt<30000))return;
  const active=session,healthEpoch=userInteractionEpoch;healthCheckedAt=Date.now();cloudBusy=true;
  try{
    const result=await cloudApi.health.pull(active.uid,active.revision);
    if(session!==active)return;
    healthState=result;
    if(result.data){
      active.revision=result.revision;
      if(cloudPending){
        // A log was recorded locally while iOS was resuming this Health pull.
        // Never replace that newer notebook with the Health response.
        cloudRecoveryConflict=cloudRecovery||readCloudRecovery(active.uid);
        cloudMessage='Device edits saved · review cloud changes before syncing';
      }else{data=result.data;cloudMessage='Saved to your account';}
    }
  }catch(error){if(session===active)healthState={...healthState,status:error.code==='permission-denied'?'Setup needs the updated Firebase rules. Existing tracking still works.':describeCloudError(error)};}
  finally{if(session===active){
    cloudBusy=false;
    renderFromBackground(healthEpoch);
    if(cloudPending&&!cloudRecoveryConflict&&session?.ready)void persist();
    else promptWeight();
  }}
}
async function healthAction(action){
  if(offlineWorkspace||!account||!session?.ready||!cloudApi?.health)return;
  if(action==='health-check'){await syncHealth(true);return;}
  if(action==='health-setup'){showHealthSetup();return;}
  if(action==='health-copy'){
    try{await navigator.clipboard.writeText(cloudApi.health.url(healthState.token));document.querySelector('#health-copy-status').textContent='Copied. Paste it only into your own Shortcut.';}
    catch{document.querySelector('#health-copy-status').textContent='Copy the address from the field below.';document.querySelector('#health-url').select();}return;
  }
  if(action==='health-enable'&&!confirm('Connect Apple Health measurements? Your Shortcut may upload weight and/or body-fat percentage with their own dates to Firebase. Anyone with the private sync address can submit weight to this connection, so keep it private. You can revoke it with Disconnect.'))return;
  if(action==='health-disconnect'&&!confirm('Disconnect this Shortcut? Its sync address will stop working. Previously imported weights will remain.'))return;
  const active=session;cloudBusy=true;
  try{
    if(action==='health-enable'){
      const token=await cloudApi.health.enable(active.uid);if(session!==active)return;
      healthState={enabled:true,token,status:'Waiting for your first Shortcut sync.'};
    }else if(action==='health-disconnect'){
      await cloudApi.health.disable(active.uid);if(session!==active)return;
      healthState={enabled:false,status:'Disconnected. Previously imported weights are unchanged.'};
    }
  }catch(error){if(session===active)healthState={...healthState,status:describeCloudError(error)};}
  finally{if(session===active){cloudBusy=false;render();if(action==='health-enable'&&healthState.enabled)showHealthSetup();}}
}
function showHealthSetup(){
  if(!healthState.token)return;
  modal('Set up Health sync',`<p class="body-copy">Keep your existing Everyday Home Screen icon. Use a separate Sync Everyday Health Shortcut to send your latest scale readings.</p><p class="hint">This private address permits weight and body-fat submissions. Do not share it or publish a Shortcut containing it. Disconnect revokes it.</p>${button('Copy private sync address','health-copy','primary')}<p id="health-copy-status" role="status"></p><label class="field"><span>Private sync address</span><textarea id="health-url" readonly rows="3">${esc(cloudApi.health.url(healthState.token))}</textarea></label><p class="body-copy">Follow the <a href="health-shortcut.html" target="_blank" rel="noopener">Shortcut setup instructions</a>. You can send Weight and Body Fat Percentage independently, each with its own Value and Start Date, using this address. No Google password or Firebase administrator key goes into the Shortcut.</p><p class="hint">Only the latest submitted scale reading waits here. Open Everyday after syncing to import it. Repeated or older readings are ignored; historical backfill and Health deletions are not synced.</p>`);
}
document.addEventListener('input',event=>{
 if(event.target.matches?.('[name=buddySetup]')&&event.target.closest('#buddy-root')){
   buddyReadSetupDraft();saveCriticalLocalCopy();return;
 }
 if(event.target.matches?.('[name=buddyWeight],[name=buddyReps],[name=buddyNotes]')){
   if(event.target.closest('.routine-history-editor'))routineHistoryCaptureDraft();
   else if(event.target.closest('.buddy-completed-editor'))buddyCompletedEditorRead();
   else{buddyReadEditor();buddyReadNotes();saveCriticalLocalCopy();}
 }
});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')captureCriticalLocalState();else{scheduleStandaloneViewportRecovery();resumePendingCloudSave();void checkLatestRelease();void syncHealth();void refreshStorageProtection(false);}});
window.addEventListener('pageshow',()=>{scheduleStandaloneViewportRecovery();resumePendingCloudSave();void checkLatestRelease();void syncHealth();void refreshStorageProtection(false);});
window.addEventListener('focus',()=>{scheduleStandaloneViewportRecovery();resumePendingCloudSave();void checkLatestRelease();void syncHealth();});
// Correct document-level shifts after rotation without changing the active
// page or its internal scroll offset.
window.addEventListener('orientationchange',scheduleStandaloneViewportRecovery);
window.addEventListener('resize',()=>{if(window.matchMedia?.('(display-mode: standalone)')?.matches||navigator.standalone===true)scheduleStandaloneViewportRecovery();});
void checkLatestRelease();
