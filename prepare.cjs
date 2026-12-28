
const fs=require('fs'),path=require('path'),zlib=require('zlib');
for(const dir of ['public/photos','lib','netlify/functions'])fs.mkdirSync(dir,{recursive:true});
fs.copyFileSync('index.html','public/index.html');
fs.copyFileSync('counts.mjs','lib/counts.mjs');
fs.copyFileSync('stats.mjs','netlify/functions/stats.mjs');
for(let part=0;part<2;part++){
  const photos=JSON.parse(zlib.gunzipSync(fs.readFileSync('photos-'+part+'.json.gz')));
  for(const [name,data] of photos)fs.writeFileSync(path.join('public/photos',name),Buffer.from(data,'base64'));
}
