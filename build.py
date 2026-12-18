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
