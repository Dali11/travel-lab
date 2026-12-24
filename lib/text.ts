export const clean = (value: unknown, max: number) => (typeof value === "string" ? value.trim().slice(0, max) : "");
export const isEmail = (value: string) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);
export const isPhone = (value: string) => /^[+()\d\s.-]{6,40}$/.test(value) && value.replace(/\D/g, "").length >= 6;
