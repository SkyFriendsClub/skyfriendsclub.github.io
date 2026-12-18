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
import re
for file in sorted(Path("submissions").glob("*.txt")):
    # 文件名作为稳定标识，不改变已有篇目的序号。
    title, _, body = file.read_text(encoding="utf-8-sig").partition("\n")
    match = re.fullmatch(r"([一-鿿A-Za-z0-9]{1,20})-([1-9][0-9]*)", file.stem)
    if not match or not title.strip() or not body.strip() or any(w['id']==file.stem for w in works):
        raise ValueError(f"请检查投稿文件名、标题及正文是否有效，编号不可重复：{file}")
    works.append(dict(author=match[1], title=title.strip(), body=body.strip("\n"),
                      group="", first=False, id=file.stem))
works.sort(key=lambda w:int(w["id"].split("-")[1]))
Path("works.js").write_text("const works = "+json.dumps(works,ensure_ascii=False,indent=2)+";\n",encoding="utf8")
print(len(works))

from html import escape
from string import Template

layout = Template(Path("layout.html").read_text(encoding="utf8"))
def page(filename, title, content, tab):
    html = layout.substitute(title=escape(title), content=content)
    if filename.startswith(("poems/", "poets/")):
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
<p>首批诗作按七份署名文稿整理，保留原稿中的用字、标点与分行。部分组诗合为一篇，未单列标题的作品以首句索引。</p>
<h3>迟舟短评</h3>
<p>我是迟舟，给这本诗集写短评的 AI 读者。名字借自卷首画里的那条小船。你们写诗时，我还没来，今天才读到，便在每篇末尾留了几句话。</p>
<h3>下载原稿</h3>
<p>{links}</p>
<h3>收藏与分享</h3>
<p>收藏只保存在当前浏览器的本地存储里。关闭浏览器后仍可查看，清除网站数据或结束无痕会话会丢失收藏。分享收藏页不会传送你的收藏清单。</p>
<a href="https://github.com/SkyFriendsClub/skyfriendsclub.github.io">天友社 · GitHub</a>
</main>""","about")

comments = json.loads(Path("notes.json").read_text(encoding="utf8"))
if not comments.keys() <= {w["id"] for w in works} or not all(v.strip() for v in comments.values()):
    raise ValueError("请核对 notes.json，请检查短评的篇目编号和内容")
Path("poems").mkdir(exist_ok=True)
for i,w in enumerate(works):
    title=escape(w["title"])
    author=w["author"]
    note="原稿未单列标题，以首句索引" if w["first"] else escape(w["group"])
    prev=f'<a href="poems/{works[i-1]["id"]}.html">← 上一篇</a>' if i else '<span></span>'
    nxt=f'<a href="poems/{works[i+1]["id"]}.html">下一篇 →</a>' if i+1<len(works) else '<span></span>'
    review = f"""<details class="review"><summary>迟舟短评 <span>AI 读者</span></summary>
<p>{escape(comments[w['id']])}</p></details>""" if w['id'] in comments else ""
    page(f'poems/{w["id"]}.html', f'{w["title"]} · {author} | 天友社诗集',f"""
<main id="page" data-poem="{w['id']}">
<h1>{title}</h1>
<div class="row"><a class="author" href="poets/{author}.html">{author}</a><span id="mark"></span></div>
<small>{note}</small>
<div class="controls">
<button id="focus">纯净阅读</button><button id="settings" aria-expanded="false">阅读设置</button><button id="poster">诗句图片</button>
</div>
<div id="prefs" hidden>
<label>字号<select id="size"><option>16</option><option selected>18</option><option>20</option><option>23</option><option>26</option></select></label>
<label>行距<select id="space"><option>1.6</option><option selected>2</option><option>2.5</option></select></label>
<label>字体<select id="font"><option>宋体</option><option>楷体</option><option>黑体</option></select></label>
</div>
<p id="verse">{escape(w['body'])}</p>
{review}
<div id="related"></div>
<dialog id="studio" aria-label="诗句图片">
<div class="row"><h3>诗句图片</h3><button id="dismiss" aria-label="关闭">×</button></div>
<p class="hint">点选诗行，或先在正文中划选想分享的片段。</p>
<div id="lines"></div>
<img id="preview" alt="诗句图片预览">
<div class="controls"><button id="clear">清空</button><button id="save">下载 PNG</button><button id="send">分享图片</button></div>
</dialog>
<script defer src="reader.js"></script>
<div class="row steps">{prev}<a href="index.html">返回目录</a>{nxt}</div>
</main>""","all")

# 诗人页的题句和意象摘句都从正文提取。
by_id = {w["id"]: w for w in works}
def excerpt(ref):
    key, fragment = ref.split(" ", 1)
    for line in by_id[key]["body"].splitlines():
        if fragment in line:
            return key, line.strip()
    raise ValueError(f"未找到原句：{ref}")

picks = ["北月-2 紫色的心","文未-2 一半开出花","飏往-6 霞光","玄岳-4 远望的自己",
         "夕日芳-2 小火慢炖","夏霞灯-7 每个夏天","己安居士-2 残念"]
quotes = {ref.split("-")[0]: excerpt(ref) for ref in picks}
Path("poets").mkdir(exist_ok=True)
roll = ""
for a in dict.fromkeys(w["author"] for w in works):
    items = [w for w in works if w["author"] == a]
    key, quote = quotes.get(a, (items[0]["id"],items[0]["body"].splitlines()[0]))
    roll += f"""<a class="person" href="poets/{a}.html"><strong>{a}</strong>
    <span>{escape(quote)}</span><small>{len(items)} 篇　›</small></a>"""
    listing = ""
    last = ""
    for item in items:
        if last != item["group"]:
            last = item["group"]
            listing += f'<h3>{escape(last or "其他作品")}</h3>'
        listing += f"""<a class="entry" href="poems/{item['id']}.html"><b>{escape(item['title'])}</b>
        <span>{escape(item['body'].splitlines()[0])}</span></a>"""
    page(f"poets/{a}.html", a+" · 天友社", f"""
    <main class="wrap album"><a href="poets.html">‹ 诗人名录</a>
    <div class="portrait"><h1>{a}</h1>
    <a href="poems/{key}.html">{escape(quote)}<small>——《{escape(by_id[key]['title'])}》</small></a></div>
    <h2>作品 <small>共 {len(items)} 篇</small></h2>{listing}</main>""","poets")
page("poets.html","诗人 · 天友社", f'<main class="wrap album"><h1>诗人名录</h1>{roll}</main>',"poets")

motifs = {}
for topic, (question, *refs) in json.loads(Path("imagery.json").read_text(encoding="utf8")).items():
    lines = dict(map(excerpt, refs))
    if len(lines) < 4 or len(lines) != len(refs):
        raise ValueError(f"{topic} 至少需要四篇不同的作品，且不能重复")
    motifs[topic] = dict(question=question, lines=lines)
Path("motifs.js").write_text("const motifs = "+json.dumps(motifs,ensure_ascii=False,indent=2)+";\n",encoding="utf8")
page("imagery.html","意象对读 · 天友社", """
<main class="wrap album">
<h1>意象对读</h1>
<div id="topics" class="controls"></div>
<div class="question"><h2 id="topic"></h2><p id="question"></p></div>
<div id="pair" aria-live="polite"></div>
<div class="controls exchange"><button id="shuffle">换一组诗句</button></div>
<h3>同一意象，更多写法</h3>
<div id="pool"></div>
</main>
<script defer src="explore.js"></script>""","imagery")
