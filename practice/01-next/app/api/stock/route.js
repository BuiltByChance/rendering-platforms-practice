export async function GET(request){
  if(new URL(request.url).searchParams.get('sku')!=='A'){
    return Response.json({error:'unknown sku'},{status:404});
  }
  return Response.json({sku:'A',left:6},{headers:{'Cache-Control':'no-store'}});
}
