import test from 'node:test';
import assert from 'node:assert/strict';
import {speechText,greekVoice,speakGreek} from '../public/pronunciation.js';
test('polytonic to monotonic speech text',()=>{
 assert.equal(speechText('Ὁ δοῦλος πορεύεται εἰς τὸ ἱερόν.'),'Ο δούλος πορεύεται εις τό ιερόν.'.normalize('NFC'));
 assert.equal(speechText('ᾧ ἡμεῖς'),'ώ ημείς');
});
test('Greek voice selection and unavailable voice handling',()=>{
 const greek={lang:'el-GR',localService:true};
 assert.equal(greekVoice([{lang:'en-US'},greek]),greek);
 assert.equal(greekVoice([{lang:'en-US'}]),undefined);
 let status='',spoken;
 class U{constructor(text){this.text=text;}}
 const synth={getVoices:()=>[greek],cancel(){},speak(u){spoken=u;}};
 assert.equal(speakGreek('δοῦλος',{synth,Utterance:U,onStatus:s=>status=s}),true);
 assert.equal(spoken.text,'δούλος');assert.equal(spoken.voice,greek);
 assert.equal(speakGreek('δοῦλος',{synth:{getVoices:()=>[],cancel(){},speak(u){spoken=u;}},Utterance:U,onStatus:s=>status=s}),true);
 assert.equal(spoken.lang,'el-GR');assert.equal(spoken.voice,undefined);assert.match(status,/Requesting Greek directly/);
});
import {respellGreek} from '../public/pronunciation.js';
test('English respelling and stress',()=>{
 assert.equal(respellGreek('ὁ δοῦλος'),'oh DHOO-lohs');
 assert.equal(respellGreek('βλέπει'),'VLEH-pee');
 assert.equal(respellGreek('οἱ ἀπόστολοι'),'ee ah-POHS-toh-lee');
});
