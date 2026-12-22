/**
 * Shared wire contract for the notebook plugin and its sync service.
 * Pure JavaScript, no Node or DOM dependencies.
 */
export const PROTOCOL_VERSION = 3;
export const API_PREFIX = '/api/dsh-notebook';
export const SYNC_PATH = '/notebook/v1/sync';
export const HEALTH_PATH = '/healthz';
export const TASK_COLOR_COUNT = 4;
export const AUTO_TONE_COUNT = 8;

export const LIMITS = Object.freeze({
  titleCodePoints: 200,
  serverUrlLength: 2048,
  tokenLength: 512,
  bodyBytes: 1024 * 1024,
  operationsPerSync: 200,
  taskIdLength: 128,
  opIdLength: 128,
});

const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const TIME_RE = /^([01]\d|2[0-3]):([0-5]\d)$/;
const ID_RE = /^[A-Za-z0-9][A-Za-z0-9_-]{7,127}$/;
const CONTROL_RE = /[\u0000-\u001f\u007f-\u009f]/;

export function isPlainObject(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

export function isIsoTimestamp(value) {
  return typeof value === 'string'
    && value.length >= 20
    && value.length <= 40
    && !Number.isNaN(Date.parse(value));
}

/** Validate a real proleptic Gregorian calendar date in YYYY-MM-DD form. */
export function isValidDateString(value) {
  if (typeof value !== 'string') return false;
  const match = DATE_RE.exec(value);
  if (!match) return false;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (year < 1000 || month < 1 || month > 12 || day < 1 || day > 31) return false;
  const probe = new Date(Date.UTC(year, month - 1, day));
  return probe.getUTCFullYear() === year
    && probe.getUTCMonth() === month - 1
    && probe.getUTCDate() === day;
}

/** Validate a local wall-clock time in 24-hour HH:mm form. */
export function isValidTimeString(value) {
  return typeof value === 'string' && TIME_RE.test(value);
}

/** Both fields null/omitted = all-day. A timed task needs both, and end must be after start. */
export function areValidTaskTimes(startTime, endTime, startDate, endDate) {
  const hasStart = startTime !== undefined && startTime !== null;
  const hasEnd = endTime !== undefined && endTime !== null;
  if (hasStart !== hasEnd) return false;
  if (!hasStart) return true;
  if (!isValidTimeString(startTime) || !isValidTimeString(endTime)) return false;
  return startDate !== endDate || endTime > startTime;
}

/** @returns {{ok: true, value: string} | {ok: false, code: string}} */
export function validateTitle(raw) {
  if (typeof raw !== 'string') return { ok: false, code: 'title_required' };
  const value = raw.trim();
  if (value.length === 0) return { ok: false, code: 'title_required' };
  if (CONTROL_RE.test(value)) return { ok: false, code: 'title_invalid_characters' };
  if (Array.from(value).length > LIMITS.titleCodePoints) return { ok: false, code: 'title_too_long' };
  return { ok: true, value };
}

/** Validate the user-editable fields of a task. */
export function validateTaskFields(input) {
  if (!isPlainObject(input)) return { ok: false, code: 'invalid_task' };
  const title = validateTitle(input.title);
  if (!title.ok) return title;
  if (!isValidDateString(input.startDate) || !isValidDateString(input.endDate)) {
    return { ok: false, code: 'invalid_date' };
  }
  if (input.startDate > input.endDate) return { ok: false, code: 'date_order' };
  const startTime = input.startTime === undefined ? null : input.startTime;
  const endTime = input.endTime === undefined ? null : input.endTime;
  if (!areValidTaskTimes(startTime, endTime, input.startDate, input.endDate)) {
    const bothTimes = isValidTimeString(startTime) && isValidTimeString(endTime);
    return { ok: false, code: bothTimes ? 'time_order' : 'invalid_time' };
  }
  return {
    ok: true,
    value: { title: title.value, startDate: input.startDate, endDate: input.endDate, startTime, endTime },
  };
}

export function isTaskId(value) {
  return typeof value === 'string' && value.length >= 8 && value.length <= LIMITS.taskIdLength && ID_RE.test(value);
}

export function isTaskColor(value) {
  return value === null
    || (Number.isInteger(value) && value >= 0 && value < TASK_COLOR_COUNT)
    || (typeof value === 'string' && /^#[0-9a-fA-F]{6}$/.test(value));
}

export function isAutoTone(value) {
  return value === null || (Number.isInteger(value) && value >= 0 && value < AUTO_TONE_COUNT);
}

export function isOpId(value) {
  return typeof value === 'string' && value.length >= 8 && value.length <= LIMITS.opIdLength && ID_RE.test(value);
}

export function isValidDeviceToken(value) {
  return typeof value === 'string'
    && value.length >= 20
    && value.length <= LIMITS.tokenLength
    && /^[A-Za-z0-9_-]+$/.test(value);
}

/** Validate a server base URL. Public plain HTTP is rejected; loopback HTTP is allowed for development. */
export function validateServerUrl(raw, { allowEmpty = true } = {}) {
  if (typeof raw !== 'string') return { ok: false, code: 'invalid_server_url' };
  const value = raw.trim();
  if (value.length === 0) {
    return allowEmpty ? { ok: true, value: '' } : { ok: false, code: 'server_url_required' };
  }
  if (value.length > LIMITS.serverUrlLength) return { ok: false, code: 'invalid_server_url' };
  let url;
  try {
    url = new URL(value);
  } catch {
    return { ok: false, code: 'invalid_server_url' };
  }
  if (url.username || url.password) return { ok: false, code: 'invalid_server_url' };
  if (url.search || url.hash) return { ok: false, code: 'invalid_server_url' };
  if (url.protocol !== 'https:' && url.protocol !== 'http:') return { ok: false, code: 'invalid_server_url' };
  const host = url.hostname.toLowerCase();
  const loopback = host === 'localhost' || host === '[::1]' || host === '::1' || /^127(?:\.\d{1,3}){3}$/.test(host);
  if (url.protocol === 'http:' && !loopback) return { ok: false, code: 'insecure_server_url' };
  let normalized = url.href;
  normalized = normalized.replace(/\/+$/, '');
  return { ok: true, value: normalized };
}

export function buildSyncUrl(serverUrl) {
  return `${serverUrl.replace(/\/+$/, '')}${SYNC_PATH}`;
}

/** Validate one task view returned by the server. */
export function isServerTask(value) {
  if (!isPlainObject(value)) return false;
  return isTaskId(value.id)
    && typeof value.title === 'string'
    && validateTitle(value.title).ok
    && isValidDateString(value.startDate)
    && isValidDateString(value.endDate)
    && value.startDate <= value.endDate
    && areValidTaskTimes(value.startTime, value.endTime, value.startDate, value.endDate)
    && (value.completedAt === undefined || value.completedAt === null || isIsoTimestamp(value.completedAt))
    && isIsoTimestamp(value.createdAt)
    && isIsoTimestamp(value.updatedAt)
    && (value.deletedAt === null || isIsoTimestamp(value.deletedAt))
    && isTaskColor(value.color)
    && isAutoTone(value.autoTone)
    && Number.isInteger(value.version)
    && value.version >= 0;
}

export function errorMessage(code) {
  switch (code) {
    case 'title_required': return '请写下一件要做的事。';
    case 'title_too_long': return '事项文字不能超过 200 个字符。';
    case 'title_invalid_characters': return '事项文字里含有不支持的控制字符。';
    case 'invalid_date': return '请填写有效的开始和结束日期。';
    case 'date_order': return '结束日期不能早于开始日期。';
    case 'invalid_time': return '请填写有效的开始和结束时间（时:分），或选择全天。';
    case 'time_order': return '同一天内，结束时间必须晚于开始时间。';
    case 'invalid_color': return '请选择自动配色或四种颜色之一。';
    case 'invalid_server_url': return '服务器地址格式不正确。';
    case 'insecure_server_url': return '公网服务器必须使用 HTTPS；只有本机回环地址可以使用 HTTP。';
    case 'server_url_required': return '请填写服务器地址。';
    case 'invalid_token': return '设备令牌格式不正确。';
    case 'not_configured': return '还没有配置同步服务器和设备令牌。';
    case 'conflict_unresolved': return '这条事项还有同步冲突，请先处理冲突。';
    case 'task_not_found': return '这条事项已经不存在。';
    case 'unauthorized': return '设备令牌无效或已被吊销。';
    case 'network_error': return '无法连接同步服务器，请检查地址、网络或 SSH 隧道。';
    case 'timeout': return '同步服务器响应超时，稍后会自动重试。';
    case 'rate_limited': return '同步请求过于频繁，稍后会自动重试。';
    case 'invalid_response': return '同步服务器返回了无法识别的内容。';
    case 'cursor_ahead': return '同步游标与服务器不一致，请检查是否更换了服务器或数据。';
    case 'server_error': return '同步服务器暂时出错，本机数据已保留。';
    default: return '操作没有完成，请稍后重试。';
  }
}
