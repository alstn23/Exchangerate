require('dotenv').config();
const express = require('express');
const axios = require('axios');
const cors = require('cors');
const fs = require('fs');

const app = express();
const PORT = process.env.PORT || 3000;
const API_KEY = process.env.API_KEY;
const FILE_PATH = './database.json';

app.use(cors());

function getKSTDateString() {
    const today = new Date();
    today.setHours(today.getHours() + 9);
    return today.toISOString().split('T')[0];
}

async function updateDailyData() {
    const dateStr = getKSTDateString();
    let db = {};

    if (fs.existsSync(FILE_PATH)) {
        try {
            db = JSON.parse(fs.readFileSync(FILE_PATH));
        } catch (e) { db = {}; }
    }

    let isUpdated = false;

    if (!db[dateStr]) {
        try {
            const url = `https://v6.exchangerate-api.com/v6/${API_KEY}/latest/USD`;
            const res = await axios.get(url);

            if (res.data && res.data.conversion_rates) {
                db[dateStr] = res.data.conversion_rates;
                isUpdated = true;
            }
        } catch (e) {
            console.error(e.message);
        }
    }

    const limitDate = new Date();
    limitDate.setMonth(limitDate.getMonth() - 3);

    for (const key in db) {
        if (new Date(key) < limitDate) {
            delete db[key];
            isUpdated = true;
        }
    }

    if (isUpdated) {
        fs.writeFileSync(FILE_PATH, JSON.stringify(db, null, 2));
    }
}

updateDailyData();
setInterval(updateDailyData, 1000 * 60 * 60 * 6);

app.get('/rate/latest', (req, res) => {
    if (!fs.existsSync(FILE_PATH)) {
        return res.status(503).json({ error: "Database not initialized" });
    }

    const db = JSON.parse(fs.readFileSync(FILE_PATH));
    const dates = Object.keys(db).sort();

    if (dates.length === 0) {
        return res.status(404).json({ error: "No data available" });
    }

    const latestDate = dates[dates.length - 1];
    
    res.json({
        date: latestDate,
        base: "USD",
        rates: db[latestDate]
    });
});

app.get('/rate/:date', (req, res) => {
    const date = req.params.date;
    if (fs.existsSync(FILE_PATH)) {
        const db = JSON.parse(fs.readFileSync(FILE_PATH));
        if (db[date]) res.json({ date: date, base: "USD", rates: db[date] });
        else res.status(404).json({ error: "Data not found" });
    } else {
        res.status(503).json({ error: "Database not initialized" });
    }
});

app.get('/history/:currency', (req, res) => {
    const target = req.params.currency.toUpperCase();
    if (!fs.existsSync(FILE_PATH)) return res.json({ data: [] });
    
    const db = JSON.parse(fs.readFileSync(FILE_PATH));
    const history = [];
    
    for (const [date, rates] of Object.entries(db)) {
        if (rates[target]) history.push({ date: date, rate: rates[target] });
    }
    
    history.sort((a, b) => new Date(a.date) - new Date(b.date));
    res.json({ currency: target, count: history.length, data: history });
});

app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});