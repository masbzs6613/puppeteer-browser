const express = require('express');
const puppeteer = require('puppeteer');
const app = express();

let browser;

async function getBrowser() {
    if (!browser) {
        browser = await puppeteer.launch({
            headless: true,
            args: ['--no-sandbox', '--disable-setuid-sandbox']
        });
    }
    return browser;
}

app.get('/render', async (req, res) => {
    const url = req.query.url;
    
    if (!url) {
        return res.status(400).send('URL needed');
    }
    
    try {
        const browser = await getBrowser();
        const page = await browser.newPage();
        
        await page.setViewport({ width: 480, height: 800 });
        await page.goto(url, { waitUntil: 'networkidle2', timeout: 20000 });
        
        const screenshot = await page.screenshot({ encoding: 'base64' });
        
        await page.close();
        
        res.json({ 
            success: true,
            image: screenshot,
            url: url
        });
        
    } catch (error) {
        res.status(500).json({ 
            success: false, 
            error: error.message 
        });
    }
});

app.get('/health', (req, res) => {
    res.send('OK');
});

app.listen(3000, () => {
    console.log('Meghdoot Server running on port 3000');
});
