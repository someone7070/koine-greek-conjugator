import {execute} from '../public/generator-core.js';
import fs from 'node:fs';
try {
  const raw=process.argv[2] ?? (process.stdin.isTTY?'--help':fs.readFileSync(0,'utf8'));
  if(raw==='--help'||raw==='help') console.log(JSON.stringify(execute({op:'capabilities.list'}),null,2));
  else console.log(JSON.stringify({ok:true,result:execute(JSON.parse(raw))}));
} catch(err) {
  console.log(JSON.stringify({ok:false,error:{code:'INVALID_REQUEST',message:err.message}}));
  process.exitCode=1;
}
