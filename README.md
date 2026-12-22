# DSH 记事簿（@local/dsh-notebook）

一个真正安装在 DeepSeek Harness 里的本机优先日历记事簿：左侧独立入口、月历连续事项条、当天/全部事项标签页、任务名称与日期编辑、任意色相环取色、默认八色自动配色，以及可自带服务器的断网优先多端同步。

> 本仓库是 DSH bundle。运行数据保存在你的电脑或你自己的同步服务器，不随仓库分发。

## 在另一台电脑安装（DSH“添加插件”）

需要 DeepSeek Harness Desktop，插件清单声明 `engines.dsh: ^0.3.0-rc.4`（首选相同版本）。

1. 在仓库页面复制 HTTPS 地址，例如 `https://github.com/CarbonCrucible/dsh-notebook.git`。
2. 打开 DSH → **插件** → **添加插件**（或“安装第三方插件”）。
3. 粘贴 Git 地址并确认安装，随后启用 **记事簿**。
4. 左侧出现记事簿入口，即为安装成功。首次打开为空或只含该电脑原有本机数据。

不要复制另一台电脑的 `notebook.json`、`.credentials.yaml`、SSH 私钥或设备令牌。

## 主要功能

- **月历与事项条**：周一至周日固定七列；默认周高 76px、最多三条重叠泳道，溢出折叠为当天 `+N`；选中任意日期后展开该周全部折叠项。
- **选中日聚焦文字**：覆盖选中日的条标题以选中列为中心；居中放不下时优先完整显示，自动顶格贴左/右端；支持渐变动画、悬停完整标题、点击事项条选日。未选中的单日窄条也占满可用内容宽度，短中文标题不会因亚像素收缩被误省略（如“移应实验／移应实践”四字完整显示）。选中白框可从同周或跨周平滑移动。
- **月份切换动画**：月标题与网格按方向滑入；相邻月份共享自然周中的同一事项条用 FLIP 从旧位置滑到新位置；支持减少动态效果。
- **八色默认配色**：蓝、紫、粉、琥珀、翠绿、青、红、黄绿，不再使用可能发白的主题品牌色。Host 为新任务均衡分配并保存 `autoTone`，手动改色不丢失默认色。
- **自定义色相环**：自动、八个预设、自定义色相＋饱和度/明度、HEX 预览；颜色可本机保存并跨设备同步。
- **事项编辑与标签页**：右侧可在“当天事项／全部事项”间切换；全部事项可按开始日期或结束日期升序；事项支持改名、改起止日期、改色、删除与冲突处理。
- **本机优先持久化**：Host 原子写入 `%USERPROFILE%\.dsh\notebook\notebook.json`；断网仍可编辑，令牌存 DSH `credentials`，不写入本机 JSON。
- **自带同步服务器**：零第三方依赖的 Node.js 24 + 内置 `node:sqlite`，设备令牌独立签发/吊销、增量游标、版本冲突、墓碑防复活、限体限流、在线备份。
- **确定的同步方向**：每次先上传本机新增/修改/删除，再下载自本机上次游标以来其他设备产生的增量；同一事项两边都改会显式报冲突，不静默覆盖。
- **自动 SSH 隧道**：可设置 SSH 目标、端口、可选私钥、服务器回环端口。每次同步前由 Host 用 OpenSSH 临时开启，等待端口就绪后同步；成功或失败都在 `finally` 关闭；不弹密码提示，不开放公网端口。
- **中英双语**与深浅主题令牌；支持 `prefers-reduced-motion`。
- **时分与实时动态**：每个事项可选填本地开始/结束时间（24 小时制 `HH:mm`），也可勾选“全天”；新事项默认时间为 `00:00–23:00`，不随当前时刻或日期变化。同日结束须晚于开始，支持跨午夜/多日。列表实时显示未开始/进行中/已超时/已完成，距开始、距结束或已开始/已结束多久，持续时长与进行百分比；全天事项按本地自然日计算。旧日期事项自动迁移为全天。
- **快捷时段**：添加与编辑时都有“现在开始”“+1 小时”“+2 小时”“今天结束”。现在开始 = 当前分钟起持续 1 小时；+1/+2 小时以草稿开始时间为基准并支持跨午夜；今天结束 = 今天 23:00（若开始不早于该时刻则从今天 00:00 起）。快捷按钮会自动切回定时模式。
- **临近、超时提醒与智能排序**：未完成但到点的事项显示红色“已超时”及已超时多久；30 分钟内将开始或结束的事项用琥珀色“即将开始 / 即将结束”提示，卡片边框、底色和状态条同步变化，右侧统计超时与临近数量。“智能排序”为全部事项默认方式：超时未完成 → 进行中 → 未开始 → 已完成，各组内优先最近截止；仍可按开始或结束日期排序。
- **显式完成**：每条事项旁有圆形勾选按钮。完成状态是独立持久化的完成时间，和“当前时间到点”不同；已完成事项标题划线、卡片淡化、显示绿色“已完成 / 完成于… / 持续…”，月历条也淡化划线。列表默认收起已完成，可点击“已完成 N 项”展开，恢复未完成、编辑或删除；恢复未完成需展开该区。
- **服务器需同步升级（协议 3）**：请先更新并重新部署服务器端再同步 v0.2.3 的时分或完成状态。旧协议服务器会在上传前被识别并拒绝，本机数据不会丢失；旧库自动补 `start_time`、`end_time`、`completed_at` 可空列。

## 手动安装服务器（可选）

把本仓库的 `package.json`、`shared/`、`server/` 放到自有的 Linux 服务器独立目录（如 `~/notebook-sync/`）：

```bash
cd ~/notebook-sync/server
sudo docker compose config --quiet
sudo docker compose up -d --build
curl -fsS http://127.0.0.1:18080/healthz
```

容器只映射到服务器回环 `127.0.0.1:18080`，数据保存在独立命名卷 `dsh-notebook-sync-data`。不要改动同服务器上的其他项目。

签发每台电脑独立的设备令牌（令牌只显示一次，不要提交到仓库）：

```bash
sudo docker compose exec sync node server/admin.js issue-token --name "My Windows PC"
sudo docker compose exec sync node server/admin.js list-devices
sudo docker compose exec sync node server/admin.js revoke-token --id dev_xxxxxxxxxxxxxxxx
```

备份：

```bash
sudo docker compose exec sync node server/backup.js /data/backups/manual-$(date +%F).sqlite
sudo docker compose cp sync:/data/backups/manual-$(date +%F).sqlite ~/notebook-backup.sqlite
```

## 在记事簿里配置同步

打开 **记事簿 → 同步设置**：

- **使用公开 HTTPS 地址**（如 `https://notes.example.com`）：直接填地址和设备令牌，不必开 SSH 隧道。
- **使用自有服务器 + SSH 隧道**：服务器地址填 `http://127.0.0.1:18080`，填该电脑自己的设备令牌，启用“点击同步时自动开启 SSH 隧道，同步完成后自动关闭”，填写 SSH 目标（`user@host`）、SSH 端口（默认 22）、可选私钥路径、服务器回环端口（默认 18080）。需要该电脑已有免密密钥登录；首次可先在终端执行 `ssh user@host` 核对并接受主机指纹。

保存后点击“立即同步”。空电脑首次连接已有数据的服务器，结果应为“上传 0 项，下载 N 项”。每台电脑使用独立令牌和自己的 SSH 密钥；不要把任何真实令牌写入仓库。

## 本机开发与测试

要求 Node.js 24+：

```powershell
# 在仓库根目录
node --test tests/server.test.mjs tests/host-sync.test.mjs tests/client-layout.test.mjs
```

本机安装到 DSH：在 DSH 的“插件 → 添加插件”中选择该本地目录；或让可操作 DSH 的助手用 `plugin_manager install_bundle` 指向该目录。修改插件后可在 DSH 中重新组合使其生效。

## 数据与安全

- 本机数据位置：`%USERPROFILE%\.dsh\notebook\notebook.json`；凭据：DSH credentials 的 `dsh-notebook/sync-token`。
- 服务器 SQLite 中事项文字未做端到端加密；跨公网只用 HTTPS，回环 HTTP 仅配合 SSH 隧道。
- 不要提交 `.env`、`.local-data/`、令牌、私钥、本机凭据或生产数据库备份。
- 服务器备份应保存到服务器之外并做恢复演练。
