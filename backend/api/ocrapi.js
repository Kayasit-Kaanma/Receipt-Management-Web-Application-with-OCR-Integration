const axios = require('axios');
const FormData = require('form-data');
const fs = require('fs');

function formatOCRResult(ocrResult) {
    if (ocrResult && ocrResult.receipts && ocrResult.receipts.length > 0) {
        const receipt = ocrResult.receipts[0];
        const items = receipt.items || [];
        const normalizeText = (text) => {
            if (!text || typeof text !== 'string') return 'UnknownItem';
            return text
                .normalize('NFKC')
                .replace(/[0-9]/g, '')
                .replace(/\s+/g, '')
                .replace(/[^\u0E00-\u0E7Fa-zA-Z]/g, '')
                .trim();
        };
        const filteredItems = items.filter(item => item.amount !== 0);
        const formattedItems = filteredItems.map((item, index) => ({
            id: index + 1,
            name: normalizeText(item.description || 'Unknown Item'),
            quantity: item.qty || 1,
            price: item.unitPrice || 0,
            total: item.amount || 0,
        }));
        return {
            ocr_type: ocrResult.ocr_type,
            request_id: ocrResult.request_id,
            ref_no: ocrResult.ref_no,
            file_name: ocrResult.file_name,
            date: receipt.date,
            time: receipt.time,
            merchant_name: receipt.merchant_name,
            total: receipt.total,
            items: formattedItems
        };
    } else {
        throw new Error('Invalid OCR Result structure or missing receipts.');
    }
}

function extractItemsFromOCRText(ocrText) {
    const itemLines = ocrText.split('\n').filter(line => {
        return /\d+\s+.+?\s+\d+(\.\d{2})?$/.test(line);
    });
    return itemLines.map((line, index) => {
        const parts = line.trim().split(/\s{2,}/);
        return {
            id: index + 1,
            name: parts[1] || 'Unknown Item',
            quantity: parseInt(parts[0]) || 1,
            price: parseFloat(parts[2]) || 0,
            total: parseFloat(parts[3]) || 0,
        };
    });
}

async function processReceipt(imagePath) {
    try {
        const form = new FormData();
        form.append('api_key', 'TEST');
        form.append('recognizer', 'auto');
        form.append('ref_no', 'my_receipt_001');
        form.append('file', fs.createReadStream(imagePath));
        const response = await axios.post(
            'https://ocr.asprise.com/api/v1/receipt',
            form,
            { headers: form.getHeaders() }
        );
        if (!response.data.success) {
            throw new Error(`OCR API Error: ${response.data.message}`);
        }
        const result = response.data;
        const receipt = result.receipts[0];
        let items = receipt.items && receipt.items.length > 0
            ? receipt.items
            : extractItemsFromOCRText(receipt.ocr_text || '');
        items = items.filter(item => item.total !== 0);
        const formattedResult = formatOCRResult({
            ...result,
            receipts: [{ ...receipt, items }]
        });
        return formattedResult;
    } catch (error) {
        console.error('Error:', error.response?.data || error.message);
        return null;
    }
}

module.exports = { processReceipt };
