'use client';
import {useState} from 'react';
export default function Buy(){
  const [n,set]=useState(0);
  return <button onClick={()=>set(x=>x+1)}>加入书单 {n}</button>;
}
