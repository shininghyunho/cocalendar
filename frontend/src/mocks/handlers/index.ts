import { authHandlers } from "./auth";
import { usersHandlers } from "./users";
import { channelsHandlers } from "./channels";

export const handlers = [...authHandlers, ...usersHandlers, ...channelsHandlers];
