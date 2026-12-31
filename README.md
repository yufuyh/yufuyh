# 渔夫游戏助手官网

[渔夫游戏助手](https://yufugame.com/) 是一个静态站点。直接打开 `index.html` 即可预览，无需构建。推送到 `main` 会触发 GitHub Pages 部署。

| 页面 | 获取方式 | 使用手册 |
| --- | --- | --- |
| [畅玩助手](changwan.html) | [下载 ZIP](https://github.com/yufuyh/yufuyh/releases/tag/cwf) | [畅玩助手手册](https://docs.qq.com/doc/DU0VvckVpV3NFbmJI) |
| [时间助手](shijian.html) | [下载 ZIP](https://github.com/yufuyh/yufuyh/releases/tag/shj) | [时间助手手册](https://docs.qq.com/doc/DZXV5emNYS3ZvYllT) |
| [异环助手](yihuan.html) | [Gitee 发行页](https://gitee.com/wangfuguiC/yufu-yihuan/releases) | [异环安装教程](guide/install.html) |

## 自动下载

安装包只作为 GitHub Releases 附件发布。两个产品各用一个独立标签，已发布的 ZIP 保留文件名和内容。当前版本由对应发行页的标题选定，切换版本后发布工具触发 Pages 工作流。

部署时 `.github/pin_downloads.py` 从两个发行页核对当前版本和附件，将六个入口直接指向对应的 ZIP，并生成同源 `downloads.json`。清单或附件不完整时停止部署。页面点击时重新读取清单，网络异常时仍使用本次部署内置的下载链接。直接打开磁盘上的 HTML 仅预览源码里的示例链接，不代表线上版本。

## 页面维护

- 首页、畅玩助手页和时间助手页共用 `portal.css`、`portal.js` 和 `assets/mhxy/`。各页从页脚的 `#wechat` 读取微信号。修改联系方式时同步更新三个页面和异环的反馈入口。
- 畅玩助手和时间助手分别激活。页面中的客户端截图来自本地界面预览，挖宝统计使用示例数据。更新截图前请去掉真实角色、聊天及授权信息。
- 异环页及原先的 `features/`、`guide/`、`changelog/` 继续共用 `styles.css` 和 `script.js`。Gitee 版本查询和 5 分钟体验说明仅用于异环。旧首页的下载、功能、帮助等锚点在入口处转到 `yihuan.html`。
- 修改网址后同步检查页面的 canonical、分享图、结构化数据和 `sitemap.xml`。
