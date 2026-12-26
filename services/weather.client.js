const cache = new Map();
const CACHE_TTL = 10 * 60 * 1000;

function createError(message, code, status) {
    return Object.assign(new Error(message), {
        code, status
    });
}

async function fetchJson(baseUrl, params, signal) {
    try {
        const url = new URL(baseUrl);
        url.search = new URLSearchParams(params);

        const response = await fetch(url, { signal });

        if (!response.ok) {
            throw new Error('External API failed');
        }

        return await response.json();

    } catch (error) {
        if (signal.aborted) {
            throw createError(
                'External API timeout', 'GatewayTimeout', 504
            );
        }

        throw createError(
            'External API unavailable', 'BadGateway', 502
        );
    }
}

async function getWeather(q) {
    if (typeof q !== 'string' ||
        q.trim().length < 2 || q.length > 100) {
        throw createError(
            'Invalid city name', 'ValidationError', 400
        );
    }

    const key = q.trim().toLowerCase();
    const saved = cache.get(key);

    if (saved && Date.now() < saved.expiresAt) {
        return { ...saved.data, cached: true };
    }

    const signal = AbortSignal.timeout(5000);

    const locations = await fetchJson(
        process.env.GEOCODING_URL,
        { name: q.trim(), count: '1', language: 'en' },
        signal
    );

    const city = locations.results?.[0];

    if (!city) {
        throw createError('City not found', 'NotFound', 404);
    }

    const forecast = await fetchJson(
        process.env.WEATHER_URL,
        {
            latitude: city.latitude,
            longitude: city.longitude,
            current: 'temperature_2m,precipitation,weather_code,wind_speed_10m'
        },
        signal
    );

    const current = forecast.current;

    if (!current ||
        !Number.isFinite(current.temperature_2m) ||
        !Number.isFinite(current.precipitation) ||
        !Number.isFinite(current.wind_speed_10m)) {
        throw createError(
            'Invalid weather response', 'BadGateway', 502
        );
    }

    const data = {
        source: 'Open-Meteo',
        city: city.name,
        country: city.country,
        temperature: current.temperature_2m,
        precipitation: current.precipitation,
        weatherCode: current.weather_code,
        windSpeed: current.wind_speed_10m,
        deliverySurcharge:
            current.precipitation > 0 ||
            current.wind_speed_10m >= 35 ? 500 : 0
    };

    cache.set(key, {
        data,
        expiresAt: Date.now() + CACHE_TTL
    });

    return { ...data, cached: false };
}

module.exports = { getWeather };