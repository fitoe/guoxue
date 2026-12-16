# 文件书库测试环境

## 本地

Node.js 22 以上，在仓库根目录执行。Wrangler 版本锁在 package-lock.json。

~~~sh
npm ci
npm run build
npm run r2:sync
npm test
npm run r2:check
npm run r2:dev
~~~

访问 http://127.0.0.1:4382/ 和 /work/tang/0/。使用自己的数据时先执行 node filelib/build.cjs my-books.json。具备旧站数据的维护者可执行 npm run pack:site 和 npm run r2:sync -- --site。

- 目录 /volume/{bookId}/{page}/ 和正文 /work/{bookId}/{offset}/ 均从零开始。
- 旧站 /book/tang/、/read/tang/89/、/collection/8/2/?n=403、/archive/#8/402、/archive/#27/1/18 需要完整旧站数据。浏览器把最后一类地址转换为正文地址，保留段落锚点。
- 阅读服务仅开放 GET 和 HEAD，不提供对象路径或任意文件下载。测试页不进入搜索引擎。它覆盖基础目录、书名检索及阅读，不替代现有站点的完整功能。

## 发布机制

CLI 先读取桶内版本和本地根对象，逐个校验引用和 SHA-256，再按前缀分页列举桶中对象。只上传当前根引用且桶中缺失的文件。既有对象按哈希路径和长度复用，写入新文件时 R2 校验 SHA-256。整个桶限可信发布者写入。上传全部成功后对 current.json 使用条件写入。发生冲突时检查当前版本后再决定是否重试。

默认仅连接 Wrangler 本地模拟器。以下是已开通 R2 并有相应权限后的测试桶操作。远程绑定通过 Wrangler 建立 Cloudflare 代理会话，请仅在受信任环境运行。先用公开样本确认账号、桶名和费用，再评估生产内容的授权与访问边界。真实 Cloudflare 环境仍需验证。

~~~sh
npx wrangler r2 bucket create guanlan-library-staging
npm run build
npm run r2:sync -- --remote
npm run r2:check
~~~

测试用配置不绑定生产域名，workers.dev 与预览地址均关闭。远端发布命令需要显式传入 --remote，只写入配置中的测试桶。确认目标账号后，如需上传已有的完整快照，使用 npm run r2:sync -- --site --remote。不要将测试配置覆盖生产配置。

## 回滚

保存每次同步输出的 root 和 previous，以及对应的本地对象。将下面的 OBJECT_KEY 替换成上一版本的完整根对象路径。按实际目录追加 --site，远程回滚另需 --remote。

~~~sh
npm run r2:sync -- --root=OBJECT_KEY
~~~

回滚前再次验证本地对象，自动补齐缺失文件。没有自动清除旧数据的任务。全桶清单比较适合当前规模，后续可按变化书目分区或用发布账本减少列表请求。正式切换前还需缓存策略、权限、负载测试、书房数据兼容及可演练的生产回退。
