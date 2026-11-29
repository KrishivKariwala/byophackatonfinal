import "server-only";
import { pgEnabled } from "./pg/db";
import { toUuid } from "./pg/uuid";

/**
 * The demo people and restaurants have readable ids ("v_1", "o_paris_1"). In the demo store they stay as they are; on the database store the same ids are fixed uuids
 * (see lib/pg/uuid.ts). Anything that names a demo id on purpose goes through here, so it finds the same thing on either store.
 */
export const demoId = (id: string): string => (pgEnabled() ? toUuid(id) : id);
