# 观澜书院

[在线阅读](https://guoxue.neiceban.com/) · [文件书库与 R2 规划](docs/r2.md) · [许可和数据边界](NOTICE.md)

面向中文古籍、诗词和地方文献的阅读网站。这里公开正式站的页面生成器、浏览器端阅读及检索代码、数据整理脚本，以及可独立运行的文件书库原型。

## 本地运行

安装 Node.js 22 或更高版本。以下命令仅用 Node 内置模块，无需账号、数据库或云服务。

~~~sh
git clone https://github.com/fitoe/guoxue.git
cd guoxue
npm test
npm run build
npm start
~~~

打开 [本地书库](http://127.0.0.1:4381/)，切换唐诗与宋诗，点击上一篇或下一篇。这个入口使用五首公版诗文，演示按需读取、分片和可复现构建。完整网站需要单独准备生产数据和媒体。

## 本地运行 R2 阅读服务

独立的只读 Worker 按需渲染目录和篇章，使用 Wrangler 模拟桶。以下命令在项目根目录执行，无需云端凭据。同步和预览使用单独的 wrangler.r2.jsonc。

~~~sh
npm ci
npm run build
npm run r2:sync
npm run r2:dev
~~~

访问 [R2 本地阅读器](http://127.0.0.1:4382/)。如果本地已有生产输入，改用 npm run pack:site 和 npm run r2:sync -- --site。两种输入共用本地测试桶，最后发布的版本生效。

[同步、回滚与测试桶操作](docs/staging.md)

## 用自己的书

复制 examples/books.json 并编辑，保存为本地 my-books.json。每本书使用唯一且稳定的英数字 ID，也可包含短横线和下划线。每行依次是篇名、作者和正文。无署名时使用空字符串。

~~~json
[
  {
    "id": "poetry",
    "name": "诗选",
    "rows": [["鹿柴", "王维", "空山不见人，但闻人语响。\n返景入深林，复照青苔上。"]]
  }
]
~~~

~~~sh
node filelib/build.cjs my-books.json
npm start
~~~

preview/ 是可直接托管的静态目录。重复构建保留旧对象以供回滚。公开部署前在干净目录重新构建，避免把历史版本或私有内容一起发布。wrangler.example.jsonc 只描述静态预览。

## 源码导航

| 文件 | 职责 |
| --- | --- |
| filelib/ | 无数据库文件打包、不可变对象、浏览器阅读器、测试与本地服务 |
| build.cjs、front.cjs、channels.cjs | 正式站的页面构建、首页和频道 |
| collection.cjs、volume.cjs、metadata.cjs | 分卷目录、书籍页面与搜索引擎元数据 |
| hub.cjs、gaz.cjs、knowledge.cjs、shelves9.cjs | 工具、书目、典故、百科与专题 |
| public/ | 正式站样式、阅读器、检索、书房和交互 |
| ingest.py、export.py、additions.py、batch*.py | 历史批次的离线导入和导出 |
| audit.py、verify.py | 书库一致性与重收核对 |

## 生产数据接口

正式站构建使用 Node.js 24。历史整理程序使用 Python 3.13 和 SQLite。正式站的编排引用固定馆藏编号和篇目顺序，自备书库建议直接使用上面的文件构建器。

- npm run pack:site 会读取 books.json、novels.json 和 public/archive/，写入本地 snapshot/，不访问网络或改写生产数据。两份选本文件使用 id、name、rows，每条正文可为段落数组。archive/catalog.json 的每项是书名、频道号、记录数、分片行数，正文分片为 archive/书号-页号.json，书号与页号从零开始。
- npm run build:production 运行完整的正式站生成器。除上述输入外，还依赖各书的 indexN.json、comments.json、batch8.json、batch9.json、allusions8.json、public/data/ 下的词书与专题数据、public/vendor/ 下的运行库、地图、字体和图像。输出 dist/。仓库未附生产数据包，克隆后直接运行此命令会缺少输入。
- 历史导入脚本需要相应的批次清单、来源文件和转换表，部分路径假设外部工作目录。ingest.py 会重建数据表，export.py 只覆盖最早批次。仅在有备份的隔离目录运行，不能用来直接刷新完整馆藏。

## 贡献

建议先提交不含正文的数据适配器、测试、版式修正或文档。新增样本请注明来源、版本和许可。请勿提交密钥、阅读笔记、未获再发布许可的电子底本或云端账户配置。

原创软件采用 [MIT](LICENSE) 许可。第三方组件保留各自许可，见 [NOTICE.md](NOTICE.md)。
