import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';
const blender = process.env.BLENDER_PATH || (process.platform === 'win32' && existsSync('C:/Program Files/Blender Foundation/Blender 4.5/blender.exe') ? 'C:/Program Files/Blender Foundation/Blender 4.5/blender.exe' : 'blender');
for (const [command,args] of [[blender,['--background','--python','scripts/build-model.py']],[process.execPath,['scripts/optimize-model.mjs']]]) {
 const result=spawnSync(command,args,{stdio:'inherit'});
 if(result.error)throw result.error;
 if(result.status!==0)process.exit(result.status||1);
}
