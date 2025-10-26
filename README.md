# 🌐 Real-Time IoT Device Monitoring Dashboard

A beautiful, animated real-time IoT device monitoring dashboard built with modern web technologies. Features glassmorphism design, smooth animations, and live data visualization that makes it look like real IoT devices are actively running.

![Dashboard Preview](https://img.shields.io/badge/Status-Live%20Demo-brightgreen)
![Node.js](https://img.shields.io/badge/Node.js-18+-green)
![Socket.IO](https://img.shields.io/badge/Socket.IO-4.7+-blue)
![Chart.js](https://img.shields.io/badge/Chart.js-4.0+-orange)

## ✨ Features

### 🎨 **Beautiful Modern Design**
- **Glassmorphism UI**: Modern glass-like cards with backdrop blur effects
- **Gradient Backgrounds**: Stunning dark gradients with floating particles
- **3D Device Cards**: Elevated cards with hover animations and glowing borders
- **Realistic Device Icons**: Custom SVG icons for each sensor type

### 🔄 **Live Animations & Effects**
- **Pulsing Status Indicators**: Green dots that pulse to show device status
- **Data Flow Effects**: Animated shimmer effects across device cards
- **Metric Value Animations**: Numbers scale and glow when updated
- **Floating Particles**: Background particles for ambient effect
- **Smooth Chart Animations**: Enhanced Chart.js with smooth transitions

### 📊 **Real-Time Monitoring**
- **Live Data Streaming**: Real-time telemetry data via WebSocket
- **Device Health Monitoring**: Battery, signal strength, memory, and uptime
- **Anomaly Detection**: Automatic detection of unusual patterns
- **Predictive Alerts**: AI-powered predictive analytics
- **Data Correlation**: Cross-device data analysis and correlation

### 🚀 **Technical Features**
- **WebSocket Communication**: Real-time bidirectional communication
- **Responsive Design**: Works perfectly on all screen sizes
- **Modern JavaScript**: ES6+ features and modern APIs
- **Chart.js Integration**: Beautiful, interactive data visualizations
- **MQTT Support**: Optional MQTT broker integration

## 🛠️ **Tech Stack**

- **Backend**: Node.js, Express.js, Socket.IO
- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Styling**: Tailwind CSS, Custom CSS Animations
- **Charts**: Chart.js with date-fns adapter
- **Real-time**: WebSocket communication
- **Optional**: MQTT for IoT device integration

## 🚀 **Quick Start**

### Prerequisites
- Node.js 18+ 
- npm or yarn package manager

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/real-time-iot-dashboard.git
   cd real-time-iot-dashboard
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm run dev
   ```

4. **Open your browser**
   Navigate to `http://localhost:3000` to see the dashboard in action!

## 📱 **Dashboard Overview**

### **System Status Panel**
- Live connection status
- Active device count
- Alert monitoring
- Data point tracking
- System uptime

### **Device Cards**
- **Temperature Sensor** (TEMP-001): Real-time temperature monitoring
- **Humidity Sensor** (HUM-002): Humidity level tracking
- **Light Sensor** (LIGHT-003): Light intensity measurement

### **Real-Time Features**
- Live data updates every 2 seconds
- Animated metric values
- Status indicators with pulse effects
- Interactive charts with smooth animations

## 🔧 **API Endpoints**

- `GET /api/health` – Server health status
- `GET /api/devices` – List of all devices and latest readings
- `GET /api/metrics/latest` – Latest metrics from all devices
- `GET /api/metrics/:deviceId` – Historical data for specific device
- `GET /api/alerts` – Recent system alerts

## 🔌 **WebSocket Events**

- `telemetry` – Real-time device data
- `alert` – System alerts and notifications
- `history` – Historical data on connection
- `alerts` – Recent alerts snapshot

## 🌐 **Production Deployment**

### **Environment Variables**
```bash
PORT=3000                    # Server port
MQTT_URL=your_mqtt_url      # Optional MQTT broker URL
MQTT_USERNAME=username      # MQTT username
MQTT_PASSWORD=password      # MQTT password
MQTT_TOPIC=iot/+/data      # MQTT topic pattern
```

### **Docker Deployment**
```dockerfile
FROM node:18-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 3000
CMD ["npm", "start"]
```

## 🔗 **Integrating Real Devices**

Replace the simulator in `server.js` with your real device integration:

```javascript
// Example: MQTT Integration
const mqtt = require('mqtt');
const client = mqtt.connect('mqtt://your-broker-url');

client.on('message', (topic, payload) => {
  const data = JSON.parse(payload.toString());
  pushMetric(data.deviceId, {
    temperature: data.temperature,
    humidity: data.humidity,
    light: data.light
  });
});
```

## 🎨 **Customization**

### **Themes**
The dashboard supports dark mode by default. You can customize colors by modifying the CSS variables in the `<style>` section.

### **Adding New Devices**
1. Add device configuration in `server.js`
2. Create device card in `index.html`
3. Add chart initialization in JavaScript
4. Update metric handling logic

## 📊 **Screenshots**

![Dashboard Overview](https://via.placeholder.com/800x400/1a1a2e/ffffff?text=IoT+Dashboard+Overview)
![Device Monitoring](https://via.placeholder.com/800x400/16213e/ffffff?text=Real-time+Device+Monitoring)
![Data Visualization](https://via.placeholder.com/800x400/0c0c0c/ffffff?text=Interactive+Charts+and+Analytics)

## 🤝 **Contributing**

Contributions are welcome! Please feel free to submit a Pull Request. For major changes, please open an issue first to discuss what you would like to change.

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📝 **License**

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 **Acknowledgments**

- [Chart.js](https://www.chartjs.org/) for beautiful data visualizations
- [Socket.IO](https://socket.io/) for real-time communication
- [Tailwind CSS](https://tailwindcss.com/) for utility-first styling
- [Express.js](https://expressjs.com/) for the backend framework

## 📞 **Support**

If you have any questions or need help, please open an issue or contact us.

---

⭐ **Star this repository if you found it helpful!**


