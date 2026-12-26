const service = require('../services/weather.service');

async function getWeather(req, res) {
    const weather = await service.getWeather(req.query.q);

    return res.json(weather);
}

module.exports = { getWeather };