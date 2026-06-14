import { beforeEach } from "vitest";
import { resetPendingInputCache } from "@/lib/storage/pending-input";

beforeEach(() => {
  sessionStorage.clear();
  localStorage.clear();
  resetPendingInputCache();
});
