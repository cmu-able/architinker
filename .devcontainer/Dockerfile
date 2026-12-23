FROM node:26.15.1-bookworm@sha256:46b1474ea201f33d5e7e48161021d9951de265d886ec0e638ebfb430ac3e84be

COPY package.json /tmp/architinker-package.json
RUN npm install --global "$(node -p "require('/tmp/architinker-package.json').packageManager")" \
    && npm exec --yes --package="@playwright/test@$(node -p "require('/tmp/architinker-package.json').devDependencies['@playwright/test']")" -- playwright install-deps chromium \
    && rm /tmp/architinker-package.json

USER node
