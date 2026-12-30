import test from 'node:test';
import assert from 'node:assert/strict';
import {generate,enumerateSentences,makeExercise,gradeExercise,execute} from '../public/generator-core.js';
function select(ex,words){
  const available=[...ex.bank];
  return words.map(w=>{
    const i=available.findIndex(t=>t.text===w.normalize('NFC').toLocaleLowerCase('el'));
    assert.notEqual(i,-1);return available.splice(i,1)[0].id;
  });
}
test('enumerated combinations meet declared agreement, valency and semantic restrictions',()=>{
  const all=enumerateSentences();
  assert.ok(all.length>300);
  assert.equal(new Set(all.map(s=>s.id)).size,all.length);
  assert.equal(new Set(all.map(s=>s.greek)).size,all.length);
  assert.ok(all.some(s=>s.verb==='send-aorist'&&s.subject.id==='apostle'&&s.subject.number==='plural'&&s.object.id==='apostle'&&s.object.number==='plural'));
  for(const s of all){
    assert.equal(s.origin,'generated');
    const verb=s.greekTokens.find(t=>t.features.pos==='verb');
    const subject=s.greekTokens.filter(t=>t.role==='subject');
    assert.equal(verb.features.number,s.subject.number);
    assert.equal(subject.length,2);
    assert.ok(subject.every(t=>t.features.case==='nominative'&&t.features.number===verb.features.number));
    assert.equal(subject[0].features.gender,subject[1].features.gender);
    if(s.verb.startsWith('drink'))assert.ok(s.object.tags.includes('drink'));
    if(s.verb.startsWith('eat'))assert.ok(s.object.tags.includes('food'));
    if(s.frame==='directional')assert.ok(s.object.tags.includes('place'));
    if(s.object)assert.ok(s.greekTokens.filter(t=>['object','destination'].includes(t.role)&&t.features.pos!=='preposition').every(t=>t.features.case==='accusative'));
    assert.ok(s.greek.endsWith('.')&&s.english.endsWith('.'));
  }
  console.log('Enumerated',all.length,'unique constructions');
});
test('seed reproduction and both translation directions',()=>{
  const frames=new Set();
  for(let seed=0;seed<300;seed++){
    frames.add(generate({seed}).frame);
    assert.deepEqual(generate({seed}),generate({seed}));
    for(const direction of ['gr-en','en-gr']){
      const ex=makeExercise({seed,direction});
      for(const allowed of ex.accepted)assert.equal(gradeExercise(ex,select(ex,allowed)).correct,true);
      const answer=select(ex,ex.answer);
      assert.equal(gradeExercise(ex,answer.slice(0,-1)).correct,false);
      assert.throws(()=>gradeExercise(ex,[answer[0],answer[0]]),/duplicate/);
      assert.throws(()=>gradeExercise(ex,['unknown']),/unknown/);
      const reversed=[...answer].reverse();
      if(ex.answer.join(' ')!==[...ex.answer].reverse().join(' '))assert.equal(gradeExercise(ex,reversed).correct,false);
    }
  }
  assert.deepEqual([...frames].sort(),['directional','intransitive','transitive']);
});
test('direction, tense, discovery and bounded batch contract',()=>{
  for(let seed=0;seed<50;seed++)assert.equal(generate({seed,tense:'aorist'}).tense,'aorist');
  assert.throws(()=>generate({seed:-1}),/seed/);
  assert.throws(()=>makeExercise({direction:'bad'}),/direction/);
  assert.throws(()=>execute({op:'sentence.generate',count:501}),/count/);
  assert.equal(execute({op:'sentence.generate',seed:12,count:300}).length,300);
  const req={seed:42,direction:'en-gr'};
  const q=execute({op:'exercise.next',...req});
  assert.equal(q.answer,undefined);
  const ex=makeExercise(req);
  assert.equal(execute({op:'exercise.grade',...req,tiles:select(ex,ex.answer)}).correct,true);
  assert.equal(execute({op:'capabilities.list'}).operations.length,6);
});

test('variations preserve vocabulary and change grammatical form',()=>{
 for(const original of enumerateSentences()){
  const changed=execute({op:'sentence.vary',sentenceId:original.id,seed:42});
  assert.notEqual(changed.id,original.id);
  assert.equal(changed.subject.id,original.subject.id);
  assert.equal(changed.object?.id,original.object?.id);
  assert.equal(changed.verb.split('-')[0],original.verb.split('-')[0]);
  const ex=makeExercise({seed:42,sentenceId:changed.id,direction:'en-gr'});
  assert.equal(ex.sentence.id,changed.id);
  assert.equal(gradeExercise(ex,select(ex,ex.answer)).correct,true);
 }
});

test('grammar distractors contrast number case and tense in both directions',()=>{
 const sentenceId='send-future:apostle:0:apostle:1';
 for(const direction of ['en-gr','gr-en']){
  const ex=makeExercise({seed:42,sentenceId,direction});
  const words=ex.bank.map(t=>t.text);
  for(const word of direction==='en-gr'?['ἀπόστολοι','ἀπόστολον','πέμπει','ἔπεμψεν','πέμψουσιν']:['sends','sent','send'])
   assert.ok(words.includes(word),word);
  assert.equal(gradeExercise(ex,select(ex,ex.answer)).correct,true);
  const wrong=ex.bank.find(t=>!ex.answer.includes(t.text));
  const ids=select(ex,ex.answer);ids[0]=wrong.id;
  assert.equal(gradeExercise(ex,ids).correct,false);
 }
});
