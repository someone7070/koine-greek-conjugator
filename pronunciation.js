// Modern Greek TTS approximation, not a reconstructed Koine phonology.
export function speechText(text){
 return text.normalize('NFD').replace(/[\u0313\u0314\u0345\u0304\u0306]/gu,'').replace(/[\u0300\u0342]/gu,'\u0301').normalize('NFC');
}
export function greekVoice(voices){
 return voices.filter(v=>/^el(?:[-_]|$)/i.test(v.lang)).sort((a,b)=>Number(b.localService)-Number(a.localService)||Number(b.lang.toLowerCase()==='el-gr')-Number(a.lang.toLowerCase()==='el-gr'))[0];
}
export function speakGreek(text,{synth=globalThis.speechSynthesis,Utterance=globalThis.SpeechSynthesisUtterance,rate=0.85,onStatus=()=>{}}={}){
 if(!synth||!Utterance){onStatus('Speech is not supported in this browser.');return false;}
 const voice=greekVoice(synth.getVoices());

 synth.cancel();
 const utterance=new Utterance(speechText(text));
 utterance.lang='el-GR';if(voice)utterance.voice=voice;utterance.rate=Number.isFinite(rate)?Math.max(0.5,Math.min(1.25,rate)):0.85;
 utterance.onstart=()=>onStatus('Playing Greek pronunciation…');
 utterance.onend=()=>onStatus('');
 utterance.onerror=e=>onStatus(['canceled','interrupted'].includes(e.error)?'':'Greek speech unavailable: '+e.error);
 onStatus(voice?'Starting Greek pronunciation…':'Requesting Greek directly from device…');
 synth.speak(utterance);return true;
}

// English-oriented approximation of modern ecclesiastical pronunciation.
// Tokenize vowel digraphs before assigning stress and syllable boundaries.
export function respellGreek(text){
 if(typeof text!=='string'||text.length>2000)throw new Error('Expected Greek text of at most 2000 characters');
 const vowels={αι:'eh',ει:'ee',οι:'ee',ου:'oo',υι:'ee',α:'ah',ε:'eh',η:'ee',ι:'ee',ο:'oh',υ:'ee',ω:'oh'};
 const consonants={β:'v',γ:'gh',δ:'dh',ζ:'z',θ:'th',κ:'k',λ:'l',μ:'m',ν:'n',ξ:'ks',π:'p',ρ:'r',σ:'s',ς:'s',τ:'t',φ:'f',χ:'kh',ψ:'ps'};
 return speechText(text).replace(/[\p{Script=Greek}\p{M}]+/gu,word=>{
 const letters=Array.from(word.toLowerCase().normalize('NFD').matchAll(/(\p{L})(\p{M}*)/gu),m=>({c:m[1],stress:m[2].includes('\u0301'),dia:m[2].includes('\u0308')}));
 const tokens=[];
 for(let i=0;i<letters.length;i++){
 const a=letters[i],b=letters[i+1],pair=a.c+(b?.c||'');
 if(b&&!b.dia&&['αυ','ευ','ηυ'].includes(pair)){
 const next=letters[i+2]?.c||'';
 tokens.push({s:vowels[a.c],v:true,stress:a.stress||b.stress},{s:!next||'θκξπστφχψς'.includes(next)?'f':'v'});i++;continue;
 }
 if(b&&!b.dia&&vowels[pair]){tokens.push({s:vowels[pair],v:true,stress:a.stress||b.stress});i++;continue;}
 if(b&&['γγ','γκ','γξ','γχ','μπ','ντ','τσ','τζ'].includes(pair)){
 tokens.push({s:({γγ:'ng',γκ:i?'ng':'g',γξ:'nks',γχ:'nkh',μπ:i?'mb':'b',ντ:i?'nd':'d',τσ:'ts',τζ:'dz'})[pair]});i++;continue;}
 tokens.push({s:vowels[a.c]||consonants[a.c]||a.c,v:!!vowels[a.c],stress:a.stress});
 }
 const nuclei=tokens.flatMap((t,i)=>t.v?[i]:[]);
 if(!nuclei.length)return tokens.map(t=>t.s).join('');
 const syllables=[];let start=0;
 for(let j=0;j<nuclei.length;j++){
 const n=nuclei[j],next=nuclei[j+1];
 let end=next===undefined?tokens.length:Math.max(n+1,next-1);
 const part=tokens.slice(start,end).map(t=>t.s).join('');
 syllables.push(tokens[n].stress?part.toUpperCase():part);start=end;
 }
 return syllables.join('-');
 });
}
