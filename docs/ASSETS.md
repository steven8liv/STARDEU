# 美术来源和许可

本项目为独立作品，与任何参考游戏及其开发者没有隶属关系。公开源码与仓库截图均不包含本机提供的游戏截图、精灵、字体或音效。需求调研链接见 [产品文档](PRODUCT.md)。

| 资源 | 来源与制作方法 | 分发条件 |
| --- | --- | --- |
| 50 个物品图标和菜单字形 | [sprites.ts](../src/art/sprites.ts) 与 [newchange/art.ts](../newchange/art.ts) 以 16 × 16 像素网格绘制页签和常用物品，[icons.ts](../src/art/icons.ts) 在 24 × 24 网格绘制其余物品 | 自有代码 MIT，参照图见下文 |
| 人物和装备 | [avatar.ts](../src/art/avatar.ts) 在 20 × 32 画布中分层绘制，主体 16 × 32，左右各预留两列像素。24 个基础选项、12 个部位 | 自有代码 MIT，参照图见下文 |
| 星空、森林与肖像背景 | [landscape.ts](../src/art/landscape.ts) 使用固定种子的程序绘制 | 项目 MIT |
| 菜单装饰、木框和指针 | [Canvas.tsx](../src/art/Canvas.tsx)、[menu.css](../src/ui/menu.css)、[pointer.svg](../public/pointer.svg) | 项目 MIT |
| 主屏幕图标 | 使用项目星形图标加深蓝背景及四角星光，PNG 为 180、192、512 像素 | 项目 MIT |
| 示例内容与截图 | [虚构演示档](../src/data/demo.ts)，Playwright 从空浏览器生成 | 项目 MIT，字体另见下项 |
| 中文界面字体 | TakWolf 等的 [Fusion Pixel](https://github.com/TakWolf/fusion-pixel-font)，通过 [Fontsource](https://www.npmjs.com/package/@fontsource/fusion-pixel-12px-monospaced-sc) 引入简体中文等宽 12px 原版 WOFF2 | SIL OFL 1.1，保留名称与上游附带的各项声明，见 [OFL.txt](../public/OFL.txt) |

1.1 的人物站姿、帽靴、伙伴头像和页签参考了用户提供的《星露谷物语》菜单图，使用像素行和绘图指令重新绘制。项目未取得该游戏素材的再分发许可。项目许可仅涵盖贡献者自有部分。对外发布前请单独复核相关图案的授权，必要时替换。

项目自有代码与可执行绘图资源统一采用 [MIT](../LICENSE)，便于在保留声明的前提下修改、复用和再分发。上游包保留独立许可。构建会随站点分发 [NOTICES.txt](../public/NOTICES.txt) 和字体许可。更新依赖后用 `npm run notices` 重新收集运行时声明，同时检查打包清单和字体许可是否变化。

用户导入的照片、图标、个人资料及备份不属于示例资产，不随仓库发布。演示画面不使用任何真实个人档案。

## 2.3 本机参考素材和开源构建

[本机资源清单](../scripts/art-pack.ts) 仅识别使用者在本机提供的指定文件。资源不存在时，用项目内的绘图代码和 CSS。背景使用项目早期的星夜山谷。中文优先使用系统粗体，缺字时回退到 Fusion Pixel。系统字体不打包。页面中的基础造型、眼睛、换装、装备及转身由代码组合。

| 本机文件 | 用途 |
| --- | --- |
| 角色创建参考 JPG | 木框、骰子、性别按钮、猫、方向键、确认键。缺少完整人物图集时，默认站姿按参考图的像素网格读取，头部和基础服装分别调色 |
| 成就表参考 JPG | 在 Canvas 读取 13 枚完整表情，最后一枚底部两行复用首枚同形星尖 |
| references.local 下的 02-tabs 与 03-panels | 页签、统一木框、菜单边框与旧版女性形象 |
| references.local/StardeU-Art/01-Farmer | 人物底图、四向发型、帽下发型、上衣、下装、首饰、帽子、肤色与鞋色 |
| 同目录 02-Skills 与 03-Social | 六星叶框、农舍、精通绿星、透明树、单枚金星、礼物、对话和勾选框 |
| 同目录 04-Qingdao | 1448 × 1086 青岛像素地图。艺术化展示，不用于导航 |

[Emblem.tsx](../src/art/Emblem.tsx) 的衣柜与汽车复用 [newchange](../newchange/README.md) 内的图案。证件、动物、其他车辆与社交勾选仍由像素指令绘制。常用图标面板使用 newchange 的 26 个物品图案。原有图标键兼容历史数据与类别默认图标。装备槽在运行时从本机提供的 01-inventory 中的 03-parts-12.png 和 05-companions.png 读取戒指、鞋、帽子和衣裤轮廓。帽子图集读取正面精灵，鞋履图集以 18 组原始色阶渲染 newchange 的靴子。独立构建保留编号并使用通用图标。使用者提供的照片用于核对面板布局和图标。完整包优先使用 [layers.ts](../src/art/layers.ts) 进行四向合成。24 种肤色、74 个发型、303 条上衣、18 条下装、31 个配饰选项（含无配饰）、122 顶帽子和 18 组鞋色按目录顺序读取。部分款式复用源图，编号各自保留。素材未覆盖的包袋、手表、手持设备等仍由程序叠加。来源与说明保留在本机包的 README.txt 和 Sources/NOTICE.txt。

开源版扩展造型使用 [variations.ts](../src/art/variations.ts) 的发型、刘海、服饰纹样与配色组合。选项规模参考 [The Player](https://stardewvalleywiki.com/The_Player)，衣物分组参考 [Dressers](https://stardewvalleywiki.com/Furniture#Dressers)。不包含完整游戏图集。

本机资源由用户提供，参考游戏为《星露谷物语》。素材及基于它们生成的本机截图不在项目 MIT 许可中。原始文件、本机截图与构建产物由 Git 忽略。机器上存在这些文件时，默认构建会包含本机图片，不要直接上传该 dist 目录。源代码分发使用 Git 归档。CI、带 BASE_PATH 的构建以及 STARDEU_PORTABLE=1 会排除这些文件。npm run screenshots 强制以独立的无素材包构建生成本文档截图。npm run screenshots:local 的截图只写到忽略的 release/screenshots 目录。

## 扩展绘图

光源来自左上，轮廓采用紫褐色。使用整数坐标与最近邻显示。新物品先在模型的 icons 表增加稳定键，再向 newchange/art.ts 的 motifs 添加图案并导出 PNG。穿戴款式单独添加到 styles 和 avatar，通过装备部位选择，不从图片推断。覆盖 3 种体型及外套叠穿，确认摘下后恢复下层。历史引用了旧图案键，移除或改名必须先实现迁移。
