import { reactive } from "vue";

export interface ToastItem {
  id: number;
  message: string;
  tone: "default" | "success" | "error";
}

const items = reactive<ToastItem[]>([]);
let nextId = 1;

export function showToast(
  message: string,
  tone: ToastItem["tone"] = "default",
  duration = 3200
): void {
  const id = nextId;
  nextId += 1;
  items.push({ id, message, tone });
  window.setTimeout(() => {
    const index = items.findIndex((item) => item.id === id);
    if (index >= 0) items.splice(index, 1);
  }, duration);
}

export function useToast() {
  return { items, showToast };
}
