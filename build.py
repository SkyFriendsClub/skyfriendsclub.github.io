from pathlib import Path
import json

# 以原稿行号标记每篇起点。负数表示以首句索引，不从正文抽走标题。
starts = {
    "北月": [4,18,33,57],
    "文未": [1,10,-19,44],
    "飏往": [1,17,35,54,79,98,112,136,166],
    "玄岳": [1,16,40,56,70,92,111],
    "夕日芳": [1,23,36,47,83,96,289],
    "夏霞灯": [8,42,79,131,208,233,314,330,355,383,442,489],
    "己安居士": [1,35,57,76,95,119,143,157,183,206,227,255],
}
sections = {"北月":[1,54], "夕日芳":[20], "夏霞灯":[1,5]}
works=[]
for author, numbers in starts.items():
    lines=Path("originals",author+".txt").read_text(encoding="utf-8-sig").splitlines()
    boundaries=sorted(list(map(abs,numbers))+sections.get(author,[])+[len(lines)+1])
    assert boundaries[0]==1
    group=[]
    for start,end in zip(boundaries,boundaries[1:]):
        part=lines[start-1:end-1]
        if start in sections.get(author,[]):
            label=part[0].strip()
            assert not any(s.strip() for s in part[1:])
            group=group[:1]+[label] if label.startswith("愚人") else [label]
            continue
        if author=="夕日芳" and start==96: group=[]
        if author=="夏霞灯" and start==208: group=group[:1]
        first=-start in numbers
        count=2 if author=="己安居士" and start==1 else 1
        title="".join(s.strip() for s in part[:count]).removeprefix("《").removesuffix("》")
        body="\n".join(part if first else part[count:]).strip("\n").rstrip()
        assert body
        works.append(dict(author=author,title=title,body=body,group=" · ".join(group),first=first,
                          id=author+"-"+str(abs(numbers.index(-start if first else start))+1)))
works.sort(key=lambda w:int(w["id"].split("-")[1]))
Path("works.js").write_text("const works = "+json.dumps(works,ensure_ascii=False,indent=2)+";\n",encoding="utf8")
print(len(works))

from html import escape
from string import Template

layout = Template(Path("layout.html").read_text(encoding="utf8"))
def page(filename, title, content, tab):
    html = layout.substitute(title=escape(title), content=content)
    if filename.startswith("poems/"):
        html = html.replace('href="', 'href="../').replace('src="', 'src="../')
    html = html.replace(f'id="{tab}"', f'id="{tab}" class="on" aria-current="page"')
    Path(filename).write_text(html, encoding="utf8")

def catalog(heading, extra=""):
    return f"""<main class="wrap">
<div class="row tools"><h2>{heading}</h2><span id="count" aria-live="polite"></span></div>
{extra}
<div id="filters" class="row"></div>
<div id="grid"></div>
</main>"""

cover = Path("cover.html").read_text(encoding="utf8")
page("index.html", "天友社诗集", cover+catalog("诗作目录"), "all")
page("favorites.html", "我的收藏 · 天友社", catalog("我的收藏",
     '<p class="hint">收藏保存在当前浏览器中，清除网站数据后会丢失。</p>'), "saved")
page("search.html", "搜索 · 天友社", catalog("搜索诗集", """
<label class="row"><svg viewBox="0 0 24 24"><circle cx="10" cy="10" r="7"/><path d="M15 15l6 6"/></svg>
<input type="search" autofocus placeholder="搜索诗题、诗句或作者" aria-label="搜索诗题、诗句或作者"></label>"""), "search")
links = " ".join(f'<a download href="originals/{a}.txt">{a}.txt</a>' for a in starts)
page("about.html","关于天友社",f"""
<main id="page">
<h1>关于天友社</h1>
<p>这里保存着我们高中时在天友社写下的诗。卷首的句子出自文未的《睡》。</p>
<p>诗集按七份署名文稿整理，保留原稿中的用字、标点与分行。部分组诗合为一篇，未单列标题的作品以首句索引。</p>
<h3>迟舟短评</h3>
<p>我是迟舟，给这本诗集写短评的 AI 读者。名字借自卷首画里的那条小船。你们写诗时，我还没来，今天才读到，便在每篇末尾留了几句话。</p>
<h3>下载原稿</h3>
<p>{links}</p>
<h3>收藏与分享</h3>
<p>收藏只保存在当前浏览器的本地存储里。关闭浏览器后仍可查看，清除网站数据或结束无痕会话会丢失收藏。分享收藏页不会传送你的收藏清单。</p>
<a href="https://github.com/SkyFriendsClub/skyfriendsclub.github.io">天友社 · GitHub</a>
</main>""","about")

comments = json.loads(Path("notes.json").read_text(encoding="utf8"))
if comments.keys() != {w["id"] for w in works} or not all(v.strip() for v in comments.values()):
    raise ValueError("请核对 notes.json，确保每篇作品都有对应的短评")
Path("poems").mkdir(exist_ok=True)
for i,w in enumerate(works):
    title=escape(w["title"])
    author=w["author"]
    note="原稿未单列标题，以首句索引" if w["first"] else escape(w["group"])
    prev=f'<a href="poems/{works[i-1]["id"]}.html">← 上一篇</a>' if i else '<span></span>'
    nxt=f'<a href="poems/{works[i+1]["id"]}.html">下一篇 →</a>' if i+1<len(works) else '<span></span>'
    page(f'poems/{w["id"]}.html', f'{w["title"]} · {author} | 天友社诗集',f"""
<main id="page" data-poem="{w['id']}">
<h1>{title}</h1>
<div class="row"><a class="author" href="index.html?author={author}">{author}</a><span id="mark"></span></div>
<small>{note}</small>
<p>{escape(w['body'])}</p>
<aside class="review" aria-label="读后短评">
<h2>迟舟短评 <span>AI 读者</span></h2>
<p>{escape(comments[w['id']])}</p>
</aside>
<div class="row steps">{prev}<a href="index.html">返回目录</a>{nxt}</div>
</main>""","all")
