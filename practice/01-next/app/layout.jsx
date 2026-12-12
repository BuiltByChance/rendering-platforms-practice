export default function Layout({children}){
  return <html lang="zh-CN"><body>
    <nav><a href="/">目录</a> · <a href="/live">实时库存</a> · <a href="/deals">促销</a></nav>
    <main>{children}</main>
  </body></html>;
}
