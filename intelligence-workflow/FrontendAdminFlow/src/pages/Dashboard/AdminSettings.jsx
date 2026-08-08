import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Settings, Globe, Shield, Bell, Zap, 
  Database, Mail, ChevronDown, Save, 
  Eye, EyeOff, RefreshCw,
  CheckCircle
} from 'lucide-react';
import toast from '../../components/toast';

const AdminSettings = () => {
  const [activeTab, setActiveTab] = useState('General');
  const [isMaintenanceMode, setIsMaintenanceMode] = useState(false);
  const [isSaved, setIsSaved] = useState(false);
  const saveToastShownRef = useRef(false);

  const handleSave = () => {
    // Prevent duplicate toasts on rapid clicks
    if (saveToastShownRef.current) return;
    
    saveToastShownRef.current = true;
    toast.success("Settings Saved", "All settings have been updated successfully");
    
    setIsSaved(true);
    
    setTimeout(() => {
      setIsSaved(false);
      saveToastShownRef.current = false;
    }, 3000);
  };

  const [emailSettings, setEmailSettings] = useState({
    smtpHost: 'Support hub',
    smtpPort: '587',
    fromAddress: 'noreply@supporthub.io'
  });

  const [storageSettings, setStorageSettings] = useState({
    retention: '365',
    backupFrequency: 'Daily',
    compression: true,
    usage: [
      { label: 'Execution Logs', current: 4.2, total: 10, color: 'bg-[#8B5CF6]' },
      { label: 'Audit Trails', current: 1.8, total: 5, color: 'bg-[#6366F1]' },
      { label: 'Attachments', current: 8.1, total: 20, color: 'bg-[#3B82F6]' },
    ]
  });

  const [integrationSettings, setIntegrationSettings] = useState({
    autoRetry: true,
    debugMode: false,
    services: [
      { name: 'Stripe', status: 'Connected', color: 'green' },
      { name: 'Slack', status: 'Degraded', color: 'orange' },
      { name: 'Salesforce', status: 'Connected', color: 'green' },
      { name: 'Jira', status: 'Connected', color: 'green' },
      { name: 'HubSpot', status: 'Disconnected', color: 'gray' },
    ]
  });

  const [notificationSettings, setNotificationSettings] = useState({
    emailAlerts: true,
    slaBreach: true,
    aiAnomaly: true,
    weeklySummary: true
  });

  const [securitySettings, setSecuritySettings] = useState({
    twoFactor: true,
    sso: false,
    sessionTimeout: '8',
    auditLogging: true,
    ipWhitelist: false,
    apiSecret: '••••••••••••••••••••••••••••'
  });

  const [showApiKey, setShowApiKey] = useState(false);

  const tabs = [
    { id: 'General', icon: Globe, label: 'General' },
    { id: 'Security', icon: Shield, label: 'Security' },
    { id: 'Notifications', icon: Bell, label: 'Notifications' },
    { id: 'Integrations', icon: Zap, label: 'Integrations' },
    { id: 'Storage', icon: Database, label: 'Data & Storage' },
    { id: 'Email', icon: Mail, label: 'Email' },
  ];

  // Toast helper functions for settings changes
  const handleMaintenanceToggle = () => {
    const newValue = !isMaintenanceMode;
    setIsMaintenanceMode(newValue);
    toast.success("Maintenance Mode", newValue ? "Maintenance mode has been enabled" : "Maintenance mode has been disabled");
  };

  const handle2FAToggle = () => {
    const newValue = !securitySettings.twoFactor;
    setSecuritySettings({...securitySettings, twoFactor: newValue});
    toast.success("Two-Factor Authentication", newValue ? "2FA has been enabled" : "2FA has been disabled");
  };

  const handleSSOToggle = () => {
    const newValue = !securitySettings.sso;
    setSecuritySettings({...securitySettings, sso: newValue});
    toast.success("Single Sign-On (SSO)", newValue ? "SSO has been enabled" : "SSO has been disabled");
  };

  const handleAuditLoggingToggle = () => {
    const newValue = !securitySettings.auditLogging;
    setSecuritySettings({...securitySettings, auditLogging: newValue});
    toast.success("Audit Logging", newValue ? "Audit logging has been enabled" : "Audit logging has been disabled");
  };

  const handleIpWhitelistToggle = () => {
    const newValue = !securitySettings.ipWhitelist;
    setSecuritySettings({...securitySettings, ipWhitelist: newValue});
    toast.success("IP Whitelist", newValue ? "IP whitelist has been enabled" : "IP whitelist has been disabled");
  };

  const handleRegenerateApiKey = () => {
    setSecuritySettings({...securitySettings, apiSecret: '••••••••••••••••••••••••••••'});
    toast.success("API Key Regenerated", "A new API secret key has been generated");
  };

  const handleSessionTimeoutChange = (value) => {
    setSecuritySettings({...securitySettings, sessionTimeout: value});
    toast.info("Session Timeout", `Session timeout set to ${value} hours`);
  };

  const handleRetentionChange = (value) => {
    setStorageSettings({...storageSettings, retention: value});
    toast.info("Data Retention", `Data retention period set to ${value} days`);
  };

  const handleBackupFrequencyChange = (value) => {
    setStorageSettings({...storageSettings, backupFrequency: value});
    toast.info("Backup Frequency", `Backup frequency set to ${value}`);
  };

  const handleCompressionToggle = () => {
    const newValue = !storageSettings.compression;
    setStorageSettings({...storageSettings, compression: newValue});
    toast.success("Data Compression", newValue ? "Data compression has been enabled" : "Data compression has been disabled");
  };

  const handleAutoRetryToggle = () => {
    const newValue = !integrationSettings.autoRetry;
    setIntegrationSettings({...integrationSettings, autoRetry: newValue});
    toast.success("Auto-Retry", newValue ? "Auto-retry for failed calls has been enabled" : "Auto-retry for failed calls has been disabled");
  };

  const handleDebugModeToggle = () => {
    const newValue = !integrationSettings.debugMode;
    setIntegrationSettings({...integrationSettings, debugMode: newValue});
    toast.success("Debug Mode", newValue ? "Debug mode has been enabled" : "Debug mode has been disabled");
  };

  const handleSendTestEmail = () => {
    toast.success("Test Email Sent", "A test email has been sent to the configured address");
  };

  const handleNotificationToggle = (setting, label) => {
    const newValue = !notificationSettings[setting];
    setNotificationSettings({...notificationSettings, [setting]: newValue});
    toast.success(label, newValue ? `${label} has been enabled` : `${label} has been disabled`);
  };

  return (
    <div className="flex flex-col gap-6 pb-10 font-['Inter'] relative">
      {/* Header */}
      <div className="flex justify-between items-start pt-8">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-3">
            <div className="text-[#5D5FEF] bg-blue-50 dark:bg-blue-900/20 p-2 rounded-xl">
              <Settings size={32} />
            </div>
            <h1 className="text-[32px] font-bold text-gray-900 dark:text-white tracking-tight">System Settings</h1>
          </div>
          <p className="text-[14px] text-gray-500 dark:text-gray-400 mt-1 ml-2">
            Configure platform-wide settings and preferences
          </p>
        </div>
        <button 
          onClick={handleSave}
          className={`flex items-center gap-2 px-6 py-3 rounded-[12px] font-bold transition-all shadow-lg active:scale-95 text-sm ${
            isSaved 
              ? 'bg-[#008000] text-white shadow-green-900/10' 
              : 'bg-[#5D5FEF] text-white shadow-indigo-500/10 hover:bg-[#4D4FDF]'
          }`}
        >
          {isSaved ? <CheckCircle size={20} strokeWidth={2.5} /> : <Save size={18} />}
          {isSaved ? 'Saved' : 'Save Changes'}
        </button>
      </div>

      <div className="flex flex-col lg:flex-row gap-8 mt-6">
        {/* Settings Sidebar Tabs */}
        <div className="w-full lg:w-64 flex flex-col gap-2">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-3 px-5 py-3 rounded-xl transition-all duration-300 ${
                  isActive 
                    ? 'bg-blue-50 dark:bg-blue-900/20 text-[#5D5FEF] font-bold' 
                    : 'text-gray-500 hover:bg-gray-50 dark:hover:bg-gray-800/50 hover:text-gray-700 dark:hover:text-gray-300'
                }`}
              >
                <tab.icon size={20} strokeWidth={isActive ? 2.5 : 2} />
                <span className="text-[15px]">{tab.label}</span>
              </button>
            );
          })}
        </div>

        {/* Settings Content Area */}
        <div className="flex-1 bg-white dark:bg-[#0F172A] rounded-[24px] border border-gray-100 dark:border-gray-800 shadow-sm p-12 min-h-[600px]">
          <AnimatePresence mode="wait">
            {activeTab === 'General' && (
              <motion.div
                key="general"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-0"
              >
                <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-12">General Configuration</h3>
                
                <div className="space-y-0 max-w-full">
                  {/* Organization Name */}
                  <div className="flex items-center justify-between py-10 border-b border-gray-50 dark:border-gray-800/50">
                    <div className="flex flex-col gap-1">
                      <h4 className="font-bold text-gray-800 dark:text-gray-100 text-[15px]">Organization Name</h4>
                      <p className="text-[13px] text-gray-400 dark:text-gray-500 font-medium tracking-tight leading-none">The display name of your organization</p>
                    </div>
                    <input 
                      type="text" 
                      defaultValue="Support Hub"
                      className="w-[260px] px-4 py-2.5 bg-white dark:bg-gray-800/20 border border-gray-100 dark:border-gray-800 rounded-[12px] text-sm outline-none transition-all dark:text-gray-300 text-gray-700 shadow-sm"
                    />
                  </div>

                  {/* Timezone */}
                  <div className="flex items-center justify-between py-10 border-b border-gray-50 dark:border-gray-800/50">
                    <div className="flex flex-col gap-1">
                      <h4 className="font-bold text-gray-800 dark:text-gray-100 text-[15px]">Timezone</h4>
                      <p className="text-[13px] text-gray-400 dark:text-gray-500 font-medium tracking-tight leading-none">Default timezone for all system timestamps</p>
                    </div>
                    <div className="relative w-[260px]">
                      <select className="w-full appearance-none px-5 py-2.5 bg-white dark:bg-gray-800/20 border border-[#5D5FEF] dark:border-[#5D5FEF] rounded-2xl text-sm outline-none transition-all dark:text-gray-300 pr-10 cursor-pointer text-gray-700 shadow-sm">
                        <option>UTC-5 (Eastern Time)</option>
                        <option>UTC-6 (Central Time)</option>
                        <option>UTC-7 (Mountain Time)</option>
                        <option>UTC-8 (Pacific Time)</option>
                        <option>UTC+0 (Greenwich)</option>
                        <option>UTC+1 (Central Europe)</option>
                      </select>
                      <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-800 dark:text-gray-200 pointer-events-none" size={20} strokeWidth={3} />
                    </div>
                  </div>

                  {/* Default Language */}
                  <div className="flex items-center justify-between py-10 border-b border-gray-50 dark:border-gray-800/50">
                    <div className="flex flex-col gap-1">
                      <h4 className="font-bold text-gray-800 dark:text-gray-100 text-[15px]">Default Language</h4>
                      <p className="text-[13px] text-gray-400 dark:text-gray-500 font-medium tracking-tight leading-none">Platform-wide interface language</p>
                    </div>
                    <input 
                      type="text" 
                      defaultValue="English (US)"
                      className="w-[260px] px-4 py-2.5 bg-white dark:bg-gray-800/20 border border-gray-100 dark:border-gray-800 rounded-[12px] text-sm outline-none transition-all dark:text-gray-300 text-gray-700 shadow-sm"
                    />
                  </div>

                  {/* Maintenance Mode */}
                  <div className="flex items-center justify-between py-10">
                    <div className="flex flex-col gap-1">
                      <h4 className="font-bold text-gray-800 dark:text-gray-100 text-[15px]">Maintenance Mode</h4>
                      <p className="text-[13px] text-gray-400 dark:text-gray-500 font-medium tracking-tight leading-none">Temporarily restrict access for maintenance</p>
                    </div>
                    <button 
                      onClick={handleMaintenanceToggle}
                      className={`w-[52px] h-[28px] rounded-full relative transition-all duration-300 ${
                        isMaintenanceMode ? 'bg-[#5D5FEF]' : 'bg-[#E5E7EB] dark:bg-gray-700'
                      }`}
                    >
                      <motion.div 
                        animate={{ x: isMaintenanceMode ? 26 : 3 }}
                        className="absolute top-1 w-5 h-5 bg-white rounded-full shadow-md"
                      />
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'Security' && (
              <motion.div
                key="security"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-0"
              >
                <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-12">Security Settings</h3>
                
                <div className="space-y-0 max-w-full">
                  {/* 2FA */}
                  <div className="flex items-center justify-between py-10 border-b border-gray-50 dark:border-gray-800/50">
                    <div className="flex flex-col gap-1">
                      <h4 className="font-bold text-gray-800 dark:text-gray-100 text-[15px]">Two-Factor Authentication</h4>
                      <p className="text-[13px] text-gray-400 dark:text-gray-500 font-medium tracking-tight leading-none">Require Two Factor While login</p>
                    </div>
                    <button 
                      onClick={handle2FAToggle}
                      className={`w-[52px] h-[28px] rounded-full relative transition-all duration-300 ${
                        securitySettings.twoFactor ? 'bg-[#5D5FEF]' : 'bg-[#E5E7EB] dark:bg-gray-700'
                      }`}
                    >
                      <motion.div 
                        animate={{ x: securitySettings.twoFactor ? 26 : 3 }}
                        className="absolute top-1 w-5 h-5 bg-white rounded-full shadow-md"
                      />
                    </button>
                  </div>

                  {/* SSO */}
                  <div className="flex items-center justify-between py-10 border-b border-gray-50 dark:border-gray-800/50">
                    <div className="flex flex-col gap-1">
                      <h4 className="font-bold text-gray-800 dark:text-gray-100 text-[15px]">Single Sign-On (SSO)</h4>
                      <p className="text-[13px] text-gray-400 dark:text-gray-500 font-medium tracking-tight leading-none">Enable SAML 2.0 / OAuth SSO integration</p>
                    </div>
                    <button 
                      onClick={handleSSOToggle}
                      className={`w-[52px] h-[28px] rounded-full relative transition-all duration-300 ${
                        securitySettings.sso ? 'bg-[#5D5FEF]' : 'bg-[#E5E7EB] dark:bg-gray-700'
                      }`}
                    >
                      <motion.div 
                        animate={{ x: securitySettings.sso ? 26 : 3 }}
                        className="absolute top-1 w-5 h-5 bg-white rounded-full shadow-md"
                      />
                    </button>
                  </div>

                  {/* Session Timeout */}
                  <div className="flex items-center justify-between py-10 border-b border-gray-50 dark:border-gray-800/50">
                    <div className="flex flex-col gap-1">
                      <h4 className="font-bold text-gray-800 dark:text-gray-100 text-[15px]">Session Timeout</h4>
                      <p className="text-[13px] text-gray-400 dark:text-gray-500 font-medium tracking-tight leading-none">Auto-logout after inactivity (hours)</p>
                    </div>
                    <input 
                      type="text" 
                      value={securitySettings.sessionTimeout}
                      onChange={(e) => handleSessionTimeoutChange(e.target.value)}
                      className="w-[80px] px-4 py-2.5 bg-white dark:bg-gray-800/20 border border-gray-100 dark:border-gray-800 rounded-[12px] text-sm outline-none transition-all dark:text-gray-300 text-gray-700 text-center shadow-sm"
                    />
                  </div>

                  {/* Audit Logging */}
                  <div className="flex items-center justify-between py-10 border-b border-gray-50 dark:border-gray-800/50">
                    <div className="flex flex-col gap-1">
                      <h4 className="font-bold text-gray-800 dark:text-gray-100 text-[15px]">Audit Logging</h4>
                      <p className="text-[13px] text-gray-400 dark:text-gray-500 font-medium tracking-tight leading-none">Log all user actions for compliance</p>
                    </div>
                    <button 
                      onClick={handleAuditLoggingToggle}
                      className={`w-[52px] h-[28px] rounded-full relative transition-all duration-300 ${
                        securitySettings.auditLogging ? 'bg-[#5D5FEF]' : 'bg-[#E5E7EB] dark:bg-gray-700'
                      }`}
                    >
                      <motion.div 
                        animate={{ x: securitySettings.auditLogging ? 26 : 3 }}
                        className="absolute top-1 w-5 h-5 bg-white rounded-full shadow-md"
                      />
                    </button>
                  </div>

                  {/* IP Whitelist */}
                  <div className="flex items-center justify-between py-10 border-b border-gray-50 dark:border-gray-800/50">
                    <div className="flex flex-col gap-1">
                      <h4 className="font-bold text-gray-800 dark:text-gray-100 text-[15px]">IP Whitelist</h4>
                      <p className="text-[13px] text-gray-400 dark:text-gray-500 font-medium tracking-tight leading-none">Restrict access to approved IP ranges</p>
                    </div>
                    <button 
                      onClick={handleIpWhitelistToggle}
                      className={`w-[52px] h-[28px] rounded-full relative transition-all duration-300 ${
                        securitySettings.ipWhitelist ? 'bg-[#5D5FEF]' : 'bg-[#E5E7EB] dark:bg-gray-700'
                      }`}
                    >
                      <motion.div 
                        animate={{ x: securitySettings.ipWhitelist ? 26 : 3 }}
                        className="absolute top-1 w-5 h-5 bg-white rounded-full shadow-md"
                      />
                    </button>
                  </div>

                  {/* API Secret Key */}
                  <div className="flex items-center justify-between py-10">
                    <div className="flex flex-col gap-1">
                      <h4 className="font-bold text-gray-800 dark:text-gray-100 text-[15px]">API Secret Key</h4>
                      <p className="text-[13px] text-gray-400 dark:text-gray-500 font-medium tracking-tight leading-none">System-level API key for integrations</p>
                    </div>
                    <div className="relative flex items-center gap-3">
                      <div className="relative w-[340px]">
                        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                          <Shield size={16} />
                        </div>
                        <input 
                          type={showApiKey ? "text" : "password"}
                          value={securitySettings.apiSecret}
                          className="w-full pl-10 pr-24 py-3 bg-white dark:bg-gray-800/20 border border-gray-100 dark:border-gray-800 rounded-[12px] text-sm outline-none transition-all dark:text-gray-300 text-gray-700 shadow-sm font-mono tracking-widest"
                          readOnly
                        />
                        <div className="absolute right-3 top-1/2 -translate-y-1/2 flex items-center gap-2">
                          <button 
                            onClick={() => setShowApiKey(!showApiKey)}
                            className="text-gray-400 hover:text-blue-500 transition-colors p-1"
                          >
                            {showApiKey ? <EyeOff size={16} /> : <Eye size={16} />}
                          </button>
                          <button 
                            onClick={handleRegenerateApiKey}
                            className="text-gray-400 hover:text-blue-500 transition-colors p-1"
                          >
                            <RefreshCw size={16} />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'Notifications' && (
              <motion.div
                key="notifications"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-0"
              >
                <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-12">Notification Preferences</h3>
                
                <div className="space-y-0 max-w-full">
                  {/* Email Alerts */}
                  <div className="flex items-center justify-between py-10 border-b border-gray-50 dark:border-gray-800/50">
                    <div className="flex flex-col gap-1">
                      <h4 className="font-bold text-gray-800 dark:text-gray-100 text-[15px]">Email Alerts</h4>
                      <p className="text-[13px] text-gray-400 dark:text-gray-500 font-medium tracking-tight leading-none">Send email notifications for critical events</p>
                    </div>
                    <button 
                      onClick={() => handleNotificationToggle('emailAlerts', 'Email Alerts')}
                      className={`w-[52px] h-[28px] rounded-full relative transition-all duration-300 ${
                        notificationSettings.emailAlerts ? 'bg-[#5D5FEF]' : 'bg-[#E5E7EB] dark:bg-gray-700'
                      }`}
                    >
                      <motion.div 
                        animate={{ x: notificationSettings.emailAlerts ? 26 : 3 }}
                        className="absolute top-1 w-5 h-5 bg-white rounded-full shadow-md"
                      />
                    </button>
                  </div>

                  {/* SLA Breach */}
                  <div className="flex items-center justify-between py-10 border-b border-gray-50 dark:border-gray-800/50">
                    <div className="flex flex-col gap-1">
                      <h4 className="font-bold text-gray-800 dark:text-gray-100 text-[15px]">SLA Breach Alerts</h4>
                      <p className="text-[13px] text-gray-400 dark:text-gray-500 font-medium tracking-tight leading-none">Notify when SLA deadlines are approaching or breached</p>
                    </div>
                    <button 
                      onClick={() => handleNotificationToggle('slaBreach', 'SLA Breach Alerts')}
                      className={`w-[52px] h-[28px] rounded-full relative transition-all duration-300 ${
                        notificationSettings.slaBreach ? 'bg-[#5D5FEF]' : 'bg-[#E5E7EB] dark:bg-gray-700'
                      }`}
                    >
                      <motion.div 
                        animate={{ x: notificationSettings.slaBreach ? 26 : 3 }}
                        className="absolute top-1 w-5 h-5 bg-white rounded-full shadow-md"
                      />
                    </button>
                  </div>

                  {/* AI Anomaly */}
                  <div className="flex items-center justify-between py-10 border-b border-gray-50 dark:border-gray-800/50">
                    <div className="flex flex-col gap-1">
                      <h4 className="font-bold text-gray-800 dark:text-gray-100 text-[15px]">AI Anomaly Alerts</h4>
                      <p className="text-[13px] text-gray-400 dark:text-gray-500 font-medium tracking-tight leading-none">Receive AI-detected anomaly notifications</p>
                    </div>
                    <button 
                      onClick={() => handleNotificationToggle('aiAnomaly', 'AI Anomaly Alerts')}
                      className={`w-[52px] h-[28px] rounded-full relative transition-all duration-300 ${
                        notificationSettings.aiAnomaly ? 'bg-[#5D5FEF]' : 'bg-[#E5E7EB] dark:bg-gray-700'
                      }`}
                    >
                      <motion.div 
                        animate={{ x: notificationSettings.aiAnomaly ? 26 : 3 }}
                        className="absolute top-1 w-5 h-5 bg-white rounded-full shadow-md"
                      />
                    </button>
                  </div>

                  {/* Weekly Summary */}
                  <div className="flex items-center justify-between py-10">
                    <div className="flex flex-col gap-1">
                      <h4 className="font-bold text-gray-800 dark:text-gray-100 text-[15px]">Weekly Summary Report</h4>
                      <p className="text-[13px] text-gray-400 dark:text-gray-500 font-medium tracking-tight leading-none">Automated weekly platform health report</p>
                    </div>
                    <button 
                      onClick={() => handleNotificationToggle('weeklySummary', 'Weekly Summary')}
                      className={`w-[52px] h-[28px] rounded-full relative transition-all duration-300 ${
                        notificationSettings.weeklySummary ? 'bg-[#5D5FEF]' : 'bg-[#E5E7EB] dark:bg-gray-700'
                      }`}
                    >
                      <motion.div 
                        animate={{ x: notificationSettings.weeklySummary ? 26 : 3 }}
                        className="absolute top-1 w-5 h-5 bg-white rounded-full shadow-md"
                      />
                    </button>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'Integrations' && (
              <motion.div
                key="integrations"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-0"
              >
                <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-12">Integration Settings</h3>
                
                <div className="space-y-0 max-w-full">
                  {/* Auto-Retry */}
                  <div className="flex items-center justify-between py-10 border-b border-gray-50 dark:border-gray-800/50">
                    <div className="flex flex-col gap-1">
                      <h4 className="font-bold text-gray-800 dark:text-gray-100 text-[15px]">Auto-Retry Failed Calls</h4>
                      <p className="text-[13px] text-gray-400 dark:text-gray-500 font-medium tracking-tight leading-none">Automatically retry failed API calls with backoff</p>
                    </div>
                    <button 
                      onClick={handleAutoRetryToggle}
                      className={`w-[52px] h-[28px] rounded-full relative transition-all duration-300 ${
                        integrationSettings.autoRetry ? 'bg-[#5D5FEF]' : 'bg-[#E5E7EB] dark:bg-gray-700'
                      }`}
                    >
                      <motion.div 
                        animate={{ x: integrationSettings.autoRetry ? 26 : 3 }}
                        className="absolute top-1 w-5 h-5 bg-white rounded-full shadow-md"
                      />
                    </button>
                  </div>

                  {/* Debug Mode */}
                  <div className="flex items-center justify-between py-10 border-b border-gray-50 dark:border-gray-800/50">
                    <div className="flex flex-col gap-1">
                      <h4 className="font-bold text-gray-800 dark:text-gray-100 text-[15px]">Debug Mode</h4>
                      <p className="text-[13px] text-gray-400 dark:text-gray-500 font-medium tracking-tight leading-none">Enable verbose logging for all integrations</p>
                    </div>
                    <button 
                      onClick={handleDebugModeToggle}
                      className={`w-[52px] h-[28px] rounded-full relative transition-all duration-300 ${
                        integrationSettings.debugMode ? 'bg-[#5D5FEF]' : 'bg-[#E5E7EB] dark:bg-gray-700'
                      }`}
                    >
                      <motion.div 
                        animate={{ x: integrationSettings.debugMode ? 26 : 3 }}
                        className="absolute top-1 w-5 h-5 bg-white rounded-full shadow-md"
                      />
                    </button>
                  </div>

                  {/* Service Integrations */}
                  {integrationSettings.services.map((service, index) => (
                    <div 
                      key={service.name} 
                      className={`flex items-center justify-between py-10 ${index !== integrationSettings.services.length - 1 ? 'border-b border-gray-50 dark:border-gray-800/50' : ''}`}
                    >
                      <div className="flex flex-col gap-1">
                        <h4 className="font-bold text-gray-800 dark:text-gray-100 text-[15px]">{service.name}</h4>
                        <p className="text-[13px] text-gray-400 dark:text-gray-500 font-medium tracking-tight leading-none">Third-party integration</p>
                      </div>
                      <div className="flex items-center gap-4">
                        <span className={`px-3 py-1 rounded-full text-[11px] font-bold ${
                          service.color === 'green' ? 'bg-green-50 text-green-500 dark:bg-green-500/10' :
                          service.color === 'orange' ? 'bg-orange-50 text-orange-500 dark:bg-orange-500/10' :
                          'bg-gray-50 text-gray-500 dark:bg-gray-500/10'
                        }`}>
                          {service.status}
                        </span>
                        <button 
                          onClick={() => toast.info(`${service.name} Integration`, `Configuring ${service.name} integration`)}
                          className="px-4 py-2 border border-gray-100 dark:border-gray-800 rounded-xl text-[12px] font-bold text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-all shadow-sm"
                        >
                          Configure
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </motion.div>
            )}

            {activeTab === 'Storage' && (
              <motion.div
                key="storage"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-0"
              >
                <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-12">Data & Storage</h3>
                
                <div className="space-y-0 max-w-full">
                  {/* Retention Period */}
                  <div className="flex items-center justify-between py-10 border-b border-gray-50 dark:border-gray-800/50">
                    <div className="flex flex-col gap-1">
                      <h4 className="font-bold text-gray-800 dark:text-gray-100 text-[15px]">Data Retention Period</h4>
                      <p className="text-[13px] text-gray-400 dark:text-gray-500 font-medium tracking-tight leading-none">How long to keep execution logs and audit data (days)</p>
                    </div>
                    <input 
                      type="text" 
                      value={storageSettings.retention}
                      onChange={(e) => handleRetentionChange(e.target.value)}
                      className="w-[110px] px-4 py-2.5 bg-white dark:bg-gray-800/20 border border-gray-100 dark:border-gray-800 rounded-[12px] text-sm outline-none transition-all dark:text-gray-300 text-gray-700 text-center shadow-sm"
                    />
                  </div>

                  {/* Backup Frequency */}
                  <div className="flex items-center justify-between py-10 border-b border-gray-50 dark:border-gray-800/50">
                    <div className="flex flex-col gap-1">
                      <h4 className="font-bold text-gray-800 dark:text-gray-100 text-[15px]">Backup Frequency</h4>
                      <p className="text-[13px] text-gray-400 dark:text-gray-500 font-medium tracking-tight leading-none">How often to create full data backups</p>
                    </div>
                    <div className="relative w-[180px]">
                      <select 
                        value={storageSettings.backupFrequency}
                        onChange={(e) => handleBackupFrequencyChange(e.target.value)}
                        className="w-full appearance-none px-5 py-2.5 bg-white dark:bg-gray-800/20 border border-[#5D5FEF] dark:border-[#5D5FEF] rounded-2xl text-sm outline-none transition-all dark:text-gray-300 pr-10 cursor-pointer text-gray-700 shadow-sm"
                      >
                        <option>Daily</option>
                        <option>Hourly</option>
                        <option>Weekly</option>
                      </select>
                      <ChevronDown className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-800 dark:text-gray-200 pointer-events-none" size={20} strokeWidth={3} />
                    </div>
                  </div>

                  {/* Data Compression */}
                  <div className="flex items-center justify-between py-10 mb-10">
                    <div className="flex flex-col gap-1">
                      <h4 className="font-bold text-gray-800 dark:text-gray-100 text-[15px]">Data Compression</h4>
                      <p className="text-[13px] text-gray-400 dark:text-gray-500 font-medium tracking-tight leading-none">Compress stored logs to reduce storage usage</p>
                    </div>
                    <button 
                      onClick={handleCompressionToggle}
                      className={`w-[52px] h-[28px] rounded-full relative transition-all duration-300 ${
                        storageSettings.compression ? 'bg-[#5D5FEF]' : 'bg-[#E5E7EB] dark:bg-gray-700'
                      }`}
                    >
                      <motion.div 
                        animate={{ x: storageSettings.compression ? 26 : 3 }}
                        className="absolute top-1 w-5 h-5 bg-white rounded-full shadow-md"
                      />
                    </button>
                  </div>

                  {/* Storage Usage Visualization */}
                  <div className="bg-gray-50/50 dark:bg-gray-800/20 rounded-[20px] p-8">
                    <h4 className="text-gray-600 dark:text-gray-300 font-bold mb-8">Storage Usage</h4>
                    <div className="space-y-8">
                      {storageSettings.usage.map((item) => (
                        <div key={item.label} className="space-y-3">
                          <div className="flex justify-between items-center text-[13px] font-bold">
                            <span className="text-gray-500 dark:text-gray-400">{item.label}</span>
                            <span className="text-gray-600 dark:text-gray-200">{item.current} GB / {item.total} GB</span>
                          </div>
                          <div className="w-full h-2 bg-gray-100 dark:bg-gray-800 rounded-full overflow-hidden">
                            <motion.div 
                              initial={{ width: 0 }}
                              animate={{ width: `${(item.current / item.total) * 100}%` }}
                              transition={{ duration: 1, ease: "easeOut" }}
                              className={`h-full rounded-full ${item.color}`}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'Email' && (
              <motion.div
                key="email"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                className="space-y-0"
              >
                <h3 className="text-xl font-bold text-gray-800 dark:text-white mb-12">Email Configuration</h3>
                
                <div className="space-y-0 max-w-full">
                  {/* SMTP Host */}
                  <div className="flex items-center justify-between py-10 border-b border-gray-50 dark:border-gray-800/50">
                    <div className="flex flex-col gap-1">
                      <h4 className="font-bold text-gray-800 dark:text-gray-100 text-[15px]">SMTP Host</h4>
                      <p className="text-[13px] text-gray-400 dark:text-gray-500 font-medium tracking-tight leading-none">Outgoing mail server hostname</p>
                    </div>
                    <input 
                      type="text" 
                      value={emailSettings.smtpHost}
                      onChange={(e) => setEmailSettings({...emailSettings, smtpHost: e.target.value})}
                      className="w-[260px] px-4 py-2.5 bg-white dark:bg-gray-800/20 border border-gray-100 dark:border-gray-800 rounded-[12px] text-sm outline-none transition-all dark:text-gray-300 text-gray-700 shadow-sm"
                    />
                  </div>

                  {/* SMTP Port */}
                  <div className="flex items-center justify-between py-10 border-b border-gray-50 dark:border-gray-800/50">
                    <div className="flex flex-col gap-1">
                      <h4 className="font-bold text-gray-800 dark:text-gray-100 text-[15px]">SMTP Port</h4>
                      <p className="text-[13px] text-gray-400 dark:text-gray-500 font-medium tracking-tight leading-none">Port for SMTP connection (587 for TLS)</p>
                    </div>
                    <input 
                      type="text" 
                      value={emailSettings.smtpPort}
                      onChange={(e) => setEmailSettings({...emailSettings, smtpPort: e.target.value})}
                      className="w-[110px] px-4 py-2.5 bg-white dark:bg-gray-800/20 border border-gray-100 dark:border-gray-800 rounded-[12px] text-sm outline-none transition-all dark:text-gray-300 text-gray-700 text-center shadow-sm"
                    />
                  </div>

                  {/* From Email */}
                  <div className="flex items-center justify-between py-10 border-b border-gray-50 dark:border-gray-800/50">
                    <div className="flex flex-col gap-1">
                      <h4 className="font-bold text-gray-800 dark:text-gray-100 text-[15px]">From Email Address</h4>
                      <p className="text-[13px] text-gray-400 dark:text-gray-500 font-medium tracking-tight leading-none">Sender address for all system emails</p>
                    </div>
                    <input 
                      type="text" 
                      value={emailSettings.fromAddress}
                      onChange={(e) => setEmailSettings({...emailSettings, fromAddress: e.target.value})}
                      className="w-[260px] px-4 py-2.5 bg-white dark:bg-gray-800/20 border border-gray-100 dark:border-gray-800 rounded-[12px] text-sm outline-none transition-all dark:text-gray-300 text-gray-700 shadow-sm"
                    />
                  </div>

                  {/* Send Test Email Action */}
                  <div className="pt-10">
                    <button 
                      onClick={handleSendTestEmail}
                      className="flex items-center gap-3 text-[#5D5FEF] hover:text-[#4D4FDF] font-bold transition-all p-2 rounded-xl hover:bg-blue-50 dark:hover:bg-blue-900/20"
                    >
                      <div className="w-8 h-8 flex items-center justify-center rounded-lg border border-blue-100 dark:border-blue-900/30">
                        <Mail size={16} />
                      </div>
                      <span className="text-[15px]">Send Test Email</span>
                    </button>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default AdminSettings;