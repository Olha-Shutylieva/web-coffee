import { API_BASE_URL, type DataSource } from "./config.js";
import { createHttpService } from "./http-service.js";
import type { MenuService } from "./menu-service.js";
import { createMockService, readMockOptions } from "./mock-service.js";

export function createService(source: DataSource, search = ""): MenuService {
  switch (source) {
    case "api":
      return createHttpService(API_BASE_URL);
    case "mock":
      return createMockService(readMockOptions(search));
    default: {
      const unreachable: never = source;
      throw new Error(`Невідоме джерело даних ${String(unreachable)}`);
    }
  }
}
