import { authHandlers } from "./auth";
import { usersHandlers } from "./users";
import { channelsHandlers } from "./channels";
import { eventsHandlers } from "./events";
import { calendarHandlers } from "./calendar";
import { subscriptionsHandlers } from "./subscriptions";
import { adminHandlers } from "./admin";

export const handlers = [
  ...authHandlers,
  ...usersHandlers,
  ...channelsHandlers,
  ...eventsHandlers,
  ...calendarHandlers,
  ...subscriptionsHandlers,
  ...adminHandlers,
];
