import express, { json } from 'express';
import cors from 'cors';
const app = express();
const PORT = 3000;

app.use(cors());
app.use(json());

const simulatedData = {
    'risk-score': () => ({
        score: Math.floor(Math.random() * 80) + 20,
        trend: ['increasing', 'decreasing', 'stable'][Math.floor(Math.random() * 3)]
    }),
    'zone-alerts': () => ([
        { zoneId: 'zoneA-1', zoneName: 'Zone A-1', message: 'All parameters normal', severity: 'safe' },
        { zoneId: 'zoneB-1', zoneName: 'Zone B-1', message: 'Small rock movement detected', severity: 'warning' },
        { zoneId: 'zoneC-1', zoneName: 'Zone C-1', message: 'Critical ground deformation!', severity: 'critical' },
        { zoneId: 'zoneD-1', zoneName: 'Zone D-1', message: 'High pore pressure recorded', severity: 'warning' },
        { zoneId: 'zoneE-1', zoneName: 'Zone E-1', message: 'All systems green', severity: 'safe' },
    ]),
    'zone-risks': () => ([
        { name: 'Zone A Safety', riskPercentage: Math.floor(Math.random() * 30) + 5, riskLevel: 'safe' },
        { name: 'Zone B Safety', riskPercentage: Math.floor(Math.random() * 40) + 20, riskLevel: 'moderate' },
        { name: 'Zone C Safety', riskPercentage: Math.floor(Math.random() * 30) + 70, riskLevel: 'high' },
        { name: 'Zone D Safety', riskPercentage: Math.floor(Math.random() * 40) + 10, riskLevel: 'moderate' },
    ]),
    'actions': () => ([
        { priority: 'high', description: 'Immediate evacuation of Zone C-1 due to critical alert' },
        { priority: 'medium', description: 'Increase monitoring frequency in Zone D-1 for instability' },
        { priority: 'low', description: 'Review recent weather data for precipitation impact' },
        { priority: 'medium', description: 'Inspect sensor array A-2 for hardware malfunction' },
    ]),
    'weather': () => ({
        rainfallProbability: Math.floor(Math.random() * 100),
        windSpeed: Math.floor(Math.random() * 50) + 5,
        temperature: Math.floor(Math.random() * 15) + 18,
    }),
    'status': () => ({
        online: Math.random() < 0.9
    })
};

app.get('/api/risk-score', (req, res) => {
    res.json(simulatedData['risk-score']());
});

app.get('/api/zone-alerts', (req, res) => {
    res.json(simulatedData['zone-alerts']());
});

app.get('/api/zone-risks', (req, res) => {
    res.json(simulatedData['zone-risks']());
});

app.get('/api/actions', (req, res) => {
    res.json(simulatedData['actions']());
});

app.get('/api/weather', (req, res) => {
    res.json(simulatedData['weather']());
});

app.get('/api/status', (req, res) => {
    res.json(simulatedData['status']());
});

app.post('/api/alerts/:alertId/acknowledge', (req, res) => {
    console.log(`Alert ${req.params.alertId} acknowledged at ${req.body.acknowledgedAt} by ${req.body.acknowledgedBy}`);
    res.status(200).json({ status: 'success', message: 'Alert acknowledged' });
});

app.post('/api/reports/generate', (req, res) => {
    console.log(`Report generation requested for type: ${req.body.type}`);
    res.status(200).json({ 
        status: 'success', 
        message: 'Report generation started.',
        downloadUrl: 'http://localhost:3000/api/reports/download/123'
    });
});

app.post('/api/notifications/send', (req, res) => {
    console.log(`Notification sent: ${req.body.message} (Priority: ${req.body.priority})`);
    res.status(200).json({ status: 'success', message: 'Notification sent' });
});

app.listen(PORT, () => {
    console.log(`PitSense Backend Server running on http://localhost:${PORT}`);
    console.log('Use Ctrl+C to stop the server.');
});
