// Modern Greek TTS approximation, not a reconstructed Koine phonology.
export function speechText(text){
 return text.normalize('NFD').replace(/[\u0313\u0314\u0345\u0304\u0306]/gu,'').replace(/[\u0300\u0342]/gu,'\u0301').normalize('NFC');
}
export function greekVoice(voices){
 return voices.filter(v=>/^el(?:[-_]|$)/i.test(v.lang)).sort((a,b)=>Number(b.localService)-Number(a.localService)||Number(b.lang.toLowerCase()==='el-gr')-Number(a.lang.toLowerCase()==='el-gr'))[0];
}
export function speakGreek(text,{synth=globalThis.speechSynthesis,Utterance=globalThis.SpeechSynthesisUtterance,onStatus=()=>{}}={}){
 if(!synth||!Utterance){onStatus('Speech is not supported in this browser.');return false;}
 const voice=greekVoice(synth.getVoices());
 if(!voice){onStatus('No Greek voice found. Install Greek in your device text-to-speech settings and try again.');return false;}
 synth.cancel();
 const utterance=new Utterance(speechText(text));
 utterance.lang='el-GR';utterance.voice=voice;utterance.rate=0.85;
 utterance.onstart=()=>onStatus('Playing Greek pronunciation…');
 utterance.onend=()=>onStatus('');
 utterance.onerror=e=>onStatus(['canceled','interrupted'].includes(e.error)?'':'Greek speech unavailable: '+e.error);
 onStatus('Starting Greek pronunciation…');
 synth.speak(utterance);return true;
}
