import {json,method,userFromRequest,db,cleanText,validHttpUrl} from "../lib/server.js";

export default async function handler(req,res){
  if(!method(req,res,["GET","POST"]))return;
  const user=await userFromRequest(req);
  if(!user)return json(res,401,{error:"Please sign in first."});

  try{
    if(req.method==="GET"){
      const rows=await db(`gtd_campaigns?owner_id=eq.${user.id}&select=*&order=created_at.desc&limit=100`);
      return json(res,200,{campaigns:rows||[]});
    }

    const b=req.body||{};
    if(!validHttpUrl(b.article_url))
      return json(res,400,{error:"A valid article URL is required."});
    if(!cleanText(b.title,180))
      return json(res,400,{error:"Article title is required."});

    const scheduled=b.scheduled_at?new Date(b.scheduled_at):null;
    const status=scheduled && scheduled.getTime()>Date.now()?"scheduled":"draft";

    const row={
      owner_id:user.id,
      title:cleanText(b.title,180),
      article_url:cleanText(b.article_url,2000),
      description:cleanText(b.description,3000),
      image_url:validHttpUrl(b.image_url)?cleanText(b.image_url,2000):"",
      hashtags:cleanText(b.hashtags,500),
      countries:Array.isArray(b.countries)?b.countries.slice(0,7):[],
      platforms:Array.isArray(b.platforms)?b.platforms.filter(x=>["facebook","pinterest","reddit","linkedin"].includes(x)):[],
      scheduled_at:scheduled&&!isNaN(scheduled)?scheduled.toISOString():null,
      status
    };

    const created=await db("gtd_campaigns",{method:"POST",body:JSON.stringify(row)});
    return json(res,201,{campaign:created?.[0]});
  }catch(e){
    return json(res,500,{error:e.message||"Server error"});
  }
}
