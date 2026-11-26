
const app = require('../backend/server');

module.exports = (req, res) => {
    const url = new URL(req.url, 'http://localhost');
    const path = url.searchParams.get('__path');

    if (path !== null) {
        url.searchParams.delete('__path');
        url.pathname = `/api/${path}`;
        req.url = `${url.pathname}${url.search}`;
    }

    return app(req, res);
};
