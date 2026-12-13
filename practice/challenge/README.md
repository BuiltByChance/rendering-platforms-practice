# 改错挑战 · 部署到子目录以后，为什么只有详情页丢了样式

[专题首页](../../README.md)　·　[技术索引](../index.md)　·　[闭卷自测](../quiz.md)

**目标**　模拟浏览器解析相对资源地址，找出入口正常而深层页面失败的原因。

**实测**　Python 3.13。已验证初始实现触发失败，参考实现通过同一套 5 项检查。

## 先复现失败

工作目录 `practice/challenge`。运行环境为 Python 3.10+ 标准库。初始文件特意保留了问题，第一次出现失败属于预期。只改 [work.py](work.py)，保留 [检查程序](check.py) 作为对照。

静态站点部署在 `https://docs.example.org/shelf/`，发布目录含 `assets/site.css`、`index.html` 和 `books/17/index.html`。从首页看样式正常，详情页刷新后没有样式。先写下三个地址在详情页实际指向哪里，分别是 `assets/site.css`、`../../assets/site.css` 和 `/assets/site.css`。

本题不访问网络。输入是规范化的最终页面 URL 和页面引用。只处理站内常用的 ASCII 路径，用结果做构建产物清单对照。示例不用于读取真实文件或判断访问权限。

```sh
python check.py
```

修好后用 `python check.py --answer` 对照。Windows 也可用 `py -3` 代替 python。

## 写下预测后再改

1. 实现 `asset(page, ref)`。模拟相对于当前文档解析一个资源 URL。目录形式的页面以斜线结尾。文件形式的页面最后一段是文件名。
2. 若解析后的地址仍在上述站点同一来源、同一发布前缀下，返回相对发布目录的路径，不含版本参数、片段和前导斜线。若引用指向发布目录外，返回 None。
3. 分清「引用指向哪里」和「文件是否存在」两个问题。若返回 `books/17/assets/site.css`，不应主动帮它改成正确文件。

**[work.py](work.py)**

```python
from urllib.parse import urlsplit


def asset(page, ref):
    return urlsplit(ref).path.lstrip("/")
```

## 对照答案

<details>
<summary>先尝试自己修好，再展开看原因和参考代码</summary>

以完整文档地址为基准解析引用，取得结果中的路径，再按站点前缀计算产物名。详情页的相对地址会带上所在目录，根绝对地址又会回到域名根部。本例可以在构建时为静态资源统一设置 `/shelf/` 前缀，也可按页面深度生成正确的相对路径。

**[answer.py](answer.py)**

```python
from urllib.parse import urljoin, urlsplit

SITE = urlsplit("https://docs.example.org/shelf/")


def asset(page, ref):
    dest = urlsplit(urljoin(page, ref))
    if dest.scheme != SITE.scheme or dest.netloc != SITE.netloc:
        return None
    if not dest.path.startswith(SITE.path):
        return None
    return dest.path[len(SITE.path):]
```

</details>

## 再加一条测试

把同一输出部署到 `/catalog/`，用新前缀复跑。再用第六章的本地 HTTP 服务器实际发布一层子目录，打开浏览器网络面板，对照首页、详情页和直接刷新时请求到的 CSS 路径。

[URL 解析](https://docs.python.org/3/library/urllib.parse.html)　·　[相对引用如何解析](https://developer.mozilla.org/en-US/docs/Web/API/URL_API/Resolving_relative_references)

**回到对应章节**　[03-gatsby](../03-gatsby/README.md)　·　[04-hugo](../04-hugo/README.md)　·　[06-host](../06-host/README.md)

---

**全部文件**　[answer.py](answer.py)　·　[check.py](check.py)　·　[work.py](work.py)

[专题首页](../../README.md)　·　[技术索引](../index.md)　·　[闭卷自测](../quiz.md)
