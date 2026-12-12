import * as React from 'react';
import {Link} from 'gatsby';
export default function Order(){
  return <main><h1>下单步骤</h1>
    <p>先核对商品，再选择数量。</p>
    <Link to="/">返回帮助</Link>
  </main>;
}
export const Head=()=> <title>下单步骤</title>;
