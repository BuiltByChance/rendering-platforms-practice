import * as React from 'react';
import {graphql,Link} from 'gatsby';

export default function Home({data}){
  const {title,minimum}=data.site.siteMetadata;
  return <main>
    <h1>{title}</h1>
    <p>演示区满 {minimum} 本免运费</p>
    <Link to="/order/">下单步骤</Link>
  </main>;
}
export const query=graphql`
  query StoreHelp {
    site { siteMetadata { title minimum } }
  }
`;
export const Head=()=> <title>配送说明</title>;
