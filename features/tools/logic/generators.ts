const PASSWORD_CHARSET =
  "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*";

export function generatePassword(length: number): string {
  if (length <= 0) return "";
  const values = crypto.getRandomValues(new Uint32Array(length));
  return Array.from(values, (value) => PASSWORD_CHARSET[value % PASSWORD_CHARSET.length]).join("");
}

export function generateUuid(): string {
  return crypto.randomUUID();
}

export function generateUlid(): string {
  const ENCODING = "0123456789ABCDEFGHJKMNPQRSTVWXYZ";
  const encodeTime = (time: number) => {
    let str = "";
    for (let i = 9; i >= 0; i--) str = ENCODING[(time >> (i * 5)) & 31] + str;
    return str;
  };
  const bytes = crypto.getRandomValues(new Uint8Array(10));
  const random = Array.from(bytes, (b) => ENCODING[b & 31]).join("");
  return encodeTime(Date.now()) + random;
}

export function isValidUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value.trim(),
  );
}
