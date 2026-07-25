"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.requestContextStorage = void 0;
exports.getRequestContext = getRequestContext;
exports.runWithRequestContext = runWithRequestContext;
const node_async_hooks_1 = require("node:async_hooks");
/**
 * Module-level storage rather than a DI singleton, because the pino `mixin`
 * that stamps every log line runs outside the Nest injector. Anything that can
 * import this module can read the ambient context — no request object needs to
 * be threaded through call signatures.
 */
exports.requestContextStorage = new node_async_hooks_1.AsyncLocalStorage();
function getRequestContext() {
    return exports.requestContextStorage.getStore();
}
function runWithRequestContext(context, callback) {
    return exports.requestContextStorage.run(context, callback);
}
//# sourceMappingURL=request-context.js.map