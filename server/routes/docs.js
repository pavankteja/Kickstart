const fs = require('fs');
const path = require('path');
const express = require('express');
const YAML = require('yaml');

const router = express.Router();
const spec = YAML.parse(fs.readFileSync(path.join(__dirname, '..', 'public', 'api.yaml'), 'utf8'));
const SWAGGER_UI = 'https://cdn.jsdelivr.net/npm/swagger-ui-dist@5';

const page = `<!DOCTYPE html>
<html lang="en">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>Kickstart API</title>
    <link rel="stylesheet" href="${SWAGGER_UI}/swagger-ui.css" />
  </head>
  <body>
    <div id="swagger-ui"></div>
    <script src="${SWAGGER_UI}/swagger-ui-bundle.js"></script>
    <script>
      window.ui = SwaggerUIBundle({ url: '/apidocs/spec.json', dom_id: '#swagger-ui' });
    </script>
  </body>
</html>`;

router.get('/spec.json', (req, res) => res.json(spec));
router.get('/', (req, res) => res.send(page));

module.exports = router;
