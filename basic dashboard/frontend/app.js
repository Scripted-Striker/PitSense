
class PitSenseDashboard {
  constructor() {
    this.apiBaseUrl = 'http://localhost:3000/api';
    this.refreshInterval = 30000;
    this.refreshTimer = null;
    this.isOnline = true;
    
    this.WEATHER_API_KEY = 'YOUR_OPENWEATHERMAP_API_KEY';
    this.MINE_LAT = '39.5230';
    this.MINE_LON = '-119.8160';
    
    this.init();
  }

  init() {
    try {
      console.log('Initializing PitSense Dashboard...');
      this.loadAllData();
      this.startAutoRefresh();
      this.setupEventListeners();
      console.log('Dashboard initialized successfully');
    } catch (error) {
      console.error('Failed to initialize dashboard:', error);
      this.showErrorMessage('Failed to initialize dashboard');
    }
  }


  async getRiskScore() {
    try {
      const response = await fetch(`${this.apiBaseUrl}/risk-score`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      return response.json();
    } catch (error) {
      console.error('Error fetching risk score:', error);
      throw error;
    }
  }

  async getZoneAlerts() {
    try {
      const response = await fetch(`${this.apiBaseUrl}/zone-alerts`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      return response.json();
    } catch (error) {
      console.error('Error fetching zone alerts:', error);
      throw error;
    }
  }

  async getZoneRiskLevels() {
    try {
      const response = await fetch(`${this.apiBaseUrl}/zone-risks`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      return response.json();
    } catch (error) {
      console.error('Error fetching zone risk levels:', error);
      throw error;
    }
  }

  async getSuggestedActions() {
    try {
      const response = await fetch(`${this.apiBaseUrl}/actions`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      return response.json();
    } catch (error) {
      console.error('Error fetching suggested actions:', error);
      throw error;
    }
  }

  async getWeatherData() {
    if (this.WEATHER_API_KEY === 'YOUR_OPENWEATHERMAP_API_KEY') {
        console.warn('OpenWeatherMap API key is not set. Using mocked data from backend.');
        const response = await fetch(`${this.apiBaseUrl}/weather`, { method: 'GET' });
        if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
        return response.json();
    }
    
    const url = `https://api.openweathermap.org/data/2.5/weather?lat=${this.MINE_LAT}&lon=${this.MINE_LON}&units=metric&appid=${this.WEATHER_API_KEY}`;
    
    try {
        const response = await fetch(url);
        if (!response.ok) {
            throw new Error(`OpenWeatherMap API error! Status: ${response.status}`);
        }
        const data = await response.json();
        const windSpeedKmh = Math.round(data.wind.speed * 3.6); 
        const tempC = Math.round(data.main.temp);
        
        let rainfallProb = 0;
        if (data.weather[0].main.includes('Rain') || data.weather[0].main.includes('Drizzle')) {
            rainfallProb = Math.floor(Math.random() * 50) + 50; 
        } else if (data.weather[0].main.includes('Clouds')) {
             rainfallProb = Math.floor(Math.random() * 30); 
        }
        
        return {
            rainfallProbability: rainfallProb,
            windSpeed: windSpeedKmh,
            temperature: tempC,
        };

    } catch (error) {
        console.error('Error fetching real weather data:', error);
        throw error;
    }
  }

  async getSystemStatus() {
    try {
      const response = await fetch(`${this.apiBaseUrl}/status`, {
        method: 'GET',
        headers: { 'Content-Type': 'application/json' },
      });
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      return response.json();
    } catch (error) {
      console.error('Error fetching system status:', error);
      throw error;
    }
  }

  async acknowledgeAlert(alertId) {
    try {
      const response = await fetch(`${this.apiBaseUrl}/alerts/${alertId}/acknowledge`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ acknowledgedAt: new Date().toISOString(), acknowledgedBy: 'Dashboard User' }),
      });
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      return response.json();
    } catch (error) {
      console.error('Error acknowledging alert:', error);
      throw error;
    }
  }

  async generateReport(reportType = 'daily') {
    try {
      const response = await fetch(`${this.apiBaseUrl}/reports/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ type: reportType, timestamp: new Date().toISOString() }),
      });
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      return response.json();
    } catch (error) {
      console.error('Error generating report:', error);
      throw error;
    }
  }

  async sendNotification(message, priority = 'medium') {
    try {
      const response = await fetch(`${this.apiBaseUrl}/notifications/send`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message, priority, timestamp: new Date().toISOString() }),
      });
      if (!response.ok) throw new Error(`HTTP error! status: ${response.status}`);
      return response.json();
    } catch (error) {
      console.error('Error sending notification:', error);
      throw error;
    }
  }


  async loadAllData() {
    try {
      console.log('Loading dashboard data...');
      
      const [riskScore, zoneAlerts, zoneRisks, actions, weather, systemStatus] = await Promise.allSettled([
        this.getRiskScore(),
        this.getZoneAlerts(),
        this.getZoneRiskLevels(),
        this.getSuggestedActions(),
        this.getWeatherData(),
        this.getSystemStatus()
      ]);

      if (riskScore.status === 'fulfilled') this.updateRiskScore(riskScore.value);
      if (zoneAlerts.status === 'fulfilled') this.updateZoneAlerts(zoneAlerts.value);
      if (zoneRisks.status === 'fulfilled') this.updateZoneRiskLevels(zoneRisks.value);
      if (actions.status === 'fulfilled') this.updateSuggestedActions(actions.value);
      if (weather.status === 'fulfilled') this.updateWeatherData(weather.value);
      if (systemStatus.status === 'fulfilled') this.updateSystemStatus(systemStatus.value);
      this.updateLastUpdateTime();
    } catch (error) {
      console.error('Error loading dashboard data:', error);
      this.handleConnectionError();
    }
  }


  updateRiskScore(data) {
    try {
      const score = data.score || 0;
      const trend = data.trend || 'stable';
      this.updateSpeedometer(score);
      const statusElement = document.getElementById('risk-score-comment');
      if (statusElement) {
        let statusText = '';
        let statusColor = '';
        switch (trend) {
          case 'increasing':
            statusText = 'Increasing Risk';
            statusColor = '#ef4444';
            break;
          case 'decreasing':
            statusText = 'Decreasing Risk';
            statusColor = '#10b981';
            break;
          default:
            statusText = 'Stable Risk';
            statusColor = '#f59e0b';
        }
        statusElement.textContent = statusText;
        statusElement.style.color = statusColor;
      }
    } catch (error) {
      console.error('Error updating risk score:', error);
    }
  }

  updateSpeedometer(value) {
    const clampedValue = Math.max(0, Math.min(100, value));
    const needle = document.querySelector('.speedometer-needle');
    if (needle) {
      const rotation = (clampedValue / 100) * 180 - 90;
      needle.style.transform = `rotate(${rotation}deg)`;
    }
    const progressArc = document.querySelector('.speedometer-progress');
    if (progressArc) {
      const circumference = 204;
      const offset = circumference - (clampedValue / 100) * circumference;
      progressArc.style.strokeDashoffset = offset;
    }
    const scoreElement = document.querySelector('.score-number');
    if (scoreElement) {
      this.animateNumber(scoreElement, parseInt(scoreElement.textContent) || 0, clampedValue, 1000);
    }
  }

  updateZoneAlerts(alerts) {
    try {
      alerts.forEach(alert => {
        const alertElement = document.getElementById(alert.zoneId);
        if (alertElement) {
          alertElement.textContent = `${alert.zoneName}: ${alert.message}`;
          alertElement.className = `alert ${alert.severity}`;
        }
      });
    } catch (error) {
      console.error('Error updating zone alerts:', error);
    }
  }

  updateZoneRiskLevels(zones) {
    try {
      zones.forEach((zone, index) => {
        const riskItems = document.querySelectorAll('.risk-level-item');
        if (riskItems[index]) {
          const label = riskItems[index].querySelector('.risk-level-label span');
          const value = riskItems[index].querySelector('.risk-level-value');
          const progressBar = riskItems[index].querySelector('.progress-bar');
          if (label) label.textContent = zone.name;
          if (value) value.textContent = `${zone.riskPercentage}%`;
          if (progressBar) {
            progressBar.style.width = `${zone.riskPercentage}%`;
            progressBar.className = `progress-bar ${zone.riskLevel}`;
          }
        }
      });
    } catch (error) {
      console.error('Error updating zone risk levels:', error);
    }
  }

  updateSuggestedActions(actions) {
    try {
      const actionsList = document.querySelector('.actions ul');
      if (actionsList) {
        actionsList.innerHTML = '';
        actions.forEach(action => {
          const li = document.createElement('li');
          li.className = action.priority;
          li.textContent = action.description;
          actionsList.appendChild(li);
        });
      }
    } catch (error) {
      console.error('Error updating suggested actions:', error);
    }
  }

  updateWeatherData(weather) {
    try {
      const weatherItems = document.querySelectorAll('.weather-item');
      if (weatherItems[0]) {
        const valueElement = weatherItems[0].querySelector('.weather-value');
        if (valueElement) valueElement.textContent = `${weather.rainfallProbability}%`;
      }
      if (weatherItems[1]) {
        const valueElement = weatherItems[1].querySelector('.weather-value');
        if (valueElement) valueElement.textContent = `${weather.windSpeed} km/h`;
      }
      if (weatherItems[2]) {
        const valueElement = weatherItems[2].querySelector('.weather-value');
        if (valueElement) valueElement.textContent = `${weather.temperature}°C`;
      }
    } catch (error) {
      console.error('Error updating weather data:', error);
    }
  }

  updateSystemStatus(status) {
    try {
      const statusElement = document.querySelector('.status');
      if (statusElement) {
        const isOnline = status.online;
        statusElement.textContent = isOnline ? '● System Online' : '● System Offline';
        statusElement.style.color = isOnline ? '#10b981' : '#ef4444';
        this.isOnline = isOnline;
        if (isOnline) {
            this.startStatusPulse(statusElement);
        } else {
            this.stopStatusPulse(statusElement);
        }
      }
    } catch (error) {
      console.error('Error updating system status:', error);
    }
  }

  startStatusPulse(element) {
      if (element && !element.classList.contains('pulsing')) {
          element.classList.add('pulsing');
      }
  }

  stopStatusPulse(element) {
      if (element && element.classList.contains('pulsing')) {
          element.classList.remove('pulsing');
      }
  }

  updateLastUpdateTime() {
    const lastUpdateElement = document.querySelector('.last-update');
    if (lastUpdateElement) {
      const now = new Date();
      lastUpdateElement.textContent = `Last Update: ${now.toLocaleDateString()}, ${now.toLocaleTimeString()}`;
    }
  }



  animateNumber(element, start, end, duration) {
    const range = end - start;
    const startTime = Date.now();
    const updateNumber = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easeOut = 1 - Math.pow(1 - progress, 3);
      const current = Math.round(start + range * easeOut);
      element.textContent = current;
      if (progress < 1) {
        requestAnimationFrame(updateNumber);
      }
    };
    requestAnimationFrame(updateNumber);
  }

  handleConnectionError() {
    const statusElement = document.querySelector('.status');
    if (statusElement) {
      statusElement.textContent = '● Connection Error';
      statusElement.style.color = '#ef4444';
    }
    this.showErrorMessage('Connection error. Retrying...');
    setTimeout(() => { this.loadAllData(); }, 5000);
  }

  showErrorMessage(message) {
    console.error(message);
    let errorDiv = document.getElementById('error-notification');
    if (!errorDiv) {
      errorDiv = document.createElement('div');
      errorDiv.id = 'error-notification';
      errorDiv.style.cssText = `
        position: fixed; top: 20px; right: 20px; background: linear-gradient(135deg, #ef4444, #dc2626);
        color: white; padding: 15px 20px; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.3);
        z-index: 1000; font-size: 14px; max-width: 300px;
      `;
      document.body.appendChild(errorDiv);
    }
    errorDiv.textContent = message;
    setTimeout(() => { if (errorDiv) { errorDiv.remove(); } }, 5000);
  }


  setupEventListeners() {
    const ackButton = document.querySelector('button.danger');
    if (ackButton) ackButton.addEventListener('click', () => this.handleAcknowledgeAlert());
    const reportButton = document.querySelector('button.primary-blue');
    if (reportButton) reportButton.addEventListener('click', () => this.handleGenerateReport());
    const notifyButton = document.querySelector('button.secondary-teal');
    if (notifyButton) notifyButton.addEventListener('click', () => this.handleSendNotification());
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden && this.isOnline) this.loadAllData();
    });
    window.addEventListener('online', () => { this.loadAllData(); });
    window.addEventListener('offline', () => { this.handleConnectionError(); });
  }

  async handleAcknowledgeAlert() {
    try {
      await this.acknowledgeAlert('current-alert');
      this.showSuccessMessage('Alert acknowledged successfully');
      await this.loadAllData();
    } catch (error) {
      this.showErrorMessage('Failed to acknowledge alert');
    }
  }

  async handleGenerateReport() {
    try {
      const result = await this.generateReport('daily');
      this.showSuccessMessage('Report generated successfully');
      if (result.downloadUrl) window.open(result.downloadUrl, '_blank');
    } catch (error) {
      this.showErrorMessage('Failed to generate report');
    }
  }

  async handleSendNotification() {
    try {
      const message = 'Dashboard notification sent from PitSense system';
      await this.sendNotification(message, 'high');
      this.showSuccessMessage('Notification sent successfully');
    } catch (error) {
      this.showErrorMessage('Failed to send notification');
    }
  }

  showSuccessMessage(message) {
    let successDiv = document.getElementById('success-notification');
    if (!successDiv) {
      successDiv = document.createElement('div');
      successDiv.id = 'success-notification';
      successDiv.style.cssText = `
        position: fixed; top: 20px; right: 20px; background: linear-gradient(135deg, #10b981, #059669);
        color: white; padding: 15px 20px; border-radius: 8px; box-shadow: 0 4px 12px rgba(0,0,0,0.3);
        z-index: 1000; font-size: 14px; max-width: 300px;
      `;
      document.body.appendChild(successDiv);
    }
    successDiv.textContent = message;
    setTimeout(() => { if (successDiv) { successDiv.remove(); } }, 3000);
  }



  startAutoRefresh() {
    this.stopAutoRefresh();
    this.refreshTimer = setInterval(() => {
      if (this.isOnline && !document.hidden) this.loadAllData();
    }, this.refreshInterval);
    console.log(`Auto-refresh started (${this.refreshInterval/1000}s interval)`);
  }

  stopAutoRefresh() {
    if (this.refreshTimer) {
      clearInterval(this.refreshTimer);
      this.refreshTimer = null;
    }
  }

  setRefreshInterval(intervalMs) {
    this.refreshInterval = intervalMs;
    this.startAutoRefresh();
    console.log(`Refresh interval updated to ${intervalMs/1000}s`);
  }

  async refresh() { await this.loadAllData(); }
  getCurrentData() {
    return {
      riskScore: document.querySelector('.score-number')?.textContent || '0',
      isOnline: this.isOnline,
      lastUpdate: document.querySelector('.last-update')?.textContent || 'Never'
    };
  }
  destroy() {
    this.stopAutoRefresh();
    console.log('Dashboard destroyed');
  }
}

function initMap() {
  const mineCenter = { lat: 39.5230, lng: -119.8160 };
  const defaultZoom = 14; 
  const map = new google.maps.Map(document.getElementById('map'), {
    zoom: defaultZoom,
    center: mineCenter,
    mapTypeId: google.maps.MapTypeId.HYBRID 
  });
  new google.maps.Marker({
    position: mineCenter,
    map: map,
    title: 'Mine Site Center',
  });
}

let dashboard = null;

document.addEventListener('DOMContentLoaded', function() {
  dashboard = new PitSenseDashboard();
});

window.PitSenseDashboard = dashboard;
