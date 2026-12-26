import type { ValidationResult } from "../types";

/**
 * 驗證台灣營利事業統一編號
 * 格式：8位數字
 * 使用加權檢查碼演算法。依財政部公告，112 年 4 月起檢查邏輯由可被 10 整除改為可被 5 整除，
 * 原有的統一編號同樣適用。
 *
 * @see https://www.fia.gov.tw/singlehtml/3?cntId=c4d9cff38c8642ef8872774ee9987283
 * @param number - 要驗證的統一編號
 * @returns 驗證結果
 *
 * @example
 * ```typescript
 * validateBusinessNumber('12345678');
 * ```
 */
export function validateBusinessNumber(number: string): ValidationResult {
  if (!number || typeof number !== "string") {
    return {
      isValid: false,
      message: "統一編號必須為非空字串",
    };
  }

  const normalized = number.trim();

  // 檢查是否為8位數字
  const pattern = /^\d{8}$/;
  if (!pattern.test(normalized)) {
    return {
      isValid: false,
      message: "統一編號必須為8位數字",
    };
  }

  const digits = normalized.split("").map(Number);
  const weights = [1, 2, 1, 2, 1, 2, 4, 1];

  // 計算加權總和
  let sum = 0;
  for (let i = 0; i < 8; i++) {
    let product = digits[i]! * weights[i]!;

    // 如果乘積為兩位數，將十位數和個位數相加
    if (product >= 10) {
      product = Math.floor(product / 10) + (product % 10);
    }

    sum += product;
  }

  // 特殊情況：第7位數字為7時，乘積 28 的位數和 10 可再取 1 或 0，其中之一的總和能被 5 整除即有效。
  // 取 0 與保留 10 的餘數相同；取 1 則比保留 10 少 9，餘數等同總和加 1。
  const isValid = sum % 5 === 0 || (digits[6] === 7 && (sum + 1) % 5 === 0);

  return {
    isValid,
    message: isValid ? undefined : "統一編號檢查碼錯誤",
  };
}
