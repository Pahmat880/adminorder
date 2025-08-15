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
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const [dailyRevenue, allTimeRevenue] = await Promise.all([
            ordersCollection.aggregate([
                { $match: { created_at: { $gte: today }, status: 'completed' } },
                { $group: { _id: null, total: { $sum: '$total_harga' } } }
            ]).toArray(),
            ordersCollection.aggregate([
                { $match: { status: 'completed' } },
                { $group: { _id: null, total: { $sum: '$total_harga' } } }
            ]).toArray()
        ]);
        const dailyTotal = dailyRevenue.length > 0 ? dailyRevenue[0].total : 0;
        const allTimeTotal = allTimeRevenue.length > 0 ? allTimeRevenue[0].total : 0;
        res.status(200).json({ daily: dailyTotal, allTime: allTimeTotal });
    } catch (error) {
        console.error('Error fetching revenue:', error);
        res.status(500).json({ message: 'Gagal mengambil data pendapatan.', error: error.message });
    } finally {
        if (client) { await client.close(); }
    }
}