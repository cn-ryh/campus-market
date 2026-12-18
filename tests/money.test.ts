import { describe, expect, it } from "vitest";

import {
  calculateTotalCents,
  formatCents,
  yuanToCents,
} from "../lib/money";

describe("yuanToCents", () => {
  it.each([
    ["1", 100],
    ["19.9", 1990],
    ["12.50", 1250],
    ["0.01", 1],
    ["0", 0],
    ["100.25", 10025],
  ])("把 %s 元准确转换为 %i 分", (yuan, cents) => {
    expect(yuanToCents(yuan)).toBe(cents);
  });

  it.each(["", "-1", "19.999", "abc", "12.", ".5"])(
    "拒绝非法金额 %s",
    (value) => {
      expect(() => yuanToCents(value)).toThrow();
    },
  );
});

describe("formatCents", () => {
  it.each([
    [1250, "¥12.50"],
    [1, "¥0.01"],
    [0, "¥0.00"],
    [1990, "¥19.90"],
  ])("把 %i 分格式化为 %s", (cents, expected) => {
    expect(formatCents(cents)).toBe(expected);
  });

  it("拒绝非整数分", () => {
    expect(() => formatCents(12.5)).toThrow();
  });
});

describe("calculateTotalCents", () => {
  it("使用整数分计算多件商品总价", () => {
    expect(calculateTotalCents(1999, 3)).toBe(5997);
  });

  it("拒绝非法数量", () => {
    expect(() => calculateTotalCents(1999, 0)).toThrow();
    expect(() => calculateTotalCents(1999, 1.5)).toThrow();
  });
});
