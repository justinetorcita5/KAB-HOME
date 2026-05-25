import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Switch, Dimensions, Platform, Image } from 'react-native';
import { ChevronLeft, Bell, Moon, Globe, Shield, Info, ChevronRight, LogOut } from 'lucide-react-native';
import { useAuth } from '../context/AuthContext';
import { BASE_URL } from '../api/client';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';

const { width } = Dimensions.get('window');

const SettingsScreen = ({ navigation }) => {
  const { logout } = useAuth();
  const [notifications, setNotifications] = useState(true);
  const [darkMode, setDarkMode] = useState(false);
  const [emailUpdates, setEmailUpdates] = useState(true);

  const settingSections = [
    {
      title: 'APP PREFERENCES',
      items: [
        { 
          icon: <Bell size={20} color="#2563eb" />, 
          label: 'Push Notifications', 
          type: 'switch', 
          value: notifications, 
          onValueChange: setNotifications 
        },
        { 
          icon: <Moon size={20} color="#2563eb" />, 
          label: 'Dark Mode (Coming Soon)', 
          type: 'switch', 
          value: darkMode, 
          onValueChange: setDarkMode,
          disabled: true 
        },
        { 
          icon: <Globe size={20} color="#2563eb" />, 
          label: 'App Language', 
          type: 'link', 
          value: 'English', 
          onPress: () => {} 
        },
      ]
    },
    {
      title: 'SECURITY & PRIVACY',
      items: [
        { 
          icon: <Shield size={20} color="#2563eb" />, 
          label: 'Privacy Policy', 
          type: 'link', 
          onPress: () => {} 
        },
        { 
          icon: <Bell size={20} color="#2563eb" />, 
          label: 'Email Notifications', 
          type: 'switch', 
          value: emailUpdates, 
          onValueChange: setEmailUpdates 
        },
      ]
    },
    {
      title: 'ABOUT',
      items: [
        { 
          icon: <Info size={20} color="#2563eb" />, 
          label: 'About KAB-HOME', 
          type: 'link', 
          value: 'v1.0.0', 
          onPress: () => {} 
        },
      ]
    }
  ];

  return (
    <View style={styles.container}>
      <View style={styles.watermarkContainer}>
        <Image 
          source={{ uri: `${BASE_URL}assets/Capstone_logo.png` }} 
          style={styles.watermark}
          resizeMode="contain"
        />
      </View>
      <View style={styles.header}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <ChevronLeft size={24} color="#1e293b" />
        </TouchableOpacity>
        <View>
          <Text style={styles.headerSubtitle}>APP CONFIGURATION</Text>
          <Text style={styles.headerTitle}>Settings</Text>
        </View>
        <View style={{ width: 44 }} />
      </View>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {settingSections.map((section, idx) => (
          <View key={idx} style={styles.section}>
            <Text style={styles.sectionTitle}>{section.title}</Text>
            <View style={styles.sectionCard}>
              {section.items.map((item, itemIdx) => (
                <View key={itemIdx}>
                  <TouchableOpacity 
                    style={[styles.settingItem, item.disabled && styles.disabledItem]}
                    onPress={item.type === 'link' ? item.onPress : null}
                    disabled={item.type === 'switch' || item.disabled}
                    activeOpacity={0.7}
                  >
                    <View style={styles.settingLeft}>
                      <View style={styles.iconBg}>
                        {item.icon}
                      </View>
                      <Text style={styles.settingLabel}>{item.label}</Text>
                    </View>
                    
                    {item.type === 'switch' ? (
                      <Switch
                        value={item.value}
                        onValueChange={item.onValueChange}
                        trackColor={{ false: '#e2e8f0', true: '#93c5fd' }}
                        thumbColor={item.value ? '#2563eb' : '#f8fafc'}
                        disabled={item.disabled}
                      />
                    ) : (
                      <View style={styles.settingRight}>
                        {item.value && <Text style={styles.settingValue}>{item.value}</Text>}
                        <ChevronRight size={18} color="#cbd5e1" />
                      </View>
                    )}
                  </TouchableOpacity>
                  {itemIdx < section.items.length - 1 && <View style={styles.divider} />}
                </View>
              ))}
            </View>
          </View>
        ))}

        <TouchableOpacity 
          style={styles.logoutBtn} 
          onPress={() => {
            if (Platform.OS === 'web') {
              if (window.confirm('Are you sure you want to logout?')) logout();
            } else {
              logout();
            }
          }}
        >
          <LogOut size={20} color="#ef4444" />
          <Text style={styles.logoutText}>SIGN OUT</Text>
        </TouchableOpacity>

        <View style={styles.footer}>
          <Text style={styles.footerText}>KAB-HOME • Premium Housing Platform</Text>
          <Text style={styles.footerSub}>Made with ❤️ in Kabankalan</Text>
        </View>
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  watermarkContainer: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    opacity: 0.1,
    zIndex: -1,
  },
  watermark: {
    width: width * 1.5,
    height: width * 1.5,
  },
  header: {
    padding: 24,
    paddingTop: 60,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#fff',
  },
  backBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#f8fafc',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  headerSubtitle: {
    fontSize: 10,
    fontWeight: '900',
    color: '#94a3b8',
    letterSpacing: 3,
    textTransform: 'uppercase',
    marginBottom: 4,
    textAlign: 'center',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: '#1e293b',
    textAlign: 'center',
    textTransform: 'uppercase',
    letterSpacing: -0.5,
  },
  content: {
    flex: 1,
  },
  scrollContent: {
    padding: 24,
    paddingBottom: 40,
  },
  section: {
    marginBottom: 40,
  },
  sectionTitle: {
    fontSize: 10,
    fontWeight: '900',
    color: '#94a3b8',
    letterSpacing: 3,
    marginBottom: 20,
    textTransform: 'uppercase',
  },
  sectionCard: {
    backgroundColor: '#fff',
    borderRadius: 32,
    borderWidth: 1,
    borderColor: '#f1f5f9',
    overflow: 'hidden',
    shadowColor: '#64748b',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.05,
    shadowRadius: 20,
    elevation: 2,
  },
  settingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    height: 80,
  },
  disabledItem: {
    opacity: 0.5,
  },
  settingLeft: {
    flexDirection: 'row',
    alignItems: 'center',    gap: 16,
  },
  iconBg: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: '#f8fafc',
    justifyContent: 'center',    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  settingLabel: {
    fontSize: 14,
    fontWeight: '900',
    color: '#1e293b',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  settingRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  settingValue: {
    fontSize: 12,
    fontWeight: '900',
    color: '#2563eb',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  divider: {
    height: 1,
    backgroundColor: '#f1f5f9',
    marginHorizontal: 16,
  },
  logoutBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    backgroundColor: '#fff',
    height: 64,
    borderRadius: 24,
    borderWidth: 2,
    borderColor: '#fee2e2',
    marginTop: 8,
  },
  logoutText: {
    color: '#ef4444',
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  footer: {
    marginTop: 48,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 10,
    fontWeight: '900',
    color: '#94a3b8',
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: 4,
  },
  footerSub: {
    fontSize: 9,
    fontWeight: '900',
    color: '#cbd5e1',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
});

export default SettingsScreen;
