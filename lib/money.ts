const YUAN_PATTERN = /^(\d+)(?:\.(\d{1,2}))?$/;

/**
 * 将用户输入的元金额转换成整数分。
 * 使用字符串拆分与 BigInt 计算，避免 `19.9 * 100` 一类浮点误差。
 */
export function yuanToCents(value: string): number {
  const normalized = value.trim();
  const match = YUAN_PATTERN.exec(normalized);

  if (!match) {
    throw new Error("金额格式不正确，最多保留两位小数");
  }

  const [, yuanPart, fractionPart = ""] = match;
  const fraction = fractionPart.padEnd(2, "0");
  const cents = BigInt(yuanPart) * 100n + BigInt(fraction || "0");

  if (cents > BigInt(Number.MAX_SAFE_INTEGER)) {
    throw new Error("金额过大");
  }

  return Number(cents);
}

/** 将接口返回的整数分格式化为 ¥xx.xx。 */
export function formatCents(cents: number): string {
  if (!Number.isSafeInteger(cents)) {
    throw new Error("金额必须为安全整数分");
  }

  const negative = cents < 0;
  const absolute = Math.abs(cents);
  const yuan = Math.floor(absolute / 100);
  const fraction = String(absolute % 100).padStart(2, "0");

  return `${negative ? "-" : ""}¥${yuan}.${fraction}`;
}

/** 用整数分计算总价，避免展示金额和请求金额出现偏差。 */
export function calculateTotalCents(
  unitPrice: number,
  quantity: number,
): number {
  if (!Number.isSafeInteger(unitPrice) || unitPrice < 0) {
    throw new Error("单价必须为非负整数分");
  }

  if (!Number.isSafeInteger(quantity) || quantity <= 0) {
    throw new Error("数量必须为正整数");
  }

  const total = unitPrice * quantity;

  if (!Number.isSafeInteger(total)) {
    throw new Error("总金额超出安全范围");
  }

  return total;
}
