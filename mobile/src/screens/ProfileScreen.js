import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image, ScrollView, Alert, Dimensions, Platform } from 'react-native';
import { User, Mail, Phone, Settings, LogOut, ChevronRight, ShieldCheck, MapPin, Building, LayoutDashboard, Star, Heart, MessageSquare } from 'lucide-react-native';
import { useAuth } from '../context/AuthContext';
import { BASE_URL } from '../api/client';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');

const ProfileScreen = ({ navigation }) => {
  const { user, logout } = useAuth();

  const handleLogout = () => {
    if (Platform.OS === 'web') {
      if (window.confirm('Are you sure you want to logout from KAB-HOME?')) {
        logout();
      }
    } else {
      Alert.alert(
        'LOGOUT',
        'Are you sure you want to logout from KAB-HOME?',
        [
          { text: 'CANCEL', style: 'cancel' },
          { text: 'LOGOUT', style: 'destructive', onPress: logout }
        ]
      );
    }
  };

  const isLandlord = user?.role === 'landlord' || user?.role === 'owner';
  const isAdmin = user?.role === 'admin';

  const menuItems = [
    ...(isAdmin ? [
      { icon: <ShieldCheck size={20} color="#2563eb" />, label: 'ADMIN PANEL', subtitle: 'Platform Management', onPress: () => navigation.navigate('Admin') },
    ] : []),
    ...(isLandlord ? [
      { icon: <LayoutDashboard size={20} color="#2563eb" />, label: 'DASHBOARD', subtitle: 'Overview & Statistics', onPress: () => navigation.navigate('Dashboard') },
      { icon: <Building size={20} color="#2563eb" />, label: 'MANAGE LISTINGS', subtitle: 'Edit & Add Properties', onPress: () => navigation.navigate('ManageListings') },
    ] : []),
    { icon: <User size={20} color="#2563eb" />, label: 'EDIT PROFILE', subtitle: 'Personal Information', onPress: () => navigation.navigate('EditProfile') },
    { icon: <ShieldCheck size={20} color="#2563eb" />, label: 'VERIFICATION', subtitle: 'Identity & Security', onPress: () => navigation.navigate('Verification') },
    { icon: <Settings size={20} color="#2563eb" />, label: 'SETTINGS', subtitle: 'App Preferences', onPress: () => navigation.navigate('Settings') },
  ];

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      <View style={styles.watermarkContainer}>
        <Image 
          source={{ uri: `${BASE_URL}assets/Capstone_logo.png` }} 
          style={styles.watermark}
          resizeMode="contain"
        />
      </View>

      <View style={styles.header}>
        <LinearGradient
          colors={['#2563eb', '#1e40af']}
          style={styles.profileCard}
        >
          <View style={styles.avatarContainer}>
            <View style={styles.avatar}>
              {user?.avatar ? (
                <Image source={{ uri: `${BASE_URL}assets/uploads/${user.avatar}` }} style={styles.avatarImage} />
              ) : (
                <Text style={styles.avatarText}>{user?.fullname?.[0] || user?.name?.[0] || '?'}</Text>
              )}
            </View>
            <View style={styles.verifiedBadge}>
              <ShieldCheck size={16} color="#fff" fill="#2563eb" />
            </View>
          </View>
          
          <Text style={styles.name}>{user?.fullname || user?.name || 'User'}</Text>
          <View style={styles.roleBadge}>
            <Text style={styles.roleText}>{user?.role?.toUpperCase() || 'TENANT'}</Text>
          </View>

          <View style={styles.quickStats}>
            <View style={styles.quickStatItem}>
              <Text style={styles.quickStatVal}>12</Text>
              <Text style={styles.quickStatLabel}>REVIEWS</Text>
            </View>
            <View style={styles.quickStatDivider} />
            <View style={styles.quickStatItem}>
              <Text style={styles.quickStatVal}>4.9</Text>
              <Text style={styles.quickStatLabel}>RATING</Text>
            </View>
            <View style={styles.quickStatDivider} />
            <View style={styles.quickStatItem}>
              <Text style={styles.quickStatVal}>{user?.created_at ? new Date(user.created_at).getFullYear() : '2024'}</Text>
              <Text style={styles.quickStatLabel}>JOINED</Text>
            </View>
          </View>
        </LinearGradient>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>CONTACT DETAILS</Text>
        <BlurView intensity={20} style={styles.infoCard}>
          <View style={styles.infoItem}>
            <View style={styles.infoIconBg}>
              <Mail size={18} color="#2563eb" />
            </View>
            <View>
              <Text style={styles.infoLabel}>EMAIL ADDRESS</Text>
              <Text style={styles.infoText}>{user?.email || 'N/A'}</Text>
            </View>
          </View>
          <View style={styles.divider} />
          <View style={styles.infoItem}>
            <View style={styles.infoIconBg}>
              <Phone size={18} color="#2563eb" />
            </View>
            <View>
              <Text style={styles.infoLabel}>PHONE NUMBER</Text>
              <Text style={styles.infoText}>{user?.phone || 'NOT PROVIDED'}</Text>
            </View>
          </View>
        </BlurView>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionTitle}>ACCOUNT MENU</Text>
        <View style={styles.menuContainer}>
          {menuItems.map((item, index) => (
            <TouchableOpacity key={index} style={styles.menuItem} onPress={item.onPress} activeOpacity={0.7}>
              <BlurView intensity={20} style={styles.menuItemContent}>
                <View style={styles.menuItemLeft}>
                  <View style={styles.menuIconBg}>
                    {item.icon}
                  </View>
                  <View>
                    <Text style={styles.menuItemLabel}>{item.label}</Text>
                    <Text style={styles.menuItemSubtitle}>{item.subtitle}</Text>
                  </View>
                </View>
                <ChevronRight size={18} color="#cbd5e1" />
              </BlurView>
            </TouchableOpacity>
          ))}
        </View>
      </View>

      <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout} activeOpacity={0.8}>
        <LinearGradient
          colors={['#fff', '#f8fafc']}
          style={styles.logoutInner}
        >
          <LogOut size={20} color="#ef4444" />
          <Text style={styles.logoutText}>SIGN OUT OF ACCOUNT</Text>
        </LinearGradient>
      </TouchableOpacity>

      <View style={styles.footer}>
        <Image source={{ uri: `${BASE_URL}assets/Capstone_logo.png` }} style={styles.footerLogo} resizeMode="contain" />
        <Text style={styles.version}>VERSION 1.0.0 • POWERED BY KAB-HOME</Text>
      </View>
    </ScrollView>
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
  },
  profileCard: {
    padding: 32,
    borderRadius: 40,
    alignItems: 'center',
    shadowColor: '#2563eb',
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.2,
    shadowRadius: 30,
    elevation: 10,
  },
  avatarContainer: {
    position: 'relative',
    marginBottom: 20,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 40,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: 'rgba(255,255,255,0.3)',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
    borderRadius: 36,
  },
  avatarText: {
    color: '#fff',
    fontSize: 40,
    fontWeight: '900',
  },
  verifiedBadge: {
    position: 'absolute',
    bottom: -4,
    right: -4,
    backgroundColor: '#fff',
    padding: 6,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 4,
  },
  name: {
    fontSize: 28,
    fontWeight: '900',
    color: '#fff',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 8,
  },
  roleBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 100,
    marginBottom: 32,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.3)',
  },
  roleText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 2,
  },
  quickStats: {
    flexDirection: 'row',
    alignItems: 'center',    gap: 20,
    width: '100%',
    justifyContent: 'center',
  },
  quickStatItem: {
    alignItems: 'center',
  },
  quickStatVal: {
    fontSize: 20,
    fontWeight: '900',
    color: '#fff',
    marginBottom: 4,
  },
  quickStatLabel: {
    fontSize: 8,
    fontWeight: '900',
    color: 'rgba(255, 255, 255, 0.6)',
    letterSpacing: 1.5,
  },
  quickStatDivider: {
    width: 1,
    height: 30,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  section: {
    paddingHorizontal: 24,
    marginBottom: 40,
  },
  sectionTitle: {
    fontSize: 10,
    fontWeight: '900',
    color: '#94a3b8',
    letterSpacing: 3,
    marginBottom: 20,
    textTransform: 'uppercase',  },
  infoCard: {
    backgroundColor: 'rgba(248, 250, 252, 0.5)',
    borderRadius: 32,
    padding: 24,
    borderWidth: 1,
    borderColor: '#f1f5f9',
    overflow: 'hidden',
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',    gap: 16,
  },
  infoIconBg: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
  },
  infoLabel: {
    fontSize: 9,
    fontWeight: '900',
    color: '#94a3b8',
    letterSpacing: 2,
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  infoText: {
    fontSize: 15,
    fontWeight: '700',
    color: '#1e293b',
  },
  divider: {
    height: 1,
    backgroundColor: '#f1f5f9',
    marginVertical: 20,
  },
  menuContainer: {
    gap: 16,
  },
  menuItem: {
    borderRadius: 24,
    overflow: 'hidden',    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  menuItemContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
  },
  menuItemLeft: {
    flexDirection: 'row',    alignItems: 'center',    gap: 16,
  },
  menuIconBg: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
  },
  menuItemLabel: {
    fontSize: 14,
    fontWeight: '900',
    color: '#1e293b',
    textTransform: 'uppercase',
    letterSpacing: 1,
    marginBottom: 2,
  },
  menuItemSubtitle: {
    fontSize: 11,
    fontWeight: '600',
    color: '#94a3b8',
  },
  logoutBtn: {
    marginHorizontal: 24,
    marginTop: 20,
    borderRadius: 24,
    overflow: 'hidden',    borderWidth: 2,
    borderColor: '#fee2e2',
  },
  logoutInner: {
    flexDirection: 'row',    alignItems: 'center',    justifyContent: 'center',
    gap: 12,
    height: 64,
  },
  logoutText: {
    fontSize: 11,
    fontWeight: '900',
    color: '#ef4444',
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  footer: {
    padding: 60,
    alignItems: 'center',  },
  footerLogo: {
    width: 120,
    height: 40,
    marginBottom: 16,
    opacity: 0.2,
  },
  version: {
    fontSize: 9,
    fontWeight: '900',
    color: '#cbd5e1',
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
});

export default ProfileScreen;
