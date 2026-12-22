window.__ModuleLoader__.load({
  id: '@local/dsh-notebook',
  factory(require) {
    const React = require('react');
    const h = React.createElement;
    const { useState, useEffect, useRef, useMemo, useCallback, useSyncExternalStore } = React;

    const NS = 'dsh-notebook';
    const PANEL_ID = 'dsh-notebook';
    const API = '/api/dsh-notebook';

    const ZH = {
      'nav.title': '记事簿',
      'app.title': '记事簿',
      'app.tagline': '把今天写下来，慢慢完成。',
      'app.footer': '数据先保存在这台电脑；连接后才会同步到你的服务器。',
      'status.localOnly': '仅保存在本机',
      'status.syncing': '正在同步…',
      'status.tunnelOpening': '正在建立 SSH 隧道…',
      'status.tunnelSyncing': '正在通过 SSH 隧道同步…',
      'status.tunnelClosing': '正在关闭 SSH 隧道…',
      'status.conflict': '有 {count} 项冲突待处理',
      'status.failed': '同步失败',
      'status.pending': '{count} 项待同步',
      'status.synced': '已同步',
      'status.waiting': '等待同步',
      'status.syncedAt': '上次同步 {time}',
      'actions.sync': '立即同步',
      'actions.syncing': '同步中',
      'actions.settings': '同步设置',
      'actions.close': '关闭',
      'actions.cancel': '取消',
      'actions.retry': '重试',
      'actions.save': '保存设置',
      'actions.saving': '保存中…',
      'actions.clearToken': '清除令牌',
      'actions.clearTokenConfirm': '再次点击确认清除',
      'actions.keepLocal': '保留本机版本',
      'actions.useServer': '采用服务器版本',
      'actions.confirmLocalDelete': '确认删除（本机）',
      'actions.restoreServer': '保留服务器版本（恢复事项）',
      'actions.resolve': '处理中…',
      'calendar.title': '月历',
      'calendar.prev': '上个月',
      'calendar.next': '下个月',
      'calendar.today': '回到今天',
      'calendar.monthAria': '{month}的月历',
      'calendar.dayAria': '{date}，{count} 项安排',
      'calendar.todayShort': '今',
      'calendar.legendToday': '今天',
      'calendar.legendTask': '彩色条长度代表天数，选中该周任意日期会展开整周折叠项',
      'calendar.more': '+{count}',
      'weekday.mon': '一',
      'weekday.tue': '二',
      'weekday.wed': '三',
      'weekday.thu': '四',
      'weekday.fri': '五',
      'weekday.sat': '六',
      'weekday.sun': '日',
      'day.plans': '当天事项',
      'day.count': '{count} 项',
      'tabs.aria': '事项列表视图',
      'tabs.day': '当天事项',
      'tabs.all': '全部事项',
      'all.eyebrow': '完整清单',
      'all.title': '全部事项',
      'all.sortLabel': '排序方式',
      'sort.aria': '全部事项排序方式',
      'sort.start': '按开始日期',
      'sort.end': '按结束日期',
      'all.emptyTitle': '还没有任何事项',
      'all.emptyBody': '切换到“当天事项”，在选中日期添加第一件要做的事。',
      'form.placeholder': '写下一件要做的事…',
      'form.start': '开始日期',
      'form.end': '结束日期',
      'form.add': '添加事项',
      'form.adding': '正在添加…',
      'form.to': '至',
      'form.startTime': '开始时间',
      'form.endTime': '结束时间',
      'form.allDay': '全天',
      'form.titleAria': '事项文字',
      'day.emptyTitle': '这一天还没有安排',
      'day.emptyBody': '在上方写下一件事，给这一天留个小目标。',
      'task.onlyDay': '仅 {date}',
      'task.range': '{start} – {end}',
      'task.delete': '删除“{title}”',
      'task.conflictBadge': '有冲突待处理',
      'task.deleteBlocked': '请先处理这条事项的同步冲突',
      'task.changeColor': '更改“{title}”的颜色',
      'task.editAria': '修改“{title}”的名称和日期',
      'task.editHint': '点击修改',
      'task.allDay': '全天',
      'timing.upcoming': '未开始',
      'timing.ongoing': '进行中',
      'timing.ended': '已结束',
      'timing.startsIn': '距开始 {duration}',
      'timing.endsIn': '距结束 {duration}',
      'timing.startedAgo': '已开始 {duration}',
      'timing.endedAgo': '已结束 {duration}',
      'timing.duration': '持续 {duration}',
      'timing.progress': '已进行 {percent}%',
      'timing.overdue': '已超时',
      'timing.overdueFor': '已超时 {duration}',
      'timing.startingSoon': '即将开始',
      'timing.endingSoon': '即将结束',
      'timing.completed': '已完成',
      'timing.completedAt': '完成于 {time}',
      'timing.within30': '30 分钟内',
      'quick.label': '快捷时段',
      'quick.now': '现在开始',
      'quick.plus1': '+1 小时',
      'quick.plus2': '+2 小时',
      'quick.todayEnd': '今天结束',
      'task.complete': '把“{title}”标记为已完成',
      'task.reopen': '把“{title}”恢复为未完成',
      'task.completeBlocked': '请先处理这条事项的同步冲突',
      'sort.smart': '智能排序',
      'completed.hidden': '已完成 {count} 项 · 点击展开',
      'completed.shown': '已完成 {count} 项 · 点击收起',
      'attention.overdue': '{count} 项已超时',
      'attention.soon': '{count} 项临近开始或结束',
      'toast.completed': '已标记为完成',
      'toast.reopened': '已恢复为未完成',
      'duration.day': '天',
      'duration.hour': '小时',
      'duration.minute': '分钟',
      'duration.second': '秒',
      'edit.title': '事项名称',
      'edit.save': '保存修改',
      'edit.saving': '保存中…',
      'color.pick': '选择颜色',
      'color.auto': '自动',
      'color.tone': '颜色 {n}',
      'color.customTitle': '自定义色环',
      'color.hue': '色相',
      'color.saturation': '饱和度',
      'color.lightness': '明度',
      'color.apply': '应用颜色',
      'toast.colorUpdated': '颜色已更新',
      'toast.taskUpdated': '事项已更新',
      'modal.deleteTitle': '删除这条事项？',
      'modal.deleteBody': '“{title}”将从日历和当天列表中移除。删除会在联网后同步到其他电脑。',
      'modal.deleteBodyLocal': '“{title}”将只从这台电脑的日历和当天列表中移除。当前没有配置同步。',
      'modal.deleteConfirm': '删除',
      'modal.deleting': '正在删除…',
      'settings.title': '连接你的同步服务器',
      'settings.subtitle': '地址和令牌只保存在本机 DSH Host；令牌保存后不会在页面或日志中显示。',
      'settings.serverLabel': '服务器地址',
      'settings.serverPlaceholder': 'https://notes.example.com',
      'settings.serverHelp': '可使用 HTTPS 地址；本机回环地址（127.0.0.1 / localhost）可用 HTTP，适合配合 SSH 隧道。',
      'settings.tokenLabel': '设备令牌',
      'settings.tokenPlaceholderConfigured': '已保存令牌；留空表示保持不变',
      'settings.tokenPlaceholderEmpty': '粘贴服务器签发的 nbd_… 令牌',
      'settings.tokenHelp': '每台电脑使用单独令牌，可在服务器上单独吊销。',
      'settings.tokenSaved': '已配置',
      'settings.directionTitle': '同步方向：双向增量，先上传、后下载',
      'settings.directionHelp': '每次同步先上传本机尚未同步的新增、修改和删除；服务器确认后，再下载其他设备的变更并更新本机。同一事项若两边都改了，不会静默覆盖，而是显示冲突让你选择。',
      'settings.tunnelTitle': 'SSH 隧道（可选）',
      'settings.tunnelEnable': '点击同步时自动开启 SSH 隧道，同步完成后自动关闭',
      'settings.tunnelHelp': '使用本机 OpenSSH 和已有免密密钥；只在本次同步期间开放本机回环端口。服务器地址须是 http://127.0.0.1:端口 或 localhost。',
      'settings.sshTarget': 'SSH 目标',
      'settings.sshTargetPlaceholder': 'ubuntu@服务器地址或 ~/.ssh/config 别名',
      'settings.sshPort': 'SSH 端口',
      'settings.sshIdentity': '私钥文件（可选）',
      'settings.sshIdentityPlaceholder': '留空使用默认密钥或 ssh config',
      'settings.remotePort': '服务器回环端口',
      'settings.saveSuccess': '同步设置已保存',
      'settings.tokenCleared': '本机保存的令牌已清除',
      'settings.device': '设备标识 {id}',
      'syncBanner.title': '同步没有完成',
      'syncBanner.retry': '立即重试',
      'conflict.title': '需要你确认的同步冲突',
      'conflict.body': '同一件事在本机和服务器上有了不同版本。本机草稿没有丢失；请选择保留哪一份。',
      'conflict.localLabel': '本机',
      'conflict.serverLabel': '服务器',
      'conflict.localDelete': '本机想删除',
      'conflict.localUpdate': '本机版本',
      'conflict.serverDeleted': '服务器上已删除',
      'conflict.serverMissing': '服务器上没有这条记录',
      'conflict.dateRange': '{start} – {end}',
      'toast.added': '已添加到记事簿',
      'toast.deleted': '已删除，将在同步后更新其他电脑',
      'toast.deletedLocal': '已从这台电脑删除',
      'toast.synced': '已与服务器同步',
      'toast.syncedDetail': '同步完成：上传 {uploaded} 项，下载 {downloaded} 项',
      'toast.conflictKept': '已保留本机版本，正在重新同步',
      'toast.conflictDeleteConfirmed': '已确认删除本机草稿，正在同步到服务器',
      'toast.serverUsed': '已采用服务器版本',
      'toast.serverRestored': '已采用服务器版本并恢复事项',
      'loading.opening': '正在打开记事簿…',
      'loadError.title': '记事簿暂时打不开',
      'loadError.body': '无法连接本机记事簿服务。请确认插件已启用，然后重新加载。',
      'loadError.retry': '重新加载',
      'error.title_required': '请写下一件要做的事。',
      'error.title_too_long': '事项文字不能超过 200 个字符。',
      'error.title_invalid_characters': '事项文字里含有不支持的控制字符。',
      'error.invalid_task': '事项内容不完整，请检查后再试。',
      'error.invalid_date': '请填写有效的开始和结束日期。',
      'error.date_order': '结束日期不能早于开始日期。',
      'error.invalid_time': '请填写有效的开始和结束时间（时:分），或选择全天。',
      'error.time_order': '同一天内，结束时间必须晚于开始时间。',
      'error.invalid_completion': '完成状态格式不正确。',
      'error.invalid_color': '请选择自动配色、预设色或有效的十六进制颜色。',
      'error.invalid_server_url': '服务器地址格式不正确。',
      'error.insecure_server_url': '公网服务器必须使用 HTTPS；只有本机回环地址可以使用 HTTP。',
      'error.invalid_token': '设备令牌格式不正确，请粘贴服务器签发的完整令牌。',
      'error.unauthorized': '设备令牌无效或已被吊销，请更新令牌。',
      'error.network_error': '无法连接同步服务器，请检查地址、网络或 SSH 隧道。',
      'error.timeout': '同步服务器响应超时，稍后会自动重试。',
      'error.tunnel_port_in_use': '本机 SSH 隧道端口已被占用，请关闭手动隧道或修改本机地址端口。',
      'error.ssh_not_found': '找不到 OpenSSH 的 ssh 命令，请先启用 Windows OpenSSH 客户端。',
      'error.ssh_auth_failed': 'SSH 免密登录失败，请确认本机公钥已在服务器授权。',
      'error.ssh_host_key_failed': 'SSH 主机密钥未信任或已变化，请先在终端手动连接一次确认。',
      'error.ssh_host_unresolved': '无法解析 SSH 主机名。',
      'error.tunnel_connection_refused': 'SSH 服务器拒绝连接，请检查地址和端口。',
      'error.tunnel_timeout': '建立或等待 SSH 隧道超时。',
      'error.tunnel_start_failed': '无法建立 SSH 隧道，请检查 SSH 配置。',
      'error.invalid_tunnel': '隧道端口或设置格式不正确。',
      'error.invalid_tunnel_target': 'SSH 目标或私钥路径格式不正确。',
      'error.tunnel_target_required': '启用自动 SSH 隧道时必须填写 SSH 目标。',
      'error.tunnel_requires_loopback': '自动 SSH 隧道只适用于 http 本机回环地址；HTTPS 公网地址不需要隧道。',
      'error.rate_limited': '同步请求过于频繁，稍后会自动重试。',
      'error.invalid_response': '同步服务器返回了无法识别的内容。',
      'error.cursor_ahead': '同步游标与服务器不一致，请检查是否更换了服务器或数据。',
      'error.server_error': '同步服务器暂时出错，本机数据已保留。',
      'error.server_update_required': '同步服务器版本过旧，暂时无法同步时分或完成状态等新字段。请更新并重新部署服务器端；本机数据不会丢失。',
      'error.task_not_found': '这条事项已经不存在。',
      'error.conflict_unresolved': '这条事项还有同步冲突，请先处理冲突。',
      'error.host_unreachable': '无法连接本机 DSH 服务，请确认应用仍在运行。',
      'error.request_failed': '操作没有完成，请稍后重试。',
      'error.generic': '操作没有完成，请稍后重试。',
    };

    const EN = {
      'nav.title': 'Notebook',
      'app.title': 'Notebook',
      'app.tagline': 'Write down today. Take it one step at a time.',
      'app.footer': 'Data is saved on this computer first; it syncs to your server only after you connect.',
      'status.localOnly': 'Saved on this device only',
      'status.syncing': 'Syncing…',
      'status.tunnelOpening': 'Opening SSH tunnel…',
      'status.tunnelSyncing': 'Syncing through the SSH tunnel…',
      'status.tunnelClosing': 'Closing SSH tunnel…',
      'status.conflict': '{count} conflict(s) to review',
      'status.failed': 'Sync failed',
      'status.pending': '{count} waiting to sync',
      'status.synced': 'Synced',
      'status.waiting': 'Waiting to sync',
      'status.syncedAt': 'Last synced at {time}',
      'actions.sync': 'Sync now',
      'actions.syncing': 'Syncing',
      'actions.settings': 'Sync settings',
      'actions.close': 'Close',
      'actions.cancel': 'Cancel',
      'actions.retry': 'Retry',
      'actions.save': 'Save settings',
      'actions.saving': 'Saving…',
      'actions.clearToken': 'Remove token',
      'actions.clearTokenConfirm': 'Click again to remove',
      'actions.keepLocal': 'Keep local version',
      'actions.useServer': 'Use server version',
      'actions.confirmLocalDelete': 'Delete locally',
      'actions.restoreServer': 'Keep server version (restore)',
      'actions.resolve': 'Working…',
      'calendar.title': 'Calendar',
      'calendar.prev': 'Previous month',
      'calendar.next': 'Next month',
      'calendar.today': 'Today',
      'calendar.monthAria': 'Calendar for {month}',
      'calendar.dayAria': '{date}, {count} task(s)',
      'calendar.todayShort': 'Today',
      'calendar.legendToday': 'Today',
      'calendar.legendTask': 'Bar length shows days; selecting any day expands all folded items in that week',
      'calendar.more': '+{count}',
      'weekday.mon': 'Mon',
      'weekday.tue': 'Tue',
      'weekday.wed': 'Wed',
      'weekday.thu': 'Thu',
      'weekday.fri': 'Fri',
      'weekday.sat': 'Sat',
      'weekday.sun': 'Sun',
      'day.plans': 'Plans for the day',
      'day.count': '{count} task(s)',
      'tabs.aria': 'Task list view',
      'tabs.day': 'Day tasks',
      'tabs.all': 'All tasks',
      'all.eyebrow': 'Complete list',
      'all.title': 'All tasks',
      'all.sortLabel': 'Sort by',
      'sort.aria': 'Sort all tasks',
      'sort.start': 'Start date',
      'sort.end': 'End date',
      'all.emptyTitle': 'No tasks yet',
      'all.emptyBody': 'Switch to Day tasks to add your first task on the selected date.',
      'form.placeholder': 'What needs doing?',
      'form.start': 'Start date',
      'form.end': 'End date',
      'form.add': 'Add task',
      'form.adding': 'Adding…',
      'form.to': 'to',
      'form.startTime': 'Start time',
      'form.endTime': 'End time',
      'form.allDay': 'All day',
      'form.titleAria': 'Task text',
      'day.emptyTitle': 'Nothing planned for this day',
      'day.emptyBody': 'Add something above and give this day a small purpose.',
      'task.onlyDay': 'Only {date}',
      'task.range': '{start} – {end}',
      'task.delete': 'Delete “{title}”',
      'task.conflictBadge': 'Needs review',
      'task.deleteBlocked': 'Resolve this task’s sync conflict first',
      'task.changeColor': 'Change color for “{title}”',
      'task.editAria': 'Edit name and dates for “{title}”',
      'task.editHint': 'Click to edit',
      'task.allDay': 'All day',
      'timing.upcoming': 'Upcoming',
      'timing.ongoing': 'In progress',
      'timing.ended': 'Ended',
      'timing.startsIn': 'Starts in {duration}',
      'timing.endsIn': 'Ends in {duration}',
      'timing.startedAgo': 'Started {duration} ago',
      'timing.endedAgo': 'Ended {duration} ago',
      'timing.duration': 'Duration {duration}',
      'timing.progress': '{percent}% elapsed',
      'timing.overdue': 'Overdue',
      'timing.overdueFor': 'Overdue by {duration}',
      'timing.startingSoon': 'Starting soon',
      'timing.endingSoon': 'Ending soon',
      'timing.completed': 'Completed',
      'timing.completedAt': 'Completed {time}',
      'timing.within30': 'Within 30 min',
      'quick.label': 'Quick range',
      'quick.now': 'Start now',
      'quick.plus1': '+1 hour',
      'quick.plus2': '+2 hours',
      'quick.todayEnd': 'End today',
      'task.complete': 'Mark “{title}” as completed',
      'task.reopen': 'Mark “{title}” as not completed',
      'task.completeBlocked': 'Resolve this task’s sync conflict first',
      'sort.smart': 'Smart order',
      'completed.hidden': '{count} completed · Show',
      'completed.shown': '{count} completed · Hide',
      'attention.overdue': '{count} overdue',
      'attention.soon': '{count} starting or ending soon',
      'toast.completed': 'Marked as completed',
      'toast.reopened': 'Marked as not completed',
      'duration.day': 'd',
      'duration.hour': 'h',
      'duration.minute': 'm',
      'duration.second': 's',
      'edit.title': 'Task name',
      'edit.save': 'Save changes',
      'edit.saving': 'Saving…',
      'color.pick': 'Choose a color',
      'color.auto': 'Auto',
      'color.tone': 'Color {n}',
      'color.customTitle': 'Custom hue ring',
      'color.hue': 'Hue',
      'color.saturation': 'Saturation',
      'color.lightness': 'Lightness',
      'color.apply': 'Apply color',
      'toast.colorUpdated': 'Color updated',
      'toast.taskUpdated': 'Task updated',
      'modal.deleteTitle': 'Delete this task?',
      'modal.deleteBody': '“{title}” will be removed from the calendar and the day list. The deletion will sync to your other computers when online.',
      'modal.deleteBodyLocal': '“{title}” will be removed from this computer only. Sync is not configured.',
      'modal.deleteConfirm': 'Delete',
      'modal.deleting': 'Deleting…',
      'settings.title': 'Connect your sync server',
      'settings.subtitle': 'The address and token are stored only on this local DSH Host; the token is never shown on the page or in logs after saving.',
      'settings.serverLabel': 'Server address',
      'settings.serverPlaceholder': 'https://notes.example.com',
      'settings.serverHelp': 'Use an HTTPS address. Loopback addresses (127.0.0.1 / localhost) may use HTTP for an SSH tunnel.',
      'settings.tokenLabel': 'Device token',
      'settings.tokenPlaceholderConfigured': 'Token saved; leave blank to keep it',
      'settings.tokenPlaceholderEmpty': 'Paste the nbd_… token issued by the server',
      'settings.tokenHelp': 'Use a separate token per computer so each one can be revoked independently.',
      'settings.tokenSaved': 'Saved',
      'settings.directionTitle': 'Direction: two-way, upload first then download',
      'settings.directionHelp': 'Each sync uploads local additions, edits and deletions first. After the server acknowledges them, changes from other devices are downloaded. If both sides edited the same task, nothing is silently overwritten: a conflict is shown for you to resolve.',
      'settings.tunnelTitle': 'SSH tunnel (optional)',
      'settings.tunnelEnable': 'Open an SSH tunnel when sync starts and close it when sync finishes',
      'settings.tunnelHelp': 'Uses the local OpenSSH client and an existing key-based login. The loopback port is open only for this sync. The server URL must use http://127.0.0.1:port or localhost.',
      'settings.sshTarget': 'SSH target',
      'settings.sshTargetPlaceholder': 'ubuntu@server or an ~/.ssh/config alias',
      'settings.sshPort': 'SSH port',
      'settings.sshIdentity': 'Private key file (optional)',
      'settings.sshIdentityPlaceholder': 'Blank uses default keys or ssh config',
      'settings.remotePort': 'Server loopback port',
      'settings.saveSuccess': 'Sync settings saved',
      'settings.tokenCleared': 'The saved token was removed from this computer',
      'settings.device': 'Device ID {id}',
      'syncBanner.title': 'Sync did not complete',
      'syncBanner.retry': 'Retry now',
      'conflict.title': 'Sync conflicts need your decision',
      'conflict.body': 'The same task changed locally and on the server. Your local version is safe; choose which one to keep.',
      'conflict.localLabel': 'This computer',
      'conflict.serverLabel': 'Server',
      'conflict.localDelete': 'Deleted locally',
      'conflict.localUpdate': 'Local version',
      'conflict.serverDeleted': 'Deleted on the server',
      'conflict.serverMissing': 'Not present on the server',
      'conflict.dateRange': '{start} – {end}',
      'toast.added': 'Added to your notebook',
      'toast.deleted': 'Deleted; other computers update after sync',
      'toast.deletedLocal': 'Deleted from this computer',
      'toast.synced': 'Synced with the server',
      'toast.syncedDetail': 'Synced: {uploaded} uploaded, {downloaded} downloaded',
      'toast.conflictKept': 'Local version kept; syncing again',
      'toast.conflictDeleteConfirmed': 'Local deletion confirmed; syncing to the server',
      'toast.serverUsed': 'Server version applied',
      'toast.serverRestored': 'Server version restored',
      'loading.opening': 'Opening notebook…',
      'loadError.title': 'Notebook is unavailable',
      'loadError.body': 'Could not reach the local notebook service. Check that the plugin is enabled, then reload.',
      'loadError.retry': 'Reload',
      'error.title_required': 'Write down a task first.',
      'error.title_too_long': 'Task text cannot exceed 200 characters.',
      'error.title_invalid_characters': 'Task text contains unsupported control characters.',
      'error.invalid_task': 'Task details are incomplete. Check them and try again.',
      'error.invalid_date': 'Enter valid start and end dates.',
      'error.date_order': 'The end date cannot be earlier than the start date.',
      'error.invalid_time': 'Enter valid start and end times (hour:minute), or choose All day.',
      'error.time_order': 'On the same day, the end time must be later than the start time.',
      'error.invalid_completion': 'The completion state is not valid.',
      'error.invalid_color': 'Choose automatic coloring, a preset, or a valid hexadecimal color.',
      'error.invalid_server_url': 'That server address is not valid.',
      'error.insecure_server_url': 'A public server must use HTTPS; only a loopback address may use HTTP.',
      'error.invalid_token': 'That device token is not valid. Paste the complete token issued by the server.',
      'error.unauthorized': 'The device token is invalid or revoked. Update it in Sync settings.',
      'error.network_error': 'Cannot reach the sync server. Check the address, network, or SSH tunnel.',
      'error.timeout': 'The sync server timed out. It will retry automatically.',
      'error.tunnel_port_in_use': 'The local SSH tunnel port is already in use. Close the manual tunnel or choose another local port.',
      'error.ssh_not_found': 'The OpenSSH ssh command was not found. Enable the Windows OpenSSH Client first.',
      'error.ssh_auth_failed': 'SSH key login failed. Make sure this computer’s public key is authorized on the server.',
      'error.ssh_host_key_failed': 'The SSH host key is not trusted or has changed. Connect manually once in a terminal to verify it.',
      'error.ssh_host_unresolved': 'The SSH host name could not be resolved.',
      'error.tunnel_connection_refused': 'The SSH server refused the connection. Check the host and port.',
      'error.tunnel_timeout': 'Starting or waiting for the SSH tunnel timed out.',
      'error.tunnel_start_failed': 'Could not start the SSH tunnel. Check the SSH configuration.',
      'error.invalid_tunnel': 'Invalid SSH tunnel port or settings.',
      'error.invalid_tunnel_target': 'Invalid SSH target or key path.',
      'error.tunnel_target_required': 'An SSH target is required when the automatic tunnel is enabled.',
      'error.tunnel_requires_loopback': 'The automatic SSH tunnel is only for http loopback URLs. HTTPS public URLs do not need a tunnel.',
      'error.rate_limited': 'Sync requests are too frequent. It will retry automatically.',
      'error.invalid_response': 'The sync server returned data that could not be recognized.',
      'error.cursor_ahead': 'The sync cursor does not match the server. Check whether the server or data changed.',
      'error.server_error': 'The sync server had a temporary error. Local data is safe.',
      'error.server_update_required': 'The sync server is too old to sync newer fields such as times and completion. Update and redeploy the server first; your local data is safe.',
      'error.task_not_found': 'This task no longer exists.',
      'error.conflict_unresolved': 'This task still has a sync conflict. Resolve it first.',
      'error.host_unreachable': 'Cannot reach the local DSH service. Check that the app is still running.',
      'error.request_failed': 'The operation did not complete. Try again shortly.',
      'error.generic': 'The operation did not complete. Try again shortly.',
    };

    const ERROR_CODES = new Set([
      'title_required', 'title_too_long', 'title_invalid_characters', 'invalid_task', 'invalid_date',
      'invalid_time', 'time_order',
      'invalid_completion',
      'date_order', 'invalid_color', 'invalid_server_url', 'insecure_server_url', 'invalid_token', 'unauthorized',
      'network_error', 'timeout', 'rate_limited', 'invalid_response', 'cursor_ahead', 'server_error',
      'task_not_found', 'conflict_unresolved', 'host_unreachable', 'request_failed',
      'server_update_required',
      'tunnel_port_in_use', 'ssh_not_found', 'ssh_auth_failed', 'ssh_host_key_failed', 'ssh_host_unresolved',
      'tunnel_connection_refused', 'tunnel_timeout', 'tunnel_start_failed', 'invalid_tunnel',
      'invalid_tunnel_target', 'tunnel_target_required', 'tunnel_requires_loopback',
    ]);

    class UiError extends Error {
      constructor(code) {
        super(code);
        this.name = 'UiError';
        this.code = code;
      }
    }

    function errorText(code, t) {
      return t(ERROR_CODES.has(code) ? 'error.' + code : 'error.generic');
    }

    async function apiRequest(path, options = {}) {
      const method = options.method || 'GET';
      const headers = { Accept: 'application/json', 'X-DSH-Notebook-Request': '1' };
      if (options.body !== undefined) headers['Content-Type'] = 'application/json';
      let response;
      try {
        response = await fetch(API + path, {
          method,
          headers,
          credentials: 'same-origin',
          cache: 'no-store',
          signal: AbortSignal.timeout(15000),
          ...(options.body !== undefined ? { body: JSON.stringify(options.body) } : {}),
        });
      } catch (_error) {
        throw new UiError('host_unreachable');
      }
      let payload = null;
      try { payload = await response.json(); } catch (_error) { payload = null; }
      if (!response.ok || !payload || payload.ok !== true) {
        const code = payload && payload.error && typeof payload.error.code === 'string'
          ? payload.error.code
          : (response.status === 401 || response.status === 403 ? 'request_failed' : 'request_failed');
        throw new UiError(code);
      }
      return payload.state;
    }

    const pad2 = value => String(value).padStart(2, '0');

    function dateString(year, month, day) {
      return String(year).padStart(4, '0') + '-' + pad2(month) + '-' + pad2(day);
    }

    function dateParts(value) {
      const parts = value.split('-').map(Number);
      return { year: parts[0], month: parts[1], day: parts[2] };
    }

    function todayString() {
      const now = new Date();
      return dateString(now.getFullYear(), now.getMonth() + 1, now.getDate());
    }

    function firstOfMonth(value) {
      const p = dateParts(value);
      return dateString(p.year, p.month, 1);
    }

    function addDays(value, delta) {
      const p = dateParts(value);
      const cursor = new Date(p.year, p.month - 1, p.day + delta);
      return dateString(cursor.getFullYear(), cursor.getMonth() + 1, cursor.getDate());
    }

    function shiftMonth(value, delta) {
      const p = dateParts(value);
      const cursor = new Date(p.year, p.month - 1 + delta, 1);
      return dateString(cursor.getFullYear(), cursor.getMonth() + 1, 1);
    }

    function monthOrdinal(value) {
      const p = dateParts(value);
      return p.year * 12 + p.month - 1;
    }

    function mondayIndex(year, month, day) {
      const weekday = new Date(year, month - 1, day).getDay();
      return (weekday + 6) % 7;
    }

    function buildMonthGrid(viewMonth) {
      const p = dateParts(viewMonth);
      const first = dateString(p.year, p.month, 1);
      const start = addDays(first, -mondayIndex(p.year, p.month, 1));
      return Array.from({ length: 42 }, (_, index) => addDays(start, index));
    }

    const AUTO_TONE_COUNT = 8;
    const AUTO_PALETTE = ['#4f7df3', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#06b6d4', '#ef4444', '#84cc16'];
    const LEGACY_TONE_COUNT = 4;
    const WEEK_EVENT_TOP = 27;
    const EVENT_BAR_HEIGHT = 14;
    const WEEK_LANE_STEP = 16;
    const MAX_WEEK_LANES = 3;
    const WEEK_FIXED_HEIGHT = WEEK_EVENT_TOP + (MAX_WEEK_LANES - 1) * WEEK_LANE_STEP + EVENT_BAR_HEIGHT + 3;

    /** Fallback for legacy automatic tasks with no stored autoTone: stable across reloads and devices. */
    function eventTone(taskId) {
      let hash = 2166136261;
      for (let index = 0; index < taskId.length; index += 1) {
        hash ^= taskId.charCodeAt(index);
        hash = Math.imul(hash, 16777619);
      }
      return (hash >>> 0) % AUTO_TONE_COUNT;
    }

    function autoToneFor(task) {
      return Number.isInteger(task.autoTone) && task.autoTone >= 0 && task.autoTone < AUTO_TONE_COUNT
        ? task.autoTone
        : eventTone(task.id);
    }

    const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;
    const DEFAULT_CUSTOM_HSL = { h: 220, s: 72, l: 60 };

    function isCustomColor(value) {
      return typeof value === 'string' && HEX_COLOR_RE.test(value);
    }

    function taskColorClass(task) {
      if (isCustomColor(task.color)) return '';
      if (Number.isInteger(task.color) && task.color >= 0 && task.color < LEGACY_TONE_COUNT) return 'dsn-tone-' + task.color;
      return 'dsn-auto-' + autoToneFor(task);
    }

    function taskColorStyle(task) {
      return isCustomColor(task.color) ? { '--dsn-tone': task.color.toLowerCase() } : undefined;
    }

    function hslToHex(hue, saturation, lightness) {
      const h = ((hue % 360) + 360) % 360;
      const s = Math.min(100, Math.max(0, saturation)) / 100;
      const l = Math.min(100, Math.max(0, lightness)) / 100;
      const c = (1 - Math.abs(2 * l - 1)) * s;
      const x = c * (1 - Math.abs((h / 60) % 2 - 1));
      const m = l - c / 2;
      let r = 0;
      let g = 0;
      let b = 0;
      if (h < 60) { r = c; g = x; } else if (h < 120) { r = x; g = c; } else if (h < 180) { g = c; b = x; } else if (h < 240) { g = x; b = c; } else if (h < 300) { r = x; b = c; } else { r = c; b = x; }
      const channel = value => Math.round((value + m) * 255).toString(16).padStart(2, '0');
      return '#' + channel(r) + channel(g) + channel(b);
    }

    function hexToHsl(hex) {
      if (!isCustomColor(hex)) return null;
      const value = hex.slice(1);
      const r = parseInt(value.slice(0, 2), 16) / 255;
      const g = parseInt(value.slice(2, 4), 16) / 255;
      const b = parseInt(value.slice(4, 6), 16) / 255;
      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);
      const delta = max - min;
      const lightness = (max + min) / 2;
      if (delta === 0) return { h: 0, s: 0, l: lightness * 100 };
      const saturation = delta / (1 - Math.abs(2 * lightness - 1));
      let hue;
      if (max === r) hue = ((g - b) / delta) % 6;
      else if (max === g) hue = (b - r) / delta + 2;
      else hue = (r - g) / delta + 4;
      hue *= 60;
      if (hue < 0) hue += 360;
      return { h: hue, s: saturation * 100, l: lightness * 100 };
    }

    function hueFromPointer(event) {
      const rect = event.currentTarget.getBoundingClientRect();
      const dx = event.clientX - (rect.left + rect.width / 2);
      const dy = event.clientY - (rect.top + rect.height / 2);
      return (Math.atan2(dx, -dy) * 180 / Math.PI + 360) % 360;
    }

    /**
     * Clip active tasks to one Monday-to-Sunday week and pack them into at most three lanes.
     * A task crossing a week boundary produces one segment per week with continuation edges.
     * Anything beyond three lanes is folded as "+N". Selecting any date in a week expands every
     * folded item for that whole week; all other weeks keep their fixed, compact height.
     */
    function layoutWeekEvents(weekDays, tasks, expandedDate) {
      const weekStart = weekDays[0];
      const weekEnd = weekDays[6];
      const segments = [];
      for (const task of tasks) {
        if (task.startDate > weekEnd || task.endDate < weekStart) continue;
        let startIndex = weekDays.indexOf(task.startDate);
        if (startIndex < 0) startIndex = 0;
        let endIndex = weekDays.indexOf(task.endDate);
        if (endIndex < 0) endIndex = 6;
        if (startIndex > endIndex) continue;
        segments.push({
          task,
          startIndex,
          endIndex,
          span: endIndex - startIndex + 1,
          continuesLeft: task.startDate < weekStart,
          continuesRight: task.endDate > weekEnd,
        });
      }
      segments.sort((left, right) => left.startIndex - right.startIndex
        || right.span - left.span
        || left.task.createdAt.localeCompare(right.task.createdAt)
        || left.task.id.localeCompare(right.task.id));
      const laneEnds = [];
      const visible = [];
      const folded = [];
      for (const segment of segments) {
        let lane = laneEnds.findIndex(lastIndex => lastIndex < segment.startIndex);
        if (lane < 0) {
          if (laneEnds.length < MAX_WEEK_LANES) {
            lane = laneEnds.length;
            laneEnds.push(segment.endIndex);
          } else {
            folded.push(segment);
            continue;
          }
        } else {
          laneEnds[lane] = segment.endIndex;
        }
        segment.lane = lane;
        visible.push(segment);
      }
      const expandWholeWeek = expandedDate ? weekDays.includes(expandedDate) : false;
      const hiddenByDay = Array(7).fill(0);
      for (const segment of folded) {
        // Keep folded bars in the model (and in the DOM) so reveal/fold transitions are smooth.
        segment.lane = laneEnds.length;
        segment.folded = true;
        laneEnds.push(segment.endIndex);
        visible.push(segment);
        if (!expandWholeWeek) {
          for (let dayIndex = segment.startIndex; dayIndex <= segment.endIndex; dayIndex += 1) {
            hiddenByDay[dayIndex] += 1;
          }
        }
      }
      const laneCount = Math.max(1, laneEnds.length);
      const expandedHeight = Math.max(WEEK_FIXED_HEIGHT, WEEK_EVENT_TOP + (laneCount - 1) * WEEK_LANE_STEP + EVENT_BAR_HEIGHT + 3);
      return {
        segments: visible,
        hiddenByDay,
        height: expandWholeWeek ? expandedHeight : WEEK_FIXED_HEIGHT,
        expanded: expandWholeWeek,
      };
    }

    function intlTag(activeLocale) {
      if (!activeLocale) return 'en-US';
      return String(activeLocale).toLowerCase().startsWith('zh') ? 'zh-CN' : String(activeLocale);
    }

    function formatMonthTitle(viewMonth, activeLocale) {
      const p = dateParts(viewMonth);
      return new Intl.DateTimeFormat(intlTag(activeLocale), {
        year: 'numeric', month: 'long', timeZone: 'UTC',
      }).format(new Date(Date.UTC(p.year, p.month - 1, 15)));
    }

    function formatFullDate(value, activeLocale) {
      const p = dateParts(value);
      return new Intl.DateTimeFormat(intlTag(activeLocale), {
        month: 'long', day: 'numeric', weekday: 'short', timeZone: 'UTC',
      }).format(new Date(Date.UTC(p.year, p.month - 1, p.day, 12)));
    }

    function formatShortDate(value, activeLocale) {
      const p = dateParts(value);
      return new Intl.DateTimeFormat(intlTag(activeLocale), {
        month: 'short', day: 'numeric', timeZone: 'UTC',
      }).format(new Date(Date.UTC(p.year, p.month - 1, p.day, 12)));
    }

    function formatClock(iso, activeLocale) {
      if (!iso) return '';
      return new Intl.DateTimeFormat(intlTag(activeLocale), {
        hour: '2-digit', minute: '2-digit',
      }).format(new Date(iso));
    }

    const CLOCK_TIME_RE = /^([01]\d|2[0-3]):([0-5]\d)$/;

    function isValidClockTime(value) {
      return typeof value === 'string' && CLOCK_TIME_RE.test(value);
    }

    function localDateTimeMs(date, time) {
      const p = dateParts(date);
      const tm = time.split(':').map(Number);
      return new Date(p.year, p.month - 1, p.day, tm[0], tm[1], 0, 0).getTime();
    }

    /** Local wall-clock instants. All-day tasks start at 00:00 and end at the next midnight. */
    function taskTimeline(task) {
      const timed = isValidClockTime(task.startTime) && isValidClockTime(task.endTime);
      const start = timed ? localDateTimeMs(task.startDate, task.startTime) : localDateTimeMs(task.startDate, '00:00');
      let end;
      if (timed) end = localDateTimeMs(task.endDate, task.endTime);
      else {
        const p = dateParts(task.endDate);
        end = new Date(p.year, p.month - 1, p.day + 1, 0, 0, 0, 0).getTime();
      }
      const duration = Math.max(1, end - start);
      const phase = nowMs => nowMs < start ? 'upcoming' : (nowMs < end ? 'ongoing' : 'ended');
      const progress = nowMs => phase(nowMs) === 'upcoming' ? 0
        : phase(nowMs) === 'ended' ? 100
          : Math.max(0, Math.min(100, Math.floor(((nowMs - start) / (end - start)) * 100)));
      return { timed, start, end, duration, phase, progress };
    }

    function defaultTaskTimes() {
      return { startTime: '00:00', endTime: '23:00' };
    }

    const DUE_SOON_MS = 30 * 60 * 1000;

    function taskUrgency(task, nowMs) {
      if (task.completedAt) return 'completed';
      const timeline = taskTimeline(task);
      const phase = timeline.phase(nowMs);
      if (phase === 'ended') return 'overdue';
      if (phase === 'upcoming' && timeline.start - nowMs <= DUE_SOON_MS) return 'starting-soon';
      if (phase === 'ongoing' && timeline.end - nowMs <= DUE_SOON_MS) return 'due-soon';
      return phase;
    }

    /** Unfinished urgent work first, then nearest deadline; explicitly completed work stays last. */
    function smartSortTasks(tasks, nowMs) {
      const group = task => {
        if (task.completedAt) return 3;
        const phase = taskTimeline(task).phase(nowMs);
        return phase === 'ended' ? 0 : phase === 'ongoing' ? 1 : 2;
      };
      return [...tasks].sort((left, right) => {
        const leftGroup = group(left);
        const rightGroup = group(right);
        if (leftGroup !== rightGroup) return leftGroup - rightGroup;
        if (leftGroup === 3) return (right.completedAt ?? '').localeCompare(left.completedAt ?? '')
          || left.startDate.localeCompare(right.startDate) || left.id.localeCompare(right.id);
        const leftTimeline = taskTimeline(left);
        const rightTimeline = taskTimeline(right);
        return leftTimeline.end - rightTimeline.end
          || leftTimeline.start - rightTimeline.start
          || left.createdAt.localeCompare(right.createdAt)
          || left.id.localeCompare(right.id);
      });
    }

    /**
     * One-click ranges for the add form and inline editor. "Now" means the current local minute;
     * +1h/+2h are relative to the draft's start, and "End today" always targets today at 23:00.
     */
    function applyQuickTimePreset(current, preset, now = new Date()) {
      const today = dateString(now.getFullYear(), now.getMonth() + 1, now.getDate());
      const startDate = /^\d{4}-\d{2}-\d{2}$/.test(current.startDate || '') ? current.startDate : today;
      const startTime = isValidClockTime(current.startTime) ? current.startTime : '00:00';
      if (preset === 'now') {
        const startMs = new Date(now.getFullYear(), now.getMonth(), now.getDate(), now.getHours(), now.getMinutes(), 0, 0).getTime();
        const end = new Date(startMs + 60 * 60 * 1000);
        return {
          ...current, allDay: false,
          startDate: today, startTime: pad2(now.getHours()) + ':' + pad2(now.getMinutes()),
          endDate: dateString(end.getFullYear(), end.getMonth() + 1, end.getDate()),
          endTime: pad2(end.getHours()) + ':' + pad2(end.getMinutes()),
        };
      }
      if (preset === 'plus1' || preset === 'plus2') {
        const startMs = localDateTimeMs(startDate, startTime);
        const end = new Date(startMs + (preset === 'plus1' ? 60 : 120) * 60 * 1000);
        return {
          ...current, allDay: false, startDate, startTime,
          endDate: dateString(end.getFullYear(), end.getMonth() + 1, end.getDate()),
          endTime: pad2(end.getHours()) + ':' + pad2(end.getMinutes()),
        };
      }
      if (preset === 'todayEnd') {
        const impossibleStart = startDate > today || (startDate === today && startTime >= '23:00');
        return {
          ...current, allDay: false,
          startDate: impossibleStart ? today : startDate,
          startTime: impossibleStart ? '00:00' : startTime,
          endDate: today, endTime: '23:00',
        };
      }
      return current;
    }

    /** Compact, localized duration from whole seconds. Units larger than the precision are omitted only when zero. */
    function formatDurationSeconds(totalSeconds, activeLocale, t) {
      const seconds = Math.max(0, Math.floor(totalSeconds));
      const days = Math.floor(seconds / 86400);
      const hours = Math.floor((seconds % 86400) / 3600);
      const minutes = Math.floor((seconds % 3600) / 60);
      const rest = seconds % 60;
      const zh = intlTag(activeLocale).startsWith('zh');
      const part = (count, key) => zh ? `${count} ${t(key)}` : `${count}${t(key)}`;
      const parts = [];
      if (days > 0) parts.push(part(days, 'duration.day'));
      if (hours > 0) parts.push(part(hours, 'duration.hour'));
      if (minutes > 0) parts.push(part(minutes, 'duration.minute'));
      if (rest > 0 || parts.length === 0) parts.push(part(rest, 'duration.second'));
      return parts.join(zh ? ' ' : ' ');
    }

    function formatRemainingMs(ms, activeLocale, t) {
      if (ms <= 0) return formatDurationSeconds(0, activeLocale, t);
      if (ms < 60_000) return formatDurationSeconds(Math.ceil(ms / 1000), activeLocale, t);
      return formatDurationSeconds(Math.ceil(ms / 60_000) * 60, activeLocale, t);
    }

    function formatElapsedMs(ms, activeLocale, t) {
      if (ms < 60_000) return formatDurationSeconds(Math.max(0, Math.floor(ms / 1000)), activeLocale, t);
      return formatDurationSeconds(Math.floor(ms / 60_000) * 60, activeLocale, t);
    }

    function formatFullTimestamp(iso, activeLocale) {
      if (!iso) return '';
      return new Intl.DateTimeFormat(intlTag(activeLocale), {
        year: 'numeric', month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit',
      }).format(new Date(iso));
    }

    function icon(name, size = 18, strokeWidth = 1.8) {
      const props = {
        width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
        strokeWidth, strokeLinecap: 'round', strokeLinejoin: 'round', 'aria-hidden': true, focusable: false,
      };
      if (name === 'chevronLeft') return h('svg', props, h('path', { d: 'M15 18l-6-6 6-6' }));
      if (name === 'chevronRight') return h('svg', props, h('path', { d: 'M9 18l6-6-6-6' }));
      if (name === 'plus') return h('svg', props, h('path', { d: 'M12 5v14M5 12h14' }));
      if (name === 'trash') return h('svg', props, h(React.Fragment, null,
        h('path', { d: 'M4 7h16' }),
        h('path', { d: 'M9 7V4h6v3' }),
        h('path', { d: 'M6.5 7l.9 13h9.2l.9-13' }),
        h('path', { d: 'M10 11v5M14 11v5' }),
      ));
      if (name === 'refresh') return h('svg', props, h(React.Fragment, null,
        h('path', { d: 'M20 8v5h-5' }),
        h('path', { d: 'M4 16v-5h5' }),
        h('path', { d: 'M6.3 9.2A7 7 0 0 1 18.7 9L20 13' }),
        h('path', { d: 'M17.7 14.8A7 7 0 0 1 5.3 15L4 11' }),
      ));
      if (name === 'sliders') return h('svg', props, h(React.Fragment, null,
        h('path', { d: 'M4 7h5M13 7h7M4 17h7M15 17h5' }),
        h('circle', { cx: 11, cy: 7, r: 2.1 }),
        h('circle', { cx: 13, cy: 17, r: 2.1 }),
      ));
      if (name === 'close') return h('svg', props, h('path', { d: 'M6 6l12 12M18 6L6 18' }));
      if (name === 'check') return h('svg', props, h('path', { d: 'M5 12.5l4.2 4.2L19 7' }));
      if (name === 'alert') return h('svg', props, h(React.Fragment, null,
        h('path', { d: 'M12 3.5L21.2 19.5H2.8L12 3.5z' }),
        h('path', { d: 'M12 9.5v4.5' }),
        h('circle', { cx: 12, cy: 16.8, r: 0.7, fill: 'currentColor', stroke: 'none' }),
      ));
      if (name === 'calendar') return h('svg', props, h(React.Fragment, null,
        h('rect', { x: 4, y: 5.5, width: 16, height: 15, rx: 3 }),
        h('path', { d: 'M8 3.5v4M16 3.5v4M4 10.5h16' }),
        h('circle', { cx: 8.5, cy: 14.5, r: 0.75, fill: 'currentColor', stroke: 'none' }),
        h('circle', { cx: 12, cy: 14.5, r: 0.75, fill: 'currentColor', stroke: 'none' }),
        h('circle', { cx: 15.5, cy: 14.5, r: 0.75, fill: 'currentColor', stroke: 'none' }),
      ));
      if (name === 'clock') return h('svg', props, h(React.Fragment, null,
        h('circle', { cx: 12, cy: 12, r: 8.5 }),
        h('path', { d: 'M12 7.5V12l3.1 2' }),
      ));
      if (name === 'list') return h('svg', props, h(React.Fragment, null,
        h('path', { d: 'M9 6h11M9 12h11M9 18h11' }),
        h('circle', { cx: 4.5, cy: 6, r: 1, fill: 'currentColor', stroke: 'none' }),
        h('circle', { cx: 4.5, cy: 12, r: 1, fill: 'currentColor', stroke: 'none' }),
        h('circle', { cx: 4.5, cy: 18, r: 1, fill: 'currentColor', stroke: 'none' }),
      ));
      if (name === 'arrowRight') return h('svg', props, h(React.Fragment, null, h('path', { d: 'M5 12h14' }), h('path', { d: 'M13 6l6 6-6 6' })));
      if (name === 'cloud') return h('svg', props, h('path', { d: 'M7.5 18.5h9.2a4 4 0 0 0 .7-7.94A5.6 5.6 0 0 0 6.6 9.8a4.4 4.4 0 0 0 .9 8.7z' }));
      if (name === 'pencil') return h('svg', props, h(React.Fragment, null,
        h('path', { d: 'M4 20h4L18.5 9.5a2.1 2.1 0 0 0-3-3L5 17v3z' }),
        h('path', { d: 'M14 8l3 3' }),
      ));
      return h('svg', props, h('circle', { cx: 12, cy: 12, r: 8 }));
    }

    /** Sidebar glyph: monochrome, theme-inherited, original artwork. */
    function NotebookGlyph({ size = 18, active = false }) {
      return h('svg', {
        width: size, height: size, viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor',
        strokeWidth: active ? 2 : 1.75, strokeLinecap: 'round', strokeLinejoin: 'round',
        'aria-hidden': true, focusable: false,
      },
        h('rect', { x: 5, y: 3.5, width: 14, height: 17, rx: 3.2 }),
        h('path', { d: 'M9 3.5v17' }),
        h('path', { d: 'M12.3 8h3.8M12.3 11.5h3.8' }),
        h('path', { d: 'M12.5 16l1.4 1.4 2.5-2.7', opacity: active ? 1 : 0.75 }),
      );
    }

    function EmptyArtwork() {
      return h('svg', {
        className: 'dsn-empty-art', viewBox: '0 0 210 132', role: 'img', 'aria-hidden': true,
      },
        h('circle', { cx: 105, cy: 66, r: 58, fill: 'currentColor', opacity: 0.07 }),
        h('circle', { cx: 50, cy: 42, r: 6, fill: 'currentColor', opacity: 0.22 }),
        h('circle', { cx: 164, cy: 90, r: 4, fill: 'currentColor', opacity: 0.2 }),
        h('rect', { x: 62, y: 24, width: 86, height: 88, rx: 16, fill: 'var(--dsw-alias-bg-layer-2)', stroke: 'currentColor', strokeWidth: 2.2 }),
        h('path', { d: 'M62 40a16 16 0 0 1 16-16h2v88h-2a16 16 0 0 1-16-16z', fill: 'currentColor', opacity: 0.16 }),
        h('path', { d: 'M94 50h34M94 64h26M94 78h19', stroke: 'currentColor', strokeWidth: 2.4, strokeLinecap: 'round', opacity: 0.52 }),
        h('path', { d: 'M163 24l4.5 9.5L177 38l-9.5 4.5L163 52l-4.5-9.5L149 38l9.5-4.5z', fill: 'currentColor', opacity: 0.4 }),
      );
    }

    function Spinner() {
      return h('span', { className: 'dsn-spinner', 'aria-hidden': true });
    }

    function formatTaskRange(task, activeLocale, t) {
      const timed = isValidClockTime(task.startTime) && isValidClockTime(task.endTime);
      if (timed && task.startDate === task.endDate) {
        return formatShortDate(task.startDate, activeLocale) + ' · ' + task.startTime + ' – ' + task.endTime;
      }
      if (timed) {
        return formatShortDate(task.startDate, activeLocale) + ' ' + task.startTime + ' – '
          + formatShortDate(task.endDate, activeLocale) + ' ' + task.endTime;
      }
      if (task.startDate === task.endDate) {
        return t('task.onlyDay', { date: formatShortDate(task.startDate, activeLocale) });
      }
      return t('task.range', {
        start: formatShortDate(task.startDate, activeLocale),
        end: formatShortDate(task.endDate, activeLocale),
      });
    }

    function conflictDateRange(task, activeLocale, t) {
      return formatTaskRange(task, activeLocale, t);
    }

    function TaskTiming({ task, nowMs, activeLocale, t }) {
      const timeline = taskTimeline(task);
      const phase = timeline.phase(nowMs);
      const urgency = taskUrgency(task, nowMs);
      const progress = urgency === 'completed' || urgency === 'overdue' ? 100 : timeline.progress(nowMs);
      const items = [];
      if (urgency === 'completed') {
        items.push({ key: 'completed', text: t('timing.completedAt', { time: formatFullTimestamp(task.completedAt, activeLocale) }) });
      } else if (urgency === 'overdue') {
        items.push({ key: 'overdue', text: t('timing.overdueFor', { duration: formatElapsedMs(nowMs - timeline.end, activeLocale, t) }) });
      } else if (phase === 'upcoming') {
        items.push({ key: 'start', text: t('timing.startsIn', { duration: formatRemainingMs(timeline.start - nowMs, activeLocale, t) }) });
        items.push({ key: 'end', text: t('timing.endsIn', { duration: formatRemainingMs(timeline.end - nowMs, activeLocale, t) }) });
      } else if (phase === 'ongoing') {
        items.push({ key: 'start', text: t('timing.startedAgo', { duration: formatElapsedMs(nowMs - timeline.start, activeLocale, t) }) });
        items.push({ key: 'end', text: t('timing.endsIn', { duration: formatRemainingMs(timeline.end - nowMs, activeLocale, t) }) });
      } else {
        items.push({ key: 'end', text: t('timing.endedAgo', { duration: formatElapsedMs(nowMs - timeline.end, activeLocale, t) }) });
      }
      items.push({ key: 'duration', text: t('timing.duration', { duration: formatDurationSeconds(timeline.duration / 1000, activeLocale, t) }) });
      const statusKey = urgency === 'overdue' ? 'overdue'
        : urgency === 'completed' ? 'completed'
          : urgency === 'starting-soon' ? 'startingSoon'
            : urgency === 'due-soon' ? 'endingSoon' : phase;
      const stateIcon = urgency === 'completed' ? icon('check', 12, 2.2) : urgency === 'overdue' ? icon('alert', 12) : icon('clock', 12);
      return h('span', {
        className: 'dsn-task-timing is-' + urgency, 'aria-live': 'off',
      },
        h('span', { className: 'dsn-timing-head' },
          h('span', { className: 'dsn-timing-state' }, stateIcon, t('timing.' + statusKey)),
          (phase === 'ongoing' && urgency !== 'completed' && urgency !== 'overdue') ? h('span', { className: 'dsn-timing-percent' }, t('timing.progress', { percent: progress })) : null,
          !timeline.timed ? h('span', { className: 'dsn-timing-allday' }, t('task.allDay')) : null,
          (urgency === 'starting-soon' || urgency === 'due-soon') ? h('span', { className: 'dsn-timing-alert' }, t('timing.within30')) : null,
        ),
        h('span', { className: 'dsn-timing-details' },
          items.map(item => h('span', { className: 'dsn-timing-item', key: item.key }, item.text)),
        ),
        h('span', { className: 'dsn-timing-track', 'aria-hidden': 'true' },
          h('span', { className: 'dsn-timing-fill', style: { width: progress + '%' } }),
        ),
      );
    }

    function syncPresentation(sync, activeLocale, t) {
      if (!sync.configured) return { kind: 'idle', label: t('status.localOnly') };
      if (sync.syncing) {
        if (sync.tunnelPhase === 'opening') return { kind: 'syncing', label: t('status.tunnelOpening') };
        if (sync.tunnelPhase === 'closing') return { kind: 'syncing', label: t('status.tunnelClosing') };
        if (sync.transport === 'ssh-tunnel') return { kind: 'syncing', label: t('status.tunnelSyncing') };
        return { kind: 'syncing', label: t('status.syncing') };
      }
      if (sync.conflicts.length > 0) return { kind: 'error', label: t('status.conflict', { count: sync.conflicts.length }) };
      if (sync.lastSyncError) return { kind: 'error', label: t('status.failed') };
      if (sync.pendingCount > 0) return { kind: 'warn', label: t('status.pending', { count: sync.pendingCount }) };
      if (sync.lastSyncAt) return { kind: 'success', label: t('status.synced'), time: formatClock(sync.lastSyncAt, activeLocale) };
      return { kind: 'idle', label: t('status.waiting') };
    }

    function NotebookApp({ ctx, t }) {
      useSyncExternalStore(
        callback => ctx.locale.subscribe(callback),
        () => ctx.locale.getSnapshot(),
        () => ctx.locale.getSnapshot(),
      );
      const activeLocale = ctx.locale.getSnapshot().active || 'en';
      const tz = t;
      const today = todayString();
      const [state, setState] = useState(null);
      const [loadError, setLoadError] = useState(null);
      const [selectedDate, setSelectedDate] = useState(today);
      const [viewMonth, setViewMonth] = useState(() => firstOfMonth(today));
      const [taskView, setTaskView] = useState('day');
      const [allSort, setAllSort] = useState('smart');
      const [showCompleted, setShowCompleted] = useState(false);
      const [form, setForm] = useState(() => ({
        title: '', startDate: today, endDate: today, allDay: false, ...defaultTaskTimes(today),
      }));
      const [formError, setFormError] = useState(null);
      const [formErrorField, setFormErrorField] = useState(null);
      const [submitting, setSubmitting] = useState(false);
      const [pendingDelete, setPendingDelete] = useState(null);
      const [deleting, setDeleting] = useState(false);
      const [deleteError, setDeleteError] = useState(null);
      const [settingsOpen, setSettingsOpen] = useState(false);
      const [serverDraft, setServerDraft] = useState('');
      const [tokenDraft, setTokenDraft] = useState('');
      const [tunnelDraft, setTunnelDraft] = useState({ enabled: false, target: '', port: '22', identityFile: '', remotePort: '18080' });
      const [settingsBusy, setSettingsBusy] = useState(false);
      const [settingsError, setSettingsError] = useState(null);
      const [clearTokenArmed, setClearTokenArmed] = useState(false);
      const [conflictBusy, setConflictBusy] = useState(null);
      const [colorPickerTaskId, setColorPickerTaskId] = useState(null);
      const [colorBusy, setColorBusy] = useState(false);
      const [completionBusyId, setCompletionBusyId] = useState(null);
      const [customHsl, setCustomHsl] = useState(DEFAULT_CUSTOM_HSL);
      const [editingTaskId, setEditingTaskId] = useState(null);
      const [editDraft, setEditDraft] = useState({ title: '', startDate: '', endDate: '', startTime: '09:00', endTime: '10:00', allDay: true });
      const [nowMs, setNowMs] = useState(() => Date.now());
      const [editError, setEditError] = useState(null);
      const [editSaving, setEditSaving] = useState(false);
      const [manualSyncing, setManualSyncing] = useState(false);
      const [toast, setToast] = useState(null);
      const titleRef = useRef(null);
      const settingsRef = useRef(null);
      const settingsButtonRef = useRef(null);
      const deleteTriggerRef = useRef(null);
      const dialogRef = useRef(null);
      const deleteWasOpenRef = useRef(false);
      const pendingFocusRef = useRef(null);
      const syncBusyRef = useRef(false);
      const hueDraggingRef = useRef(false);
      const pageRef = useRef(null);
      const pendingMonthMotionRef = useRef(null);
      const monthMotionTokenRef = useRef(0);
      const viewMonthRef = useRef(viewMonth);
      viewMonthRef.current = viewMonth;
      const pendingTitleMotionRef = useRef(null);
      const pendingSelectionMotionRef = useRef(null);
      const selectedDateRef = useRef(selectedDate);
      selectedDateRef.current = selectedDate;

      const notify = useCallback((kind, text) => {
        setToast({ id: Date.now() + Math.random(), kind, text });
      }, []);

      function clearFormIssue() {
        setFormError(null);
        setFormErrorField(null);
      }

      function closeDeleteDialog() {
        if (deleting) return;
        pendingFocusRef.current = 'trigger';
        setDeleteError(null);
        setPendingDelete(null);
      }

      function closeSettings() {
        setClearTokenArmed(false);
        setSettingsOpen(false);
        requestAnimationFrame(() => {
          if (settingsButtonRef.current) settingsButtonRef.current.focus();
        });
      }

      function closeColorPicker(taskId, restoreFocus = true) {
        setColorPickerTaskId(null);
        if (!restoreFocus) return;
        requestAnimationFrame(() => {
          const trigger = document.querySelector('.dsn-color-trigger[data-task-id="' + taskId + '"]');
          if (trigger && trigger.isConnected) trigger.focus();
        });
      }

      function beginEdit(task) {
        if (editSaving) return;
        setColorPickerTaskId(null);
        setEditingTaskId(task.id);
        const timed = isValidClockTime(task.startTime) && isValidClockTime(task.endTime);
        const fallback = defaultTaskTimes(task.startDate);
        setEditDraft({
          title: task.title, startDate: task.startDate, endDate: task.endDate,
          allDay: !timed,
          startTime: timed ? task.startTime : fallback.startTime,
          endTime: timed ? task.endTime : fallback.endTime,
        });
        setEditError(null);
      }

      function closeEdit(taskId, restoreFocus = true) {
        if (editSaving) return;
        setEditingTaskId(null);
        setEditError(null);
        if (!restoreFocus) return;
        requestAnimationFrame(() => {
          const trigger = document.querySelector('.dsn-task-select[data-task-id="' + taskId + '"]');
          if (trigger && trigger.isConnected) trigger.focus();
        });
      }

      function handleHuePointerDown(event) {
        event.preventDefault();
        hueDraggingRef.current = true;
        try { event.currentTarget.setPointerCapture(event.pointerId); } catch (_error) { /* pointer capture is optional */ }
        const hue = hueFromPointer(event);
        setCustomHsl(current => ({ ...current, h: hue }));
      }

      function handleHuePointerMove(event) {
        if (!hueDraggingRef.current) return;
        const hue = hueFromPointer(event);
        setCustomHsl(current => ({ ...current, h: hue }));
      }

      function handleHuePointerEnd(event) {
        hueDraggingRef.current = false;
        try { event.currentTarget.releasePointerCapture(event.pointerId); } catch (_error) { /* already released */ }
      }

      function handleHueKeyDown(event) {
        let next;
        if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') next = customHsl.h - 1;
        else if (event.key === 'ArrowRight' || event.key === 'ArrowUp') next = customHsl.h + 1;
        else if (event.key === 'PageDown') next = customHsl.h - 10;
        else if (event.key === 'PageUp') next = customHsl.h + 10;
        else if (event.key === 'Home') next = 0;
        else if (event.key === 'End') next = 359;
        else return;
        event.preventDefault();
        setCustomHsl(current => ({ ...current, h: ((next % 360) + 360) % 360 }));
      }

      useEffect(() => {
        if (!toast) return undefined;
        const timer = setTimeout(() => setToast(null), 3400);
        return () => clearTimeout(timer);
      }, [toast]);

      const loadInitial = useCallback(() => {
        setLoadError(null);
        apiRequest('/state').then(next => setState(next)).catch(error => {
          setLoadError(error instanceof UiError ? error.code : 'request_failed');
        });
      }, []);

      useEffect(() => {
        let alive = true;
        apiRequest('/state').then(next => { if (alive) setState(next); }).catch(error => {
          if (alive) setLoadError(error instanceof UiError ? error.code : 'request_failed');
        });
        return () => { alive = false; };
      }, []);

      // One lightweight clock drives every countdown; task data itself is never rewritten by ticking.
      useEffect(() => {
        const timer = setInterval(() => setNowMs(Date.now()), 1000);
        return () => clearInterval(timer);
      }, []);

      const syncNow = useCallback(async () => {
        if (syncBusyRef.current) return null;
        syncBusyRef.current = true;
        try {
          const next = await apiRequest('/sync', { method: 'POST', body: {} });
          setState(next);
          return next;
        } finally {
          syncBusyRef.current = false;
        }
      }, []);

      const configured = Boolean(state && state.sync.configured);

      useEffect(() => {
        if (!configured) return undefined;
        void syncNow().catch(() => {});
        const poll = () => {
          if (document.visibilityState === 'hidden') return;
          apiRequest('/state').then(next => setState(next)).catch(() => {});
        };
        const timer = setInterval(poll, 3500);
        const onFocus = () => { void syncNow().catch(() => {}); };
        const onVisibility = () => {
          if (document.visibilityState !== 'hidden') void syncNow().catch(() => {});
        };
        window.addEventListener('focus', onFocus);
        document.addEventListener('visibilitychange', onVisibility);
        return () => {
          clearInterval(timer);
          window.removeEventListener('focus', onFocus);
          document.removeEventListener('visibilitychange', onVisibility);
        };
      }, [configured, syncNow]);

      useEffect(() => {
        setForm(current => ({
          ...current, startDate: selectedDate, endDate: selectedDate,
          ...(current.startDate !== selectedDate ? defaultTaskTimes(selectedDate) : {}),
        }));
        setFormError(null);
        setFormErrorField(null);
        setColorPickerTaskId(null);
        setEditingTaskId(null);
        setEditError(null);
      }, [selectedDate]);

      useEffect(() => {
        if (!colorPickerTaskId) return undefined;
        const onKey = event => {
          if (event.key !== 'Escape') return;
          event.preventDefault();
          closeColorPicker(colorPickerTaskId, true);
        };
        const onPointerDown = event => {
          if (event.target instanceof Element && event.target.closest('.dsn-color-area')) return;
          setColorPickerTaskId(null);
        };
        window.addEventListener('keydown', onKey);
        document.addEventListener('pointerdown', onPointerDown, true);
        return () => {
          window.removeEventListener('keydown', onKey);
          document.removeEventListener('pointerdown', onPointerDown, true);
        };
      }, [colorPickerTaskId]);

      useEffect(() => {
        if (!pendingDelete) return undefined;
        const onKey = event => {
          if (event.key === 'Escape') {
            if (!deleting) {
              event.preventDefault();
              closeDeleteDialog();
            }
            return;
          }
          if (event.key !== 'Tab') return;
          const dialog = dialogRef.current;
          if (!dialog) return;
          const focusable = Array.from(dialog.querySelectorAll(
            'button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [href], [tabindex]:not([tabindex="-1"])',
          )).filter(element => element.getAttribute('aria-hidden') !== 'true');
          if (focusable.length === 0) {
            event.preventDefault();
            return;
          }
          const first = focusable[0];
          const last = focusable[focusable.length - 1];
          if (event.shiftKey) {
            if (document.activeElement === first || !dialog.contains(document.activeElement)) {
              event.preventDefault();
              last.focus();
            }
          } else if (document.activeElement === last || !dialog.contains(document.activeElement)) {
            event.preventDefault();
            first.focus();
          }
        };
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
      }, [pendingDelete, deleting]);

      useEffect(() => {
        if (pendingDelete) {
          deleteWasOpenRef.current = true;
          return undefined;
        }
        if (!deleteWasOpenRef.current) return undefined;
        deleteWasOpenRef.current = false;
        const targetRef = pendingFocusRef.current === 'title' ? titleRef : deleteTriggerRef;
        pendingFocusRef.current = null;
        const frame = requestAnimationFrame(() => {
          const target = targetRef.current;
          if (target && target.isConnected) target.focus();
          else if (titleRef.current) titleRef.current.focus();
          else {
            const activeTab = document.querySelector('.dsn-view-tab[aria-selected="true"]');
            if (activeTab) activeTab.focus();
          }
        });
        return () => cancelAnimationFrame(frame);
      }, [pendingDelete]);

      const tasks = state ? state.tasks : [];
      const gridDays = useMemo(() => buildMonthGrid(viewMonth), [viewMonth]);
      const weeks = useMemo(
        () => Array.from({ length: 6 }, (_, index) => gridDays.slice(index * 7, index * 7 + 7)),
        [gridDays],
      );
      const weekLayouts = useMemo(
        () => weeks.map(days => layoutWeekEvents(days, tasks, selectedDate)),
        [weeks, tasks, selectedDate],
      );
      const dayTasks = useMemo(
        () => smartSortTasks(tasks.filter(task => task.startDate <= selectedDate && task.endDate >= selectedDate), nowMs),
        [tasks, selectedDate, nowMs],
      );
      const allTasks = useMemo(() => {
        if (allSort === 'smart') return smartSortTasks(tasks, nowMs);
        const completionOrder = (left, right) => Number(Boolean(left.completedAt)) - Number(Boolean(right.completedAt));
        if (allSort === 'start') return [...tasks].sort((left, right) => completionOrder(left, right)
          || left.startDate.localeCompare(right.startDate)
          || (left.startTime ?? '').localeCompare(right.startTime ?? '')
          || left.createdAt.localeCompare(right.createdAt)
          || left.id.localeCompare(right.id));
        return [...tasks].sort((left, right) => completionOrder(left, right)
          || (left.endDate + ' ' + (left.endTime ?? '23:59')).localeCompare(right.endDate + ' ' + (right.endTime ?? '23:59'))
          || left.startDate.localeCompare(right.startDate)
          || left.createdAt.localeCompare(right.createdAt)
          || left.id.localeCompare(right.id));
      }, [tasks, allSort, nowMs]);
      const displayTasks = taskView === 'day' ? dayTasks : allTasks;
      const completedCount = displayTasks.filter(task => Boolean(task.completedAt)).length;
      const visibleTasks = showCompleted ? displayTasks : displayTasks.filter(task => !task.completedAt);
      const overdueCount = tasks.filter(task => taskUrgency(task, nowMs) === 'overdue').length;
      const dueSoonCount = tasks.filter(task => ['starting-soon', 'due-soon'].includes(taskUrgency(task, nowMs))).length;

      // Centering on the selected day is the preferred look, but never at the cost of hiding a
      // title that would fit across more of its bar. Measure real rendered text and, only when
      // the centered box would truncate it, fall back to the nearest bar edge with full width.
      React.useLayoutEffect(() => {
        const root = pageRef.current;
        if (!root) return undefined;
        let cancelled = false;
        const alignLabels = () => {
          if (cancelled) return;
          for (const label of root.querySelectorAll('.dsn-event-bar.is-day-focused .dsn-event-label')) {
            label.classList.remove('is-edge-start', 'is-edge-end');
            const text = label.querySelector('.dsn-event-label-text');
            if (text && text.scrollWidth > text.clientWidth + 0.5) {
              const side = label.parentElement && label.parentElement.dataset.focusSide === 'end' ? 'end' : 'start';
              label.classList.add(side === 'end' ? 'is-edge-end' : 'is-edge-start');
            }
          }
        };
        alignLabels();
        window.addEventListener('resize', alignLabels);
        if (document.fonts && document.fonts.ready) {
          document.fonts.ready.then(() => { if (!cancelled) alignLabels(); }).catch(() => {});
        }
        return () => {
          cancelled = true;
          window.removeEventListener('resize', alignLabels);
        };
      }, [tasks, selectedDate, viewMonth, activeLocale]);

      // Move titles as continuous objects, not as CSS boxes that change alignment mode mid-flight.
      // Before a date selection we record each rendered title's real text rectangle; after the new
      // day/width/anchor/edge-fallback layout is known, FLIP that same text rectangle from its old
      // coordinates to the new ones. This works for center→edge, edge→center, left-edge→right-edge,
      // and bars that stop/start covering the selected day. CSS `left` transitions could not do
      // this because width, transform and text-align snapped between modes.
      React.useLayoutEffect(() => {
        const pending = pendingTitleMotionRef.current;
        pendingTitleMotionRef.current = null;
        const root = pageRef.current;
        if (!pending || !root || pending.fromMonth !== viewMonth) return;
        if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        for (const text of root.querySelectorAll('.dsn-event-bar[data-event-key] .dsn-event-label-text')) {
          const bar = text.closest('.dsn-event-bar');
          if (!bar || bar.classList.contains('is-masked')) continue;
          const oldRect = pending.rects.get(bar.dataset.eventKey);
          if (!oldRect || typeof text.animate !== 'function') continue;
          const newRect = text.getBoundingClientRect();
          const dx = oldRect.left - newRect.left;
          const dy = oldRect.top - newRect.top;
          if (Math.abs(dx) < .5 && Math.abs(dy) < .5) continue;
          text.animate([
            { transform: `translate(${dx}px, ${dy}px)` },
            { transform: 'translate(0px, 0px)' },
          ], { duration: 220, easing: 'cubic-bezier(.2, .8, .2, 1)' });
        }
      }, [selectedDate, viewMonth, tasks]);

      // Same-week frame movement is a CSS `left` transition on one persistent element. Across
      // weeks React unmounts the old frame and mounts a new one, so there is nothing to transition.
      // FLIP the new frame from the previous frame's exact rectangle (position and size) instead.
      React.useLayoutEffect(() => {
        const pending = pendingSelectionMotionRef.current;
        pendingSelectionMotionRef.current = null;
        const root = pageRef.current;
        if (!pending || !root || pending.fromMonth !== viewMonth) return;
        if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const frame = root.querySelector('.dsn-selection-frame');
        const week = frame && frame.parentElement;
        if (!frame || !week || week.dataset.weekKey === pending.fromWeek) return;
        if (typeof frame.animate !== 'function') return;
        const newRect = frame.getBoundingClientRect();
        const targetHeight = Number(week.dataset.targetHeight) || newRect.height;
        const dx = pending.rect.left - newRect.left;
        const dy = pending.rect.top - newRect.top;
        frame.style.animation = 'none';
        const animation = frame.animate([
          { transform: `translate(${dx}px, ${dy}px)`, width: `${pending.rect.width}px`, height: `${pending.rect.height}px`, opacity: 1 },
          { transform: 'translate(0px, 0px)', width: `${newRect.width}px`, height: `${targetHeight}px`, opacity: 1 },
        ], { duration: 240, easing: 'cubic-bezier(.2, .8, .2, 1)' });
        const cleanup = () => {
          if (frame.isConnected) frame.style.removeProperty('animation');
        };
        animation.finished.then(cleanup, cleanup);
      }, [selectedDate, viewMonth]);

      // Month navigation: slide/fade the new grid in the travel direction. Task segments that
      // exist in both months (the same task in a shared natural week) FLIP from their old screen
      // position to the new one. A temporary motion window releases the per-week clipping and
      // stacking only while they travel, then every row returns to its normal clipped layout.
      React.useLayoutEffect(() => {
        const pending = pendingMonthMotionRef.current;
        pendingMonthMotionRef.current = null;
        const root = pageRef.current;
        if (!pending || !root || pending.from === viewMonth) return;
        if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
        const direction = pending.direction;
        const parentShift = direction * 18;
        root.classList.add('is-month-motion');
        const token = ++monthMotionTokenRef.current;
        const motionDuration = 320;
        const finishMotion = () => {
          if (monthMotionTokenRef.current === token) root.classList.remove('is-month-motion');
        };
        const bars = Array.from(root.querySelectorAll('.dsn-event-bar[data-event-key]'))
          .filter(bar => !bar.classList.contains('is-masked'));
        const currentRects = new Map();
        for (const bar of bars) {
          const rect = bar.getBoundingClientRect();
          currentRects.set(bar.dataset.eventKey, { left: rect.left, top: rect.top });
        }
        const grid = root.querySelector('.dsn-weeks');
        if (grid && typeof grid.animate === 'function') {
          grid.animate([
            { opacity: .45, transform: `translateX(${parentShift}px)` },
            { opacity: 1, transform: 'translateX(0px)' },
          ], { duration: 260, easing: 'cubic-bezier(.2, .8, .2, 1)' });
        }
        const monthTitle = root.querySelector('.dsn-month-title');
        if (monthTitle && typeof monthTitle.animate === 'function') {
          monthTitle.animate([
            { opacity: .25, transform: `translateX(${direction * 10}px)` },
            { opacity: 1, transform: 'translateX(0px)' },
          ], { duration: 240, easing: 'cubic-bezier(.2, .8, .2, 1)' });
        }
        let movingBars = 0;
        for (const bar of bars) {
          const oldRect = pending.bars.get(bar.dataset.eventKey);
          const newRect = currentRects.get(bar.dataset.eventKey);
          if (!oldRect || !newRect || typeof bar.animate !== 'function') continue;
          const dx = oldRect.left - newRect.left - parentShift;
          const dy = oldRect.top - newRect.top;
          if (Math.abs(dx) < .5 && Math.abs(dy) < .5) continue;
          movingBars += 1;
          const animation = bar.animate([
            { transform: `translate(${dx}px, ${dy}px)`, zIndex: 20 },
            { transform: 'translate(0px, 0px)', zIndex: 20 },
          ], { duration: motionDuration, easing: 'cubic-bezier(.2, .8, .2, 1)' });
          animation.finished.then(finishMotion, finishMotion);
        }
        if (movingBars === 0) finishMotion();
      }, [viewMonth]);

      const taskCountByDay = useMemo(() => {
        const map = new Map();
        for (const day of gridDays) {
          map.set(day, tasks.filter(task => task.startDate <= day && task.endDate >= day).length);
        }
        return map;
      }, [gridDays, tasks]);
      const weekdays = [
        tz('weekday.mon'), tz('weekday.tue'), tz('weekday.wed'), tz('weekday.thu'),
        tz('weekday.fri'), tz('weekday.sat'), tz('weekday.sun'),
      ];

      async function handleAdd(event) {
        event.preventDefault();
        if (submitting) return;
        const title = form.title.trim();
        if (!title) {
          setFormErrorField('title');
          setFormError(errorText('title_required', tz));
          return;
        }
        if (!form.startDate || !form.endDate) {
          setFormErrorField('dates');
          setFormError(errorText('invalid_date', tz));
          return;
        }
        if (form.startDate > form.endDate) {
          setFormErrorField('dates');
          setFormError(errorText('date_order', tz));
          return;
        }
        if (!form.allDay) {
          if (!isValidClockTime(form.startTime) || !isValidClockTime(form.endTime)) {
            setFormErrorField('times');
            setFormError(errorText('invalid_time', tz));
            return;
          }
          if (form.startDate === form.endDate && form.startTime >= form.endTime) {
            setFormErrorField('times');
            setFormError(errorText('time_order', tz));
            return;
          }
        }
        const beforeIds = new Set(tasks.map(task => task.id));
        setSubmitting(true);
        clearFormIssue();
        let next;
        try {
          next = await apiRequest('/tasks', {
            method: 'POST', body: {
              title: form.title, startDate: form.startDate, endDate: form.endDate,
              startTime: form.allDay ? null : form.startTime, endTime: form.allDay ? null : form.endTime,
            },
          });
        } catch (error) {
          const code = error instanceof UiError ? error.code : 'request_failed';
          setFormErrorField(code === 'title_required' || code === 'title_too_long' || code === 'title_invalid_characters' ? 'title' : (code === 'invalid_date' || code === 'date_order' ? 'dates' : (code === 'invalid_time' || code === 'time_order' ? 'times' : null)));
          setFormError(errorText(code, tz));
          setSubmitting(false);
          return;
        }
        const added = next.tasks.find(task => !beforeIds.has(task.id));
        const coversSelected = added && added.startDate <= selectedDate && selectedDate <= added.endDate;
        const nextSelected = added && !coversSelected ? added.startDate : selectedDate;
        setState(next);
        if (nextSelected !== selectedDate) {
          changeSelectedDate(nextSelected);
          changeViewMonth(firstOfMonth(nextSelected));
        }
        setForm({ title: '', startDate: nextSelected, endDate: nextSelected, allDay: form.allDay, ...defaultTaskTimes(nextSelected) });
        setSubmitting(false);
        notify('success', t('toast.added'));
        if (next.sync.configured) void syncNow().catch(() => {});
        if (titleRef.current) titleRef.current.focus();
      }

      async function handleConfirmDelete() {
        if (!pendingDelete || deleting) return;
        setDeleting(true);
        setDeleteError(null);
        let next;
        try {
          next = await apiRequest('/tasks/' + encodeURIComponent(pendingDelete.id), { method: 'DELETE' });
        } catch (error) {
          const code = error instanceof UiError ? error.code : 'request_failed';
          if (code === 'task_not_found') {
            pendingFocusRef.current = 'title';
            if (editingTaskId === pendingDelete.id) setEditingTaskId(null);
            setPendingDelete(null);
            setDeleting(false);
            apiRequest('/state').then(setState).catch(() => {});
            notify('error', errorText(code, tz));
            return;
          }
          setDeleteError(errorText(code, tz));
          setDeleting(false);
          return;
        }
        pendingFocusRef.current = 'title';
        if (editingTaskId === pendingDelete.id) setEditingTaskId(null);
        setState(next);
        setPendingDelete(null);
        setDeleting(false);
        notify('success', t(next.sync.configured ? 'toast.deleted' : 'toast.deletedLocal'));
        if (next.sync.configured) void syncNow().catch(() => {});
      }

      async function handleSetTaskColor(taskId, color) {
        if (colorBusy) return;
        const task = tasks.find(item => item.id === taskId);
        if (!task) {
          setColorPickerTaskId(null);
          return;
        }
        if ((task.color ?? null) === color) {
          closeColorPicker(taskId);
          return;
        }
        setColorBusy(true);
        let next;
        try {
          next = await apiRequest('/tasks/' + encodeURIComponent(taskId) + '/color', {
            method: 'POST', body: { color },
          });
        } catch (error) {
          setColorBusy(false);
          notify('error', errorText(error instanceof UiError ? error.code : 'request_failed', tz));
          return;
        }
        setState(next);
        setColorBusy(false);
        closeColorPicker(taskId);
        notify('success', t('toast.colorUpdated'));
        if (next.sync.configured) void syncNow().catch(() => {});
      }

      async function handleToggleCompletion(task) {
        if (completionBusyId !== null || task.hasConflict) return;
        setCompletionBusyId(task.id);
        let next;
        try {
          next = await apiRequest('/tasks/' + encodeURIComponent(task.id) + '/completion', {
            method: 'POST', body: { completed: !task.completedAt },
          });
        } catch (error) {
          setCompletionBusyId(null);
          notify('error', errorText(error instanceof UiError ? error.code : 'request_failed', tz));
          return;
        }
        const updated = next.tasks.find(item => item.id === task.id);
        setState(next);
        setCompletionBusyId(null);
        notify('success', t(updated && updated.completedAt ? 'toast.completed' : 'toast.reopened'));
        if (next.sync.configured) void syncNow().catch(() => {});
      }

      async function handleSaveTaskEdit(event, taskId) {
        event.preventDefault();
        if (editSaving) return;
        const title = editDraft.title.trim();
        if (!title) {
          setEditError(errorText('title_required', tz));
          return;
        }
        if (!editDraft.startDate || !editDraft.endDate) {
          setEditError(errorText('invalid_date', tz));
          return;
        }
        if (editDraft.startDate > editDraft.endDate) {
          setEditError(errorText('date_order', tz));
          return;
        }
        if (!editDraft.allDay) {
          if (!isValidClockTime(editDraft.startTime) || !isValidClockTime(editDraft.endTime)) {
            setEditError(errorText('invalid_time', tz));
            return;
          }
          if (editDraft.startDate === editDraft.endDate && editDraft.startTime >= editDraft.endTime) {
            setEditError(errorText('time_order', tz));
            return;
          }
        }
        setEditSaving(true);
        setEditError(null);
        let next;
        try {
          next = await apiRequest('/tasks/' + encodeURIComponent(taskId) + '/edit', {
            method: 'POST',
            body: {
              title: editDraft.title, startDate: editDraft.startDate, endDate: editDraft.endDate,
              startTime: editDraft.allDay ? null : editDraft.startTime, endTime: editDraft.allDay ? null : editDraft.endTime,
            },
          });
        } catch (error) {
          setEditSaving(false);
          setEditError(errorText(error instanceof UiError ? error.code : 'request_failed', tz));
          return;
        }
        const updated = next.tasks.find(task => task.id === taskId);
        setState(next);
        setEditSaving(false);
        setEditingTaskId(null);
        setEditError(null);
        notify('success', t('toast.taskUpdated'));
        if (taskView === 'day' && updated && !(updated.startDate <= selectedDate && selectedDate <= updated.endDate)) {
          const target = updated.startDate;
          changeSelectedDate(target);
          changeViewMonth(firstOfMonth(target));
        }
        if (next.sync.configured) void syncNow().catch(() => {});
        requestAnimationFrame(() => requestAnimationFrame(() => {
          const trigger = document.querySelector('.dsn-task-select[data-task-id="' + taskId + '"]');
          if (trigger && trigger.isConnected) trigger.focus();
        }));
      }

      function openSettings() {
        if (settingsOpen) {
          closeSettings();
          return;
        }
        setServerDraft(state ? state.sync.serverUrl : '');
        const tunnel = state && state.sync.tunnel ? state.sync.tunnel : { enabled: false, target: '', port: 22, identityFile: '', remotePort: 18080 };
        setTunnelDraft({ enabled: Boolean(tunnel.enabled), target: tunnel.target || '', port: String(tunnel.port ?? 22), identityFile: tunnel.identityFile || '', remotePort: String(tunnel.remotePort ?? 18080) });
        setTokenDraft('');
        setSettingsError(null);
        setClearTokenArmed(false);
        setSettingsOpen(true);
      }

      async function handleSaveSettings(event) {
        event.preventDefault();
        if (settingsBusy) return;
        setSettingsBusy(true);
        setSettingsError(null);
        const payload = {
          serverUrl: serverDraft,
          tunnel: {
            enabled: Boolean(tunnelDraft.enabled),
            target: tunnelDraft.target.trim(),
            port: Number(tunnelDraft.port),
            identityFile: tunnelDraft.identityFile.trim(),
            remotePort: Number(tunnelDraft.remotePort),
          },
        };
        const trimmedToken = tokenDraft.trim();
        if (trimmedToken) payload.token = trimmedToken;
        let next;
        try {
          next = await apiRequest('/settings', { method: 'POST', body: payload });
        } catch (error) {
          setSettingsError(errorText(error instanceof UiError ? error.code : 'request_failed', tz));
          setSettingsBusy(false);
          return;
        }
        setState(next);
        setTokenDraft('');
        setSettingsBusy(false);
        closeSettings();
        notify('success', t('settings.saveSuccess'));
        if (next.sync.configured) void syncNow().catch(() => {});
      }

      async function handleClearToken() {
        if (settingsBusy || !state) return;
        if (!clearTokenArmed) {
          setClearTokenArmed(true);
          setSettingsError(null);
          return;
        }
        setClearTokenArmed(false);
        setSettingsBusy(true);
        setSettingsError(null);
        let next;
        try {
          next = await apiRequest('/settings', {
            method: 'POST', body: { serverUrl: state.sync.serverUrl, clearToken: true },
          });
        } catch (error) {
          setSettingsError(errorText(error instanceof UiError ? error.code : 'request_failed', tz));
          setSettingsBusy(false);
          return;
        }
        setState(next);
        setTokenDraft('');
        setSettingsBusy(false);
        notify('success', t('settings.tokenCleared'));
      }

      async function handleManualSync() {
        if (manualSyncing || !configured) return;
        setManualSyncing(true);
        try {
          const next = await syncNow();
          if (next) {
            if (next.sync.lastSyncError) notify('error', errorText(next.sync.lastSyncError.code, tz));
            else if (next.sync.conflicts.length > 0) notify('error', t('status.conflict', { count: next.sync.conflicts.length }));
            else if (next.sync.lastSummary) notify('success', t('toast.syncedDetail', next.sync.lastSummary));
            else notify('success', t('toast.synced'));
          }
        } catch (error) {
          notify('error', errorText(error instanceof UiError ? error.code : 'request_failed', tz));
        } finally {
          setManualSyncing(false);
        }
      }

      async function handleResolveConflict(taskId, choice) {
        if (conflictBusy !== null) return;
        const conflict = state ? state.sync.conflicts.find(item => item.taskId === taskId) : null;
        const wasDelete = Boolean(conflict && conflict.action === 'delete');
        const busyKey = taskId + ':' + choice;
        setConflictBusy(busyKey);
        let next;
        try {
          next = await apiRequest('/conflicts/' + encodeURIComponent(taskId) + '/resolve', {
            method: 'POST', body: { choice },
          });
        } catch (error) {
          setConflictBusy(null);
          notify('error', errorText(error instanceof UiError ? error.code : 'request_failed', tz));
          return;
        }
        setState(next);
        setConflictBusy(null);
        if (choice === 'local') {
          notify('success', t(wasDelete ? 'toast.conflictDeleteConfirmed' : 'toast.conflictKept'));
          if (next.sync.configured) void syncNow().catch(() => {});
        } else {
          notify('success', t(wasDelete ? 'toast.serverRestored' : 'toast.serverUsed'));
        }
      }

      function captureEventBarRects() {
        const map = new Map();
        const root = pageRef.current;
        if (!root) return map;
        for (const bar of root.querySelectorAll('.dsn-event-bar[data-event-key]')) {
          if (bar.classList.contains('is-masked')) continue;
          const rect = bar.getBoundingClientRect();
          map.set(bar.dataset.eventKey, { left: rect.left, top: rect.top });
        }
        return map;
      }

      function captureTitleRects() {
        const map = new Map();
        const root = pageRef.current;
        if (!root) return map;
        for (const bar of root.querySelectorAll('.dsn-event-bar[data-event-key]')) {
          if (bar.classList.contains('is-masked')) continue;
          const text = bar.querySelector('.dsn-event-label-text');
          if (!text) continue;
          const rect = text.getBoundingClientRect();
          map.set(bar.dataset.eventKey, { left: rect.left, top: rect.top });
        }
        return map;
      }

      function changeSelectedDate(next) {
        const current = selectedDateRef.current;
        if (next === current) return;
        pendingTitleMotionRef.current = {
          fromMonth: viewMonthRef.current,
          rects: captureTitleRects(),
        };
        const oldFrame = pageRef.current && pageRef.current.querySelector('.dsn-selection-frame');
        if (oldFrame) {
          const rect = oldFrame.getBoundingClientRect();
          pendingSelectionMotionRef.current = {
            fromMonth: viewMonthRef.current,
            fromWeek: oldFrame.parentElement && oldFrame.parentElement.dataset.weekKey,
            rect: { left: rect.left, top: rect.top, width: rect.width, height: rect.height },
          };
        } else {
          pendingSelectionMotionRef.current = null;
        }
        selectedDateRef.current = next;
        setSelectedDate(next);
      }

      function changeViewMonth(next) {
        const current = viewMonthRef.current;
        if (next === current) return;
        pendingMonthMotionRef.current = {
          from: current,
          direction: monthOrdinal(next) > monthOrdinal(current) ? 1 : -1,
          bars: captureEventBarRects(),
        };
        viewMonthRef.current = next;
        setViewMonth(next);
      }

      function selectDay(day) {
        changeSelectedDate(day);
        if (day.slice(0, 7) !== viewMonth.slice(0, 7)) changeViewMonth(firstOfMonth(day));
      }

      function goToday() {
        const current = todayString();
        changeSelectedDate(current);
        changeViewMonth(firstOfMonth(current));
      }

      function switchTaskView(next) {
        if (editSaving || next === taskView) return false;
        setColorPickerTaskId(null);
        setEditingTaskId(null);
        setEditError(null);
        setTaskView(next);
        return true;
      }

      function handleTaskTabKeyDown(event) {
        if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
        event.preventDefault();
        const next = event.key === 'Home' ? 'day'
          : event.key === 'End' ? 'all'
            : taskView === 'day' ? 'all' : 'day';
        if (!switchTaskView(next)) return;
        requestAnimationFrame(() => {
          const tab = document.getElementById('dsn-tab-' + next);
          if (tab) tab.focus();
        });
      }

      if (loadError) {
        return h('div', { className: 'dsn-page' },
          h('style', null, CSS),
          h('div', { className: 'dsn-load-wrap' },
            h('div', { className: 'dsn-load-card', role: 'alert' },
              h('div', { className: 'dsn-load-icon' }, icon('alert', 24)),
              h('h1', null, tz('loadError.title')),
              h('p', null, tz('loadError.body')),
              h('button', { type: 'button', className: 'dsn-btn dsn-btn-primary', onClick: loadInitial }, tz('loadError.retry')),
            ),
          ),
        );
      }

      if (!state) {
        return h('div', { className: 'dsn-page' },
          h('style', null, CSS),
          h('div', { className: 'dsn-load-wrap' },
            h('div', { className: 'dsn-loading', role: 'status' },
              h(Spinner),
              h('span', null, tz('loading.opening')),
            ),
          ),
        );
      }

      const sync = state.sync;
      const presentation = syncPresentation(sync, activeLocale, tz);
      const displaySyncing = sync.syncing || manualSyncing;
      const monthTitle = formatMonthTitle(viewMonth, activeLocale);
      const selectedFull = formatFullDate(selectedDate, activeLocale);

      return h('div', { className: 'dsn-page', ref: pageRef },
        h('style', null, CSS),
        h('div', { className: 'dsn-scroll', inert: pendingDelete ? true : undefined, 'aria-hidden': pendingDelete ? 'true' : undefined },
          h('div', { className: 'dsn-shell' },
            h('header', { className: 'dsn-header' },
              h('div', { className: 'dsn-identity' },
                h('div', { className: 'dsn-mark', 'aria-hidden': true }, h(NotebookGlyph, { size: 26, active: true })),
                h('div', { className: 'dsn-heading-copy' },
                  h('h1', null, tz('app.title')),
                  h('p', null, tz('app.tagline')),
                ),
              ),
              h('div', { className: 'dsn-header-side' },
                h('div', {
                  className: 'dsn-status dsn-status-' + presentation.kind,
                  role: 'status',
                  'aria-live': 'polite',
                  title: sync.lastSyncAt ? tz('status.syncedAt', { time: formatFullTimestamp(sync.lastSyncAt, activeLocale) }) : undefined,
                },
                  presentation.kind === 'syncing' || displaySyncing ? h(Spinner) : h('span', { className: 'dsn-status-dot', 'aria-hidden': true }),
                  h('span', null, displaySyncing && presentation.kind !== 'syncing' ? tz('status.syncing') : presentation.label),
                  presentation.time && !displaySyncing ? h('span', { className: 'dsn-status-time' }, '· ' + presentation.time) : null,
                ),
                h('div', { className: 'dsn-header-actions' },
                  h('button', {
                    type: 'button', ref: settingsButtonRef, className: 'dsn-btn dsn-btn-quiet dsn-icon-text', onClick: openSettings,
                    'aria-expanded': settingsOpen, 'aria-controls': 'dsn-sync-settings',
                  }, icon('sliders', 17), h('span', null, tz('actions.settings'))),
                  h('button', {
                    type: 'button', className: 'dsn-btn dsn-btn-secondary dsn-icon-text',
                    onClick: handleManualSync, disabled: !configured || displaySyncing,
                    title: !configured ? tz('status.localOnly') : tz('actions.sync'),
                  }, displaySyncing ? h(Spinner) : icon('refresh', 16), h('span', null, displaySyncing ? tz('actions.syncing') : tz('actions.sync'))),
                ),
              ),
            ),

            settingsOpen ? h('section', { className: 'dsn-card dsn-settings', id: 'dsn-sync-settings', 'aria-labelledby': 'dsn-settings-title', ref: settingsRef },
              h('div', { className: 'dsn-section-head' },
                h('div', { className: 'dsn-section-title' },
                  h('span', { className: 'dsn-section-glyph' }, icon('cloud', 19)),
                  h('div', null,
                    h('h2', { id: 'dsn-settings-title' }, tz('settings.title')),
                    h('p', null, tz('settings.subtitle')),
                  ),
                ),
                h('button', { type: 'button', className: 'dsn-icon-btn', onClick: closeSettings, 'aria-label': tz('actions.close'), title: tz('actions.close') }, icon('close', 18)),
              ),
              h('form', { className: 'dsn-settings-form', onSubmit: handleSaveSettings },
                h('div', { className: 'dsn-settings-grid' },
                  h('label', { className: 'dsn-field' },
                    h('span', { className: 'dsn-field-label' }, tz('settings.serverLabel')),
                    h('input', {
                      className: 'dsn-input', type: 'url', inputMode: 'url', autoComplete: 'off', spellCheck: false,
                      placeholder: tz('settings.serverPlaceholder'), value: serverDraft,
                      onChange: event => { setServerDraft(event.target.value); setClearTokenArmed(false); }, disabled: settingsBusy,
                    }),
                    h('span', { className: 'dsn-field-help' }, tz('settings.serverHelp')),
                  ),
                  h('label', { className: 'dsn-field' },
                    h('span', { className: 'dsn-field-label' }, tz('settings.tokenLabel'),
                      sync.tokenConfigured ? h('span', { className: 'dsn-inline-badge' }, icon('check', 12), tz('settings.tokenSaved')) : null,
                    ),
                    h('input', {
                      className: 'dsn-input', type: 'password', autoComplete: 'new-password', spellCheck: false,
                      placeholder: sync.tokenConfigured ? tz('settings.tokenPlaceholderConfigured') : tz('settings.tokenPlaceholderEmpty'),
                      value: tokenDraft, onChange: event => { setTokenDraft(event.target.value); setClearTokenArmed(false); }, disabled: settingsBusy,
                    }),
                    h('span', { className: 'dsn-field-help' }, tz('settings.tokenHelp')),
                  ),
                ),
                h('div', { className: 'dsn-sync-direction' },
                  h('strong', null, icon('refresh', 14), tz('settings.directionTitle')),
                  h('p', null, tz('settings.directionHelp')),
                ),
                h('div', { className: 'dsn-tunnel-settings', role: 'group', 'aria-labelledby': 'dsn-tunnel-settings-title' },
                  h('div', { className: 'dsn-tunnel-title', id: 'dsn-tunnel-settings-title' }, icon('sliders', 14), tz('settings.tunnelTitle')),
                  h('label', { className: 'dsn-check-row' },
                    h('input', {
                      type: 'checkbox', checked: tunnelDraft.enabled,
                      onChange: event => setTunnelDraft(current => ({ ...current, enabled: event.target.checked })),
                      disabled: settingsBusy,
                    }),
                    h('span', null, tz('settings.tunnelEnable')),
                  ),
                  h('p', { className: 'dsn-field-help' }, tz('settings.tunnelHelp')),
                  tunnelDraft.enabled ? h('div', { className: 'dsn-tunnel-grid' },
                    h('label', { className: 'dsn-field dsn-tunnel-target' },
                      h('span', { className: 'dsn-field-label' }, tz('settings.sshTarget')),
                      h('input', {
                        className: 'dsn-input', type: 'text', autoComplete: 'off', spellCheck: false,
                        placeholder: tz('settings.sshTargetPlaceholder'), value: tunnelDraft.target, disabled: settingsBusy,
                        onChange: event => setTunnelDraft(current => ({ ...current, target: event.target.value })),
                      }),
                    ),
                    h('label', { className: 'dsn-field dsn-tunnel-port' },
                      h('span', { className: 'dsn-field-label' }, tz('settings.sshPort')),
                      h('input', {
                        className: 'dsn-input', type: 'number', min: 1, max: 65535, value: tunnelDraft.port, disabled: settingsBusy,
                        onChange: event => setTunnelDraft(current => ({ ...current, port: event.target.value })),
                      }),
                    ),
                    h('label', { className: 'dsn-field dsn-tunnel-identity' },
                      h('span', { className: 'dsn-field-label' }, tz('settings.sshIdentity')),
                      h('input', {
                        className: 'dsn-input', type: 'text', autoComplete: 'off', spellCheck: false,
                        placeholder: tz('settings.sshIdentityPlaceholder'), value: tunnelDraft.identityFile, disabled: settingsBusy,
                        onChange: event => setTunnelDraft(current => ({ ...current, identityFile: event.target.value })),
                      }),
                    ),
                    h('label', { className: 'dsn-field dsn-tunnel-port' },
                      h('span', { className: 'dsn-field-label' }, tz('settings.remotePort')),
                      h('input', {
                        className: 'dsn-input', type: 'number', min: 1, max: 65535, value: tunnelDraft.remotePort, disabled: settingsBusy,
                        onChange: event => setTunnelDraft(current => ({ ...current, remotePort: event.target.value })),
                      }),
                    ),
                  ) : null,
                ),
                settingsError ? h('p', { className: 'dsn-inline-error', role: 'alert' }, icon('alert', 15), h('span', null, settingsError)) : null,
                h('div', { className: 'dsn-settings-actions' },
                  h('span', { className: 'dsn-device-id' }, tz('settings.device', { id: state.deviceId.slice(0, 8) + '…' })),
                  h('div', { className: 'dsn-button-row' },
                    sync.tokenConfigured ? h('button', { type: 'button', className: 'dsn-btn dsn-btn-danger-quiet', disabled: settingsBusy, onClick: handleClearToken }, clearTokenArmed ? tz('actions.clearTokenConfirm') : tz('actions.clearToken')) : null,
                    h('button', { type: 'submit', className: 'dsn-btn dsn-btn-primary', disabled: settingsBusy },
                      settingsBusy ? h(Spinner) : icon('check', 16),
                      h('span', null, settingsBusy ? tz('actions.saving') : tz('actions.save')),
                    ),
                  ),
                ),
              ),
            ) : null,

            sync.configured && sync.lastSyncError ? h('div', { className: 'dsn-banner dsn-banner-error', role: 'alert' },
              h('div', { className: 'dsn-banner-main' }, icon('alert', 19),
                h('div', null,
                  h('strong', null, tz('syncBanner.title')),
                  h('span', null, errorText(sync.lastSyncError.code, tz)),
                ),
              ),
              h('button', { type: 'button', className: 'dsn-btn dsn-btn-secondary dsn-btn-small', onClick: handleManualSync, disabled: displaySyncing },
                icon('refresh', 14), tz('syncBanner.retry'),
              ),
            ) : null,

            sync.conflicts.length > 0 ? h('section', { className: 'dsn-card dsn-conflicts', 'aria-labelledby': 'dsn-conflict-title' },
              h('div', { className: 'dsn-conflict-intro' },
                h('span', { className: 'dsn-conflict-icon' }, icon('alert', 20)),
                h('div', null,
                  h('h2', { id: 'dsn-conflict-title' }, tz('conflict.title')),
                  h('p', null, tz('conflict.body')),
                ),
              ),
              h('div', { className: 'dsn-conflict-list' },
                sync.conflicts.map(conflict => {
                  const deletingLocally = conflict.action === 'delete';
                  return h('article', { className: 'dsn-conflict', key: conflict.taskId },
                    h('div', { className: 'dsn-conflict-compare' },
                      h('div', { className: 'dsn-conflict-side' },
                        h('span', { className: 'dsn-conflict-origin' }, deletingLocally ? tz('conflict.localDelete') : tz('conflict.localUpdate')),
                        h('strong', null, conflict.title),
                        h('span', { className: 'dsn-conflict-range' }, conflictDateRange(conflict, activeLocale, tz)),
                      ),
                      h('span', { className: 'dsn-conflict-arrow', 'aria-hidden': true }, icon('arrowRight', 18)),
                      h('div', { className: 'dsn-conflict-side' },
                        h('span', { className: 'dsn-conflict-origin' }, tz('conflict.serverLabel')),
                        conflict.serverTask
                          ? h(React.Fragment, null,
                              h('strong', null, conflict.serverTask.title),
                              h('span', { className: 'dsn-conflict-range' }, conflict.serverTask.deletedAt
                                ? tz('conflict.serverDeleted')
                                : conflictDateRange(conflict.serverTask, activeLocale, tz)),
                            )
                          : h('em', null, tz('conflict.serverMissing')),
                      ),
                    ),
                    h('div', { className: 'dsn-conflict-actions' },
                      h('button', {
                        type: 'button', className: 'dsn-btn dsn-btn-secondary dsn-btn-small',
                        disabled: conflictBusy !== null,
                        onClick: () => handleResolveConflict(conflict.taskId, 'local'),
                      }, conflictBusy === conflict.taskId + ':local' ? h(Spinner) : icon('check', 14),
                        deletingLocally ? tz('actions.confirmLocalDelete') : tz('actions.keepLocal')),
                      h('button', {
                        type: 'button', className: 'dsn-btn dsn-btn-quiet dsn-btn-small',
                        disabled: conflictBusy !== null,
                        onClick: () => handleResolveConflict(conflict.taskId, 'server'),
                      }, conflictBusy === conflict.taskId + ':server' ? h(Spinner) : null,
                        deletingLocally ? tz('actions.restoreServer') : tz('actions.useServer')),
                    ),
                  );
                }),
              ),
            ) : null,

            h('main', { className: 'dsn-layout' },
              h('section', { className: 'dsn-card dsn-calendar', 'aria-label': tz('calendar.title') },
                h('div', { className: 'dsn-calendar-head' },
                  h('div', { className: 'dsn-month-block' },
                    h('span', { className: 'dsn-eyebrow' }, tz('calendar.title')),
                    h('h2', { className: 'dsn-month-title' }, monthTitle),
                  ),
                  h('div', { className: 'dsn-calendar-tools' },
                    h('button', { type: 'button', className: 'dsn-btn dsn-btn-quiet dsn-btn-small dsn-today-btn', onClick: goToday }, tz('calendar.today')),
                    h('div', { className: 'dsn-month-buttons' },
                      h('button', { type: 'button', className: 'dsn-icon-btn dsn-month-btn', onClick: () => changeViewMonth(shiftMonth(viewMonth, -1)), 'aria-label': tz('calendar.prev'), title: tz('calendar.prev') }, icon('chevronLeft', 19)),
                      h('button', { type: 'button', className: 'dsn-icon-btn dsn-month-btn', onClick: () => changeViewMonth(shiftMonth(viewMonth, 1)), 'aria-label': tz('calendar.next'), title: tz('calendar.next') }, icon('chevronRight', 19)),
                    ),
                  ),
                ),
                h('div', { className: 'dsn-weekdays', 'aria-hidden': true }, weekdays.map((name, index) => h('span', { key: index }, name))),
                h('div', { className: 'dsn-weeks', role: 'group', 'aria-label': tz('calendar.monthAria', { month: monthTitle }) },
                  weeks.map((weekDays, weekIndex) => {
                    const layout = weekLayouts[weekIndex];
                    const selectedIndex = weekDays.indexOf(selectedDate);
                    return h('div', { className: 'dsn-week', key: weekDays[0], 'data-week-key': weekDays[0], 'data-target-height': String(layout.height), style: { height: layout.height + 'px' } },
                      weekDays.map((day, columnIndex) => {
                        const p = dateParts(day);
                        const dayCount = taskCountByDay.get(day) || 0;
                        const hiddenCount = layout.hiddenByDay[columnIndex] || 0;
                        const isSelected = day === selectedDate;
                        const isToday = day === today;
                        const outside = day.slice(0, 7) !== viewMonth.slice(0, 7);
                        const classes = ['dsn-cell', 'dsn-week-cell'];
                        if (outside) classes.push('is-outside');
                        if (isSelected) classes.push('is-selected');
                        if (isToday) classes.push('is-today');
                        return h('button', {
                          key: day, type: 'button', className: classes.join(' '),
                          style: { left: `${(columnIndex * 100) / 7}%`, width: `${100 / 7}%` },
                          onClick: () => selectDay(day),
                          'aria-pressed': isSelected,
                          'aria-label': tz('calendar.dayAria', { date: formatFullDate(day, activeLocale), count: dayCount }),
                        },
                          h('span', { className: 'dsn-cell-top' },
                            h('span', { className: 'dsn-day-number' }, p.day),
                            h('span', { className: 'dsn-cell-tags' },
                              isToday && hiddenCount === 0 ? h('span', { className: 'dsn-today-tag' }, tz('calendar.todayShort')) : null,
                              hiddenCount > 0 ? h('span', { className: 'dsn-cell-overflow' }, tz('calendar.more', { count: hiddenCount })) : null,
                            ),
                          ),
                        );
                      }),
                      h('div', { className: 'dsn-event-layer' },
                        layout.segments.map(segment => {
                          const leftInset = segment.continuesLeft ? 0 : 3;
                          const rightInset = segment.continuesRight ? 0 : 3;
                          const toneClass = taskColorClass(segment.task);
                          const classes = ['dsn-event-bar'];
                          if (toneClass) classes.push(toneClass);
                          if (segment.task.completedAt) classes.push('is-completed');
                          if (segment.continuesLeft) classes.push('is-continued-left');
                          if (segment.continuesRight) classes.push('is-continued-right');
                          if (segment.span === 1) classes.push('is-compact');
                          if (segment.folded) {
                            classes.push('is-folded', layout.expanded ? 'is-revealed' : 'is-masked');
                          }
                          const focusedOnSelectedDay = selectedIndex >= 0
                            && segment.startIndex <= selectedIndex && selectedIndex <= segment.endIndex;
                          if (focusedOnSelectedDay) classes.push('is-day-focused');
                          const focusCenter = focusedOnSelectedDay
                            ? (selectedIndex - segment.startIndex + 0.5) / segment.span
                            : 0.5;
                          // Keep the label centered on the selected day, but use the widest symmetric
                          // area inside the bar so longer titles remain readable instead of always
                          // being squeezed into one narrow day column.
                          const focusWidth = focusedOnSelectedDay
                            ? Math.min(1, 2 * Math.min(focusCenter, 1 - focusCenter))
                            : 1;
                          return h('div', {
                            key: segment.task.id + ':' + segment.startIndex + '-' + segment.endIndex,
                            className: classes.join(' '),
                            title: segment.task.title,
                            'data-event-key': weekDays[0] + '|' + segment.task.id,
                            'data-focus-side': focusedOnSelectedDay ? (focusCenter <= 0.5 ? 'start' : 'end') : undefined,
                            'aria-hidden': true,
                            style: {
                              left: `calc(${segment.startIndex} * (100% / 7) + ${leftInset}px)`,
                              width: `calc(${segment.span} * (100% / 7) - ${leftInset + rightInset}px)`,
                              top: `${WEEK_EVENT_TOP + segment.lane * WEEK_LANE_STEP}px`,
                              '--dsn-fold-order': String(Math.max(0, segment.lane - MAX_WEEK_LANES)),
                              ...(focusedOnSelectedDay ? {
                              '--dsn-focus-x': (((selectedIndex - segment.startIndex + 0.5) / segment.span) * 100).toFixed(3) + '%',
                                '--dsn-focus-width': (focusWidth * 100).toFixed(3) + '%',
                              } : {}),
                              ...(taskColorStyle(segment.task) || {}),
                            },
                            onClick: event => {
                              const layerRect = event.currentTarget.parentElement.getBoundingClientRect();
                              if (layerRect.width <= 0) return;
                              const relativeX = (event.clientX - layerRect.left) / layerRect.width;
                              const column = Math.max(0, Math.min(6, Math.floor(relativeX * 7)));
                              selectDay(weekDays[column]);
                            },
                          }, h('span', { className: 'dsn-event-label' },
                            h('span', { className: 'dsn-event-label-text' }, segment.task.title)));
                        }),
                      ),
                      selectedIndex >= 0 ? h('span', {
                        className: 'dsn-selection-frame', 'aria-hidden': true,
                        style: { left: `${(selectedIndex * 100) / 7}%`, width: `${100 / 7}%` },
                      }) : null,
                    );
                  }),
                ),
                h('div', { className: 'dsn-legend' },
                  h('span', { className: 'dsn-legend-item' }, h('span', { className: 'dsn-legend-today', 'aria-hidden': true }), tz('calendar.legendToday')),
                  h('span', { className: 'dsn-legend-item' }, h('span', { className: 'dsn-legend-event', 'aria-hidden': true }), tz('calendar.legendTask')),
                ),
              ),

              h('section', { className: 'dsn-card dsn-day', 'aria-labelledby': 'dsn-day-title' },
                h('div', { className: 'dsn-view-tabs', role: 'tablist', 'aria-label': tz('tabs.aria') },
                  h('button', {
                    type: 'button', role: 'tab', id: 'dsn-tab-day', className: 'dsn-view-tab',
                    'aria-selected': taskView === 'day', 'aria-controls': 'dsn-task-panel',
                    tabIndex: taskView === 'day' ? 0 : -1,
                    onClick: () => switchTaskView('day'), onKeyDown: handleTaskTabKeyDown,
                  }, icon('calendar', 15), h('span', { className: 'dsn-view-tab-label' }, tz('tabs.day')), h('span', { className: 'dsn-view-tab-count' }, String(dayTasks.length))),
                  h('button', {
                    type: 'button', role: 'tab', id: 'dsn-tab-all', className: 'dsn-view-tab',
                    'aria-selected': taskView === 'all', 'aria-controls': 'dsn-task-panel',
                    tabIndex: taskView === 'all' ? 0 : -1,
                    onClick: () => switchTaskView('all'), onKeyDown: handleTaskTabKeyDown,
                  }, icon('list', 15), h('span', { className: 'dsn-view-tab-label' }, tz('tabs.all')), h('span', { className: 'dsn-view-tab-count' }, String(tasks.length))),
                ),
                h('div', { className: 'dsn-day-head' },
                  h('div', { className: 'dsn-day-title-wrap' },
                    h('span', { className: 'dsn-eyebrow' }, tz(taskView === 'day' ? 'day.plans' : 'all.eyebrow')),
                    h('h2', { id: 'dsn-day-title' }, taskView === 'day' ? selectedFull : tz('all.title')),
                  ),
                  h('span', { className: 'dsn-count-pill' }, tz('day.count', { count: displayTasks.length })),
                ),
                (overdueCount > 0 || dueSoonCount > 0) ? h('div', { className: 'dsn-attention', role: 'status' },
                  overdueCount > 0 ? h('span', { className: 'dsn-attention-pill is-overdue' }, icon('alert', 12), tz('attention.overdue', { count: overdueCount })) : null,
                  dueSoonCount > 0 ? h('span', { className: 'dsn-attention-pill is-soon' }, icon('clock', 12), tz('attention.soon', { count: dueSoonCount })) : null,
                ) : null,

                h('div', { className: 'dsn-task-panel', key: taskView, id: 'dsn-task-panel', role: 'tabpanel', 'aria-labelledby': 'dsn-tab-' + taskView },
                taskView === 'day' ? h('form', { className: 'dsn-add', onSubmit: handleAdd, noValidate: true },
                  h('label', { className: 'dsn-sr-only', htmlFor: 'dsn-task-title' }, tz('form.titleAria')),
                  h('div', { className: 'dsn-title-input-wrap' },
                    h('span', { className: 'dsn-title-input-icon', 'aria-hidden': true }, icon('plus', 18)),
                    h('input', {
                      id: 'dsn-task-title', ref: titleRef, className: 'dsn-title-input', type: 'text',
                      placeholder: tz('form.placeholder'), value: form.title, maxLength: 200,
                      autoComplete: 'off', onChange: event => { setForm(current => ({ ...current, title: event.target.value })); if (formError) clearFormIssue(); },
                      'aria-invalid': formErrorField === 'title' ? 'true' : undefined,
                      'aria-describedby': formError && formErrorField === 'title' ? 'dsn-form-error' : undefined,
                    }),
                  ),
                  h('div', { className: 'dsn-add-row' },
                    h('div', { className: 'dsn-date-field' },
                      h('span', null, tz('form.start')),
                      h('div', { className: 'dsn-datetime-controls' },
                        h('input', {
                          className: 'dsn-date-input dsn-control-grow', type: 'date', value: form.startDate, required: true,
                          'aria-label': tz('form.start'),
                          'aria-invalid': formErrorField === 'dates' ? 'true' : undefined,
                          'aria-describedby': formError && formErrorField === 'dates' ? 'dsn-form-error' : undefined,
                          onChange: event => {
                            const value = event.target.value;
                            setForm(current => ({
                              ...current, startDate: value,
                              endDate: current.endDate && value && current.endDate < value ? value : current.endDate,
                            }));
                            if (formError) clearFormIssue();
                          },
                        }),
                        form.allDay ? null : h('input', {
                          className: 'dsn-date-input dsn-time-input', type: 'time', step: 60, value: form.startTime, required: true,
                          'aria-label': tz('form.startTime'),
                          'aria-invalid': formErrorField === 'times' ? 'true' : undefined,
                          'aria-describedby': formError && formErrorField === 'times' ? 'dsn-form-error' : undefined,
                          onChange: event => { setForm(current => ({ ...current, startTime: event.target.value })); if (formError) clearFormIssue(); },
                        }),
                      ),
                    ),
                    h('span', { className: 'dsn-date-separator', 'aria-hidden': true }, icon('arrowRight', 15)),
                    h('div', { className: 'dsn-date-field' },
                      h('span', null, tz('form.end')),
                      h('div', { className: 'dsn-datetime-controls' },
                        h('input', {
                          className: 'dsn-date-input dsn-control-grow', type: 'date', value: form.endDate, required: true,
                          min: form.startDate || undefined,
                          'aria-label': tz('form.end'),
                          'aria-invalid': formErrorField === 'dates' ? 'true' : undefined,
                          'aria-describedby': formError && formErrorField === 'dates' ? 'dsn-form-error' : undefined,
                          onChange: event => { setForm(current => ({ ...current, endDate: event.target.value })); if (formError) clearFormIssue(); },
                        }),
                        form.allDay ? null : h('input', {
                          className: 'dsn-date-input dsn-time-input', type: 'time', step: 60, value: form.endTime, required: true,
                          'aria-label': tz('form.endTime'),
                          'aria-invalid': formErrorField === 'times' ? 'true' : undefined,
                          'aria-describedby': formError && formErrorField === 'times' ? 'dsn-form-error' : undefined,
                          onChange: event => { setForm(current => ({ ...current, endTime: event.target.value })); if (formError) clearFormIssue(); },
                        }),
                      ),
                    ),
                  ),
                  h('div', { className: 'dsn-quick-times', role: 'group', 'aria-label': tz('quick.label') },
                    h('span', { className: 'dsn-quick-label' }, tz('quick.label')),
                    ['now', 'plus1', 'plus2', 'todayEnd'].map(preset => h('button', {
                      key: preset, type: 'button', className: 'dsn-quick-btn', disabled: submitting,
                      onClick: () => {
                        setForm(current => applyQuickTimePreset(current, preset));
                        if (formErrorField === 'times' && formError) clearFormIssue();
                      },
                    }, tz('quick.' + preset))),
                  ),
                  h('div', { className: 'dsn-add-options' },
                    h('label', { className: 'dsn-check-row dsn-allday-check' },
                      h('input', {
                        type: 'checkbox', checked: form.allDay, disabled: submitting,
                        onChange: event => { setForm(current => ({ ...current, allDay: event.target.checked })); if (formErrorField === 'times' && formError) clearFormIssue(); },
                      }),
                      h('span', null, tz('form.allDay')),
                    ),
                    h('button', { type: 'submit', className: 'dsn-btn dsn-btn-primary dsn-add-submit', disabled: submitting },
                      submitting ? h(Spinner) : icon('plus', 16),
                      h('span', null, submitting ? tz('form.adding') : tz('form.add')),
                    ),
                  ),
                  formError ? h('p', { id: 'dsn-form-error', className: 'dsn-inline-error', role: 'alert' }, icon('alert', 15), h('span', null, formError)) : null,
                ) : h('div', { className: 'dsn-all-toolbar' },
                  h('span', { className: 'dsn-all-hint' }, icon('list', 14), h('span', null, tz('all.sortLabel'))),
                  h('div', { className: 'dsn-sort-switch', role: 'group', 'aria-label': tz('sort.aria') },
                    h('button', {
                      type: 'button', className: 'dsn-sort-btn', 'aria-pressed': allSort === 'smart',
                      onClick: () => setAllSort('smart'),
                    }, tz('sort.smart')),
                    h('button', {
                      type: 'button', className: 'dsn-sort-btn', 'aria-pressed': allSort === 'start',
                      onClick: () => setAllSort('start'),
                    }, tz('sort.start')),
                    h('button', {
                      type: 'button', className: 'dsn-sort-btn', 'aria-pressed': allSort === 'end',
                      onClick: () => setAllSort('end'),
                    }, tz('sort.end')),
                  ),
                ),

                displayTasks.length === 0
                  ? h('div', { className: 'dsn-empty' },
                      h(EmptyArtwork),
                      h('h3', null, tz(taskView === 'day' ? 'day.emptyTitle' : 'all.emptyTitle')),
                      h('p', null, tz(taskView === 'day' ? 'day.emptyBody' : 'all.emptyBody')),
                    )
                  : h('ul', { className: 'dsn-task-list' + (completedCount > 0 ? ' has-completed-toggle' : ''), key: taskView + '-' + allSort },
                      visibleTasks.map(task => {
                        const open = colorPickerTaskId === task.id;
                        const editing = editingTaskId === task.id;
                        const urgency = taskUrgency(task, nowMs);
                        const toneClass = taskColorClass(task);
                        const selectedColor = task.color ?? null;
                        const customSelected = isCustomColor(selectedColor);
                        const previewHex = hslToHex(customHsl.h, customHsl.s, customHsl.l);
                        const hueRadians = customHsl.h * Math.PI / 180;
                        return h('li', {
                          key: task.id,
                          className: 'dsn-task is-' + urgency + (toneClass ? ' ' + toneClass : '') + (task.hasConflict ? ' has-conflict' : '') + (open ? ' has-color-menu' : ''),
                          style: taskColorStyle(task),
                        },
                          h('div', { className: 'dsn-task-main' },
                            h('div', { className: 'dsn-color-area' },
                            h('button', {
                              type: 'button', className: 'dsn-color-trigger', 'data-task-id': task.id,
                              'aria-label': tz('task.changeColor', { title: task.title }),
                              'aria-expanded': open, title: tz('task.changeColor', { title: task.title }),
                              disabled: task.hasConflict,
                              onClick: () => {
                                if (open) closeColorPicker(task.id);
                                else {
                                  if (customSelected) {
                                    const hsl = hexToHsl(task.color);
                                    if (hsl) setCustomHsl(hsl);
                                  }
                                  setColorPickerTaskId(task.id);
                                }
                              },
                            }, h('span', { className: 'dsn-color-swatch', 'aria-hidden': true })),
                            open ? h('div', { className: 'dsn-color-popover', role: 'group', 'aria-label': tz('color.pick') },
                              h('span', { className: 'dsn-color-popover-title' }, tz('color.pick')),
                              h('div', { className: 'dsn-color-options' },
                                h('button', {
                                  type: 'button', className: 'dsn-color-auto' + (selectedColor === null ? ' is-selected' : ''),
                                  'aria-pressed': selectedColor === null, disabled: colorBusy,
                                  title: tz('color.auto'), onClick: () => handleSetTaskColor(task.id, null),
                                }, h('span', { className: 'dsn-color-auto-mark', 'aria-hidden': true }), h('span', null, tz('color.auto'))),
                                AUTO_PALETTE.map((hex, index) => {
                                  const selectedPreset = isCustomColor(selectedColor) && selectedColor.toLowerCase() === hex;
                                  return h('button', {
                                    key: index, type: 'button',
                                    className: 'dsn-color-option dsn-auto-' + index + (selectedPreset ? ' is-selected' : ''),
                                    'aria-label': tz('color.tone', { n: index + 1 }), 'aria-pressed': selectedPreset,
                                    title: tz('color.tone', { n: index + 1 }) + ' · ' + hex.toUpperCase(), disabled: colorBusy,
                                    onClick: () => handleSetTaskColor(task.id, hex),
                                  }, h('span', { className: 'dsn-color-dot', 'aria-hidden': true }), selectedPreset ? icon('check', 11, 2.4) : null);
                                }),
                              ),
                              h('div', { className: 'dsn-color-divider', 'aria-hidden': true }),
                              h('div', { className: 'dsn-color-custom' + (customSelected ? ' is-active' : '') },
                                h('span', { className: 'dsn-color-popover-title' }, tz('color.customTitle')),
                                h('div', { className: 'dsn-color-custom-body' },
                                  h('div', {
                                    className: 'dsn-hue-ring', role: 'slider', tabIndex: 0,
                                    'aria-label': tz('color.hue'), 'aria-valuemin': 0, 'aria-valuemax': 359,
                                    'aria-valuenow': Math.round(customHsl.h), 'aria-orientation': 'horizontal',
                                    onPointerDown: handleHuePointerDown, onPointerMove: handleHuePointerMove,
                                    onPointerUp: handleHuePointerEnd, onPointerCancel: handleHuePointerEnd,
                                    onKeyDown: handleHueKeyDown,
                                  },
                                    h('span', { className: 'dsn-hue-hole', 'aria-hidden': true }),
                                    h('span', {
                                      className: 'dsn-hue-thumb', 'aria-hidden': true,
                                      style: {
                                        left: `${50 + 42.5 * Math.sin(hueRadians)}%`,
                                        top: `${50 - 42.5 * Math.cos(hueRadians)}%`,
                                        background: previewHex,
                                      },
                                    }),
                                  ),
                                  h('div', { className: 'dsn-color-custom-fields' },
                                    h('div', { className: 'dsn-color-preview-row' },
                                      h('span', { className: 'dsn-color-preview', 'aria-hidden': true, style: { background: previewHex } }),
                                      h('code', { className: 'dsn-color-hex' }, previewHex.toUpperCase()),
                                    ),
                                    h('label', { className: 'dsn-range-field' },
                                      h('span', { className: 'dsn-range-label' }, h('span', null, tz('color.saturation')), h('b', null, Math.round(customHsl.s) + '%')),
                                      h('input', {
                                        className: 'dsn-range', type: 'range', min: 0, max: 100, step: 1, value: customHsl.s,
                                        'aria-label': tz('color.saturation'), style: { '--dsn-preview': previewHex },
                                        onChange: event => setCustomHsl(current => ({ ...current, s: Number(event.target.value) })),
                                      }),
                                    ),
                                    h('label', { className: 'dsn-range-field' },
                                      h('span', { className: 'dsn-range-label' }, h('span', null, tz('color.lightness')), h('b', null, Math.round(customHsl.l) + '%')),
                                      h('input', {
                                        className: 'dsn-range', type: 'range', min: 0, max: 100, step: 1, value: customHsl.l,
                                        'aria-label': tz('color.lightness'), style: { '--dsn-preview': previewHex },
                                        onChange: event => setCustomHsl(current => ({ ...current, l: Number(event.target.value) })),
                                      }),
                                    ),
                                    h('button', {
                                      type: 'button', className: 'dsn-btn dsn-btn-primary dsn-color-apply', disabled: colorBusy,
                                      onClick: () => handleSetTaskColor(task.id, previewHex),
                                    }, colorBusy ? h(Spinner) : icon('check', 13), tz('color.apply')),
                                  ),
                                ),
                              ),
                              ) : null,
                            ),
                            h('button', {
                              type: 'button', className: 'dsn-task-check' + (task.completedAt ? ' is-done' : ''),
                              'aria-pressed': Boolean(task.completedAt), 'aria-label': tz(task.completedAt ? 'task.reopen' : 'task.complete', { title: task.title }),
                              title: task.hasConflict ? tz('task.completeBlocked') : tz(task.completedAt ? 'task.reopen' : 'task.complete', { title: task.title }),
                              disabled: task.hasConflict || completionBusyId === task.id,
                              onClick: () => handleToggleCompletion(task),
                            }, completionBusyId === task.id ? h(Spinner) : (task.completedAt ? icon('check', 14, 2.4) : null)),
                            h('button', {
                              type: 'button', className: 'dsn-task-select', 'data-task-id': task.id,
                              'aria-expanded': editing, 'aria-label': tz('task.editAria', { title: task.title }),
                              title: tz('task.editAria', { title: task.title }),
                              disabled: editSaving,
                              onClick: () => {
                                if (editing) closeEdit(task.id);
                                else beginEdit(task);
                              },
                            },
                              h('span', { className: 'dsn-task-copy' },
                                h('span', { className: 'dsn-task-title' }, task.title),
                                h('span', { className: 'dsn-task-meta' },
                                  icon('calendar', 14),
                                  formatTaskRange(task, activeLocale, tz),
                                  task.hasConflict ? h('span', { className: 'dsn-task-warning' }, icon('alert', 12), tz('task.conflictBadge')) : null,
                                  editing ? null : h('span', { className: 'dsn-task-edit-hint' }, icon('pencil', 12), tz('task.editHint')),
                                ),
                                h(TaskTiming, { task, nowMs, activeLocale, t: tz }),
                              ),
                            ),
                            h('button', {
                              type: 'button', className: 'dsn-icon-btn dsn-task-delete',
                              'aria-label': tz('task.delete', { title: task.title }),
                              title: task.hasConflict ? tz('task.deleteBlocked') : tz('task.delete', { title: task.title }),
                              disabled: task.hasConflict,
                              onClick: event => { deleteTriggerRef.current = event.currentTarget; setDeleteError(null); setPendingDelete(task); },
                            }, icon('trash', 17)),
                          ),
                          editing ? h('form', { className: 'dsn-task-editor', onSubmit: event => handleSaveTaskEdit(event, task.id), noValidate: true },
                            h('label', { className: 'dsn-edit-field' },
                              h('span', { className: 'dsn-edit-label' }, tz('edit.title')),
                              h('input', {
                                className: 'dsn-input dsn-edit-input', type: 'text', value: editDraft.title, maxLength: 200,
                                autoComplete: 'off', autoFocus: true, disabled: editSaving,
                                onChange: event => { setEditDraft(current => ({ ...current, title: event.target.value })); if (editError) setEditError(null); },
                              }),
                            ),
                            h('div', { className: 'dsn-edit-dates' },
                              h('div', { className: 'dsn-edit-field' },
                                h('span', { className: 'dsn-edit-label' }, tz('form.start')),
                                h('div', { className: 'dsn-datetime-controls' },
                                  h('input', {
                                    className: 'dsn-date-input dsn-control-grow', type: 'date', value: editDraft.startDate, disabled: editSaving,
                                    'aria-label': tz('form.start'),
                                    onChange: event => {
                                      const value = event.target.value;
                                      setEditDraft(current => ({
                                        ...current, startDate: value,
                                        endDate: current.endDate && value && current.endDate < value ? value : current.endDate,
                                      }));
                                      if (editError) setEditError(null);
                                    },
                                  }),
                                  editDraft.allDay ? null : h('input', {
                                    className: 'dsn-date-input dsn-time-input', type: 'time', step: 60, value: editDraft.startTime, disabled: editSaving,
                                    'aria-label': tz('form.startTime'),
                                    onChange: event => { setEditDraft(current => ({ ...current, startTime: event.target.value })); if (editError) setEditError(null); },
                                  }),
                                ),
                              ),
                              h('span', { className: 'dsn-date-separator', 'aria-hidden': true }, icon('arrowRight', 15)),
                              h('div', { className: 'dsn-edit-field' },
                                h('span', { className: 'dsn-edit-label' }, tz('form.end')),
                                h('div', { className: 'dsn-datetime-controls' },
                                  h('input', {
                                    className: 'dsn-date-input dsn-control-grow', type: 'date', value: editDraft.endDate, min: editDraft.startDate || undefined, disabled: editSaving,
                                    'aria-label': tz('form.end'),
                                    onChange: event => { setEditDraft(current => ({ ...current, endDate: event.target.value })); if (editError) setEditError(null); },
                                  }),
                                  editDraft.allDay ? null : h('input', {
                                    className: 'dsn-date-input dsn-time-input', type: 'time', step: 60, value: editDraft.endTime, disabled: editSaving,
                                    'aria-label': tz('form.endTime'),
                                    onChange: event => { setEditDraft(current => ({ ...current, endTime: event.target.value })); if (editError) setEditError(null); },
                                  }),
                                ),
                              ),
                            ),
                            h('div', { className: 'dsn-quick-times', role: 'group', 'aria-label': tz('quick.label') },
                              h('span', { className: 'dsn-quick-label' }, tz('quick.label')),
                              ['now', 'plus1', 'plus2', 'todayEnd'].map(preset => h('button', {
                                key: preset, type: 'button', className: 'dsn-quick-btn', disabled: editSaving,
                                onClick: () => {
                                  setEditDraft(current => applyQuickTimePreset(current, preset));
                                  if (editError) setEditError(null);
                                },
                              }, tz('quick.' + preset))),
                            ),
                            h('label', { className: 'dsn-check-row dsn-edit-allday' },
                              h('input', {
                                type: 'checkbox', checked: editDraft.allDay, disabled: editSaving,
                                onChange: event => { setEditDraft(current => ({ ...current, allDay: event.target.checked })); if (editError) setEditError(null); },
                              }),
                              h('span', null, tz('form.allDay')),
                            ),
                            editError ? h('p', { className: 'dsn-inline-error', role: 'alert' }, icon('alert', 15), h('span', null, editError)) : null,
                            h('div', { className: 'dsn-edit-actions' },
                              h('button', { type: 'button', className: 'dsn-btn dsn-btn-secondary dsn-btn-small', disabled: editSaving, onClick: () => closeEdit(task.id) }, tz('actions.cancel')),
                              h('button', { type: 'submit', className: 'dsn-btn dsn-btn-primary dsn-btn-small', disabled: editSaving },
                                editSaving ? h(Spinner) : icon('check', 13),
                                h('span', null, editSaving ? tz('edit.saving') : tz('edit.save')),
                              ),
                            ),
                          ) : null,
                        );
                      }),
                      completedCount > 0 ? h('li', { key: 'completed-toggle', className: 'dsn-completed-row' },
                        h('button', {
                          type: 'button', className: 'dsn-completed-toggle', 'aria-expanded': showCompleted,
                          onClick: () => setShowCompleted(current => !current),
                        }, icon('chevronRight', 15), h('span', null, tz(showCompleted ? 'completed.shown' : 'completed.hidden', { count: completedCount }))),
                      ) : null,
                    ),
                ),
              ),
            ),

            h('footer', { className: 'dsn-footer' },
              h('span', { className: 'dsn-footer-dot', 'aria-hidden': true }),
              tz('app.footer'),
            ),
          ),
        ),

        pendingDelete ? h('div', { className: 'dsn-overlay', onMouseDown: event => { if (event.target === event.currentTarget) closeDeleteDialog(); } },
          h('div', { className: 'dsn-dialog', ref: dialogRef, role: 'alertdialog', 'aria-modal': true, 'aria-labelledby': 'dsn-delete-title', 'aria-describedby': 'dsn-delete-body' },
            h('div', { className: 'dsn-dialog-icon' }, icon('trash', 22)),
            h('h2', { id: 'dsn-delete-title' }, tz('modal.deleteTitle')),
            h('p', { id: 'dsn-delete-body' }, tz(sync.configured ? 'modal.deleteBody' : 'modal.deleteBodyLocal', { title: pendingDelete.title })),
            deleteError ? h('p', { className: 'dsn-inline-error', role: 'alert' }, icon('alert', 15), h('span', null, deleteError)) : null,
            h('div', { className: 'dsn-dialog-actions' },
              h('button', { type: 'button', className: 'dsn-btn dsn-btn-secondary', autoFocus: true, disabled: deleting, onClick: closeDeleteDialog }, tz('actions.cancel')),
              h('button', { type: 'button', className: 'dsn-btn dsn-btn-danger', disabled: deleting, onClick: handleConfirmDelete },
                deleting ? h(Spinner) : icon('trash', 15),
                h('span', null, deleting ? tz('modal.deleting') : tz('modal.deleteConfirm')),
              ),
            ),
          ),
        ) : null,

        toast ? h('div', { className: 'dsn-toast dsn-toast-' + toast.kind, role: 'status', 'aria-live': 'polite', key: toast.id },
          h('span', { className: 'dsn-toast-dot', 'aria-hidden': true }),
          h('span', null, toast.text),
        ) : null,
      );
    }

    const CSS = `
.dsn-page {
  position: relative;
  width: 100%;
  height: 100%;
  min-width: 0;
  min-height: 0;
  overflow: hidden;
  color: var(--dsw-alias-label-primary);
  background: var(--dsw-alias-bg-base);
  font-family: inherit;
  font-size: 14px;
  line-height: 1.6;
  -webkit-font-smoothing: antialiased;
}
.dsn-page *, .dsn-page *::before, .dsn-page *::after { box-sizing: border-box; }
.dsn-page button, .dsn-page input { font: inherit; }
.dsn-page button:focus-visible, .dsn-page input:focus-visible {
  outline: 2px solid var(--dsw-alias-brand-primary);
  outline-offset: 2px;
}
.dsn-scroll { width: 100%; height: 100%; overflow: auto; }
.dsn-shell {
  width: 100%;
  max-width: 1160px;
  margin: 0 auto;
  padding: 0 clamp(20px, 4vw, 44px) 44px;
}
.dsn-header {
  display: flex;
  align-items: flex-end;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 18px 24px;
  padding-top: 28px;
  margin-bottom: 22px;
}
html[data-platform='darwin'] .dsn-header { padding-top: calc(28px + var(--dsh-frame-top-clearance, 0px)); }
.dsn-identity { display: flex; align-items: center; gap: 14px; min-width: 0; }
.dsn-mark {
  display: grid;
  place-items: center;
  flex: none;
  width: 48px;
  height: 48px;
  border-radius: 15px;
  color: var(--dsw-alias-brand-primary);
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 12%, var(--dsw-alias-bg-layer-1));
  border: 1px solid color-mix(in srgb, var(--dsw-alias-brand-primary) 24%, var(--dsw-alias-border-l1));
}
.dsn-heading-copy { min-width: 0; }
.dsn-heading-copy h1 { margin: 0; font-size: 22px; line-height: 30px; font-weight: 600; letter-spacing: .01em; }
.dsn-heading-copy p { margin: 2px 0 0; font-size: 13px; line-height: 20px; color: var(--dsw-alias-label-secondary); }
.dsn-header-side { display: flex; flex-direction: column; align-items: flex-end; gap: 10px; }
.dsn-status {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  min-height: 24px;
  padding: 2px 10px;
  border-radius: 999px;
  border: 1px solid var(--dsw-alias-border-l1);
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-secondary);
  font-size: 12px;
  line-height: 18px;
  white-space: nowrap;
}
.dsn-status-dot { width: 7px; height: 7px; flex: none; border-radius: 50%; background: var(--dsw-alias-state-idle-primary); box-shadow: 0 0 0 3px color-mix(in srgb, var(--dsw-alias-state-idle-primary) 18%, transparent); }
.dsn-status-success { color: var(--dsw-alias-label-primary); border-color: color-mix(in srgb, var(--dsw-alias-state-success-primary) 34%, var(--dsw-alias-border-l1)); }
.dsn-status-success .dsn-status-dot { background: var(--dsw-alias-state-success-primary); box-shadow: 0 0 0 3px color-mix(in srgb, var(--dsw-alias-state-success-primary) 18%, transparent); }
.dsn-status-warn { color: var(--dsw-alias-label-primary); border-color: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 38%, var(--dsw-alias-border-l1)); }
.dsn-status-warn .dsn-status-dot { background: var(--dsw-alias-state-warn-primary); box-shadow: 0 0 0 3px color-mix(in srgb, var(--dsw-alias-state-warn-primary) 18%, transparent); }
.dsn-status-error { color: var(--dsw-alias-state-error-primary); border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary) 38%, var(--dsw-alias-border-l1)); }
.dsn-status-error .dsn-status-dot { background: var(--dsw-alias-state-error-primary); box-shadow: 0 0 0 3px color-mix(in srgb, var(--dsw-alias-state-error-primary) 18%, transparent); }
.dsn-status-syncing .dsn-spinner { width: 11px; height: 11px; border-width: 1.6px; }
.dsn-status-time { color: var(--dsw-alias-label-secondary); font-variant-numeric: tabular-nums; }
.dsn-header-actions { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; justify-content: flex-end; }
.dsn-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 34px;
  padding: 0 12px;
  border-radius: 9px;
  border: 1px solid transparent;
  font-size: 13px;
  line-height: 20px;
  font-weight: 500;
  white-space: nowrap;
  cursor: pointer;
  transition: background-color .15s ease, border-color .15s ease, opacity .15s ease, transform .15s ease;
}
.dsn-btn:hover:not(:disabled) { transform: translateY(-1px); }
.dsn-btn:active:not(:disabled) { transform: translateY(0); }
.dsn-btn:disabled { opacity: .5; cursor: not-allowed; }
.dsn-btn-small { min-height: 30px; padding: 0 10px; font-size: 12px; border-radius: 8px; }
.dsn-btn-primary { color: var(--dsw-alias-bg-base); background: var(--dsw-alias-label-primary); border-color: var(--dsw-alias-label-primary); }
.dsn-btn-primary:hover:not(:disabled) { opacity: .9; }
.dsn-btn-secondary { color: var(--dsw-alias-label-primary); background: var(--dsw-alias-bg-layer-1); border-color: var(--dsw-alias-border-l1); }
.dsn-btn-secondary:hover:not(:disabled) { background: var(--dsw-alias-bg-layer-2); border-color: var(--dsw-alias-border-l2); }
.dsn-btn-quiet { color: var(--dsw-alias-label-secondary); background: transparent; border-color: transparent; }
.dsn-btn-quiet:hover:not(:disabled) { color: var(--dsw-alias-label-primary); background: var(--dsw-alias-bg-layer-2); }
.dsn-btn-danger { color: var(--dsw-alias-bg-base); background: var(--dsw-alias-state-error-primary); border-color: var(--dsw-alias-state-error-primary); }
.dsn-btn-danger:hover:not(:disabled) { opacity: .9; }
.dsn-btn-danger-quiet { color: var(--dsw-alias-state-error-primary); background: transparent; border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary) 34%, var(--dsw-alias-border-l1)); }
.dsn-btn-danger-quiet:hover:not(:disabled) { background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 10%, transparent); }
.dsn-icon-btn {
  display: inline-grid;
  place-items: center;
  flex: none;
  width: 32px;
  height: 32px;
  padding: 0;
  border-radius: 9px;
  border: 1px solid transparent;
  background: transparent;
  color: var(--dsw-alias-label-secondary);
  cursor: pointer;
  transition: background-color .15s ease, color .15s ease, border-color .15s ease;
}
.dsn-icon-btn:hover:not(:disabled) { color: var(--dsw-alias-label-primary); background: var(--dsw-alias-bg-layer-2); }
.dsn-icon-btn:disabled { opacity: .38; cursor: not-allowed; }
.dsn-spinner {
  display: inline-block;
  width: 15px;
  height: 15px;
  flex: none;
  border-radius: 50%;
  border: 2px solid color-mix(in srgb, currentColor 24%, transparent);
  border-top-color: currentColor;
  animation: dsn-spin .8s linear infinite;
}
@keyframes dsn-spin { to { transform: rotate(360deg); } }
@media (prefers-reduced-motion: reduce) {
  .dsn-spinner { animation-duration: 1.8s; }
  .dsn-btn { transition: none; }
}
.dsn-card {
  min-width: 0;
  border-radius: 20px;
  border: 1px solid var(--dsw-alias-border-l1);
  background: var(--dsw-alias-bg-layer-1);
  box-shadow: 0 1px 2px color-mix(in srgb, var(--dsw-alias-label-primary) 5%, transparent), 0 10px 28px -22px color-mix(in srgb, var(--dsw-alias-label-primary) 28%, transparent);
}
.dsn-layout {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 360px), 1fr));
  align-items: start;
  gap: 20px;
}
.dsn-calendar { padding: 22px 22px 18px; }
.dsn-calendar-head { display: flex; align-items: center; justify-content: space-between; gap: 14px; margin-bottom: 18px; }
.dsn-month-block { min-width: 0; }
.dsn-eyebrow { display: block; margin-bottom: 3px; font-size: 11px; line-height: 16px; font-weight: 600; letter-spacing: .1em; text-transform: uppercase; color: var(--dsw-alias-label-secondary); }
.dsn-month-title { margin: 0; font-size: 20px; line-height: 28px; font-weight: 600; letter-spacing: -.01em; }
.dsn-calendar-tools { display: flex; align-items: center; gap: 6px; flex: none; }
.dsn-today-btn { border-color: var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-base); }
.dsn-month-buttons { display: inline-flex; align-items: center; gap: 2px; padding: 2px; border-radius: 11px; background: var(--dsw-alias-bg-layer-2); }
.dsn-month-btn { width: 30px; height: 30px; border-radius: 8px; }
.dsn-weekdays { display: grid; grid-template-columns: repeat(7, minmax(0, 1fr)); gap: 5px; margin-bottom: 6px; }
.dsn-weekdays span { padding: 3px 0 5px; text-align: center; font-size: 11px; line-height: 16px; font-weight: 600; letter-spacing: .02em; color: var(--dsw-alias-label-secondary); }
.dsn-tone-0 { --dsn-tone: var(--dsw-alias-state-warn-primary); }
.dsn-tone-1 { --dsn-tone: var(--dsw-alias-state-success-primary); }
.dsn-tone-2 { --dsn-tone: var(--dsw-alias-brand-primary); }
.dsn-tone-3 { --dsn-tone: var(--dsw-alias-state-error-primary); }
.dsn-auto-0 { --dsn-tone: #4f7df3; }
.dsn-auto-1 { --dsn-tone: #8b5cf6; }
.dsn-auto-2 { --dsn-tone: #ec4899; }
.dsn-auto-3 { --dsn-tone: #f59e0b; }
.dsn-auto-4 { --dsn-tone: #10b981; }
.dsn-auto-5 { --dsn-tone: #06b6d4; }
.dsn-auto-6 { --dsn-tone: #ef4444; }
.dsn-auto-7 { --dsn-tone: #84cc16; }
.dsn-weeks { display: flex; flex-direction: column; gap: 5px; }
.dsn-week { position: relative; isolation: isolate; width: 100%; min-height: 76px; transition: height 190ms cubic-bezier(.2, .8, .2, 1); }
.dsn-event-layer { position: absolute; inset: 0; overflow: hidden; pointer-events: none; }
.dsn-page.is-month-motion .dsn-event-layer { overflow: visible; }
.dsn-page.is-month-motion .dsn-week { isolation: auto; }
.dsn-cell {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 5px;
  min-width: 0;
  padding: 7px 7px 6px;
  border-radius: 12px;
  border: 1px solid transparent;
  background: transparent;
  color: var(--dsw-alias-label-primary);
  text-align: left;
  cursor: pointer;
  transition: background-color .14s ease, border-color .14s ease, box-shadow .14s ease;
}
.dsn-cell.dsn-week-cell { position: absolute; z-index: 0; top: 0; bottom: 0; margin: 0; min-height: 0; padding: 4px 6px 3px; }
.dsn-cell.dsn-week-cell:focus-visible { outline: none; }
.dsn-week-cell .dsn-cell-top { min-height: 22px; }
.dsn-week-cell .dsn-day-number { width: 22px; height: 22px; font-size: 11.5px; }
.dsn-cell:hover { background: var(--dsw-alias-bg-layer-2); }
.dsn-cell.is-outside { opacity: .48; }
.dsn-cell.is-outside:hover, .dsn-cell.is-outside.is-selected { opacity: .8; }
.dsn-cell.is-selected {
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 9%, var(--dsw-alias-bg-layer-1));
  border-color: transparent;
  box-shadow: none;
}
.dsn-selection-frame {
  position: absolute;
  z-index: 2;
  top: 0;
  bottom: 0;
  box-sizing: border-box;
  border-radius: 12px;
  border: 1.5px solid var(--dsw-alias-brand-primary);
  box-shadow: 0 0 0 2px color-mix(in srgb, var(--dsw-alias-brand-primary) 14%, transparent);
  pointer-events: none;
  animation: dsn-select-in 170ms ease-out both;
  transition: left 180ms cubic-bezier(.2, .8, .2, 1);
}
@keyframes dsn-select-in {
  from { opacity: 0; transform: scale(.985); }
  to { opacity: 1; transform: none; }
}
.dsn-cell-top { display: flex; align-items: center; justify-content: space-between; gap: 2px; min-height: 24px; }
.dsn-day-number {
  display: inline-grid;
  place-items: center;
  width: 25px;
  height: 25px;
  border-radius: 50%;
  font-size: 12px;
  line-height: 1;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  color: var(--dsw-alias-label-primary);
  transition: background-color 160ms ease, color 160ms ease, box-shadow 160ms ease;
}
.dsn-cell.is-today .dsn-day-number { color: var(--dsw-alias-bg-base); background: var(--dsw-alias-brand-primary); }
.dsn-cell.is-selected:not(.is-today) .dsn-day-number {
  background: color-mix(in srgb, var(--dsw-alias-brand-primary) 14%, transparent);
  box-shadow: inset 0 0 0 1px color-mix(in srgb, var(--dsw-alias-brand-primary) 32%, transparent);
}
.dsn-today-tag { margin-right: 1px; font-size: 9px; line-height: 14px; font-weight: 600; letter-spacing: .02em; color: var(--dsw-alias-brand-primary); white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.dsn-cell-tags { display: inline-flex; align-items: center; gap: 2px; margin-left: auto; min-width: 0; }
.dsn-cell-overflow { flex: none; padding: 0 3px; border-radius: 999px; background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-secondary); font-size: 8.5px; line-height: 14px; font-weight: 600; font-variant-numeric: tabular-nums; }
.dsn-event-bar {
  position: absolute;
  z-index: 3;
  display: flex;
  align-items: center;
  justify-content: center;
  height: 14px;
  min-width: 0;
  padding: 0 7px;
  border-radius: 999px;
  border: 1px solid color-mix(in srgb, var(--dsn-tone) 42%, transparent);
  background-color: color-mix(in srgb, var(--dsn-tone) 17%, var(--dsw-alias-bg-layer-1));
  /* Tonal ink: keep the task hue while anchoring lightness to the theme's primary text. */
  color: color-mix(in srgb, var(--dsn-tone) 44%, var(--dsw-alias-label-primary));
  font-size: 10.5px;
  line-height: 14px;
  font-weight: 600;
  letter-spacing: .012em;
  white-space: nowrap;
  overflow: hidden;
  pointer-events: auto;
  cursor: pointer;
  box-shadow: inset 0 1px 0 color-mix(in srgb, var(--dsw-alias-label-primary) 7%, transparent);
  transition:
    top 190ms cubic-bezier(.2, .8, .2, 1),
    opacity 160ms ease,
    transform 180ms cubic-bezier(.2, .8, .2, 1),
    background-color 160ms ease,
    border-color 160ms ease,
    color 160ms ease;
}
.dsn-event-bar:hover { background-color: color-mix(in srgb, var(--dsn-tone) 25%, var(--dsw-alias-bg-layer-1)); }
.dsn-event-bar.is-folded.is-revealed { transition-delay: 0ms, calc(var(--dsn-fold-order, 0) * 28ms), calc(var(--dsn-fold-order, 0) * 28ms), 0ms, 0ms, 0ms; }
.dsn-event-bar.is-masked { opacity: 0; transform: translateY(-4px); pointer-events: none; transition-delay: 0ms; }
.dsn-event-label { display: block; flex: 1 1 auto; width: 100%; min-width: 0; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; text-align: center; }
.dsn-event-label-text { display: inline-block; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; vertical-align: top; }
.dsn-event-bar.is-day-focused .dsn-event-label {
  position: absolute;
  top: 50%;
  left: var(--dsn-focus-x, 50%);
  width: var(--dsn-focus-width, 100%);
  max-width: none;
  padding: 0 3px;
  box-sizing: border-box;
  line-height: 12px;
  transform: translate(-50%, -50%);
}
.dsn-event-bar.is-day-focused .dsn-event-label.is-edge-start,
.dsn-event-bar.is-day-focused .dsn-event-label.is-edge-end {
  left: 0;
  width: 100%;
  max-width: 100%;
  padding: 0 7px;
  transform: translateY(-50%);
}
.dsn-event-bar.is-day-focused .dsn-event-label.is-edge-start { text-align: left; }
.dsn-event-bar.is-day-focused .dsn-event-label.is-edge-end { text-align: right; }
.dsn-event-bar.is-continued-left { border-top-left-radius: 4px; border-bottom-left-radius: 4px; border-left-color: transparent; }
.dsn-event-bar.is-continued-right { border-top-right-radius: 4px; border-bottom-right-radius: 4px; border-right-color: transparent; }
.dsn-event-bar.is-compact { padding-inline: 3px; }
.dsn-legend { display: flex; align-items: center; flex-wrap: wrap; gap: 8px 18px; margin-top: 14px; padding: 12px 4px 0; border-top: 1px solid var(--dsw-alias-border-l1); font-size: 11px; line-height: 16px; color: var(--dsw-alias-label-secondary); }
.dsn-legend-item { display: inline-flex; align-items: center; gap: 6px; }
.dsn-legend-today { width: 10px; height: 10px; border-radius: 50%; border: 1.5px solid var(--dsw-alias-brand-primary); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 16%, transparent); }
.dsn-legend-event {
  width: 30px;
  height: 9px;
  flex: none;
  border-radius: 999px;
  border: 1px solid color-mix(in srgb, var(--dsw-alias-brand-primary) 20%, transparent);
  background: linear-gradient(90deg,
    color-mix(in srgb, var(--dsw-alias-state-warn-primary) 60%, transparent),
    color-mix(in srgb, var(--dsw-alias-state-success-primary) 60%, transparent) 50%,
    color-mix(in srgb, var(--dsw-alias-state-error-primary) 60%, transparent));
}
.dsn-day { padding: 22px; }
.dsn-view-tabs {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 4px;
  margin-bottom: 18px;
  padding: 4px;
  border-radius: 14px;
  border: 1px solid var(--dsw-alias-border-l1);
  background: var(--dsw-alias-bg-base);
}
.dsn-view-tab {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  min-width: 0;
  min-height: 38px;
  padding: 0 10px;
  border: 1px solid transparent;
  border-radius: 10px;
  background-color: transparent;
  color: var(--dsw-alias-label-secondary);
  font-size: 13px;
  line-height: 18px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color .16s ease, color .16s ease, border-color .16s ease, box-shadow .16s ease, transform .14s ease;
}
.dsn-view-tab svg { flex: none; opacity: .78; }
.dsn-view-tab:hover:not([aria-selected='true']) { color: var(--dsw-alias-label-primary); background-color: color-mix(in srgb, var(--dsw-alias-label-primary) 5%, transparent); }
.dsn-view-tab[aria-selected='true'] {
  color: var(--dsw-alias-label-primary);
  background-color: var(--dsw-alias-bg-layer-2);
  border-color: var(--dsw-alias-border-l2);
  box-shadow: 0 1px 2px color-mix(in srgb, var(--dsw-alias-label-primary) 7%, transparent), 0 4px 12px -8px color-mix(in srgb, var(--dsw-alias-label-primary) 28%, transparent);
  font-weight: 600;
}
.dsn-view-tab[aria-selected='true'] svg { opacity: 1; }
.dsn-view-tab:active { transform: translateY(1px); }
.dsn-view-tab-label { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.dsn-view-tab-count {
  display: inline-grid;
  place-items: center;
  flex: none;
  min-width: 20px;
  height: 18px;
  padding: 0 6px;
  border-radius: 999px;
  background-color: color-mix(in srgb, var(--dsw-alias-label-primary) 7%, transparent);
  color: var(--dsw-alias-label-secondary);
  font-size: 10.5px;
  line-height: 1;
  font-weight: 600;
  font-variant-numeric: tabular-nums;
  transition: background-color .16s ease, color .16s ease;
}
.dsn-view-tab[aria-selected='true'] .dsn-view-tab-count {
  background-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 15%, transparent);
  color: var(--dsw-alias-label-primary);
}
.dsn-all-toolbar { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 8px 10px; min-width: 0; margin: 0 2px 14px; }
.dsn-all-hint { display: inline-flex; align-items: center; gap: 6px; color: var(--dsw-alias-label-secondary); font-size: 11.5px; line-height: 18px; white-space: nowrap; }
.dsn-all-hint svg { flex: none; opacity: .78; }
.dsn-sort-switch { display: inline-flex; align-items: center; gap: 2px; padding: 2px; border-radius: 9px; border: 1px solid var(--dsw-alias-border-l1); background-color: var(--dsw-alias-bg-base); }
.dsn-sort-btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
  min-height: 26px;
  padding: 0 8px;
  border: 1px solid transparent;
  border-radius: 7px;
  background-color: transparent;
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
  line-height: 16px;
  font-weight: 500;
  white-space: nowrap;
  cursor: pointer;
  transition: background-color .15s ease, color .15s ease, border-color .15s ease, box-shadow .15s ease;
}
.dsn-sort-btn:hover:not([aria-pressed='true']) { color: var(--dsw-alias-label-primary); background-color: color-mix(in srgb, var(--dsw-alias-label-primary) 5%, transparent); }
.dsn-sort-btn[aria-pressed='true'] {
  color: var(--dsw-alias-label-primary);
  background-color: var(--dsw-alias-bg-layer-2);
  border-color: var(--dsw-alias-border-l2);
  box-shadow: 0 1px 2px color-mix(in srgb, var(--dsw-alias-label-primary) 7%, transparent);
  font-weight: 600;
}
.dsn-task-panel { min-width: 0; animation: dsn-panel-in 160ms ease-out both; }
@keyframes dsn-panel-in { from { opacity: 0; transform: translateY(4px); } to { opacity: 1; transform: none; } }
.dsn-day-head { display: flex; align-items: flex-end; justify-content: space-between; gap: 12px; margin-bottom: 16px; }
.dsn-day-title-wrap { min-width: 0; }
.dsn-day-head h2 { margin: 0; font-size: 20px; line-height: 28px; font-weight: 600; letter-spacing: -.01em; }
.dsn-count-pill { flex: none; padding: 2px 9px; border-radius: 999px; background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-secondary); font-size: 11px; line-height: 18px; font-weight: 500; white-space: nowrap; }
.dsn-add { display: flex; flex-direction: column; gap: 10px; margin-bottom: 18px; padding: 13px; border-radius: 15px; background: var(--dsw-alias-bg-base); border: 1px solid var(--dsw-alias-border-l1); }
.dsn-title-input-wrap { position: relative; display: flex; align-items: center; }
.dsn-title-input-icon { position: absolute; left: 11px; display: grid; place-items: center; color: var(--dsw-alias-label-secondary); pointer-events: none; }
.dsn-title-input {
  width: 100%;
  height: 42px;
  padding: 0 12px 0 36px;
  border-radius: 10px;
  border: 1px solid var(--dsw-alias-border-l1);
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-primary);
  font-size: 14px;
  line-height: 20px;
  transition: border-color .15s ease, box-shadow .15s ease;
}
.dsn-title-input::placeholder, .dsn-input::placeholder { color: var(--dsw-alias-label-secondary); opacity: .78; }
.dsn-title-input:hover, .dsn-input:hover { border-color: var(--dsw-alias-border-l2); }
.dsn-title-input:focus, .dsn-input:focus { border-color: var(--dsw-alias-brand-primary); outline: none; box-shadow: 0 0 0 3px color-mix(in srgb, var(--dsw-alias-brand-primary) 16%, transparent); }
.dsn-title-input[aria-invalid='true'] { border-color: var(--dsw-alias-state-error-primary); }
.dsn-add-row { display: grid; grid-template-columns: minmax(0, 1fr) 16px minmax(0, 1fr); align-items: end; gap: 8px; }
.dsn-date-field { display: flex; flex-direction: column; gap: 4px; flex: 1 1 118px; min-width: 0; }
.dsn-date-field > span { padding-left: 2px; font-size: 11px; line-height: 16px; font-weight: 500; color: var(--dsw-alias-label-secondary); }
.dsn-datetime-controls { display: flex; flex-direction: column; align-items: stretch; gap: 6px; min-width: 0; }
.dsn-datetime-controls .dsn-control-grow { flex: none; width: 100%; }
.dsn-datetime-controls .dsn-time-input { flex: none; width: 100%; padding-inline: 9px; }
.dsn-add-row > .dsn-date-separator { align-self: center; height: auto; margin-top: 16px; }
.dsn-add-options { display: flex; align-items: center; justify-content: space-between; gap: 10px; }
.dsn-quick-times { display: flex; align-items: center; flex-wrap: wrap; gap: 5px; }
.dsn-quick-label { margin-right: 1px; color: var(--dsw-alias-label-secondary); font-size: 11px; line-height: 18px; white-space: nowrap; }
.dsn-quick-btn { display: inline-flex; align-items: center; justify-content: center; min-height: 24px; padding: 0 8px; border: 1px solid var(--dsw-alias-border-l1); border-radius: 7px; background: var(--dsw-alias-bg-layer-1); color: var(--dsw-alias-label-secondary); font-size: 11px; line-height: 18px; white-space: nowrap; cursor: pointer; transition: border-color .15s ease, color .15s ease, background-color .15s ease; }
.dsn-quick-btn:hover:not(:disabled) { border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 38%, var(--dsw-alias-border-l1)); color: var(--dsw-alias-brand-primary); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 7%, var(--dsw-alias-bg-layer-1)); }
.dsn-quick-btn:disabled { opacity: .55; cursor: default; }
.dsn-allday-check { flex: none; padding-inline: 2px; color: var(--dsw-alias-label-secondary); }
.dsn-date-input[aria-invalid='true'] { border-color: var(--dsw-alias-state-error-primary); }
.dsn-date-input {
  width: 100%;
  height: 36px;
  min-width: 0;
  padding: 0 9px;
  border-radius: 9px;
  border: 1px solid var(--dsw-alias-border-l1);
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-primary);
  font-size: 12px;
  line-height: 20px;
  font-variant-numeric: tabular-nums;
  transition: border-color .15s ease, box-shadow .15s ease;
}
.dsn-date-input:hover { border-color: var(--dsw-alias-border-l2); }
.dsn-date-input:focus { border-color: var(--dsw-alias-brand-primary); outline: none; box-shadow: 0 0 0 3px color-mix(in srgb, var(--dsw-alias-brand-primary) 16%, transparent); }
.dsn-date-separator { display: grid; place-items: center; height: 36px; width: 16px; flex: none; color: var(--dsw-alias-label-secondary); opacity: .75; }
.dsn-add-submit { flex: none; height: 36px; min-height: 36px; padding: 0 14px; }
.dsn-inline-error { display: flex; align-items: flex-start; gap: 7px; margin: 0; color: var(--dsw-alias-state-error-primary); font-size: 12px; line-height: 18px; }
.dsn-inline-error > svg { flex: none; margin-top: 1px; }
.dsn-empty { display: flex; flex-direction: column; align-items: center; text-align: center; padding: 14px 10px 18px; }
.dsn-empty-art { width: min(190px, 72%); height: auto; color: var(--dsw-alias-brand-primary); margin-bottom: 2px; }
.dsn-empty h3 { margin: 0 0 4px; font-size: 14px; line-height: 22px; font-weight: 600; }
.dsn-empty p { margin: 0; max-width: 280px; color: var(--dsw-alias-label-secondary); font-size: 12px; line-height: 19px; }
.dsn-task-list { display: flex; flex-direction: column; gap: 8px; list-style: none; margin: 0; padding: 0; }
.dsn-task {
  display: flex;
  flex-direction: column;
  align-items: stretch;
  gap: 0;
  padding: 10px 10px 10px 12px;
  border-radius: 13px;
  border: 1px solid var(--dsw-alias-border-l1);
  background: var(--dsw-alias-bg-base);
  transition: border-color .15s ease, background-color .15s ease;
}
.dsn-task:hover { border-color: var(--dsw-alias-border-l2); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 3%, var(--dsw-alias-bg-base)); }
.dsn-task.is-overdue { border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary) 38%, var(--dsw-alias-border-l1)); background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 3.5%, var(--dsw-alias-bg-base)); }
.dsn-task.is-due-soon, .dsn-task.is-starting-soon { border-color: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 38%, var(--dsw-alias-border-l1)); background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 3.5%, var(--dsw-alias-bg-base)); }
.dsn-task.is-completed { background: color-mix(in srgb, var(--dsw-alias-bg-layer-2) 45%, var(--dsw-alias-bg-base)); }
.dsn-task.is-completed .dsn-task-title { color: var(--dsw-alias-label-secondary); text-decoration: line-through; text-decoration-thickness: 1px; text-underline-offset: 3px; }
.dsn-task.is-completed .dsn-task-edit-hint { display: none; }
.dsn-task.has-conflict { border-color: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 42%, var(--dsw-alias-border-l1)); }
.dsn-task.has-color-menu { z-index: 6; }
.dsn-task-main { display: flex; align-items: flex-start; gap: 10px; min-width: 0; }
.dsn-task-select {
  display: flex;
  flex: 1 1 auto;
  min-width: 0;
  margin: 0;
  padding: 0;
  border: 0;
  border-radius: 6px;
  background: transparent;
  color: inherit;
  text-align: left;
  cursor: pointer;
}
.dsn-task-select:disabled { cursor: default; opacity: .7; }
.dsn-task-select:not(:disabled):hover .dsn-task-title { text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: 3px; text-decoration-color: color-mix(in srgb, var(--dsn-tone, var(--dsw-alias-label-primary)) 64%, transparent); }
.dsn-color-area { position: relative; flex: none; }
.dsn-color-trigger {
  display: grid;
  place-items: center;
  width: 26px;
  height: 26px;
  margin: -2px 0 -2px -5px;
  padding: 0;
  border-radius: 8px;
  border: 1px solid transparent;
  background: transparent;
  cursor: pointer;
  transition: background-color .15s ease, border-color .15s ease;
}
.dsn-color-trigger:hover:not(:disabled), .dsn-color-trigger[aria-expanded='true'] {
  background: var(--dsw-alias-bg-layer-2);
  border-color: var(--dsw-alias-border-l1);
}
.dsn-color-trigger:disabled { cursor: not-allowed; opacity: .55; }
.dsn-color-swatch {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--dsn-tone);
  box-shadow: 0 0 0 3px color-mix(in srgb, var(--dsn-tone) 20%, transparent);
  transition: background-color 160ms ease, box-shadow 160ms ease;
}
.dsn-color-popover {
  position: absolute;
  top: calc(100% + 6px);
  left: -5px;
  z-index: 20;
  display: flex;
  flex-direction: column;
  gap: 9px;
  width: 300px;
  max-width: calc(100vw - 52px);
  padding: 11px 12px 12px;
  border-radius: 13px;
  border: 1px solid var(--dsw-alias-border-l2);
  background: var(--dsw-alias-bg-overlay);
  box-shadow: 0 16px 42px -18px color-mix(in srgb, var(--dsw-alias-label-primary) 46%, transparent);
}
.dsn-color-popover-title { font-size: 11px; line-height: 16px; font-weight: 600; color: var(--dsw-alias-label-secondary); }
.dsn-color-options { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
.dsn-color-auto {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  flex: none;
  height: 28px;
  padding: 0 8px;
  border-radius: 999px;
  border: 1px solid var(--dsw-alias-border-l1);
  background: var(--dsw-alias-bg-layer-1);
  color: var(--dsw-alias-label-secondary);
  font-size: 11px;
  line-height: 16px;
  font-weight: 500;
  white-space: nowrap;
  cursor: pointer;
  transition: border-color .15s ease, background-color .15s ease, color .15s ease;
}
.dsn-color-auto:hover:not(:disabled) { color: var(--dsw-alias-label-primary); border-color: var(--dsw-alias-border-l2); background: var(--dsw-alias-bg-layer-2); }
.dsn-color-auto.is-selected { color: var(--dsw-alias-label-primary); border-color: color-mix(in srgb, var(--dsw-alias-brand-primary) 52%, var(--dsw-alias-border-l1)); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 10%, var(--dsw-alias-bg-layer-1)); }
.dsn-color-auto-mark {
  width: 12px;
  height: 12px;
  flex: none;
  border-radius: 50%;
  background: conic-gradient(from 45deg,
    var(--dsw-alias-state-warn-primary),
    var(--dsw-alias-state-success-primary),
    var(--dsw-alias-brand-primary),
    var(--dsw-alias-state-error-primary),
    var(--dsw-alias-state-warn-primary));
}
.dsn-color-option {
  position: relative;
  display: grid;
  place-items: center;
  flex: none;
  width: 28px;
  height: 28px;
  padding: 0;
  border-radius: 50%;
  border: 1px solid transparent;
  background: transparent;
  color: var(--dsw-alias-bg-base);
  cursor: pointer;
  transition: border-color .15s ease, background-color .15s ease;
}
.dsn-color-option:hover:not(:disabled) { background: var(--dsw-alias-bg-layer-2); }
.dsn-color-option.is-selected {
  border-color: color-mix(in srgb, var(--dsn-tone) 68%, var(--dsw-alias-border-l2));
  background: color-mix(in srgb, var(--dsn-tone) 12%, transparent);
}
.dsn-color-dot { width: 15px; height: 15px; border-radius: 50%; background: var(--dsn-tone); }
.dsn-color-option > svg { position: absolute; pointer-events: none; }
.dsn-color-auto:disabled, .dsn-color-option:disabled { opacity: .55; cursor: wait; }
.dsn-color-divider { width: calc(100% + 4px); height: 1px; margin: 0 -2px; background: var(--dsw-alias-border-l1); }
.dsn-color-custom { display: flex; flex-direction: column; gap: 8px; min-width: 0; }
.dsn-color-custom.is-active > .dsn-color-popover-title { color: var(--dsw-alias-label-primary); }
.dsn-color-custom-body { display: flex; align-items: center; gap: 12px; min-width: 0; }
.dsn-hue-ring {
  position: relative;
  flex: none;
  width: 122px;
  height: 122px;
  border-radius: 50%;
  cursor: crosshair;
  touch-action: none;
  box-shadow: 0 0 0 1px color-mix(in srgb, var(--dsw-alias-label-primary) 14%, transparent);
  /* The literal rainbow belongs to the color-picking instrument itself. */
  background: conic-gradient(from 0deg,
    hsl(0 100% 50%), hsl(60 100% 50%), hsl(120 100% 50%),
    hsl(180 100% 50%), hsl(240 100% 50%), hsl(300 100% 50%), hsl(360 100% 50%));
}
.dsn-hue-ring:focus-visible { outline: 2px solid var(--dsw-alias-brand-primary); outline-offset: 3px; }
.dsn-hue-hole {
  position: absolute;
  inset: 19px;
  border-radius: 50%;
  background: var(--dsw-alias-bg-overlay);
  box-shadow: inset 0 0 0 1px var(--dsw-alias-border-l1);
  pointer-events: none;
}
.dsn-hue-thumb {
  position: absolute;
  width: 16px;
  height: 16px;
  border-radius: 50%;
  transform: translate(-50%, -50%);
  border: 2px solid var(--dsw-alias-bg-overlay);
  box-shadow: 0 0 0 1px var(--dsw-alias-label-primary), 0 1px 4px color-mix(in srgb, var(--dsw-alias-label-primary) 32%, transparent);
  pointer-events: none;
}
.dsn-color-custom-fields { display: flex; flex-direction: column; gap: 8px; flex: 1 1 auto; min-width: 0; }
.dsn-color-preview-row { display: flex; align-items: center; gap: 7px; min-width: 0; }
.dsn-color-preview {
  width: 26px;
  height: 26px;
  flex: none;
  border-radius: 50%;
  border: 1px solid color-mix(in srgb, var(--dsw-alias-label-primary) 18%, transparent);
}
.dsn-color-hex { min-width: 0; font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 11px; line-height: 16px; letter-spacing: .02em; color: var(--dsw-alias-label-secondary); }
.dsn-range-field { display: flex; flex-direction: column; gap: 3px; min-width: 0; }
.dsn-range-label { display: flex; align-items: center; justify-content: space-between; gap: 6px; font-size: 10px; line-height: 14px; color: var(--dsw-alias-label-secondary); }
.dsn-range-label b { font-weight: 600; color: var(--dsw-alias-label-primary); font-variant-numeric: tabular-nums; }
.dsn-range { width: 100%; height: 16px; margin: 0; padding: 0; accent-color: var(--dsn-preview, var(--dsw-alias-brand-primary)); cursor: pointer; }
.dsn-range:disabled { opacity: .55; cursor: wait; }
.dsn-color-apply { width: 100%; min-height: 30px; padding: 0 10px; border-radius: 8px; font-size: 12px; }
.dsn-task-copy { display: flex; flex-direction: column; gap: 3px; min-width: 0; flex: 1 1 auto; padding-top: 1px; }
.dsn-task-title { font-size: 14px; line-height: 21px; font-weight: 500; overflow-wrap: anywhere; }
.dsn-task-meta { display: flex; align-items: center; flex-wrap: wrap; gap: 4px 5px; color: var(--dsw-alias-label-secondary); font-size: 11px; line-height: 17px; font-variant-numeric: tabular-nums; }
.dsn-task-timing { display: flex; flex-direction: column; gap: 6px; margin-top: 5px; --dsn-status: var(--dsw-alias-brand-primary); }
.dsn-task-timing.is-ongoing { --dsn-status: var(--dsw-alias-state-success-primary); }
.dsn-task-timing.is-ended { --dsn-status: var(--dsw-alias-label-secondary); }
.dsn-task-timing.is-starting-soon, .dsn-task-timing.is-due-soon { --dsn-status: var(--dsw-alias-state-warn-primary); }
.dsn-task-timing.is-overdue { --dsn-status: var(--dsw-alias-state-error-primary); }
.dsn-task-timing.is-completed { --dsn-status: var(--dsw-alias-state-success-primary); }
.dsn-timing-head { display: flex; align-items: center; flex-wrap: wrap; gap: 5px 7px; }
.dsn-timing-state { display: inline-flex; align-items: center; gap: 4px; padding: 1px 7px 1px 6px; border-radius: 999px; color: var(--dsn-status); background: color-mix(in srgb, var(--dsn-status) 12%, transparent); font-size: 10px; line-height: 17px; font-weight: 600; letter-spacing: .01em; white-space: nowrap; }
.dsn-timing-percent { font-size: 10px; line-height: 17px; color: var(--dsn-status); font-weight: 600; font-variant-numeric: tabular-nums; }
.dsn-timing-allday { padding: 1px 6px; border-radius: 999px; background: var(--dsw-alias-bg-layer-2); color: var(--dsw-alias-label-secondary); font-size: 10px; line-height: 17px; font-weight: 500; white-space: nowrap; }
.dsn-timing-alert { padding: 1px 6px; border-radius: 999px; background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 13%, transparent); color: var(--dsw-alias-state-warn-primary); font-size: 10px; line-height: 17px; font-weight: 600; white-space: nowrap; }
.dsn-timing-details { display: flex; align-items: center; flex-wrap: wrap; gap: 4px 5px; font-size: 11px; line-height: 17px; color: var(--dsw-alias-label-secondary); font-variant-numeric: tabular-nums; }
.dsn-timing-item { display: inline-flex; align-items: center; white-space: nowrap; padding: 1px 6px; border-radius: 6px; background: color-mix(in srgb, var(--dsw-alias-label-primary) 4.5%, transparent); }
.dsn-timing-item:first-child { color: var(--dsw-alias-label-primary); font-weight: 500; }
.dsn-task-timing.is-ended .dsn-timing-item:first-child { color: var(--dsw-alias-label-secondary); font-weight: 500; }
.dsn-timing-track { display: block; width: 100%; height: 3px; overflow: hidden; border-radius: 999px; background: color-mix(in srgb, var(--dsw-alias-label-primary) 8%, transparent); }
.dsn-timing-fill { display: block; height: 100%; border-radius: inherit; background: var(--dsn-status); transition: width .5s ease; }
.dsn-task-timing.is-upcoming .dsn-timing-fill { background: var(--dsw-alias-state-idle-primary); }
.dsn-task-timing.is-ended .dsn-timing-fill { opacity: .5; }
.dsn-task-timing.is-overdue .dsn-timing-item:first-child { color: var(--dsw-alias-state-error-primary); }
.dsn-task-timing.is-completed .dsn-timing-item:first-child { color: var(--dsw-alias-state-success-primary); }
.dsn-edit-allday { padding-left: 2px; color: var(--dsw-alias-label-secondary); }
.dsn-completed-row { list-style: none; }
.dsn-completed-toggle { display: flex; align-items: center; justify-content: center; gap: 5px; width: 100%; min-height: 32px; padding: 4px 10px; border: 1px dashed var(--dsw-alias-border-l1); border-radius: 9px; background: transparent; color: var(--dsw-alias-label-secondary); font-size: 11.5px; line-height: 18px; cursor: pointer; transition: border-color .15s ease, color .15s ease, background-color .15s ease; }
.dsn-completed-toggle:hover { border-color: var(--dsw-alias-border-l2); color: var(--dsw-alias-label-primary); background: var(--dsw-alias-bg-base); }
.dsn-completed-toggle > svg { transition: transform .15s ease; }
.dsn-completed-toggle[aria-expanded='true'] > svg { transform: rotate(90deg); }
.dsn-attention { display: flex; align-items: center; flex-wrap: wrap; gap: 6px; margin: -5px 0 13px; }
.dsn-attention-pill { display: inline-flex; align-items: center; gap: 4px; padding: 2px 8px; border-radius: 999px; font-size: 11px; line-height: 18px; font-weight: 600; white-space: nowrap; }
.dsn-attention-pill.is-overdue { color: var(--dsw-alias-state-error-primary); background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 11%, transparent); }
.dsn-attention-pill.is-soon { color: var(--dsw-alias-state-warn-primary); background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 13%, transparent); }
.dsn-event-bar.is-completed { opacity: .52; filter: saturate(.65); }
.dsn-event-bar.is-completed .dsn-event-label-text { text-decoration: line-through; }
.dsn-task-warning { display: inline-flex; align-items: center; gap: 3px; margin-left: 3px; padding: 0 6px; border-radius: 999px; background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 15%, transparent); color: var(--dsw-alias-label-primary); font-weight: 500; }
.dsn-task-edit-hint { display: inline-flex; align-items: center; gap: 2px; margin-left: 3px; color: var(--dsw-alias-label-secondary); opacity: .74; white-space: nowrap; transition: opacity .15s ease, color .15s ease; }
.dsn-task-select:hover .dsn-task-edit-hint, .dsn-task-select:focus-visible .dsn-task-edit-hint { opacity: 1; color: var(--dsw-alias-label-primary); }
.dsn-task-delete { width: 30px; height: 30px; margin: -1px -2px 0 0; flex: none; }
.dsn-task-check { display: grid; place-items: center; flex: none; width: 27px; height: 27px; margin-top: 0; padding: 0; border: 1.5px solid color-mix(in srgb, var(--dsw-alias-label-secondary) 48%, var(--dsw-alias-border-l1)); border-radius: 50%; color: var(--dsw-alias-bg-base); background: transparent; cursor: pointer; transition: border-color .15s ease, background-color .15s ease, color .15s ease; }
.dsn-task-check:hover:not(:disabled) { border-color: var(--dsw-alias-state-success-primary); background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 12%, transparent); }
.dsn-task-check.is-done { border-color: var(--dsw-alias-state-success-primary); background: var(--dsw-alias-state-success-primary); color: #fff; }
.dsn-task-check.is-done:hover:not(:disabled) { background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 86%, #000); }
.dsn-task-check:disabled { cursor: not-allowed; opacity: .6; }
.dsn-task-delete:hover:not(:disabled) { color: var(--dsw-alias-state-error-primary); background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 10%, transparent); }
.dsn-task-editor { display: flex; flex-direction: column; gap: 10px; margin-top: 10px; padding: 11px; border-radius: 11px; border: 1px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-layer-1); animation: dsn-editor-in 170ms ease-out both; }
@keyframes dsn-editor-in { from { opacity: 0; transform: translateY(-4px); } to { opacity: 1; transform: none; } }
.dsn-edit-field { display: flex; flex-direction: column; gap: 4px; flex: 1 1 0; min-width: 0; }
.dsn-edit-label { padding-left: 2px; font-size: 11px; line-height: 16px; font-weight: 500; color: var(--dsw-alias-label-secondary); }
.dsn-edit-input { height: 34px; font-size: 13px; }
.dsn-edit-dates { display: flex; align-items: flex-end; gap: 8px; flex-wrap: wrap; }
.dsn-edit-dates .dsn-edit-field { flex: 1 1 118px; }
.dsn-edit-dates .dsn-date-input { height: 34px; }
.dsn-edit-dates .dsn-date-separator { align-self: center; height: auto; margin-top: 16px; }
.dsn-edit-actions { display: flex; align-items: center; justify-content: flex-end; flex-wrap: wrap; gap: 8px; }
.dsn-footer { display: flex; align-items: center; justify-content: center; gap: 8px; margin-top: 22px; text-align: center; font-size: 11px; line-height: 18px; color: var(--dsw-alias-label-secondary); }
.dsn-footer-dot { width: 5px; height: 5px; flex: none; border-radius: 50%; background: var(--dsw-alias-state-idle-primary); }
.dsn-banner { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 12px; margin-bottom: 16px; padding: 12px 14px; border-radius: 14px; border: 1px solid var(--dsw-alias-border-l1); }
.dsn-banner-error { background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 8%, var(--dsw-alias-bg-layer-1)); border-color: color-mix(in srgb, var(--dsw-alias-state-error-primary) 30%, var(--dsw-alias-border-l1)); }
.dsn-banner-main { display: flex; align-items: flex-start; gap: 10px; min-width: 0; }
.dsn-banner-main > svg { flex: none; margin-top: 2px; color: var(--dsw-alias-state-error-primary); }
.dsn-banner-main > div { display: flex; flex-direction: column; gap: 1px; min-width: 0; }
.dsn-banner-main strong { font-size: 13px; line-height: 20px; font-weight: 600; }
.dsn-banner-main span { font-size: 12px; line-height: 19px; color: var(--dsw-alias-label-secondary); overflow-wrap: anywhere; }
.dsn-conflicts { margin-bottom: 20px; padding: 18px 20px; border-color: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 36%, var(--dsw-alias-border-l1)); background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 5%, var(--dsw-alias-bg-layer-1)); }
.dsn-conflict-intro { display: flex; align-items: flex-start; gap: 10px; margin-bottom: 13px; }
.dsn-conflict-icon { display: grid; place-items: center; flex: none; width: 32px; height: 32px; border-radius: 10px; color: var(--dsw-alias-state-warn-primary); background: color-mix(in srgb, var(--dsw-alias-state-warn-primary) 15%, transparent); }
.dsn-conflict-intro h2 { margin: 0 0 1px; font-size: 15px; line-height: 22px; font-weight: 600; }
.dsn-conflict-intro p { margin: 0; font-size: 12px; line-height: 19px; color: var(--dsw-alias-label-secondary); }
.dsn-conflict-list { display: flex; flex-direction: column; gap: 10px; }
.dsn-conflict { padding: 13px; border-radius: 13px; border: 1px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-layer-1); }
.dsn-conflict-compare { display: grid; grid-template-columns: minmax(0, 1fr) auto minmax(0, 1fr); align-items: stretch; gap: 10px; }
.dsn-conflict-side { display: flex; flex-direction: column; gap: 2px; min-width: 0; padding: 9px 10px; border-radius: 9px; background: var(--dsw-alias-bg-base); border: 1px solid var(--dsw-alias-border-l1); }
.dsn-conflict-origin { font-size: 10px; line-height: 15px; font-weight: 600; letter-spacing: .04em; color: var(--dsw-alias-label-secondary); }
.dsn-conflict-side strong { font-size: 13px; line-height: 20px; font-weight: 500; overflow-wrap: anywhere; }
.dsn-conflict-side em { font-size: 12px; line-height: 20px; font-style: normal; color: var(--dsw-alias-label-secondary); }
.dsn-conflict-range { font-size: 11px; line-height: 17px; color: var(--dsw-alias-label-secondary); font-variant-numeric: tabular-nums; }
.dsn-conflict-arrow { display: grid; place-items: center; color: var(--dsw-alias-label-secondary); }
.dsn-conflict-actions { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: 8px; margin-top: 10px; }
.dsn-settings { margin-bottom: 20px; padding: 20px; }
.dsn-section-head { display: flex; align-items: flex-start; justify-content: space-between; gap: 14px; margin-bottom: 14px; }
.dsn-section-title { display: flex; align-items: flex-start; gap: 10px; min-width: 0; }
.dsn-section-glyph { display: grid; place-items: center; flex: none; width: 32px; height: 32px; border-radius: 10px; color: var(--dsw-alias-brand-primary); background: color-mix(in srgb, var(--dsw-alias-brand-primary) 12%, transparent); }
.dsn-section-title h2 { margin: 0 0 1px; font-size: 15px; line-height: 22px; font-weight: 600; }
.dsn-section-title p { margin: 0; max-width: 660px; font-size: 12px; line-height: 19px; color: var(--dsw-alias-label-secondary); }
.dsn-settings-form { display: flex; flex-direction: column; gap: 13px; }
.dsn-sync-direction { display: flex; flex-direction: column; gap: 3px; padding: 10px 12px; border-radius: 11px; border: 1px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-base); }
.dsn-sync-direction strong { display: flex; align-items: center; gap: 6px; font-size: 12px; line-height: 18px; font-weight: 600; }
.dsn-sync-direction p { margin: 0; font-size: 11px; line-height: 18px; color: var(--dsw-alias-label-secondary); }
.dsn-tunnel-settings { display: flex; flex-direction: column; gap: 8px; min-width: 0; margin: 0; padding: 12px 12px 13px; border-radius: 11px; border: 1px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-base); }
.dsn-tunnel-title { display: flex; align-items: center; gap: 6px; margin: 0 0 1px; font-size: 12px; line-height: 18px; font-weight: 600; color: var(--dsw-alias-label-primary); }
.dsn-check-row { display: flex; align-items: center; gap: 8px; font-size: 12px; line-height: 18px; cursor: pointer; }
.dsn-check-row input[type='checkbox'] { width: 15px; height: 15px; margin: 0; accent-color: var(--dsw-alias-brand-primary); cursor: pointer; }
.dsn-tunnel-grid { display: grid; grid-template-columns: minmax(0, 1fr) 100px; gap: 10px 12px; align-items: start; }
.dsn-tunnel-target { grid-column: 1; }
.dsn-tunnel-port { grid-column: 2; }
.dsn-tunnel-identity { grid-column: 1; }
.dsn-settings-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr)); gap: 14px; }
.dsn-field { display: flex; flex-direction: column; gap: 5px; min-width: 0; }
.dsn-field-label { display: flex; align-items: center; gap: 7px; font-size: 12px; line-height: 18px; font-weight: 600; }
.dsn-field-help { font-size: 11px; line-height: 17px; color: var(--dsw-alias-label-secondary); }
.dsn-inline-badge { display: inline-flex; align-items: center; gap: 2px; padding: 0 6px; border-radius: 999px; background: color-mix(in srgb, var(--dsw-alias-state-success-primary) 15%, transparent); color: var(--dsw-alias-state-success-primary); font-size: 10px; line-height: 17px; font-weight: 500; }
.dsn-input {
  width: 100%;
  height: 38px;
  padding: 0 11px;
  border-radius: 9px;
  border: 1px solid var(--dsw-alias-border-l1);
  background: var(--dsw-alias-bg-base);
  color: var(--dsw-alias-label-primary);
  font-size: 13px;
  line-height: 20px;
  transition: border-color .15s ease, box-shadow .15s ease;
}
.dsn-settings-actions { display: flex; align-items: center; justify-content: space-between; flex-wrap: wrap; gap: 10px; padding-top: 3px; }
.dsn-button-row { display: flex; align-items: center; flex-wrap: wrap; gap: 8px; margin-left: auto; }
.dsn-device-id { font-size: 11px; line-height: 17px; color: var(--dsw-alias-label-secondary); font-variant-numeric: tabular-nums; }
.dsn-sr-only { position: absolute; width: 1px; height: 1px; padding: 0; margin: -1px; overflow: hidden; clip: rect(0, 0, 0, 0); white-space: nowrap; border: 0; }
.dsn-overlay { position: absolute; inset: 0; z-index: 60; display: flex; align-items: center; justify-content: center; padding: 24px; background: color-mix(in srgb, var(--dsw-alias-bg-base) 72%, transparent); backdrop-filter: blur(4px); }
.dsn-dialog { width: min(420px, 100%); padding: 24px; border-radius: 20px; border: 1px solid var(--dsw-alias-border-l2); background: var(--dsw-alias-bg-overlay); box-shadow: 0 24px 70px -24px color-mix(in srgb, var(--dsw-alias-label-primary) 45%, transparent); }
.dsn-dialog-icon { display: grid; place-items: center; width: 42px; height: 42px; margin-bottom: 14px; border-radius: 13px; color: var(--dsw-alias-state-error-primary); background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 13%, transparent); }
.dsn-dialog h2 { margin: 0 0 8px; font-size: 18px; line-height: 26px; font-weight: 600; }
.dsn-dialog p { margin: 0 0 14px; font-size: 13px; line-height: 21px; color: var(--dsw-alias-label-secondary); }
.dsn-dialog-actions { display: flex; justify-content: flex-end; flex-wrap: wrap; gap: 8px; margin-top: 20px; }
.dsn-toast {
  position: absolute;
  left: 50%;
  bottom: 26px;
  z-index: 80;
  display: flex;
  align-items: center;
  gap: 8px;
  max-width: min(520px, calc(100% - 32px));
  padding: 10px 15px;
  border-radius: 12px;
  border: 1px solid var(--dsw-alias-border-l2);
  background: var(--dsw-alias-bg-overlay);
  color: var(--dsw-alias-label-primary);
  box-shadow: 0 16px 44px -18px color-mix(in srgb, var(--dsw-alias-label-primary) 48%, transparent);
  font-size: 13px;
  line-height: 20px;
  transform: translateX(-50%);
  animation: dsn-toast-in .18s ease-out;
}
.dsn-toast-dot { width: 7px; height: 7px; flex: none; border-radius: 50%; background: var(--dsw-alias-state-success-primary); }
.dsn-toast-error .dsn-toast-dot { background: var(--dsw-alias-state-error-primary); }
@keyframes dsn-toast-in { from { opacity: 0; transform: translate(-50%, 6px); } to { opacity: 1; transform: translate(-50%, 0); } }
.dsn-load-wrap { display: grid; place-items: center; width: 100%; height: 100%; padding: 28px; }
.dsn-loading { display: flex; align-items: center; gap: 10px; color: var(--dsw-alias-label-secondary); font-size: 13px; }
.dsn-load-card { display: flex; flex-direction: column; align-items: center; max-width: 380px; padding: 28px; border-radius: 20px; border: 1px solid var(--dsw-alias-border-l1); background: var(--dsw-alias-bg-layer-1); text-align: center; }
.dsn-load-icon { display: grid; place-items: center; width: 46px; height: 46px; margin-bottom: 12px; border-radius: 14px; color: var(--dsw-alias-state-error-primary); background: color-mix(in srgb, var(--dsw-alias-state-error-primary) 12%, transparent); }
.dsn-load-card h1 { margin: 0 0 6px; font-size: 18px; line-height: 26px; font-weight: 600; }
.dsn-load-card p { margin: 0 0 18px; font-size: 13px; line-height: 21px; color: var(--dsw-alias-label-secondary); }
@media (max-width: 720px) {
  .dsn-shell { padding-inline: 16px; }
  .dsn-header { align-items: flex-start; padding-top: 20px; }
  .dsn-header-side { align-items: flex-start; width: 100%; flex-direction: row; flex-wrap: wrap; justify-content: space-between; }
  .dsn-card { border-radius: 17px; }
  .dsn-calendar { padding: 17px 13px 14px; }
  .dsn-day { padding: 18px 15px; }
  .dsn-weeks { gap: 3px; }
  .dsn-cell.dsn-week-cell { padding: 4px 3px 3px; }
  .dsn-weekdays { gap: 3px; }
  .dsn-cell { padding: 5px 3px 5px; border-radius: 10px; }
  .dsn-today-tag { display: none; }
  .dsn-month-title { font-size: 18px; }
  .dsn-month-btn { width: 28px; height: 28px; }
  .dsn-add-row { grid-template-columns: 1fr; }
  .dsn-add-row > .dsn-date-separator { display: none; }
  .dsn-conflict-compare { grid-template-columns: 1fr; }
  .dsn-conflict-arrow { transform: rotate(90deg); height: 18px; }
  .dsn-toast { bottom: 16px; }
}
@media (prefers-reduced-motion: reduce) {
  .dsn-toast { animation: none; }
  .dsn-timing-fill { transition: none; }
  .dsn-week, .dsn-event-bar, .dsn-event-label, .dsn-selection-frame, .dsn-day-number, .dsn-color-swatch, .dsn-task-editor, .dsn-view-tab, .dsn-view-tab-count, .dsn-sort-btn, .dsn-quick-btn, .dsn-task-check, .dsn-completed-toggle, .dsn-completed-toggle > svg { transition: none !important; animation: none !important; }
  .dsn-task-panel { animation: none !important; }
  .dsn-event-bar.is-masked { transform: none; }
}
`;
    return {
      inject: ['slots', 'locale'],
      apply(ctx) {
        ctx.effect(() => ctx.locale.register(NS, { zh: ZH, en: EN }), 'dsh-notebook: dictionaries');
        const t = ctx.locale.bind(NS);
        function Page() {
          return h(NotebookApp, { ctx, t });
        }
        ctx.slots.inject('main', () => ctx.slots.register({
          name: 'main', key: PANEL_ID, locale: NS,
        }, Page));
        ctx.slots.inject('sidebar.panellist', () => ctx.slots.register({
          name: 'sidebar.panellist', id: PANEL_ID, order: 15, locale: NS, label: () => t('nav.title'),
        }, NotebookGlyph));
      },
    };
  },
});
