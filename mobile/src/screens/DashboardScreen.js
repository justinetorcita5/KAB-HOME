import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Image, ActivityIndicator, RefreshControl, Dimensions } from 'react-native';
import { LayoutDashboard, Plus, Building, Mail, Eye, Heart, Clock, ChevronRight, TrendingUp, Users, ArrowRight } from 'lucide-react-native';
import { useAuth } from '../context/AuthContext';
import client, { BASE_URL } from '../api/client';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');

const DashboardScreen = ({ navigation }) => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [data, setData] = useState({
    stats: { active: 0, pending: 0, views: 0, newInquiries: 0, favorites: 0 },
    recentListings: [],
    recentInquiries: []
  });

  const fetchDashboardData = async (isRefreshing = false) => {
    if (isRefreshing) setRefreshing(true);
    try {
      const res = await client.get('api/get-dashboard-data.php');
      if (res.data.success) {
        setData({
          stats: res.data.stats,
          recentListings: res.data.recentListings,
          recentInquiries: res.data.recentInquiries
        });
      }
    } catch (err) {
      if (err.response?.status !== 401) {
        console.error('Error fetching dashboard data:', err);
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const getImageUrl = (path) => {
    if (!path) return 'https://via.placeholder.com/150';
    if (path.startsWith('http')) return path;
    if (path.startsWith('/')) {
      const domain = BASE_URL.split('/').slice(0, 3).join('/');
      return domain + path;
    }
    return `${BASE_URL}assets/uploads/${path}`;
  };

  if (loading && !refreshing) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  const statCards = [
    { icon: <Building size={20} color="#059669" />, val: data.stats.active, label: 'ACTIVE', bg: '#ecfdf5', color: '#059669' },
    { icon: <Clock size={20} color="#d97706" />, val: data.stats.pending, label: 'PENDING', bg: '#fffbeb', color: '#d97706' },
    { icon: <Eye size={20} color="#2563eb" />, val: (Number(data.stats.views) || 0).toLocaleString(), label: 'VIEWS', bg: '#eff6ff', color: '#2563eb' },
    { icon: <Mail size={20} color="#e11d48" />, val: data.stats.newInquiries, label: 'INQUIRIES', bg: '#fff1f2', color: '#e11d48' },
    { icon: <Heart size={20} color="#db2777" />, val: data.stats.favorites, label: 'FAVORITES', bg: '#fdf2f8', color: '#db2777' },
  ];

  return (
    <ScrollView 
      style={styles.container} 
      showsVerticalScrollIndicator={false}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={() => fetchDashboardData(true)} color="#2563eb" />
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
          <Text style={styles.headerSubtitle}>OVERVIEW & STATISTICS</Text>
          <Text style={styles.headerTitle}>Dashboard</Text>
        </View>
        <TouchableOpacity 
          style={styles.addBtn}
          onPress={() => navigation.navigate('AddListing')}
          activeOpacity={0.8}
        >
          <LinearGradient colors={['#2563eb', '#1e40af']} style={styles.addBtnInner}>
            <Plus size={20} color="#fff" />
          </LinearGradient>
        </TouchableOpacity>
      </View>

      {/* Stats Grid */}
      <View style={styles.statsContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.statsScroll}>
          {statCards.map((card, i) => (
            <View key={i} style={styles.statCard}>
              <View style={[styles.statIcon, { backgroundColor: card.bg }]}>
                {card.icon}
              </View>
              <Text style={styles.statVal}>{card.val}</Text>
              <Text style={styles.statLabel}>{card.label}</Text>
            </View>
          ))}
        </ScrollView>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionSubtitle}>RECENT ACTIVITY</Text>
            <Text style={styles.sectionTitle}>My Listings</Text>
          </View>
          <TouchableOpacity onPress={() => navigation.navigate('ManageListings')}>
            <Text style={styles.viewAllBtn}>VIEW ALL</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.activityList}>
          {data.recentListings.length === 0 ? (
            <BlurView intensity={20} style={styles.emptyCard}>
              <View style={styles.emptyIconContainer}>
                <Building size={32} color="#cbd5e1" />
              </View>
              <Text style={styles.emptyTitle}>NO LISTINGS YET</Text>
              <Text style={styles.emptyText}>Start earning by listing your first property on KAB-HOME.</Text>
              <TouchableOpacity 
                style={styles.emptyActionBtn}
                onPress={() => navigation.navigate('AddListing')}
              >
                <Text style={styles.emptyActionText}>ADD LISTING</Text>
                <ArrowRight size={14} color="#fff" />
              </TouchableOpacity>
            </BlurView>
          ) : (
            data.recentListings.map((item, i) => (
              <TouchableOpacity key={i} style={styles.listingRow} activeOpacity={0.7}>
                <Image 
                  source={{ uri: getImageUrl(item.primary_image) }} 
                  style={styles.listingThumb}
                />
                <View style={styles.listingInfo}>
                  <Text style={styles.listingName} numberOfLines={1}>{item.title}</Text>
                  <View style={styles.listingMeta}>
                    <Text style={styles.listingPrice}>₱{item.price_min.toLocaleString()}</Text>
                    <View style={styles.dot} />
                    <Text style={[styles.statusTag, { color: item.status === 'approved' ? '#059669' : '#d97706' }]}>
                      {item.status?.toUpperCase()}
                    </Text>
                  </View>
                </View>
                <ChevronRight size={18} color="#cbd5e1" />
              </TouchableOpacity>
            ))
          )}
        </View>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionSubtitle}>LATEST MESSAGES</Text>
            <Text style={styles.sectionTitle}>Recent Inquiries</Text>
          </View>
          <TouchableOpacity onPress={() => navigation.navigate('Main', { screen: 'Inquiries' })}>
            <Text style={styles.viewAllBtn}>VIEW ALL</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.activityList}>
          {data.recentInquiries.length === 0 ? (
            <BlurView intensity={20} style={styles.emptyCard}>
              <View style={styles.emptyIconContainer}>
                <Mail size={32} color="#cbd5e1" />
              </View>
              <Text style={styles.emptyTitle}>NO INQUIRIES YET</Text>
              <Text style={styles.emptyText}>Your inquiries from potential tenants will appear here.</Text>
            </BlurView>
          ) : (
            data.recentInquiries.map((item, i) => (
              <TouchableOpacity key={i} style={styles.inquiryRow} activeOpacity={0.7}>
                <View style={styles.inquiryIconBg}>
                  <Mail size={18} color="#2563eb" />
                </View>
                <View style={styles.inquiryInfo}>
                  <Text style={styles.inquiryName} numberOfLines={1}>{item.name}</Text>
                  <Text style={styles.inquiryListing} numberOfLines={1}>On: {item.listing_title}</Text>
                </View>
                <Text style={styles.inquiryDate}>{new Date(item.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}</Text>
              </TouchableOpacity>
            ))
          )}
        </View>
      </View>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  watermarkContainer: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    opacity: 0.03,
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
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  headerSubtitle: {
    fontSize: 10,
    fontWeight: '900',
    color: '#94a3b8',
    letterSpacing: 3,
    textTransform: 'uppercase',
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: '900',
    color: '#1e293b',
    textTransform: 'uppercase',
    letterSpacing: -1,
  },
  addBtn: {
    width: 64,
    height: 64,
    borderRadius: 24,
    overflow: 'hidden',
    shadowColor: '#2563eb',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 8,
  },
  addBtnInner: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statsContainer: {
    marginVertical: 32,
  },
  statsScroll: {
    paddingHorizontal: 24,
    gap: 16,
  },
  statCard: {
    width: width * 0.45,
    backgroundColor: '#fff',
    padding: 24,
    borderRadius: 40,
    borderWidth: 1,
    borderColor: '#f1f5f9',
    alignItems: 'center',
    shadowColor: '#64748b',
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.05,
    shadowRadius: 30,
    elevation: 5,
    position: 'relative',
    overflow: 'hidden',
  },
  statIcon: {
    width: 56,
    height: 56,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  statVal: {
    fontSize: 32,
    fontWeight: '900',
    color: '#1e293b',
    marginBottom: 4,
    letterSpacing: -1,
  },
  statLabel: {
    fontSize: 9,
    fontWeight: '900',
    color: '#94a3b8',
    letterSpacing: 2.5,
    textTransform: 'uppercase',
  },
  section: {
    paddingHorizontal: 24,
    marginBottom: 40,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: 24,
  },
  sectionSubtitle: {
    fontSize: 10,
    fontWeight: '900',
    color: '#94a3b8',
    letterSpacing: 3,
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: '900',
    color: '#1e293b',
    textTransform: 'uppercase',
    letterSpacing: -0.5,
  },
  viewAllBtn: {
    fontSize: 10,
    fontWeight: '900',
    color: '#2563eb',
    letterSpacing: 2,
    textTransform: 'uppercase',
    backgroundColor: '#eff6ff',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 100,
  },
  activityList: {
    gap: 16,
  },
  listingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 32,
    borderWidth: 1,
    borderColor: '#f1f5f9',
    gap: 16,
    shadowColor: '#64748b',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.05,
    shadowRadius: 20,
    elevation: 3,
  },
  listingThumb: {
    width: 64,
    height: 64,
    borderRadius: 20,
  },
  listingInfo: {
    flex: 1,
  },
  listingName: {
    fontSize: 15,
    fontWeight: '900',
    color: '#1e293b',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 4,
  },
  listingMeta: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  listingPrice: {
    fontSize: 13,
    fontWeight: '900',
    color: '#2563eb',
  },
  dot: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#cbd5e1',
  },
  statusTag: {
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1,
    textTransform: 'uppercase',
  },
  inquiryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 32,
    borderWidth: 1,
    borderColor: '#f1f5f9',
    gap: 16,
    shadowColor: '#64748b',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.05,
    shadowRadius: 20,
    elevation: 3,
  },
  inquiryIconBg: {
    width: 48,
    height: 48,
    borderRadius: 16,
    backgroundColor: '#eff6ff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  inquiryInfo: {
    flex: 1,
  },
  inquiryName: {
    fontSize: 15,
    fontWeight: '900',
    color: '#1e293b',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: 2,
  },
  inquiryListing: {
    fontSize: 11,
    fontWeight: '600',
    color: '#94a3b8',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  inquiryDate: {
    fontSize: 10,
    fontWeight: '900',
    color: '#cbd5e1',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  emptyCard: {
    padding: 32,
    borderRadius: 40,
    backgroundColor: 'rgba(255, 255, 255, 0.5)',
    borderWidth: 1,
    borderColor: '#fff',
    alignItems: 'center',
  },
  emptyIconContainer: {
    width: 80,
    height: 80,
    borderRadius: 32,
    backgroundColor: '#f8fafc',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: '#1e293b',
    letterSpacing: 2,
    textTransform: 'uppercase',
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 13,
    color: '#94a3b8',
    textAlign: 'center',
    lineHeight: 20,
    fontWeight: '600',
    marginBottom: 24,
  },
  emptyActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: '#2563eb',
    paddingHorizontal: 24,
    paddingVertical: 14,
    borderRadius: 20,
    shadowColor: '#2563eb',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 15,
    elevation: 5,
  },
  emptyActionText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
});

export default DashboardScreen;
