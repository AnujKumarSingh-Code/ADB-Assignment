FROM python:3.8-slim

SHELL ["/bin/bash", "-c"]

RUN apt-get update && apt-get install -y --no-install-recommends \
    curl \
    nano \
    wget \
    git \
    && rm -rf /var/lib/apt/lists/* \
    && apt-get clean

RUN curl -fsSL https://deb.nodesource.com/setup_16.x | bash - \
    && apt-get install -y nodejs \
    && rm -rf /var/lib/apt/lists/*

RUN npm install -g yarn

ENV MONGO_HOST=mongo \
    MONGO_PORT=27017 \
    PYTHONPATH=/src \
    ENV_TYPE=staging

WORKDIR /src

COPY src/requirements.txt .
RUN pip install --no-cache-dir --upgrade pip && \
    pip install --no-cache-dir -r requirements.txt

WORKDIR /src/app
COPY src/app/package.json src/app/yarn.lock ./
RUN yarn install --frozen-lockfile && yarn cache clean

WORKDIR /src