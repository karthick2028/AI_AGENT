import time
from fastapi import Request, HTTPException
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError
from app.core.logging import logger


# ── Consistent JSON envelope ──────────────────────────────────────────────────

def _error_response(status_code: int, message: str, data=None) -> JSONResponse:
    return JSONResponse(
        status_code=status_code,
        content={"success": False, "message": message, "data": data},
    )


# ── Per-status handlers ───────────────────────────────────────────────────────

def handle_400(request: Request, exc: HTTPException) -> JSONResponse:
    logger.warning("400 Bad Request — %s %s — %s", request.method, request.url.path, exc.detail)
    return _error_response(400, exc.detail or "Bad request")


def handle_401(request: Request, exc: HTTPException) -> JSONResponse:
    logger.warning("401 Unauthorized — %s %s", request.method, request.url.path)
    return _error_response(401, exc.detail or "Not authenticated")


def handle_403(request: Request, exc: HTTPException) -> JSONResponse:
    logger.warning("403 Forbidden — %s %s", request.method, request.url.path)
    return _error_response(403, exc.detail or "Access forbidden")


def handle_404(request: Request, exc: HTTPException) -> JSONResponse:
    logger.warning("404 Not Found — %s %s", request.method, request.url.path)
    return _error_response(404, exc.detail or "Resource not found")


def handle_500(request: Request, exc: Exception) -> JSONResponse:
    logger.exception("500 Internal Server Error — %s %s", request.method, request.url.path)
    return _error_response(500, "Internal server error")


# ── Generic HTTPException dispatcher ─────────────────────────────────────────

_HTTP_HANDLERS = {
    400: handle_400,
    401: handle_401,
    403: handle_403,
    404: handle_404,
}


def http_exception_handler(request: Request, exc: HTTPException) -> JSONResponse:
    handler = _HTTP_HANDLERS.get(exc.status_code)
    if handler:
        return handler(request, exc)
    # Fallback for any other HTTP error (e.g. 405, 409 …)
    logger.warning("%d — %s %s — %s", exc.status_code, request.method, request.url.path, exc.detail)
    return _error_response(exc.status_code, exc.detail or "An error occurred")


# ── Validation error handler (422) ───────────────────────────────────────────

def validation_exception_handler(request: Request, exc: RequestValidationError) -> JSONResponse:
    errors = [
        {"field": ".".join(str(loc) for loc in e["loc"]), "message": e["msg"]}
        for e in exc.errors()
    ]
    logger.warning("422 Validation Error — %s %s — %s", request.method, request.url.path, errors)
    return _error_response(422, "Validation error", errors)


# ── Request logging + unhandled exception catch-all ──────────────────────────

async def error_handler_middleware(request: Request, call_next):
    start = time.perf_counter()
    try:
        response = await call_next(request)
        duration = (time.perf_counter() - start) * 1000
        logger.info("%s %s — %d (%.1fms)", request.method, request.url.path, response.status_code, duration)
        return response
    except Exception as exc:
        duration = (time.perf_counter() - start) * 1000
        logger.exception("Unhandled exception — %s %s (%.1fms)", request.method, request.url.path, duration)
        return _error_response(500, "Internal server error")
