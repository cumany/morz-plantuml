# Morz PlantUML 插件

离线渲染 ` ```plantuml ` 代码块为 SVG。引擎是 **Rust 原生的 PlantUML 实现**
（[上游项目](https://github.com/bjornharrtell/plantuml-rs)，MIT，编译为 WebAssembly）：
**无 Java、无 Graphviz、无网络依赖**（首次下载 wasm 资产除外，之后走本地缓存）。

> 与 `vgerbot-libraries/plantuml.rs` 是两个独立项目，勿混。

## 用法

在笔记里写一个 `plantuml` 代码块，内容以 `@startuml` 开头、`@enduml` 结尾：

````markdown
```plantuml
@startuml
Alice -> Bob: 认证请求
Bob --> Alice: 认证通过
@enduml
```
````

光标移开代码块即渲染成图；把光标放回块内可编辑源码。块右上角的 `</>` 也可以随时切回源码。

### 示例

**时序图**（最常用）

````markdown
```plantuml
@startuml
autonumber
actor 用户
participant "前端" as FE
participant "API 网关" as GW
database "数据库" as DB

用户 -> FE: 点击登录
FE -> GW: POST /login
GW -> DB: 查询账号
DB --> GW: 用户记录
GW --> FE: 200 + token
FE --> 用户: 进入首页
@enduml
```
````

**类图**

````markdown
```plantuml
@startuml
class 用户 {
  +名称: string
  +邮箱: string
  +登录(): bool
}
class 订单 {
  +编号: string
  +金额: decimal
}
用户 "1" -- "0..*" 订单 : 下单
@enduml
```
````

**活动图**

````markdown
```plantuml
@startuml
start
:校验输入;
if (合法?) then (是)
  :保存草稿;
  :发布;
else (否)
  :提示错误;
  stop
endif
stop
@enduml
```
````

**状态图**

````markdown
```plantuml
@startuml
[*] --> 待处理
待处理 --> 处理中: 开始
处理中 --> 已完成: 提交
处理中 --> 待处理: 打回
已完成 --> [*]
@enduml
```
````

**组件图**

````markdown
```plantuml
@startuml
package "客户端" {
  [编辑器]
  [同步器]
}
package "服务端" {
  [API]
  database "PostgreSQL" as DB
}
[编辑器] --> [同步器]
[同步器] --> [API] : HTTPS
[API] --> DB
@enduml
```
````

**甘特图**

````markdown
```plantuml
@startgantt
Project starts 2026-01-05
[设计] starts 2026-01-05 and lasts 2 weeks
[开发] starts 2026-01-19 and lasts 4 weeks
[测试] starts 2026-02-16 and lasts 1 week
@endgantt
```
````

> 甘特图请用 `@startgantt` / `@endgantt`，并给 `Project starts`（否则报 “No starting date”）。
> 当前 wasm 版本**不支持** `starts after [任务]` 的相对排期，用绝对日期代替。

**思维导图**

````markdown
```plantuml
@startmindmap
* 产品
** 编辑器
*** 所见即所得
*** 导出
** 同步
*** 冲突处理
@endmindmap
```
````

**结构化数据**（JSON / YAML 直接出树，不用画）

````markdown
```plantuml
@startjson
{
  "name": "Morz",
  "features": ["编辑器", "插件", "同步"],
  "version": "0.3"
}
@endjson
```
````

### 支持的图类型

时序、类、对象、状态、活动（含泳道 / 注释 / 循环 / break）、组件、部署、用例、
时序（Timing）、甘特、思维导图、WBS、JSON / YAML / HCL、C4（走内置 stdlib）、
Chen EER、EBNF、故障图。共 14 类 + C4 等扩展。

不支持：PNG / PDF / LaTeX / ASCII 等非 SVG 输出；salt、ditaa、BPMN、wire、git 图。

### 外观与交互

- **跟随明暗主题**：暗色主题下自动反色（图表融入深色背景，不需白底卡片）。
- **工具栏**（悬停图表右上角）：缩小 / 放大 / 重置缩放 / 下载 SVG / 全屏；块的 `</>` 在最右侧。
- **全屏**：`Ctrl/⌘ + 滚轮` 缩放，`Esc` 或点背景关闭。
- 导出（HTML / PDF / DOCX）取静态 SVG；文档「跟随主题」为暗色时导出同样反色。

## 为什么是 Rust 原生 PlantUML

PlantUML 官方是 Java 实现。传统接入只有两条路：装 JDK + Graphviz（重、跨平台麻烦），
或者连渲染服务器（**你的图源码要出门**）。

[Rust 原生 PlantUML](https://github.com/bjornharrtell/plantuml-rs) 是把官方 Java 实现**从零重写**的版本。
编译成 WebAssembly 后跑在本机，把上面两条路的代价都去掉了：

- **零依赖、零联网**：没有 JVM、没有 Graphviz、渲染不发任何请求。引擎随插件下载一次
  （6.4MB），之后断网照常出图。
- **快**：上游用 472 个 `.puml` 语料实测，平均 **1.7ms / 图**，同机 Java PlantUML 是
  2.6ms——**快约 34%**；进程级初始化约 31ms。对随手写图的编辑器来说，
  这个量级意味着「移开光标即出图」，感觉不到等待。
- **保真度有量化门槛**：389 个用例全部达标（文本重叠 ≥0.95、相对布局 ≥0.90），
  11 处可接受差异在项目 `docs/PLAN.md` 里逐条记录——不是「看起来差不多」。
- **覆盖面广**：时序、类、状态、活动、组件、部署、用例、Timing、甘特、思维导图、
  WBS、JSON/YAML/HCL、C4（内置 stdlib）、Chen EER、EBNF 等 14 类以上。

一句话：**Java PlantUML 的效果，本地 WebAssembly 的速度与隐私。**

### 诚实的边界

- 上游 API 尚未到 1.0（本项目把 wasm 版本与 sha256 都钉死，升级要人工核对）。
- `!theme` 主题库没有打包进来；`starts after [任务]` 的相对排期不支持
  （甘特图用绝对日期即可，见上方示例）。
- 只输出 SVG（PNG / PDF / LaTeX 等交给 Morz 自己的导出管线）。
- C4 / EBNF 有 4 个用例布局未达目标，个别复杂图会与 Java 版有细微差异。

> 性能与保真数据来自 [上游仓库](https://github.com/bjornharrtell/plantuml-rs)
> 与其 `docs/PERFORMANCE.md`、`docs/PLAN.md`。

## 资产与安全（下载即代码）

wasm（6.42MB）随本插件 Release 附件发布。首次使用时按序下载：

1. 本插件 Release 附件（sha256 已钉死：`4b21e6f8…e974`，见 `main.js` 常量）；
2. jsdelivr npm 镜像（同一 pin 版本，开发期来源）。

下载后先做 **sha256 校验**，不符则拒绝落盘、拒绝实例化；通过后存入插件存储，
之后完全离线。升级 wasm 版本会同时更新校验常量与缓存 key。

## 隐私

源码只在本机 wasm 里渲染，不发送到任何服务器。

## 许可

本插件代码 MIT。内嵌的 glue 与下载的 wasm 来自上游 Rust 实现（MIT）；其布局引擎
`graphviz-pure` 为 EPL-2.0（编译进 wasm，作为依赖使用）。
