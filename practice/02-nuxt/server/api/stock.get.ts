export default defineEventHandler((event)=>{
  if(getQuery(event).sku!=='A'){
    throw createError({statusCode:404,statusMessage:'Unknown SKU'})
  }
  setResponseHeader(event,'Cache-Control','no-store')
  return {sku:'A',left:6,at:new Date().toISOString()}
})
