# 天友社诗集

[诗集](https://skyfriendsclub.github.io/) · [诗人](https://skyfriendsclub.github.io/poets.html) · [意象对读](https://skyfriendsclub.github.io/imagery.html)

## 给投稿的社友

请读[投稿、校订与 PR 合并教程](CONTRIBUTING.md)。每首新诗放在 submissions 目录中的一份 UTF-8 文本里。用 GitHub 网页就可以发起投稿，维护者在合并前生成页面。

## 站点维护

GitHub Pages 从 main 根目录发布。使用 Python 3.10 或更新版本，无需第三方库。

~~~sh
python build.py
python -m http.server 8000 --bind 127.0.0.1
~~~

浏览器打开 http://127.0.0.1:8000/ 。主题、阅读偏好及收藏保存在浏览器本地。收藏使用 localStorage 的 poems 键。原稿、作品编号及链接长期保留。

| 文件 | 用途 |
| --- | --- |
| originals/ | 首批七份文稿。build.py 用行号区分标题与组诗 |
| submissions/ | 后续投稿，每篇一个文件 |
| layout.html、cover.html | 公共导航与卷首 |
| imagery.json | 意象问题及摘句。每组至少四篇不同作品，每个定位词匹配该篇第一行含此词的诗句 |
| notes.json | 以作品编号为键的迟舟短评。无短评的作品自动隐藏这一栏 |
| app.js、reader.js、explore.js | 目录和全站功能、阅读与图片、意象对读 |
| works.js、motifs.js、poems/、poets/、各入口页 | 生成结果，和源文件一起提交 |

题字采用 Ma Shan Zheng 字体子集，许可见 OFL.txt。
