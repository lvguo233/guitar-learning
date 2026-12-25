# 六弦入门

**给零基础练琴的中文网站。** 从认识吉他、读六线谱开始，练五种常用开放和弦，再用《小星星》把读谱变成一首能弹出来的曲子。

## Windows 离线版

**[下载六弦入门离线版 ZIP](https://raw.githubusercontent.com/lvguo233/guitar-learning/95b0330237e192737a15893c7f6caa565195279a/dist/Guitar-offline.zip)** · [从 GitHub 文件页下载 ZIP](https://github.com/lvguo233/guitar-learning/blob/95b0330237e192737a15893c7f6caa565195279a/dist/Guitar-offline.zip) · [查看单文件 HTML](https://github.com/lvguo233/guitar-learning/blob/8116cffe1cba49dbab922a1d2501dfabb7a13226/dist/Guitar.html)

1. 点击上面的 ZIP 下载链接。如果直连打不开，进入 GitHub 文件页，点击右上角的下载图标（Download raw file）。下载完成后即可断网。
2. 在 Windows 文件资源管理器里右键单击 `Guitar-offline.zip`，选择「全部解压」，把它解压到打算长期保留的文件夹。
3. 打开解压后的文件夹，双击 **Guitar.html**。如果系统询问打开方式，选择 Edge 或 Chrome。地址栏应以 `file://` 开头。

包内只有一个 HTML，已内嵌样式、交互代码和图示。无需安装、Python、服务器、端口、账号或联网。学习过程静音，只有主动打开原谱来源链接才需要联网。也可以在上方 HTML 文件页点击 **Download raw file** 单独下载。

**进度限制**　请尽量用同一个浏览器、同一个用户配置和同一个文件路径打开。各浏览器对本地文件存储的支持不同，改名、移动文件、换浏览器、隐私浏览或清除浏览数据都可能导致进度不可见。显示「进度不保存」时仍可练习，刷新或关闭后会丢失本次进度。进度不会写回 HTML，也不会随 ZIP 转移。

[查看开发分支](https://github.com/lvguo233/guitar-learning/tree/feat/guitar-basics) · [查看草稿 PR](https://github.com/lvguo233/guitar-learning/pull/1)

## 学习方式

首页可开始或继续学习，点击左上角「六弦入门」返回首页。课程卡进入该课首个未完成步骤，全部完成后可从头复习。三课共 11 步，涵盖标准调弦、持琴和杂音自查，六线谱定位与随机小测，以及 Em、Am、C、G、D 的独立练习。点击或用 Tab 和回车操作，手机可用下拉菜单跳步。每段计时 30 秒，结束后手动开始下一段，切换步骤会停止计时。

当前步骤、手动完成记录和每个和弦的自评保存在当前浏览器当前站点的 localStorage（sixStrings.v1）。逐弦勾选、计时和小测仅供当次练习。清除站点数据会重置进度。禁用存储时仅在当前页面保留进度。

## 自由练习

- **双和弦换指**。选择两个不同的手型，按图慢慢换指。只有同一手指在同一弦同一品时才提示保留，例如 Am 与 C 的食指和中指。表格方向从手型一到手型二，返回时反向阅读。每换一次手动加一，换组或刷新清零，无节拍和声音。
- **弦与品小测**。每次提交计一次，错题按弦号和品数去重。点击「重试」可立即纠正，点击「重练错题」进入复练，复练中答对才从待练列表移除。返回首页仍可看到本次统计，刷新后清空。

## 公版曲库

从首页直接进入《小星星》，无需完成课程。按分句菜单切换三句，点六线谱数字或用上一音、下一音查看弦品、实音和时值。末尾可进入下一句。数字下是拍数，饰为小音符，横向间距不表示时长。

采用莫扎特《Ah, vous dirai-je maman》十二变奏曲 K.265，Breitkopf & Härtel 莱比锡 1878 年版第 36 页 TEMA 第 1–24 小节。依据 [IMSLP #24784 版本条目](https://imslp.org/wiki/12_Variations_on_%27Ah%2C_vous_dirai-je_maman%27%2C_K.265/300e_%28Mozart%2C_Wolfgang_Amadeus%29) 和[注明该 PDF 为来源的原谱截图](https://commons.wikimedia.org/wiki/File:Mozart_K_265.jpg)核对。仅取右手单音主题，不含变奏和伴奏。按反复记号，先重复第 1–8 小节，再重复第 9–24 小节。

为限制在前三品，原谱实音 C5、D5、E5、F5、G5、A5 统一下移 17 个半音，依次为 G3、A3、B3、C4、D4、E4。标准调弦下分别在 3 弦 0/2 品、2 弦 0/1/3 品、1 弦空弦。每小节 2 拍，第 7、15、23 小节的附点八分与十六分音符合计一拍，第 15、23 小节保留装饰音，第 8、24 小节以二分音符收束。

## 开发者指南

下列步骤只供修改源码或复验使用。请先检出 `feat/guitar-basics` 并进入仓库根目录。默认分支仅展示说明。

### 构建与离线测试

运行 `python3 build_offline.py`（Windows 可用 `py build_offline.py`）。构建只用 Python 3 标准库，从 `index.html`、`style.css`、`app.js` 生成 `dist/Guitar.html` 和 `dist/Guitar-offline.zip`。不要手改产物。固定 ZIP 时间、元数据和换行，同一源码重复构建后可用 `git diff --exit-code -- dist` 核对。更新版本时先提交源码及产物，再将本页顶部各下载链接的提交号更新到新产物并验证下载。

可选的开发测试会把 ZIP 解压到含中文和空格的临时目录，比对单文件内容，直接用 `file://` 载入，无需启动本地服务。

```sh
python3 -m pip install PyQt6==6.10.0 PyQt6-WebEngine==6.10.0 PyQt6-Qt6==6.10.0 PyQt6-WebEngine-Qt6==6.10.0
QT_QPA_PLATFORM=offscreen python3 test_offline.py
```

该测试使用 Qt WebEngine，仅放行解压出的 HTML，记录其他请求和 JS 错误。覆盖首页、课程、刷新恢复、换指、小测、曲库与禁用存储。Linux 云端已验证，未使用 Windows 真机。受管理的 Chromium 可能禁止打开本地文件，本轮该浏览器的离线测试被策略阻止。允许本地文件的环境可安装下方 Playwright 依赖后运行 `OFFLINE=1 python3 test_site.py`，在浏览器离线模式下执行完整回归。

### 原始静态站点预览与测试

仅在调试分离的源码时，用 `python3 -m http.server 8080 --bind 127.0.0.1` 启动预览并打开 http://127.0.0.1:8080/ 。保持服务运行，在另一个终端运行以下命令。结束后按 Ctrl+C 停止服务。

```sh
python3 -m pip install 'playwright>=1.45'
python3 -m playwright install chromium
python3 test_site.py
```

脚本优先使用系统 chromium，在 320、390 和 1280 像素宽度下检查页面溢出、键盘操作、调弦顺序、谱面与指板坐标、答错重试、五组和弦指号和品位、计时推进及刷新恢复。

手动复核时，可在任一和弦开始计时，暂停数秒确认剩余时间不变，再继续或重置。核对三段结束后能重新开始。用手机检查结构图标注及同列两个数字能否分别点选。

## 过关与复练

先按每步的「过关自查」实做，再手动确认。页面不采集声音，也不自动判定动作。完成全部 11 步后，在标题下方查看 5 分钟复练清单。复练勾选仅在当前步骤有效。存储被禁用、写入失败或记录损坏时，页头显示「进度不保存」。不会覆盖损坏的记录。若愿意丢弃旧进度，可删除该站点的 sixStrings.v1 并刷新。

### 可选的静态托管

本地预览使用上面的 HTTP 服务。正式部署仅需三个站点文件，测试脚本和截图无需上传。根目录用 `/`，项目子目录用 `/guitar-learning/`。资源使用相对路径，页面切换使用 URL 片段，无需服务器路由重写。

1. 将 index.html、style.css、app.js 放在同一个空目录，保持文件名不变。
2. 在静态托管平台选择该目录作为站点输出目录，跳过构建，设置默认文档为 index.html。也可以把三个文件直接上传到现有站点的子目录。
3. 打开以斜杠结尾的目录地址，确认样式和交互正常，刷新后能恢复进度。同一域名、协议和端口下的不同路径共享进度。

### 子路径复现和局限

假设仓库目录名为 guitar-learning。在仓库根目录另开终端启动父目录服务，仅在本机测试，结束后按 Ctrl+C。

```sh
python3 -m http.server 8080 --bind 127.0.0.1 --directory ..
```

停止之前占用 8080 的服务后再启动上述命令。在仓库根目录运行以下命令。

```sh
SITE_URL=http://127.0.0.1:8080/guitar-learning/ SHOTS=1 python3 test_site.py
# 可选，需下载 WebKit 及安装系统依赖
python3 -m playwright install webkit
WEBKIT=1 SITE_URL=http://127.0.0.1:8080/guitar-learning/ python3 test_site.py
```

测试使用模拟时钟检查暂停、继续、重置、自动与手动换段以及再练一次。另测禁用读写、损坏记录、全键盘逐步确认和复练勾选。窄屏使用浏览器模拟触控，尚未验证真机、读屏器或后台计时精度。WebKit 下载返回 403，未运行。Safari 和 iPhone 真机均未验证。

测试还检查首页继续学习、双和弦保留指与无保留指、计次、错题复练、曲库逐句切换、24 小节时值及标准调弦音高。自动检查不能替代原谱逐音核对。

SHOTS=1 更新以下截图。

| 页面 | 桌面 | 窄屏 |
|---|---|---|
| 首页 | [1280](https://github.com/lvguo233/guitar-learning/blob/145c5ee393540fdcb5df84824ef69c1ab1800323/docs/home-1280.png) | [320](https://github.com/lvguo233/guitar-learning/blob/145c5ee393540fdcb5df84824ef69c1ab1800323/docs/home-320.png) |
| 换指 | [1280](https://github.com/lvguo233/guitar-learning/blob/145c5ee393540fdcb5df84824ef69c1ab1800323/docs/pair-1280.png) | [320](https://github.com/lvguo233/guitar-learning/blob/145c5ee393540fdcb5df84824ef69c1ab1800323/docs/pair-320.png) |
| 曲库 | [1280](https://github.com/lvguo233/guitar-learning/blob/145c5ee393540fdcb5df84824ef69c1ab1800323/docs/theme-1280.png) | [320](https://github.com/lvguo233/guitar-learning/blob/145c5ee393540fdcb5df84824ef69c1ab1800323/docs/theme-320.png) |

读谱页截图　[桌面](https://github.com/lvguo233/guitar-learning/blob/145c5ee393540fdcb5df84824ef69c1ab1800323/docs/1280.png) · [手机](https://github.com/lvguo233/guitar-learning/blob/145c5ee393540fdcb5df84824ef69c1ab1800323/docs/390.png) · [窄屏](https://github.com/lvguo233/guitar-learning/blob/145c5ee393540fdcb5df84824ef69c1ab1800323/docs/320.png)。
