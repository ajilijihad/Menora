export function readPlanCountValue(
  formData: FormData,
  form: string,
  min: number,
  max: number,
): number | null | undefined {
  if (formData.getAll(`${form}Unlimited`).includes("on")) {
    return null;
  }
  const raw = formData.get(form);
  if (typeof raw !== "string") {
    return undefined;
  }
  if (raw.trim() === "") {
    return null;
  }
  const parsed = Number(raw);
  if (!Number.isInteger(parsed) || parsed < min || parsed > max) {
    return undefined;
  }
  return parsed;
}
