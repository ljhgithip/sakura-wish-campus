# 樱花信树·校园版 / Sakura Wish Campus

一棵会回应大学生心愿的樱花树：匿名挂心愿、情感树洞、心情体检、心愿墙。

- 作品名：樱花信树·校园版 / Sakura Wish Campus
- 参赛形态：普通网页作品（非抖音互动空间），体验链接可公开访问
- 技术形态：纯静态 HTML + CSS + 原生 JavaScript，零框架、零构建、零外部网络依赖，断网可用
- 数据存储：只写入浏览器 localStorage，页面明示「演示版 · 数据仅存本机」
- 竖屏（480 × 853 基准），移动端安全区与桌面端居中手机框均已适配

---

## 1. 目录结构

```text
index.html                  入口页面（含固定导航与 5 个 screen 容器）
css/style.css               全部界面样式、@font-face 与字号阶梯
js/app.js                   骨架逻辑：屏幕切换、hash 路由、toast、心愿计数
js/scene.js                 樱花树主视觉：Canvas 挂签摆动、视频播放控制
js/wish-store.js            心愿数据层（localStorage 封装，见第 3 节）
assets/sakura_bg.mp4        樱花树背景视频
assets/sakura_ref.jpg       樱花树背景静帧（视频加载失败的兜底）
assets/fonts/               三款本地打包字体（见第 5 节授权声明）
参赛证据.md                 对话 1 参赛证据：commit、零触碰证明、数据层验证、字体授权
交接说明.md                 下一个对话的接手说明：当前状态、API 约定、待办
evidence/                   390 × 844 五屏截图
README.md                   本说明
```

## 2. 运行与预览

Canvas 与视频需要 http 环境，直接双击 `index.html` 会出现资源受限，请用本地静态服务器：

```bash
python -m http.server 8080
# 打开 http://localhost:8080
```

## 3. 页面结构

| screen | 导航名 | 当前状态 |
| --- | --- | --- |
| `screen-home` | 首页 | 樱花树主视觉 + 四个入口 + 声明条 |
| `screen-wish-post` | 挂心愿 | 容器占位，表单待接入 |
| `screen-wish-wall` | 心愿墙 | 容器占位，列表与排序待接入 |
| `screen-mood-check` | 心情体检 | 容器占位，问卷待接入 |
| `screen-about` | 关于与求助 | 作品说明、数据边界、心理援助渠道 |

`js/wish-store.js` 提供 `window.wishStore`，骨架通过 `window.wishStore.count()` 读取心愿数；数据层未加载时按 0 兜底，不报错。

### 3.1 心愿数据层 API

存储键：`campusWish_wishes_v1`（心愿数组）、`campusWish_meta_v1`（本机统计：我浇过哪些心愿、累计浇水数）。内存维护一份缓存，读走缓存、写同步落盘；落盘失败（配额满 / localStorage 被禁用）回滚缓存并返回 `{ok:false, reason:'storage'}`，不抛异常。

| API | 返回 |
| --- | --- |
| `addWish({content, anonymous, author, mood, petalColor})` | `{ok, data: 心愿}` / `{ok:false, reason:'empty'\|'too_long'\|'limit'\|'storage'}` |
| `listWishes()` | `{ok, data: 心愿数组}`（按时间倒序） |
| `count()` | **数字**（唯一不返回对象的接口，供首页计数与 scene.js 直接使用） |
| `deleteWish(id)` / `updateWish(id, patch)` | `{ok, data}` / `{ok:false, reason:'not_found'\|...}` |
| `waterWish(id)` | `{ok, data:{id, waterCount, warm}}` / `{ok:false, reason:'already'\|'not_found'\|'storage'}` |
| `addReply(id, {content, anonymous, author})` | `{ok, data: 回应}` |
| `filterByMood(mood)` / `sortBy('latest'\|'warmest')` | `{ok, data: 心愿数组}` |
| `exportJSON()` | `{ok, data: JSON 字符串}` |
| `importJSON(payload, {mode})` | `{ok, data:{added, skipped, duplicates, overLimit, total}}` |
| `getMeta()` | `{ok, data:{total, myWatered, totalWatered, warmThreshold}}` |

浇水是本机演示语义：同一台机器对同一条心愿只浇一次，重复返回 `already`；`waterCount ≥ 3` 视为「今日暖心」。这是纯本地计数，不做联网统计。

敏感词为**本地演示版过滤**：内置一张小词表（不联网拉取、非云端审核），命中后把词替换为 `*` 并置 `flagged=true`，内容照常保留、不静默丢弃。`importJSON` 对每条做字段类型、长度（≤200 字）、条数（≤500）与数值范围校验，非法条目跳过并计数回报。

## 4. 合规与边界

- 页面上的安抚文案与建议全部由**本地规则**生成，未接入任何 AI 大模型，不宣称云端心理服务。
- 不提供心理诊断、心理治疗或医疗建议；「情感树洞」与「关于与求助」均包含心理危机援助提示。
- 数据只存本机，不上传、不联网、不共享；清理浏览器数据即丢失。
- 文本过滤为**本地演示版规则**（内置小词表，命中替换为 `*` 并标记），不是云端内容审核，不具备真实审核能力。
- 无第三方统计、无广告，也没有任何商业化入口。

## 5. 字体授权声明

本项目打包的三款字体均为厂商**官方免费商用**字体，仅用于本项目页面渲染（`@font-face` 嵌入），不单独分发、不售卖字体文件本体，未做子集化修改，文件保持原样。

| 字体名 | 项目内文件名 | 来源厂商 | 授权类型 | 使用方式 |
| --- | --- | --- | --- | --- |
| 站酷快乐体2016修订版 | `assets/fonts/ZCOOLKuaiLe-Regular.ttf` | 站酷 ZCOOL | 官方免费商用 | 标题、按钮、心情标签 |
| 阿里巴巴普惠体 2.0 55 Regular | `assets/fonts/AlibabaPuHuiTi-2-55-Regular.otf` | 阿里巴巴 | 官方免费商用 | 正文、说明、表单 |
| 阿里妈妈数黑体 | `assets/fonts/AlimamaShuHeiTi-Bold.ttf` | 阿里巴巴（阿里妈妈） | 官方免费商用 | 数字、计数、数据 |

未使用方正、汉仪、微软雅黑、宋体、楷体、苹方、华文等系统或商业授权字体，也未将其复制进项目。字体加载策略：`local()` 优先命中本机已装字体，未命中时回退到打包文件，`font-display: swap` 保证文字先可读；CSS 中保留系统字体 fallback 栈，文件加载失败时仍能正常阅读（fallback 只写字体名，不分发文件）。
