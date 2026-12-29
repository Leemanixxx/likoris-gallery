const itemPattern=/^(frame-(0[1-9]|[1-9][0-9]{1,3})|phone-(0[1-9]|1[0-7]))$/;
const uuidPattern=/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const reply=(body,status=200)=>Response.json(body,{status,headers:{'Cache-Control':'no-store'}});

export async function handleCounts(request,store){
  if(!['GET','POST'].includes(request.method))return reply({error:'Method not allowed'},405);
  let input;
  try{
    input=request.method==='GET'
      ?{action:'read',visitor:new URL(request.url).searchParams.get('visitor')}
      :await request.json();
  }catch{return reply({error:'Invalid request'},400)}
  if(!input||!uuidPattern.test(input.visitor||''))return reply({error:'Invalid visitor'},400);
  const visitor=input.visitor.toLowerCase();
  if(request.method==='POST'){
    if(!itemPattern.test(input.item||''))return reply({error:'Invalid item'},400);
    if(input.action==='like'&&typeof input.liked==='boolean'){
      const key='likes/'+input.item+'/'+visitor;
      if(input.liked)await store.set(key,'1');else await store.delete(key);
    }else if(input.action==='download'&&uuidPattern.test(input.event||'')){
      await store.set('downloads/'+input.item+'/'+input.event.toLowerCase(),'1');
    }else return reply({error:'Invalid action'},400);
  }
  const result={};
  for(let i=1;i<=17;i++)result['phone-'+String(i).padStart(2,'0')]={likes:0,downloads:0,liked:false};
  for(const kind of ['likes','downloads']){
    const {blobs}=await store.list({prefix:kind+'/'});
    for(const {key} of blobs){
      const [,item,id]=key.split('/');
      if(!itemPattern.test(item||''))continue;
      const entry=result[item]||=( {likes:0,downloads:0,liked:false} );
      if(kind==='likes'){entry.likes++;if(id===visitor)entry.liked=true}
      else entry.downloads++;
    }
  }
  return reply(result);
}
