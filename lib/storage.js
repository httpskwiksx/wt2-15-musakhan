const fs = require('fs/promises');
const path = require('path');
const { randomUUID } = require('crypto');

const historyPath = path.join(
    __dirname, '..', 'data', 'history.json'
);

let queue = Promise.resolve();

async function readHistory() {
    try {
        const data = await fs.readFile(historyPath, 'utf8');
        const history = JSON.parse(data);

        if (!Array.isArray(history)) {
            throw new Error('Invalid history format');
        }

        return history;
    } catch (error) {
        if (error.code === 'ENOENT') {
            return [];
        }

        throw error;
    }
}

async function writeHistory(history) {
    await fs.mkdir(path.dirname(historyPath), {
        recursive: true
    });

    await fs.writeFile(
        historyPath,
        JSON.stringify(history, null, 2),
        'utf8'
    );
}

function enqueue(operation) {
    const task = queue.then(operation);

    queue = task.catch(() => {});

    return task;
}

function addCalculation(input, result) {
    return enqueue(async () => {
        const history = await readHistory();

        const record = {
            id: randomUUID(),
            input,
            result,
            createdAt: new Date().toISOString()
        };

        history.push(record);
        await writeHistory(history);

        return record;
    });
}

function getHistory(limit = 20) {
    return enqueue(async () => {
        const history = await readHistory();

        return history.reverse().slice(0, limit);
    });
}

function clearHistory() {
    return enqueue(async () => {
        await writeHistory([]);
    });
}

module.exports = {
    addCalculation,
    getHistory,
    clearHistory
};