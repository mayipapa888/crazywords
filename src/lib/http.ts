/**
 * 安全读取 JSON 响应。
 *
 * 反向代理 / Next 在以下情况会返回 HTML 而不是 JSON：
 * - 服务重启中（502/503）
 * - 请求到不存在的接口（Next 的 404 页面）
 * - 网关重定向（301 页面）
 * 直接 `res.json()` 会抛 `Unexpected token '<'`，用户完全看不懂。
 * 这里统一转成可读错误，并由调用方决定展示文案。
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export async function readJson<T = any>(res: Response): Promise<T> {
  const type = (res.headers.get("content-type") || "").toLowerCase();
  const text = await res.text();

  if (!type.includes("application/json")) {
    const hint =
      res.status === 404
        ? "接口不存在，请刷新页面重试"
        : res.status >= 500
          ? "服务器暂时不可用，请稍后重试"
          : `请求失败（HTTP ${res.status}）`;
    throw new Error(hint);
  }

  try {
    return JSON.parse(text) as T;
  } catch {
    throw new Error("响应格式异常，请刷新页面重试");
  }
}
