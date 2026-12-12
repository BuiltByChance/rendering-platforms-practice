import Buy from './buy';
export default function Catalog(){
  return <>
    <h1>装订手册 · SKU A</h1>
    <p>构建时间 <time>{new Date().toISOString()}</time></p>
    <Buy/>
  </>;
}
