import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, ActivityIndicator, RefreshControl, Dimensions, Alert } from 'react-native';
import { LayoutDashboard, Users, Building, Mail, Eye, Star, Clock, ChevronRight, Activity, TrendingUp, AlertCircle, ShieldCheck } from 'lucide-react-native';
import { useAuth } from '../context/AuthContext';
import client, { BASE_URL } from '../api/client';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');

const AdminDashboardScreen = ({ navigation }) => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [stats, setStats] = useState(null);
  const [activity, setActivity] = useState([]);

  const fetchData = async (isRefreshing = false) => {
    if (isRefreshing) setRefreshing(true);
    try {
      const [overviewRes, activityRes] = await Promise.all([
        client.get('backend/api/analytics.php?action=overview'),
        client.get('backend/api/analytics.php?action=activity')
      ]);

      if (overviewRes.data.success) setStats(overviewRes.data.data);
      if (activityRes.data.success) setActivity(activityRes.data.activity);
    } catch (err) {
      console.error('Error fetching admin data:', err);
      if (err.response?.status === 403) {
        Alert.alert(
          'Access Denied', 
          'You are currently logged in with a non-admin account. Please logout and login with admin credentials to access this panel.',
          [
            { text: 'GO HOME', onPress: () => navigation.navigate('Home') },
            { text: 'LOGOUT', style: 'destructive', onPress: () => {
              navigation.navigate('Profile');
            }}
          ]
        );
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  if (loading && !refreshing) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  const statCards = stats ? [
    { label: 'USERS', val: stats.total_users, icon: <Users size={20} color="#2563eb" />, bg: '#eff6ff', color: '#2563eb' },
    { label: 'PROPERTIES', val: stats.total_properties, icon: <Building size={20} color="#059669" />, bg: '#ecfdf5', color: '#059669' },
    { label: 'INQUIRIES', val: stats.total_inquiries, icon: <Mail size={20} color="#d97706" />, bg: '#fffbeb', color: '#d97706' },
    { label: 'VIEWS', val: stats.total_views.toLocaleString(), icon: <Eye size={20} color="#4f46e5" />, bg: '#eef2ff', color: '#4f46e5' },
    { label: 'RATING', val: stats.avg_rating, icon: <Star size={20} color="#e11d48" />, bg: '#fff1f2', color: '#e11d48' },
    { label: 'PENDING', val: stats.pending_approval, icon: <Clock size={20} color="#ea580c" />, bg: '#fff7ed', color: '#ea580c' },
  ] : [];

  return (
    <ScrollView 
      style={styles.container} 
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={() => fetchData(true)} color="#2563eb" />
      }
    >
      {/* Background Watermark */}
      <View style={styles.watermarkContainer}>
        <Image 
          source={{ uri: `${BASE_URL}assets/Capstone_logo.png` }} 
          style={styles.watermark}
          resizeMode="contain"
        />
      </View>

      <View style={styles.header}>
        <View>
          <Text style={styles.headerSubtitle}>SYSTEM OVERVIEW</Text>
          <Text style={styles.headerTitle}>Admin Panel</Text>
        </View>
        <View style={styles.statusBadge}>
          <View style={styles.statusDot} />
          <Text style={styles.statusText}>ONLINE</Text>
        </View>
      </View>

      {/* Stats Grid */}
      <View style={styles.statsGrid}>
        {statCards.map((s, i) => (
          <View key={i} style={styles.statCard}>
            <View style={[styles.statIconContainer, { backgroundColor: s.bg }]}>
              {s.icon}
            </View>
            <Text style={styles.statVal}>{s.val}</Text>
            <Text style={styles.statLabel}>{s.label}</Text>
          </View>
        ))}
      </View>

      {/* Quick Actions */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>QUICK ACTIONS</Text>
        <View style={styles.actionsRow}>
          <TouchableOpacity 
            style={[styles.actionBtn, { backgroundColor: '#2563eb' }]}
            onPress={() => navigation.navigate('AdminUsers')}
          >
            <Users size={20} color="#fff" />
            <Text style={styles.actionBtnText}>Users</Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={[styles.actionBtn, { backgroundColor: '#059669' }]}
            onPress={() => navigation.navigate('AdminListings')}
          >
            <Building size={20} color="#fff" />
            <Text style={styles.actionBtnText}>Listings</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Recent Activity */}
      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>RECENT ACTIVITY</Text>
          <Activity size={16} color="#94a3b8" />
        </View>
        <View style={styles.activityList}>
          {activity.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>No recent activity</Text>
            </View>
          ) : (
            activity.map((item, idx) => (
              <View key={idx} style={styles.activityItem}>
                <View style={[styles.activityIcon, 
                  item.type === 'property' ? styles.bgEmerald : 
                  item.type === 'inquiry' ? styles.bgBlue : styles.bgRose
                ]}>
                  {item.type === 'property' ? <Building size={16} color="#059669" /> :
                   item.type === 'inquiry' ? <Mail size={16} color="#2563eb" /> :
                   <Star size={16} color="#e11d48" />}
                </View>
                <View style={styles.activityContent}>
                  <Text style={styles.activityLabel} numberOfLines={1}>{item.label}</Text>
                  <Text style={styles.activityMeta}>{item.actor.toUpperCase()} • {item.type.toUpperCase()}</Text>
                </View>
                <Text style={styles.activityTime}>{new Date(item.ts).toLocaleDateString([], { month: 'short', day: 'numeric' })}</Text>
              </View>
            ))
          )}
        </View>
      </View>

      <View style={styles.footerSpacer} />
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
  },
  watermarkContainer: {
    position: 'absolute',
    top: 100,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    opacity: 0.03,
    zIndex: -1,
  },
  watermark: {
    width: width * 0.8,
    height: width * 0.8,
  },
  header: {
    padding: 24,
    paddingTop: 40,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerSubtitle: {
    fontSize: 10,
    fontWeight: '900',
    color: '#94a3b8',
    letterSpacing: 2,
    marginBottom: 4,
  },
  headerTitle: {
    fontSize: 28,
    fontWeight: '900',
    color: '#1e293b',
    textTransform: 'uppercase',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ecfdf5',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#10b981',
  },
  statusDot: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#10b981',
    marginRight: 6,
  },
  statusText: {
    fontSize: 10,
    fontWeight: '900',
    color: '#059669',
    letterSpacing: 1,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 12,
    justifyContent: 'space-between',
  },
  statCard: {
    width: (width - 48) / 2,
    backgroundColor: 'rgba(255, 255, 255, 0.7)',
    padding: 20,
    borderRadius: 24,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.5)',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  statIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  statVal: {
    fontSize: 24,
    fontWeight: '900',
    color: '#1e293b',
    marginBottom: 2,
  },
  statLabel: {
    fontSize: 10,
    fontWeight: '900',
    color: '#94a3b8',
    letterSpacing: 1,
  },
  section: {
    padding: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 14,
    fontWeight: '900',
    color: '#1e293b',
    letterSpacing: 2,
    marginBottom: 16,
  },
  actionsRow: {
    flexDirection: 'row',
    gap: 12,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 16,
    borderRadius: 20,
    gap: 8,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  actionBtnText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  activityList: {
    backgroundColor: 'rgba(255, 255, 255, 0.6)',
    borderRadius: 32,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.4)',
    overflow: 'hidden',
  },
  activityItem: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  activityIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  bgEmerald: { backgroundColor: '#ecfdf5' },
  bgBlue: { backgroundColor: '#eff6ff' },
  bgRose: { backgroundColor: '#fff1f2' },
  activityContent: {
    flex: 1,
  },
  activityLabel: {
    fontSize: 13,
    fontWeight: '900',
    color: '#1e293b',
    textTransform: 'uppercase',
  },
  activityMeta: {
    fontSize: 9,
    fontWeight: '900',
    color: '#94a3b8',
    letterSpacing: 1,
    marginTop: 2,
  },
  activityTime: {
    fontSize: 10,
    fontWeight: '900',
    color: '#cbd5e1',
  },
  emptyContainer: {
    padding: 40,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 12,
    fontWeight: '900',
    color: '#94a3b8',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  footerSpacer: {
    height: 40,
  }
});

export default AdminDashboardScreen;
