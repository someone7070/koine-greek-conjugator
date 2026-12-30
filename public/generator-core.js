import {respellGreek} from './pronunciation.js';
// Experimental authored lexicon and deterministic bilingual construction engine.
// No external text, runtime AI, browser state, or dependency on the legacy quiz.
const noun = (id, gender, en, forms, tags) => ({id,gender,en,forms,tags});
const nouns = [
  noun('apostle','m',['apostle','apostles'],['ἀπόστολος','ἀπόστολοι','ἀπόστολον','ἀποστόλους'],['person']),
  noun('disciple','m',['disciple','disciples'],['μαθητής','μαθηταί','μαθητήν','μαθητάς'],['person']),
  noun('servant','m',['servant','servants'],['δοῦλος','δοῦλοι','δοῦλον','δούλους'],['person']),
  noun('prophet','m',['prophet','prophets'],['προφήτης','προφῆται','προφήτην','προφήτας'],['person']),
  noun('angel','m',['angel','angels'],['ἄγγελος','ἄγγελοι','ἄγγελον','ἀγγέλους'],['person']),
  noun('woman','f',['woman','women'],['γυνή','γυναῖκες','γυναῖκα','γυναῖκας'],['person']),
  noun('sister','f',['sister','sisters'],['ἀδελφή','ἀδελφαί','ἀδελφήν','ἀδελφάς'],['person']),
  noun('child','n',['child','children'],['παιδίον','παιδία','παιδίον','παιδία'],['person']),
  noun('bread','m',['bread'],['ἄρτος',null,'ἄρτον'],['food']),
  noun('fruit','m',['fruit'],['καρπός',null,'καρπόν'],['food']),
  noun('water','n',['water'],['ὕδωρ',null,'ὕδωρ'],['drink']),
  noun('wine','m',['wine'],['οἶνος',null,'οἶνον'],['drink']),
  noun('cross','m',['cross','crosses'],['σταυρός','σταυροί','σταυρόν','σταυρούς'],['object']),
  noun('stone','m',['stone','stones'],['λίθος','λίθοι','λίθον','λίθους'],['object']),
  noun('house','m',['house','houses'],['οἶκος','οἶκοι','οἶκον','οἴκους'],['place']),
  noun('city','f',['city','cities'],['πόλις','πόλεις','πόλιν','πόλεις'],['place']),
  noun('temple','n',['temple','temples'],['ἱερόν','ἱερά','ἱερόν','ἱερά'],['place'])
];
const articles = {m:['ὁ','οἱ','τόν','τούς'],f:['ἡ','αἱ','τήν','τάς'],n:['τό','τά','τό','τά']};
const verb = (id, lemma, frame, tense, voice, gr, en, tags=[]) => ({id,lemma,frame,tense,voice,gr,en,tags});
const verbs = [
  verb('see-present','βλέπω','transitive','present','active',['βλέπει','βλέπουσιν'],['sees','see'],['person','object','place','food','drink']),
  verb('see-aorist','ὁράω','transitive','aorist','active',['εἶδεν','εἶδον'],['saw','saw'],['person','object','place','food','drink']),
  verb('send-present','πέμπω','transitive','present','active',['πέμπει','πέμπουσιν'],['sends','send'],['person']),
  verb('send-aorist','πέμπω','transitive','aorist','active',['ἔπεμψεν','ἔπεμψαν'],['sent','sent'],['person']),
  verb('love-present','ἀγαπάω','transitive','present','active',['ἀγαπᾷ','ἀγαπῶσιν'],['loves','love'],['person']),
  verb('eat-present','ἐσθίω','transitive','present','active',['ἐσθίει','ἐσθίουσιν'],['eats','eat'],['food']),
  verb('eat-aorist','ἐσθίω','transitive','aorist','active',['ἔφαγεν','ἔφαγον'],['ate','ate'],['food']),
  verb('drink-present','πίνω','transitive','present','active',['πίνει','πίνουσιν'],['drinks','drink'],['drink']),
  verb('drink-aorist','πίνω','transitive','aorist','active',['ἔπιεν','ἔπιον'],['drank','drank'],['drink']),
  verb('walk-present','περιπατέω','intransitive','present','active',['περιπατεῖ','περιπατοῦσιν'],['walks','walk']),
  verb('pray-present','προσεύχομαι','intransitive','present','middle',['προσεύχεται','προσεύχονται'],['prays','pray']),
  verb('go-present','πορεύομαι','directional','present','middle',['πορεύεται','πορεύονται'],['goes','go'],['place'])
];
// Explicit future forms, sharing the same semantic frames.
for(const [base,gr,en] of [
 ['send-present',['πέμψει','πέμψουσιν'],'send'],
 ['eat-present',['φάγεται','φάγονται'],'eat'],
 ['drink-present',['πίεται','πίονται'],'drink'],
 ['walk-present',['περιπατήσει','περιπατήσουσιν'],'walk'],
 ['pray-present',['προσεύξεται','προσεύξονται'],'pray'],
 ['go-present',['πορεύσεται','πορεύσονται'],'go'],
 ['love-present',['ἀγαπήσει','ἀγαπήσουσιν'],'love'],
 ['see-aorist',['ὄψεται','ὄψονται'],'see']
]){
 const v=verbs.find(x=>x.id===base);
 verbs.push({...v,id:base.split('-')[0]+'-future',tense:'future',voice:['eat','drink','pray','go','see'].includes(en)?'middle':'active',gr,en:['will '+en,'will '+en]});
}
const TENSES=['all','present','aorist','future'];
export const directions=['gr-en','en-gr'];
const normalize = s => s.normalize('NFC').toLocaleLowerCase('el');
const capital = s => s.charAt(0).toUpperCase()+s.slice(1);
// Final acute becomes grave before another word. Do not change an accent on an earlier syllable.
function grave(s) {
  const d=s.normalize('NFD');
  const i=d.lastIndexOf('\u0301');
  if(i<0 || /[αεηιουω]/iu.test(d.slice(i+1))) return s;
  return (d.slice(0,i)+'\u0300'+d.slice(i+1)).normalize('NFC');
}
function token(text,lemma,features,role) { return {text,lemma,features,role}; }
function np(n,num,c,role) {
  const i=(c==='accusative'?2:0)+num;
  const f={case:c,gender:n.gender,number:num?'plural':'singular'};
  return {gr:[token(articles[n.gender][i],'ὁ',{pos:'article',...f},role),token(n.forms[i],n.forms[0],{pos:'noun',...f},role)],en:['the',n.en[num]]};
}
const subjectChoices=nouns.filter(n=>n.tags.includes('person')).flatMap(n=>[0,1].filter(num=>!(num===1&&n.gender==='n')&&n.forms[num]).map(num=>({n,num})));
function enumerate() {
  const out=[];
  for(const v of verbs) for(const s of subjectChoices) {
    if(v.frame==='intransitive') {out.push({v,s,o:null});continue;}
    for(const n of nouns.filter(n=>n.tags.some(t=>v.tags.includes(t)))) for(const num of [0,1]) {
      if(!n.forms[2+num] || !n.en[num]) continue;
      // Directional phrases use singular destinations. Allow distinct people of the same kind.
      if(v.frame==='directional' && num) continue;
      if(v.frame==='transitive' && s.n.id===n.id && s.num===num && n.gender==='n') continue;
      out.push({v,s,o:{n,num}});
    }
  }
  return out;
}
const combinations=enumerate();
const seedCheck = n => { if(!Number.isSafeInteger(n)||n<0||n>4294967295) throw new Error('seed must be an integer from 0 to 4294967295'); return n; };
function rng(seed) {
  let state=seedCheck(seed)>>>0;
  return ()=>{state=(state+0x6D2B79F5)>>>0;let t=state;t=Math.imul(t^(t>>>15),t|1);t^=t+Math.imul(t^(t>>>7),t|61);return ((t^(t>>>14))>>>0)/4294967296;};
}
function shuffle(a,random) { a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a; }
function render(c) {
  const {v,s,o}=c;
  const subject=np(s.n,s.num,'nominative','subject');
  const pred=token(v.gr[s.num],v.lemma,{pos:'verb',tense:v.tense,voice:v.voice,mood:'indicative',person:3,number:s.num?'plural':'singular'},'predicate');
  const obj=o?np(o.n,o.num,'accusative',v.frame==='directional'?'destination':'object'):null;
  const grTail=obj?(v.frame==='directional'?[token('εἰς','εἰς',{pos:'preposition',governs:'accusative'},'destination'),...obj.gr]:obj.gr):[];
  const enTail=obj?(v.frame==='directional'?['to',...obj.en]:obj.en):[];
  const greekOrder=[...subject.gr,pred,...grTail];
  const surface=arr=>arr.map((t,i)=>({...t,text:i<arr.length-1?grave(t.text):t.text}));
  const greekTokens=surface(greekOrder);
  // SVO and VSO are controlled accepted variants, not an arbitrary permutation.
  const alt=surface([pred,...subject.gr,...grTail]);
  const englishTokens=[...subject.en,...v.en[s.num].split(" "),...enTail];
  const greek=capital(greekTokens.map(t=>t.text).join(' '))+'.';
  const english=capital(englishTokens.join(' '))+'.';
  return {id:[v.id,s.n.id,s.num,o?.n.id??'-',o?.num??'-'].join(':'),origin:'generated',frame:v.frame,tense:v.tense,
    subject:{id:s.n.id,number:s.num?'plural':'singular'},object:o?{id:o.n.id,number:o.num?'plural':'singular',tags:o.n.tags}:null,
    verb:v.id,greek,english,greekTokens,englishTokens,greekOrders:[greekTokens,alt].map(a=>a.map(t=>t.text))};
}
export function generate({seed=0,tense='all'}={}) {
  if(!TENSES.includes(tense)) throw new Error('tense must be all, present, aorist, or future');
  const eligible=combinations.filter(c=>tense==='all'||c.v.tense===tense);
  const random=rng(seed);
  const frames=[...new Set(eligible.map(c=>c.v.frame))];
  const frame=frames[Math.floor(random()*frames.length)];
  const inFrame=eligible.filter(c=>c.v.frame===frame);
  const ids=[...new Set(inFrame.map(c=>c.v.id))];
  const id=ids[Math.floor(random()*ids.length)];
  const pool=inFrame.filter(c=>c.v.id===id);
  return render(pool[Math.floor(random()*pool.length)]);
}
export function sentenceById(id){
 const c=combinations.find(c=>[c.v.id,c.s.n.id,c.s.num,c.o?.n.id??'-',c.o?.num??'-'].join(':')===id);
 if(!c)throw new Error('unknown sentence ID');
 return render(c);
}
export function varySentence({sentenceId,seed=0}={}){
 const original=sentenceById(sentenceId);
 const pool=combinations.filter(c=>c.v.id.split('-')[0]===original.verb.split('-')[0] && c.s.n.id===original.subject.id && (c.o?.n.id??null)===(original.object?.id??null)).map(render).filter(x=>x.id!==sentenceId);
 if(!pool.length)throw new Error('no grammatical variation available');
 return pool[Math.floor(rng(seed)()*pool.length)];
}
export function enumerateSentences() {return combinations.map(render);}
const distractors={
  'gr-en':['a','with','from','king','voice','they','went','hears','quickly','horse','stones','walks','bread'],
  'en-gr':['ὁ','ἡ','τὸ','τὸν','τὴν','οἱ','λόγος','κύριος','ἔρχεται','ἐκ','εἰς','τοῦ','ἀγάπη','βλέπει','ἄρτον']
};
const signature=arr=>arr.map(normalize).join('\u0001');
const same=(a,b)=>signature(a)===signature(b);
const multiset=arr=>signature([...arr].map(normalize).sort());
export function makeExercise({seed=0,direction='gr-en',tense='all',sentenceId}={}) {
  if(!directions.includes(direction)) throw new Error('direction must be gr-en or en-gr');
  const sentence=sentenceId===undefined?generate({seed,tense}):sentenceById(sentenceId);
  const greek=direction==='en-gr';
  const answer=greek?sentence.greekOrders[0]:sentence.englishTokens;
  // Alternate order is accepted when it can be built from the provided tiles.
  const accepted=greek?sentence.greekOrders.filter(a=>multiset(a)===multiset(answer)):[answer];
  // Prefer inflectional contrasts over unrelated vocabulary. Preserve accents
  // appropriate to the position of the target token.
  const random=rng((seed^0xAB12CD34)>>>0);
  const used=new Set(answer.map(normalize));
  const extras=[];
  function add(t){if(t && !used.has(normalize(t))){used.add(normalize(t));extras.push(t);}}
  if(greek){
    for(const [i,t] of sentence.greekTokens.entries()){
      const pos=t.features.pos;
      const n=nouns.find(n=>n.forms[0]===t.lemma);
      const v=verbs.find(v=>v.id===sentence.verb);
      let pool=pos==='noun'&&n?n.forms:pos==='article'?articles[t.features.gender]:
        pos==='verb'?verbs.filter(x=>x.id.split('-')[0]===v.id.split('-')[0]).flatMap(x=>x.gr):[];
      pool=[...new Set(pool.filter(Boolean).map(x=>i<answer.length-1?grave(x):x))];
      for(const x of shuffle(pool,random))add(x);
    }
  }else{
    for(const id of [sentence.subject.id,sentence.object?.id]){
      const n=nouns.find(n=>n.id===id);
      if(n)for(const x of n.en)add(x);
    }
    const v=verbs.find(v=>v.id===sentence.verb);
    for(const x of verbs.filter(x=>x.id.split('-')[0]===v.id.split('-')[0]).flatMap(x=>x.en.flatMap(y=>y.split(' '))))add(x);
  }
  // Keep a small vocabulary challenge, without crowding out grammar.
  for(const x of shuffle(distractors[direction],random).filter(x=>!used.has(normalize(x))).slice(0,2))add(x);
  const bank=shuffle([...answer,...extras].map((text,i)=>({id:'t'+i,text:normalize(text)})),rng((seed^0x5912AE34)>>>0));
  return {id:'v007:'+seed+':'+direction+':'+tense+':'+sentence.id,seed,direction,tense,sentenceId:sentence.id,origin:'generated',prompt:greek?sentence.english:sentence.greek,bank,answer,accepted,sentence};
}
export function publicExercise(exercise) {
  const {id,seed,direction,tense,sentenceId,origin,prompt,bank}=exercise;
  return {id,seed,direction,tense,sentenceId,origin,prompt,bank};
}
export function gradeExercise(exercise,ids) {
  if(!Array.isArray(ids)||ids.some(id=>typeof id!=='string')) throw new Error('tile IDs must be an array of strings');
  if(new Set(ids).size!==ids.length) throw new Error('duplicate tile ID');
  const selected=ids.map(id=>{const t=exercise.bank.find(x=>x.id===id);if(!t)throw new Error('unknown tile ID: '+id);return t.text;});
  const correct=exercise.accepted.some(a=>same(a,selected));
  return {correct,selected,expected:exercise.answer,greek:exercise.sentence.greek,english:exercise.sentence.english,analysis:exercise.sentence.greekTokens,
    explanation:correct?'Correct.':'Not this target construction. Compare the example answer; other Greek word orders may be valid but are not all recognized yet.'};
}
export const capabilities={version:'v007',operations:[
  {op:'capabilities.list',args:{}},
  {op:'pronunciation.respell',args:{text:'Greek text'}},
  {op:'sentence.generate',args:{seed:'uint32',count:'1–500 (optional)',tense:'all|present|aorist|future (optional)'}},
  {op:'sentence.vary',args:{sentenceId:'existing sentence ID',seed:'uint32'}},
  {op:'exercise.next',args:{seed:'uint32',direction:'gr-en|en-gr',sentenceId:'optional existing sentence ID',tense:'all|present|aorist|future (optional)'}},
  {op:'exercise.grade',args:{seed:'uint32',direction:'gr-en|en-gr',sentenceId:'optional existing sentence ID',tense:'all|present|aorist|future (optional)',tiles:'array of unique tile IDs'}}
]};
export function execute(request) {
  if(!request||typeof request!=='object'||Array.isArray(request)) throw new Error('request must be an object');
  const {op,seed=0,direction='gr-en',tense='all',count=1,tiles,sentenceId}=request;
  switch(op){
    case 'capabilities.list': return capabilities;
    case 'pronunciation.respell': return {respelling:respellGreek(request.text)};
    case 'sentence.generate': seedCheck(seed);if(!Number.isInteger(count)||count<1||count>500)throw new Error('count must be 1–500');return Array.from({length:count},(_,i)=>generate({seed:(seed+i)>>>0,tense}));
    case 'sentence.vary': return varySentence({sentenceId,seed});
    case 'exercise.next': return publicExercise(makeExercise({seed,direction,tense,sentenceId}));
    case 'exercise.grade': return gradeExercise(makeExercise({seed,direction,tense,sentenceId}),tiles);
    default: throw new Error('unknown operation: '+op);
  }
}
