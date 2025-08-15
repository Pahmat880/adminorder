import { MongoClient } from 'mongodb';
const MONGODB_URI = process.env.MONGODB_URI;
const MONGODB_DB_NAME = 'Cluster0';
export default async function handler(req, res) {
    if (req.method !== 'POST') { return res.status(405).json({ message: 'Metode tidak diizinkan.' }); }
    if (!MONGODB_URI) { return res.status(500).json({ message: 'MONGODB_URI tidak terkonfigurasi.' }); }
    const { orderCode } = req.body;
    if (!orderCode) { return res.status(400).json({ message: 'orderCode diperlukan.' }); }
    let client;
    try {
        client = new MongoClient(MONGODB_URI);
        await client.connect();
        const db = client.db(MONGODB_DB_NAME);
        const ordersCollection = db.collection('orders');
        const result = await ordersCollection.deleteOne({ order_code: orderCode });
        if (result.deletedCount === 0) { return res.status(404).json({ message: 'Pesanan tidak ditemukan.' }); }
        res.status(200).json({ message: 'Pesanan berhasil dihapus.' });
    } catch (error) {
        console.error('Error deleting order:', error);
        res.status(500).json({ message: 'Gagal menghapus pesanan.', error: error.message });
    } finally {
        if (client) { await client.close(); }
    }
}