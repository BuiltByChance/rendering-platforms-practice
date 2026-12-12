import {connection} from 'next/server';
export default async function Live(){
  await connection();
  return <><h1>A · 库存 6</h1><time>{new Date().toISOString()}</time></>;
}
