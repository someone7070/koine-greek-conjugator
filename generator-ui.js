import {speakGreek,respellGreek} from './pronunciation.js';
import {makeExercise,gradeExercise,varySentence} from './generator-core.js';
const $=id=>document.getElementById(id);
let direction='gr-en',tense='all',exercise=null,chosen=[],checked=false;
const nextSeed=()=>crypto.getRandomValues(new Uint32Array(1))[0];
function newExercise(seed=nextSeed(),sentenceId) {
  globalThis.speechSynthesis?.cancel();
  $('gen-speech-status').textContent='';
  exercise=makeExercise({seed,direction,tense,sentenceId});
  chosen=[];checked=false;
  $('gen-prompt').textContent=exercise.prompt;
  $('gen-prompt').lang=direction==='gr-en'?'grc':'en';
  $('gen-feedback').textContent='';
  $('gen-feedback').className='feedback';
  $('gen-analysis').hidden=true;
  $('gen-analysis').replaceChildren();
  render();
}
function render(){
  const reveal=direction==='gr-en'||checked;
  $('gen-speak').hidden=!reveal;
  $('gen-rate-label').hidden=!reveal;
  $('gen-guide').hidden=!reveal||!$('gen-guide-toggle').checked;
  $('gen-guide').textContent=reveal&&$('gen-guide-toggle').checked?respellGreek(exercise.sentence.greek):'';
  $('gen-bank').replaceChildren();
  $('gen-answer').replaceChildren();
  function tile(parent,t,selected){
    const b=document.createElement('button');
    b.type='button';b.className='parser-word';b.textContent=t.text;b.lang=direction==='en-gr'?'grc':'en';
    b.disabled=checked||(!selected&&chosen.includes(t.id));
    b.onclick=()=>{if(selected)chosen=chosen.filter(id=>id!==t.id);else chosen.push(t.id);render();};
    parent.append(b);
  }
  for (const id of chosen) tile($('gen-answer'),exercise.bank.find(t=>t.id===id),true);
  for (const t of exercise.bank) tile($('gen-bank'),t,false);
  $('gen-submit').disabled=checked||!chosen.length;
  $('gen-reset').disabled=!chosen.length;
  $('gen-reset').textContent=checked?'Retry':'Reset';
}
function submit(){
  const result=gradeExercise(exercise,chosen);
  checked=true;
  $('gen-feedback').textContent=result.explanation;
  $('gen-feedback').className='feedback '+(result.correct?'correct':'incorrect');
  const answer=document.createElement('p');answer.lang='grc';answer.textContent=result.greek;
  const english=document.createElement('p');english.textContent=result.english;
  $('gen-analysis').append(answer,english);
  const details=document.createElement('details');
  const title=document.createElement('summary');title.textContent='Word-by-word analysis';details.append(title);
  for(const t of result.analysis){
    const line=document.createElement('p');line.textContent=t.text+' — '+Object.values(t.features).join(', ')+' · '+t.role;details.append(line);
  }
  $('gen-analysis').append(details);
  $('gen-analysis').hidden=false;render();
}
export function openGenerator(){ if(!exercise)newExercise(); }
$('gen-gr-en').onclick=()=>{direction='gr-en';$('gen-gr-en').classList.add('active');$('gen-en-gr').classList.remove('active');$('gen-gr-en').setAttribute('aria-pressed','true');$('gen-en-gr').setAttribute('aria-pressed','false');newExercise(exercise?.seed,exercise?.sentenceId);};
$('gen-en-gr').onclick=()=>{direction='en-gr';$('gen-en-gr').classList.add('active');$('gen-gr-en').classList.remove('active');$('gen-en-gr').setAttribute('aria-pressed','true');$('gen-gr-en').setAttribute('aria-pressed','false');newExercise(exercise?.seed,exercise?.sentenceId);};
$('gen-tense').onchange=e=>{tense=e.target.value;newExercise();};
$('gen-submit').onclick=submit;
$('gen-reset').onclick=()=>newExercise(exercise.seed,exercise.sentenceId);
$('gen-next').onclick=()=>newExercise();

$('gen-vary').onclick=()=>{const seed=nextSeed();const variant=varySentence({sentenceId:exercise.sentenceId,seed});tense='all';$('gen-tense').value=tense;newExercise(seed,variant.id);};

$('gen-speak').onclick=()=>{if(exercise&&(direction==='gr-en'||checked))speakGreek(exercise.sentence.greek,{rate:Number($('gen-rate').value),onStatus:message=>$('gen-speech-status').textContent=message});};

function preference(key,fallback){try{return localStorage.getItem(key)??fallback;}catch{return fallback;}}
function savePreference(key,value){try{localStorage.setItem(key,value);}catch{}}
$('gen-guide-toggle').checked=preference('logos-guide','true')==='true';
$('gen-rate').value=preference('logos-rate','0.85');
if(!$('gen-rate').value)$('gen-rate').value='0.85';
$('gen-guide-toggle').onchange=()=>{savePreference('logos-guide',String($('gen-guide-toggle').checked));if(exercise)render();};
$('gen-rate').onchange=()=>savePreference('logos-rate',$('gen-rate').value);
