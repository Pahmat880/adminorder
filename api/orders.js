import { MongoClient } from 'mongodb';
const MONGODB_URI = process.env.MONGODB_URI;
const MONGODB_DB_NAME = 'Cluster0';
export default async function handler(req, res) {
    if (req.method !== 'GET') { return res.status(405).json({ message: 'Metode tidak diizinkan.' }); }
    if (!MONGODB_URI) { return res.status(500).json({ message: 'MONGODB_URI tidak terkonfigurasi.' }); }
    let client;
    try {
        client = new MongoClient(MONGODB_URI);
        await client.connect();
        const db = client.db(MONGODB_DB_NAME);
        const ordersCollection = db.collection('orders');
        const orders = await ordersCollection.find().sort({ created_at: -1 }).toArray();
        res.status(200).json(orders);
    } catch (error) {
        console.error('Error fetching orders:', error);
        res.status(500).json({ message: 'Gagal mengambil data pesanan.', error: error.message });
    } finally {
        if (client) { await client.close(); }
    }
}