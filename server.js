// Simple Node/Express + Socket.IO backend for real-time IoT telemetry
require('dotenv').config();
const path = require('path');
const express = require('express');
const cors = require('cors');
const http = require('http');
const { Server } = require('socket.io');
const mqtt = require('mqtt');

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
	cors: { origin: '*', methods: ['GET', 'POST'] }
});

app.use(cors());
app.use(express.json());

// Serve static files (the dashboard index.html)
app.use(express.static(__dirname));

// In-memory device store
const devices = new Map();
// Initialize a few demo devices
['device-1', 'device-2', 'device-3'].forEach((deviceId) => {
	devices.set(deviceId, { deviceId, metrics: [] });
});

// Track device health state
const deviceHealth = new Map([
	['device-1', { battery: 100, rssi: -60, memory: 30, uptime: 0 }],
	['device-2', { battery: 100, rssi: -65, memory: 35, uptime: 0 }],
	['device-3', { battery: 100, rssi: -70, memory: 25, uptime: 0 }]
]);

// Alert history
const recentAlerts = [];

// Streaming stats per device/metric for anomaly detection
// structure: stats[deviceId][metric] = { n, mean, m2 }
const stats = new Map();
function updateStats(deviceId, metric, value) {
	if (!stats.has(deviceId)) stats.set(deviceId, new Map());
	const s = stats.get(deviceId);
	const st = s.get(metric) || { n: 0, mean: 0, m2: 0 };
	const n1 = st.n + 1;
	const delta = value - st.mean;
	const mean = st.mean + delta / n1;
	const m2 = st.m2 + delta * (value - mean);
	s.set(metric, { n: n1, mean, m2 });
	return { n: n1, mean, variance: n1 > 1 ? m2 / (n1 - 1) : 0 };
}

function emitAlert(alert) {
	// keep last 100 alerts
	recentAlerts.push(alert);
	if (recentAlerts.length > 100) recentAlerts.shift();
	io.emit('alert', alert);
}

// Helper to push metric
function pushMetric(deviceId, payload) {
	const device = devices.get(deviceId);
	if (!device) return;
	// Update health before emitting
	const health = updateAndGetHealth(deviceId);
	const metric = { ...payload, ...health, device_id: deviceId, timestamp: Math.floor(Date.now() / 1000) };
	device.metrics.push(metric);
	// keep last 50
	if (device.metrics.length > 50) device.metrics.shift();
	io.emit('telemetry', metric);

	// Basic anomaly detection and predictive risk (demo quality)
	[['temperature','°C'], ['humidity','%'], ['light','lux']].forEach(([key, unit]) => {
		if (typeof payload[key] === 'number') {
			const { n, mean, variance } = updateStats(deviceId, key, payload[key]);
			const std = Math.sqrt(variance);
			if (n > 20 && std > 0) {
				const z = Math.abs((payload[key] - mean) / std);
				if (z >= 3) {
					emitAlert({
						type: 'anomaly',
						deviceId,
						metric: key,
						value: Number(payload[key].toFixed(2)),
						score: Number(z.toFixed(2)),
						message: `Anomalous ${key}=${payload[key].toFixed(2)} ${unit} (z=${z.toFixed(2)})`,
						timestamp: metric.timestamp
					});
				}
			}
			// Simple predictive risk: linear trend on last 15 samples
			const series = device.metrics
				.filter(m => typeof m[key] === 'number')
				.slice(-15)
				.map(m => ({ x: m.timestamp, y: m[key] }));
			if (series.length >= 6) {
				const { slope, intercept } = linearRegression(series);
				const horizonSec = 60 * 60 * 24; // 24h
				const future = intercept + slope * (metric.timestamp + horizonSec);
				const thresholds = heuristicThresholds(key);
				if (thresholds && ((future > thresholds.max) || (future < thresholds.min))) {
					emitAlert({
						type: 'predictive',
						deviceId,
						metric: key,
						value: Number(payload[key].toFixed(2)),
						score: Number(slope.toFixed(4)),
						message: `Projected ${key} crosses limit within 24h (proj=${future.toFixed(2)} ${unit})`,
						timestamp: metric.timestamp
					});
				}
			}
		}
	});
}

function updateAndGetHealth(deviceId) {
	const h = deviceHealth.get(deviceId) || { battery: 100, rssi: -65, memory: 30, uptime: 0 };
	// Uptime increases
	h.uptime += 2; // seconds, aligned with simulator
	// Battery drains slowly with small randomness
	h.battery = Math.max(0, h.battery - (Math.random() * 0.2));
	// RSSI fluctuates mildly
	h.rssi = Math.max(-100, Math.min(-40, h.rssi + (Math.random() * 6 - 3)));
	// Memory fluctuates but bounded 15-85
	h.memory = Math.max(15, Math.min(85, h.memory + (Math.random() * 4 - 2)));
	deviceHealth.set(deviceId, h);
	return { battery: Number(h.battery.toFixed(2)), rssi: Number(h.rssi.toFixed(0)), memory: Number(h.memory.toFixed(1)), uptime: h.uptime };
}

// REST endpoints
app.get('/api/health', (_req, res) => {
	res.json({ status: 'ok', time: new Date().toISOString() });
});

app.get('/api/devices', (_req, res) => {
	res.json(
		Array.from(devices.values()).map((d) => ({ deviceId: d.deviceId, latest: d.metrics[d.metrics.length - 1] || null }))
	);
});

app.get('/api/metrics/latest', (_req, res) => {
	const data = [];
	for (const d of devices.values()) {
		if (d.metrics.length) data.push(d.metrics[d.metrics.length - 1]);
	}
	res.json(data);
});

app.get('/api/metrics/:deviceId', (req, res) => {
	const { deviceId } = req.params;
	const device = devices.get(deviceId);
	if (!device) return res.status(404).json({ error: 'Device not found' });
	res.json(device.metrics);
});

app.get('/api/alerts', (_req, res) => {
	res.json(recentAlerts.slice(-100));
});

// Socket.IO connection
io.on('connection', (socket) => {
	// Send recent history on connect
	const history = [];
	for (const d of devices.values()) {
		history.push(...d.metrics.slice(-20));
	}
	socket.emit('history', history.sort((a, b) => a.timestamp - b.timestamp));
	// Also send recent alerts snapshot
	socket.emit('alerts', recentAlerts.slice(-20));
});

// Simple simulator to generate demo telemetry
function startSimulator() {
	setInterval(() => {
		pushMetric('device-1', { temperature: 20 + Math.random() * 10 });
		pushMetric('device-2', { humidity: 40 + Math.random() * 20 });
		pushMetric('device-3', { light: 200 + Math.random() * 50 });
	}, 2000);
}

// Utilities
function linearRegression(points) {
	// points: [{x, y}]
	const n = points.length;
	let sumX = 0, sumY = 0, sumXY = 0, sumXX = 0;
	for (const p of points) {
		sumX += p.x; sumY += p.y; sumXY += p.x * p.y; sumXX += p.x * p.x;
	}
	const denom = (n * sumXX - sumX * sumX) || 1;
	const slope = (n * sumXY - sumX * sumY) / denom;
	const intercept = (sumY - slope * sumX) / n;
	return { slope, intercept };
}

function heuristicThresholds(metric) {
	switch (metric) {
		case 'temperature': return { min: 0, max: 80 };
		case 'humidity': return { min: 5, max: 95 };
		case 'light': return { min: 0, max: 2000 };
		default: return null;
	}
}

const PORT = process.env.PORT || 3000;
server.listen(PORT, () => {
	console.log(`Server running on http://localhost:${PORT}`);
	startSimulator();
});

// Optional MQTT ingestion (TCP or WebSocket URL)
// Configure via env: MQTT_URL, MQTT_USERNAME, MQTT_PASSWORD, MQTT_TOPIC (e.g., iot/+/data)
const MQTT_URL = process.env.MQTT_URL || '';
const MQTT_USERNAME = process.env.MQTT_USERNAME || '';
const MQTT_PASSWORD = process.env.MQTT_PASSWORD || '';
const MQTT_TOPIC = process.env.MQTT_TOPIC || '';

if (MQTT_URL && MQTT_TOPIC) {
	const client = mqtt.connect(MQTT_URL, {
		username: MQTT_USERNAME || undefined,
		password: MQTT_PASSWORD || undefined,
		protocolVersion: 5,
		reconnectPeriod: 2000
	});

	client.on('connect', () => {
		console.log('MQTT connected');
		client.subscribe(MQTT_TOPIC, (err) => {
			if (err) console.error('MQTT subscribe error', err);
			else console.log('Subscribed to', MQTT_TOPIC);
		});
	});

	client.on('message', (topic, payload) => {
		try {
			const data = JSON.parse(payload.toString());
			// Expected: { device_id, temperature?, humidity?, light?, timestamp? }
			const deviceId = data.device_id || inferDeviceIdFromTopic(topic);
			pushMetric(deviceId, {
				temperature: data.temperature,
				humidity: data.humidity,
				light: data.light
			});
		} catch (e) {
			console.error('MQTT message parse error', e);
		}
	});

	client.on('error', (e) => console.error('MQTT error', e));
}

function inferDeviceIdFromTopic(topic) {
	// simple heuristic for topics like iot/{deviceId}/data
	const parts = String(topic).split('/');
	return parts.length >= 2 ? parts[1] : 'unknown-device';
}


