/* eslint-disable @typescript-eslint/no-empty-object-type */
import mitt from "mitt";

type Events = {};

export const emitter = mitt<Events>();
