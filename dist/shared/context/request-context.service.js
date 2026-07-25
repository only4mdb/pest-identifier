"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RequestContextService = void 0;
const common_1 = require("@nestjs/common");
const request_context_1 = require("./request-context");
/** Injectable façade over the ambient request context. */
let RequestContextService = class RequestContextService {
    get() {
        return (0, request_context_1.getRequestContext)();
    }
    get requestId() {
        return (0, request_context_1.getRequestContext)()?.requestId ?? 'no-request-context';
    }
    get correlationId() {
        return (0, request_context_1.getRequestContext)()?.correlationId ?? 'no-request-context';
    }
    /** Milliseconds since the request entered the process. */
    elapsedMs() {
        const context = (0, request_context_1.getRequestContext)();
        return context ? Date.now() - context.startedAt : 0;
    }
};
exports.RequestContextService = RequestContextService;
exports.RequestContextService = RequestContextService = __decorate([
    (0, common_1.Injectable)()
], RequestContextService);
//# sourceMappingURL=request-context.service.js.map