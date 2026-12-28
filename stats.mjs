import { getStore } from '@netlify/blobs';
import { handleCounts } from '../../lib/counts.mjs';

export default async function handler(request){
  try{
    return await handleCounts(request,getStore({name:'likoris-gallery-counts',consistency:'strong'}));
  }catch{
    return Response.json({error:'Counters temporarily unavailable'},{status:503});
  }
}
