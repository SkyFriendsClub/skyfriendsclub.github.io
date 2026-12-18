# 投稿、校订与 PR 合并

天友社的仓库和 PR 都是公开的。提交前请确认作者同意公开作品及署名。请勿上传私人聊天、联系方式或尚未同意公开的材料。删除文件后 Git 历史里仍可能保留旧版。

## 在网页投稿

1. 在 [poems 目录](https://github.com/SkyFriendsClub/skyfriendsclub.github.io/tree/main/poems)查看同一署名已用的编号，取最大编号加一。新署名从 1 开始。文件名采用“署名-编号.txt”，署名支持 1 至 20 个常用汉字、英文字母或数字。
2. 在 [submissions 目录](https://github.com/SkyFriendsClub/skyfriendsclub.github.io/tree/main/submissions)选择 **Add file → Create new file**。没有写权限时按 GitHub 提示建立自己的 Fork，也可先 Fork 再在副本中操作。
3. 填入文件名。第一行是诗题，第二行起写正文，允许空行分节。署名只写在文件名中。下面是格式示例，文件名为“示例作者-1.txt”。

~~~text
晚自习

下课铃响了
窗外还有一盏灯
~~~

4. 选择 **Commit changes**，提交到新分支。打开 **Compare & pull request**，目标选 SkyFriendsClub/skyfriendsclub.github.io 的 main。说明来源、署名和是否同意公开，点 **Create pull request**。若使用 Fork，建议允许维护者编辑这条投稿分支，便于补齐网页。
5. 提交一份 TXT 即可。维护者会在合并前补上构建结果。需要修改时，继续在同一分支提交，已有 PR 会自动更新。

## 在本机提交完整 PR

以下示例供有仓库写权限的社友在本地仓库使用。外部投稿人可将分支推到自己的 Fork，再在网页发起 PR。

~~~sh
git switch main
git pull --ff-only
git switch -c archive/new-poem
~~~

将作品放入 submissions 后运行以下命令。访问 http://127.0.0.1:8000/ 检查目录、作者页、单篇及换行，再按 Ctrl+C 停止预览。

~~~sh
python build.py
python -m http.server 8000 --bind 127.0.0.1
~~~

~~~sh
git add submissions poems poets poets.html works.js
git diff --cached --stat
git commit -m "收录新诗"
git push -u origin archive/new-poem
gh pr create --base main --web
~~~

## 维护者审核和发布

1. 在 **Files changed** 核对署名、出处、公开范围、分行以及编号。若两篇投稿重号，给后合并的新作换一个空号。已发布作品的编号用于网址和收藏，应保持稳定。
2. 若 PR 只有 TXT，在本地干净的工作区运行以下命令。把 123 换成实际 PR 编号。检查脚本改动后再运行构建。

~~~sh
gh pr checkout 123
python build.py
git status --short
python -m http.server 8000 --bind 127.0.0.1
~~~

3. 核对生成页并停止预览。将网页补到同一条 PR 分支。若 PR 来自不可编辑的 Fork，可从检出的提交新建组织分支，推送完整结果并另开 PR，在说明里关联原投稿。

~~~sh
git add poems poets poets.html works.js
git diff --cached --stat
git commit -m "生成投稿对应的诗页和目录"
git push
~~~

4. 核对最终差异，确认所有生成结果已经提交，再点 **Merge pull request**。当前配置直接发布 main 根目录，GitHub Pages 不会代为运行 build.py。若合并前 main 有新投稿，先同步分支并重新构建，避免覆盖其他诗作。
5. 在 [Actions](https://github.com/SkyFriendsClub/skyfriendsclub.github.io/actions) 等待 Pages 部署成功，打开正式网站核对搜索和作者页。若合并有误，可使用已合并 PR 的 **Revert** 创建回退 PR，经复核后合并。

## 校订与意象

校订后续投稿时修改原 TXT，保留文件名。首批七份原稿按行号切分，建议在 PR 中先写明原句、校订建议及依据，保留原文件。涉及原稿增删行时还需重新核对 build.py 中的分篇和时期位置。

意象对读由编辑选句。可在 imagery.json 中按“作品编号 定位词”添加一条，构建时从原文取完整诗行。新作品不强制归类，也无需补写短评。若修改意象，请一并提交 imagery.json、motifs.js 和受影响的生成页。
