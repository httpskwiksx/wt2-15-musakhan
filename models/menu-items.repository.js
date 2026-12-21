const fs = require('fs/promises');
const path = require('path');
const { randomUUID } = require('crypto');

const filePath = path.join(
    __dirname, '..', 'data', 'menu-items.json'
);
let queue = Promise.resolve();

function enqueue(operation) {
    const task = queue.then(operation);

    queue = task.catch(() => {});

    return task;
}
async function readItems() {
    const data = await fs.readFile(filePath, 'utf8');
    const items = JSON.parse(data);

    if (!Array.isArray(items)) {
        throw new Error('Invalid menu items format');
    }

    return items;
}

async function writeItems(items) {
    await fs.writeFile(
        filePath,
        JSON.stringify(items, null, 2),
        'utf8'
    );
}
function findAll() {
    return enqueue(() => readItems());
}

function findById(id) {
    return enqueue(async () => {
        const items = await readItems();

        return items.find(item => item.id === id);
    });
}
function create(values) {
    return enqueue(async () => {
        const items = await readItems();
        const now = new Date().toISOString();

        const item = {
            ...values,
            id: randomUUID(),
            createdAt: now,
            updatedAt: now
        };

        items.push(item);
        await writeItems(items);

        return item;
    });
}
function update(id, values) {
    return enqueue(async () => {
        const items = await readItems();
        const index = items.findIndex(item => item.id === id);

        if (index === -1) {
            return null;
        }

        items[index] = {
            ...items[index],
            ...values,
            id: items[index].id,
            createdAt: items[index].createdAt,
            updatedAt: new Date().toISOString()
        };

        await writeItems(items);

        return items[index];
    });
}
function remove(id) {
    return enqueue(async () => {
        const items = await readItems();
        const index = items.findIndex(item => item.id === id);

        if (index === -1) {
            return false;
        }

        items.splice(index, 1);
        await writeItems(items);

        return true;
    });
}
module.exports = {
    findAll,
    findById,
    create,
    update,
    remove
};