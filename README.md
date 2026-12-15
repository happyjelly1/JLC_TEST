# 锂电池 555 呼吸灯板（Type-C 充电）v1.1

一块单节 3.7 V 锂电池供电、支持 USB Type-C 5 V 充电的 555 呼吸灯板。使用嘉立创 EDA 专业版 4.1.128 通过内置 CLI/API 完成原理图、PCB 布局布线、DRC 与制造文件导出。

![PCB 3D 预览](docs/pcb_3d.png)

![原理图](docs/schematic.png)

## 快速文件索引

| 文件 | 用途 |
| --- | --- |
| [`Li-ion-555-Breathing-Light-v1.1.eprj3.zip`](Li-ion-555-Breathing-Light-v1.1.eprj3.zip) | 完整 EasyEDA Pro 工程压缩包（版本化名称） |
| [`Li-ion-555-Breathing-Light-v1.1_Deliverables.zip`](Li-ion-555-Breathing-Light-v1.1_Deliverables.zip) | 一键下载包（工程 + `docs/` + `manufacturing/` + `BOM.csv`） |
| [`project/Li-ion 555 Breathing Light v1.1/`](<project/Li-ion 555 Breathing Light v1.1>) | 解压后的工程目录，可复制到嘉立创 EDA 的工程根目录后打开 |
| [`project/Li-ion 555 Breathing Light v1.0/`](<project/Li-ion 555 Breathing Light v1.0>) | 上一版工程目录，原样保留用于对比 |
| [`manufacturing/Gerber.zip`](manufacturing/Gerber.zip) | Gerber + 钻孔文件（嘉立创制板） |
| [`manufacturing/BOM.xlsx`](manufacturing/BOM.xlsx) | 嘉立创/立创商城 BOM 格式（23 行、32 个器件） |
| [`manufacturing/PickAndPlace.xlsx`](manufacturing/PickAndPlace.xlsx) | 坐标文件（32 个器件，单位 mm） |
| [`BOM.csv`](BOM.csv) | 人工易读的分组 BOM（含用途备注） |
| [`manufacturing/3D.step`](manufacturing/3D.step) | PCB 装配体 STEP 模型 |
| [`manufacturing/Netlist.net`](manufacturing/Netlist.net) | Protel 2 网表 |
| [`docs/schematic.pdf`](docs/schematic.pdf) | 原理图 PDF（A3 图纸） |
| [`docs/pcb_documentation.pdf`](docs/pcb_documentation.pdf) | PCB 装配图、BOM、布局等文档（7 页） |
| [`docs/pcb_assembly.png`](docs/pcb_assembly.png) | 顶视装配图 |
| [`docs/schematic.png`](docs/schematic.png) / [`docs/schematic.svg`](docs/schematic.svg) | 原理图高清预览 |

> **打开工程**：解压工程压缩包后，将 `Li-ion 555 Breathing Light v1.1` 文件夹放到嘉立创 EDA 专业版的工程根目录（本机为 `Documents/LCEDA-Pro/projects`）下，再刷新/重新打开工程管理器。本机工程列表中 `Li-ion 555 Breathing Light v1.1` 就是本版，与交付包一致，可直接打开继续编辑；`Li-ion 555 Breathing Light` 是 v1.0 原版，保留未改。

## v1.1 改了什么（相对 v1.0，2026-12-15）

v1.0 评审发现的问题及本版处理。**原理图、网表、物料均未变，只改了 PCB。**

| # | v1.0 的问题 | v1.1 的处理 |
| --- | --- | --- |
| 1 | 电池座 J1 的插口朝向板内，插头会顶到拨动开关 SW1 和电阻 R9，插不进 | J1 原位旋转 180°，插口朝板边；BAT_P / BAT_N 两层走线按新焊盘位置重新接线；`+`、`-` 丝印移到电池座上方并对准两个焊盘（左 `+` 右 `-`） |
| 2 | D1 正下方被 U2 的焊盘占满，位号无处安放 | D1、R8、D2 整体右移 2.29 mm（90 mil）到 U2 焊盘区之外，CHRG / CHG_A / STDBY / STB_A 走线和 VBUS 过孔随之重新接线 |
| 3 | R7、D1、R8、D2、D3 的位号压在板边外 | 全部移入板内：R7 / D1 / R8 / D2 位号在器件正下方，D3 位号在 LED 右侧 |
| 4 | U1、U2、C4、USB1 的位号压在焊盘上 | 移到旁边的空白处（Q1、U3 的位号也顺手挪开，避免与丝印外框相贴） |
| 5 | 5 mm LED（D3）的法兰距右上角 M2.5 螺钉头不到 0.2 mm | D3 左移 2.03 mm（80 mil），LED 走线重新接线，离螺钉头约 2.2 mm |
| 6 | 上排两个安装孔距板边 4.32 mm，下排 4.06 mm，不对称 | 上排孔上移 0.25 mm，四个孔距板边均为 4.06 mm |
| 7 | 说明文字线宽只有 2.5–4 mil，低于嘉立创丝印最小线宽 6 mil（0.15 mm），字高也只有 0.4–0.55 mm | 所有丝印文字统一为字号 45 mil（字高约 0.91 mm）、线宽 6 mil |
| 8 | 板上标题写 v1.0；README 写 LED 峰值 12–15 mA，偏高 | 标题改为 v1.1；LED 电流更正为约 6–9 mA（见下方设计概要表，估算值） |

评估后保留、未改动的两处：

- USB-C 母座（USB1）前端面比板边缩进 0.14 mm，母座唇边仍能正常伸出板外。
- R12 用 2 kΩ 而不是 DW01A 典型应用的 1 kΩ。它是 VM/CS 采样线的串联电阻，不在充放电主电流路径上，只影响采样端的滤波。

## 设计概要与关键参数

| 项目 | 设计值 |
| --- | --- |
| 输入 | USB Type-C，5 V，仅取电（D+/D-、SBU 悬空） |
| USB-C 受电识别 | CC1、CC2 各接 5.1 kΩ 到 GND |
| 电池 | 单节 3.7 V 锂离子/锂聚合物，JST PH 2.0 2P |
| 充电管理 | TP4056，4.2 V 恒压；R6 = 2.21 kΩ，充电电流约 **0.54 A** |
| 电池保护 | DW01A + FS8205A 双 N 沟道 MOSFET（过充/过放/过流保护） |
| 主负载开关 | SW1 只切 555 和 LED 负载；充电链路不经过 SW1 |
| 呼吸灯定时器 | TLC555（CMOS，2–15 V），由电池电压直接供电 |
| 呼吸频率 | ≈ **0.327 Hz**，周期 ≈ **3.06 s** |
| 呼吸 LED | 5 mm 红色直插 LED（D3），峰值约 6–9 mA（按 Q1 发射极跟随器估算，随电池电压变化） |
| 充电指示灯 | D1 红色 0805（充电中），D2 绿色 0603（充满） |
| PCB | 2 层；55.88 × 35.05 mm；圆角半径 2.03 mm；4 × M2.5 NPTH 安装孔（孔心距板边均 4.06 mm） |
| 铜层 | 顶层信号；底层完整 GND 覆铜；TP4056 裸露焊盘下 4 个散热过孔 |
| 规则/检查 | 嘉立创两层板能力；原理图 DRC 0 违规；PCB DRC 0 违规 |
| 布局布线 | 32 个器件，25 个网络，261 段走线，16 个过孔，1 个 GND 覆铜；v1.0 自动布线布通率 100%，v1.1 在此基础上手工调整 |

> 说明：主电路由电池经 SW1 给 555 和 LED 供电；TP4056 始终接在电池侧。TP4056 没有电源路径管理，**建议充电时把 SW1 拨到关断位置**，避免负载电流影响充电终止判断。

### 电路工作原理

1. **输入与充电**：USB-C 的 VBUS 进入 TP4056（VCC 和 CE 接 VBUS）；PROG 通过 R6 对地设置充电电流。CHRG#/STDBY# 为开漏输出，分别驱动红色 D1 和绿色 D2，VBUS 经 R7/R8 限流。TEMP 接地以禁用温度检测。
2. **电池保护**：电池正极接 BAT_P，电池负极接 BAT_N。DW01A 用 R11（100 Ω）从 BAT_P 取电，以 BAT_N 为参考；R12（2 kΩ）将 VM/CS 接到 GND。FS8205A 的 S1 接 BAT_N、S2 接 GND，G1/G2 分别由 DW01A 的 DOUT/COUT 控制，两颗 MOSFET 的漏极短接为 DRAIN。电池充电/放电电流都必须经过这颗双 MOSFET。
3. **555 呼吸灯**：TLC555 接成无稳态多谐振荡器：
   - R1 = 1 kΩ（VCC → DISCH）
   - R2 = 1 MΩ（DISCH → THRES/TRIG）
   - C1 = 2.2 µF（THRES/TRIG → GND）

   输出方波频率与占空比约：
   - `f = 1.44 / ((R1 + 2·R2)·C1) ≈ 0.327 Hz`
   - `T ≈ 3.06 s`
   - 占空比约 50%

   555 输出经 R3（100 kΩ）+ C2（10 µF）低通滤波（时间常数约 1 s），得到近似三角形的慢变电压，驱动 Q1（S8050）的基极。Q1 发射极串 R5（150 Ω）做发射极负反馈，集电极通过 R4（150 Ω）和 D3 从 VCC 取电。随着滤波电压缓慢上升/下降，D3 平滑渐亮/渐暗。电池电压下降时最高亮度会自然降低，这是低电压供电的正常现象。
4. **去耦**：C6/C7 在 USB VBUS；C3/C4 在 555 电源；C8 在电池 BAT；C5 在 555 的 CONT 脚；C9 在 DW01A 的 VDD–BAT_N 之间。

### 充电电流调整

TP4056 的 `I_CHG ≈ 1200 / R6(Ω)`（A，按内部 1 V 基准估算）：

| R6 | 充电电流（约） | 适用电池 |
| --- | --- | --- |
| 3.3 kΩ | 0.36 A | 500–1000 mAh 更稳妥 |
| 2.4 kΩ | 0.50 A | 1000–1500 mAh |
| 2.21 kΩ（当前） | 0.54 A | 1000–1500 mAh |
| 1.2 kΩ | 1.0 A | 需充分评估 TP4056 散热与电池充电倍率 |

如换用小于 500 mAh 的电池，请增大 R6，把充电电流控制在 0.5C 以下。

## 物料与装配

- 完整物料见 [`BOM.csv`](BOM.csv)，嘉立创下单格式见 [`manufacturing/BOM.xlsx`](manufacturing/BOM.xlsx)。
- 电阻/电容封装：除 D2 为 0603 外，其余贴片阻容、指示灯均为 0805。
- 直插/混合封装器件：D3（5 mm LED）、J1（JST PH 2.0 弯插）、SW1（SS-12D00-G3 直插拨动开关）；USB1 是 16P USB-C 卧贴母座，信号脚为 SMD、外壳固定脚带通孔（混合工艺）。
- `PickAndPlace.xlsx` 中包含全部 32 个器件的坐标（包括直插/混合器件）；如走嘉立创 SMT，请按工厂可选工艺确认 USB1 的贴装方式，J1/SW1/D3 需手工焊或确认能做插件/混合装配。
- U2（TP4056）底部有裸露散热焊盘 EP，必须可靠焊接；本设计在 EP 下放置了 4 个过孔连到底层 GND 铜皮。
- D3 是 5 mm **红色**雾状 LED（编码 C331030）；D2 充电完成灯为绿色 0603（C2986059）。
- 3D 预览中 D3 的 3D 模型颜色呈黄绿色，这是立创库 3D 模型的默认颜色；实际选型以 BOM 中的红色 5 mm LED 为准。
- 电池座 J1 的引脚定义：**Pin 1 = BAT_P（正极）**，**Pin 2 = BAT_N（负极）**；板上丝印在电池座上方（朝板内一侧）标有 `+`、`-`，左 `+` 右 `-`，分别对准两个焊盘；电池座插口朝板边方向。上电前请用万用表/线序确认电池插头极性。电池保护功能不能替代安全的电芯和充电环境，请使用正规单节锂电池并避免无人值守充电。

> 绿色充满指示灯原型号 19-217/GHC-YR1S2/3T（C72043）在库中标记为停产。本版已改为同系列有库存的 **Everlight 19-217/GHC-YR1S2/6T（C2986059）**，封装为 LED0603-RD_GREEN；网表、DRC 和 BOM 已按新器件更新。

## 制板/装配建议（嘉立创）

1. 层数：2 层；板材：FR-4；建议板厚 1.6 mm；铜厚 1 oz。
2. 请使用 [`manufacturing/Gerber.zip`](manufacturing/Gerber.zip) 下单。压缩包内包含：
   - 顶层/底层铜、顶层/底层阻焊、顶层/底层丝印、顶层钢网；
   - 板框层（GKO）、文档层（GDL）、钻孔图（GDD）；
   - 金属化/非金属化钻孔文件和过孔钻孔文件。
3. SMT 如需下单，上传 [`manufacturing/BOM.xlsx`](manufacturing/BOM.xlsx) 和 [`manufacturing/PickAndPlace.xlsx`](manufacturing/PickAndPlace.xlsx)。J1、SW1、D3 为直插件；USB1 为混合工艺，请按工厂实际可选工艺处理。
4. 网表在 [`manufacturing/Netlist.net`](manufacturing/Netlist.net)，可用于核对。

## 上电前与上电测试

1. **不接电池**先检查：USB-C 周边、U2 引脚、USB1 信号脚是否有连锡；测量 VBUS 对 GND 无短路；检查 U2 的 EP 是否焊接牢固。
2. 装入电池前用万用表确认 J1 插头极性（Pin 1 正、Pin 2 负），并确认电池是单节 1S 3.7 V 锂电。
3. 先拨 SW1 到 OFF，插 USB-C 5 V：
   - 测量 VBUS–GND 应约为 5 V；
   - 插入电池后，D1 红灯应点亮，充电电流用 USB 电流表观察约 0.5 A；
   - 电池接近充满时 D1 熄灭、D2 绿灯点亮。
4. 拨 SW1 到 ON：
   - 555 的 VCC 应等于电池电压（3.0–4.2 V）；
   - D3 以约 3 秒周期平滑呼吸；
   - 若亮度/频率偏差较大，可检查 C1、C2 的实际容值及电池电压。
5. 充电时请观察 U2 温升；在 5 V、0.54 A 下 TP4056 的线性损耗约 0.6–0.7 W，须依赖散热焊盘与底层铜皮。若长期高温，可降低充电电流（增大 R6）。
6. 本设计未做电池温度检测（TP4056 TEMP 接地），请勿在无人看管或高温环境下充电。

## 工具链与验证记录

- **Skill 安装**：`https://github.com/easyeda/easyeda-cli-skill` 已安装到 `~/.claude/skills/easyeda-cli`，当前提交 `0bbcd31`。
- **客户端检测**：嘉立创EDA专业版（lceda-pro）4.1.128.eafc08c8；安装目录 `C:/Program Files/lceda-pro`；可执行文件 `C:/Program Files/lceda-pro/lceda-pro.exe`；Bridge 版本 4.1.128.eafc08c8；运行模式 `HALF_OFFLINE`。
- **流程**：通过官方 CLI 的 Source API 创建工程和原理图、批量放置器件、用网络标签连通；使用 `waitForPersistReady` / `waitForAllDocsConsistent` 等待落盘和画布一致后做 DRC、导出网表；再导入 PCB、布置器件、绘制板框/安装孔、自动布线、添加底层 GND 覆铜、TP4056 散热过孔和丝印，最后导出制造文件。
- **v1.0 检查结果**（首次生成时）：
  - 原理图 DRC：`[]`（0 违规）
  - PCB DRC：`[]`（0 违规）
  - 原理图网表：25 个网络
  - PCB：32 个器件、259 段走线、16 个过孔（其中 4 个为 TP4056 散热过孔）、1 个 GND 覆铜
  - 自动布线：`completed`，布通率 100%
  - 关闭并重新从磁盘打开工程后再次检查：25 个网络/32 个器件/259 段走线/16 个过孔/1 个覆铜均保留，原理图和 PCB DRC 仍为 0
- **v1.1 流程**：用官方 CLI `lceda-pro open --path … --headless true` 无界面打开 v1.1 工程，`invoke --code-file` 执行脚本：`PCB_Primitive*` 画布接口移动器件、改接走线、移过孔和安装孔、调位号与丝印，`PCB_PrimitivePour.rebuildAllCopperRegions()` 重建铺铜，`PCB_Drc.checkDetailed()` 检查，`PCB_Document.save()` 保存，最后重新导出全部交付物。脚本见 `work/scripts/81-88*.js`，运行结果见 `work/docs/8*-result.json`。
- **v1.1 检查结果**：
  - PCB 原生 DRC：`state: passed`，0 违规（本板规则：铜-铜间距 6 mil、铜-板边 0.3 mm）；原理图 DRC：`[]`
  - 关闭工程再重新打开后复验：DRC 仍为 0，所有器件位置、走线、过孔、文字均保留，PCB 文件校验和不变
  - 独立离线复查（脚本直接读 `.epcb2` 源文件，不经过 EDA）：位号全部在板内且不压焊盘；器件无重叠；四个安装孔对称；按 12 mm 插头包络计算，J1 插头不再碰到 SW1 和 R9
  - 把 PCB 文档 PDF 渲染成高分辨率图逐区目检丝印；3D 预览确认 J1 插口朝外
  - 交付物比对：贴片坐标只有 D1、R8、D2、D3、J1 五个器件变化；BOM 与网表内容与 v1.0 相同
- **踩到的坑**：`PCB_PrimitiveLine.modify()` 修改与其他走线相连的端点时，编辑器会自动拆分线段、更换图元 ID 并留下残段，按旧 ID 继续改会改偏（第一次运行因此报了 22 项 DRC）。改接走线应当把整组走线 `delete()` 后按新坐标 `create()`，见 `84-fix-v11-tracks.js`。
- **注意**：以上为 EDA 设计、规则检查与网表一致性验证，未实际打样和上电测试；首版建议先按上述步骤做小批量试装。
