FROM python:3.11-slim

WORKDIR /app

RUN pip install --no-cache-dir uv

ENV UV_COMPILE_BYTECODE=1
ENV UV_LINK_MODE=copy
ENV PYTHONUNBUFFERED=1

COPY apps/api/pyproject.toml apps/api/uv.lock ./
COPY apps/api/ungli_api ./ungli_api
COPY apps/api/agent ./agent

RUN uv sync --frozen --no-dev

EXPOSE 3000

CMD ["uv", "run", "--no-sync", "ungli-api"] 