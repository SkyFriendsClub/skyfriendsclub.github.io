# 天友社诗集

https://skyfriendsclub.github.io/

静态站点，由 GitHub Pages 从 main 根目录发布。直接打开 index.html 即可预览。

七份原始文稿存于 originals。更新时保留原文件编码 UTF-8，在 build.py 中核对标题、组名起始行号和跨行标题，运行 python build.py 重新生成 works.js。单篇链接使用署名及该作者篇目序号，新增时请在末尾追加以保留旧链接。提交前检查原稿与生成内容。

题字采用 Ma Shan Zheng 字体子集，许可见 OFL.txt。

页面结构

修改公共导航或卷首时请编辑 layout.html 和 cover.html，再运行 python build.py。构建脚本生成首页、搜索、收藏、关于和 poems 目录中的独立诗页。请将生成结果一起提交。运行 python -m http.server 8000 --bind 127.0.0.1 后访问 http://127.0.0.1:8000/ 可测试跨页收藏。收藏保存在同源 localStorage 的 poems 键中。
短评以作品编号为键保存在 notes.json 中。添加作品时同步补上对应短评，再运行 python build.py。
