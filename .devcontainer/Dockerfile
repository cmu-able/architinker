FROM node:24.24.0-bookworm@sha256:2eff7bfe375e165896a9398f15ec98647a1882909c9fb31fca16dd3e1dfe3624

COPY package.json /tmp/architinker-package.json
RUN npm install --global "$(node -p "require('/tmp/architinker-package.json').packageManager")" \
    && npm exec --yes --package="@playwright/test@$(node -p "require('/tmp/architinker-package.json').devDependencies['@playwright/test']")" -- playwright install-deps chromium \
    && rm /tmp/architinker-package.json

USER node
