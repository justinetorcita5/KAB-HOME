import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image, ActivityIndicator, RefreshControl, Dimensions, Alert, Platform, ScrollView } from 'react-native';
import { 
  Building, 
  Plus, 
  Search, 
  Filter, 
  MoreVertical, 
  Edit2, 
  Trash2, 
  Eye, 
  ChevronLeft, 
  ArrowRight,
  Archive,
  RotateCcw,
  AlertCircle
} from 'lucide-react-native';
import client, { BASE_URL } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');

const ManageListingsScreen = ({ navigation }) => {
  const isWeb = Platform.OS === 'web';
  const [numColumns, setNumColumns] = useState(isWeb && (Dimensions.get('window')?.width || 0) > 768 ? 2 : 1);
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    const updateLayout = () => {
      setNumColumns(isWeb && (Dimensions.get('window')?.width || 0) > 768 ? 2 : 1);
    };
    const subscription = Dimensions.addEventListener('change', updateLayout);
    return () => subscription.remove();
  }, [isWeb]);

  const fetchListings = async (isRefreshing = false) => {
    if (isRefreshing) setRefreshing(true);
    try {
      // Fetch all listings once, then filter on frontend for instant feedback
      const res = await client.get('api/get-my-listings.php');
      if (res.data.success) {
        setListings(res.data.listings || []);
      } else {
        console.warn('Fetch listings success=false:', res.data);
      }
    } catch (err) {
      if (err.response?.status === 401) {
        Alert.alert('Session Expired', 'Please login again.');
      } else {
        console.error('Error fetching my listings:', err);
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchListings();
    const unsubscribe = navigation.addListener('focus', () => {
      fetchListings();
    });
    return unsubscribe;
  }, [navigation]);

  const filteredListings = listings.filter(item => {
    if (!statusFilter) return true; // Show all
    return item.status === statusFilter;
  });

  const handleAction = async (id, action) => {
    const performAction = async () => {
      try {
        const res = await client.post('api/manage-listing-action.php', { listing_id: id, action });
        if (res.data.success) {
          fetchListings();
        } else {
          Alert.alert('Error', res.data.message || 'Failed to perform action');
        }
      } catch (err) {
        Alert.alert('Error', 'An unexpected error occurred');
      }
    };

    if (action === 'delete' || action === 'archive') {
      const msg = `Are you sure you want to ${action} this listing?`;
      if (Platform.OS === 'web') {
        if (window.confirm(msg)) performAction();
      } else {
        Alert.alert(
          action.toUpperCase(),
          msg,
          [
            { text: 'CANCEL', style: 'cancel' },
            { text: action.toUpperCase(), style: action === 'delete' ? 'destructive' : 'default', onPress: performAction }
          ]
        );
      }
    } else {
      performAction();
    }
  };

  const getImageUrl = (path) => {
    if (!path) return 'https://via.placeholder.com/150';
    if (path.startsWith('http')) return path;
    if (path.startsWith('/')) {
      const domain = BASE_URL.split('/').slice(0, 3).join('/');
      return domain + path;
    }
    return `${BASE_URL}assets/uploads/${path}`;
  };

  const getStatusStyle = (status) => {
    switch (status?.toLowerCase()) {
      case 'approved':
        return { bg: '#ecfdf5', text: '#059669' };
      case 'rejected':
        return { bg: '#fef2f2', text: '#ef4444' };
      case 'archived':
        return { bg: '#f1f5f9', text: '#64748b' };
      case 'pending':
      default:
        return { bg: '#fffbeb', text: '#d97706' };
    }
  };

  const renderListingCard = ({ item }) => {
    const statusStyle = getStatusStyle(item.status);
    
    return (
      <View style={styles.card}>
        <View style={styles.cardContent}>
          <Image 
            source={{ uri: getImageUrl(item.primary_image) }} 
            style={styles.thumb}
          />
          <View style={styles.info}>
            <View style={styles.statusRow}>
              <View style={[styles.statusBadge, { backgroundColor: statusStyle.bg }]}>
                <Text style={[styles.statusText, { color: statusStyle.text }]}>
                  {item.status?.toUpperCase() || 'PENDING'}
                </Text>
              </View>
              <Text style={styles.date}>{item.created_at ? new Date(item.created_at).toLocaleDateString() : ''}</Text>
            </View>
            
            <Text style={styles.title} numberOfLines={1}>{item.title}</Text>
            <Text style={styles.price}>₱{(item.price_min || 0).toLocaleString()} / mo</Text>
            
            <View style={styles.stats}>
              <View style={styles.statItem}>
                <Eye size={12} color="#94a3b8" />
                <Text style={styles.statVal}>{item.views || 0}</Text>
              </View>
              <View style={styles.dot} />
              <Text style={styles.statLabel}>{item.type?.replace('_', ' ') || 'PROPERTY'}</Text>
            </View>

            {item.status === 'rejected' && item.rejection_reason && (
              <View style={styles.rejectionBox}>
                <AlertCircle size={12} color="#ef4444" />
                <Text style={styles.rejectionText} numberOfLines={2}>
                  {item.rejection_reason}
                </Text>
              </View>
            )}
          </View>
        </View>

        <View style={styles.actions}>
          <TouchableOpacity 
            style={styles.actionBtn} 
            onPress={() => navigation.navigate('ListingDetail', { listingId: item.id })}
          >
            <Eye size={16} color="#64748b" />
            <Text style={styles.actionText}>VIEW</Text>
          </TouchableOpacity>
          
          <View style={styles.actionDivider} />
          
          <TouchableOpacity 
            style={styles.actionBtn} 
            onPress={() => navigation.navigate('AddListing', { listingId: item.id })}
          >
            <Edit2 size={16} color="#059669" />
            <Text style={[styles.actionText, { color: '#059669' }]}>EDIT</Text>
          </TouchableOpacity>

          <View style={styles.actionDivider} />

          {item.status === 'archived' ? (
            <TouchableOpacity style={styles.actionBtn} onPress={() => handleAction(item.id, 'restore')}>
              <RotateCcw size={16} color="#6366f1" />
              <Text style={[styles.actionText, { color: '#6366f1' }]}>RESTORE</Text>
            </TouchableOpacity>
          ) : (
            <TouchableOpacity style={styles.actionBtn} onPress={() => handleAction(item.id, 'archive')}>
              <Archive size={16} color="#f59e0b" />
              <Text style={[styles.actionText, { color: '#f59e0b' }]}>ARCHIVE</Text>
            </TouchableOpacity>
          )}

          <View style={styles.actionDivider} />

          <TouchableOpacity style={styles.actionBtn} onPress={() => handleAction(item.id, 'delete')}>
            <Trash2 size={16} color="#ef4444" />
            <Text style={[styles.actionText, { color: '#ef4444' }]}>DELETE</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  };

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
          <Text style={styles.headerSubtitle}>PROPERTIES</Text>
          <Text style={styles.headerTitle}>Manage Listings</Text>
        </View>
        <TouchableOpacity 
          style={styles.addBtn}
          onPress={() => navigation.navigate('AddListing')}
        >
          <Plus size={24} color="#fff" />
        </TouchableOpacity>
      </View>

      <View style={styles.filters}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScroll}>
          {[
            { id: '', label: 'ALL PROPERTIES' },
            { id: 'approved', label: 'APPROVED' },
            { id: 'pending', label: 'PENDING' },
            { id: 'rejected', label: 'REJECTED' },
            { id: 'archived', label: 'ARCHIVED' }
          ].map((status) => (
            <TouchableOpacity 
              key={status.id}
              style={[styles.filterChip, statusFilter === status.id && styles.filterChipActive]}
              onPress={() => setStatusFilter(status.id)}
            >
              <Text style={[styles.filterText, statusFilter === status.id && styles.filterTextActive]}>
                {status.label}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {loading && !refreshing ? (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color="#2563eb" />
        </View>
      ) : (
        <FlatList
          key={numColumns}
          numColumns={numColumns}
          data={filteredListings}
          renderItem={({ item }) => (
            <View style={numColumns > 1 ? { width: '50%', paddingHorizontal: 12 } : { width: '100%' }}>
              {renderListingCard({ item })}
            </View>
          )}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={() => fetchListings(true)} color="#2563eb" />
          }
          ListEmptyComponent={
            <View style={styles.empty}>
              <View style={styles.emptyIconContainer}>
                <Building size={48} color="#cbd5e1" />
              </View>
              <Text style={styles.emptyTitle}>NO LISTINGS FOUND</Text>
              <Text style={styles.emptyText}>You haven't added any properties matching this filter.</Text>
              <TouchableOpacity 
                style={styles.emptyBtn}
                onPress={() => navigation.navigate('AddListing')}
              >
                <Text style={styles.emptyBtnText}>ADD YOUR FIRST LISTING</Text>
                <ArrowRight size={18} color="#fff" />
              </TouchableOpacity>
            </View>
          }
        />
      )}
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
    opacity: 0.1, // Increased visibility
    zIndex: -1,
  },
  watermark: {
    width: width * 1.5,
    height: width * 1.5,
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  header: {
    padding: 24,
    paddingTop: 60,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
    letterSpacing: 2,
    marginBottom: 4,
    textAlign: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '900',
    color: '#0f172a',
    textAlign: 'center',
  },
  addBtn: {
    width: 44,
    height: 44,
    borderRadius: 12,
    backgroundColor: '#2563eb',
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#2563eb',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  filters: {
    marginBottom: 16,
  },
  filterScroll: {
    paddingHorizontal: 24,
    gap: 8,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  filterChipActive: {
    backgroundColor: '#2563eb',
    borderColor: '#2563eb',
  },
  filterText: {
    fontSize: 10,
    fontWeight: '900',
    color: '#64748b',
    letterSpacing: 1,
  },
  filterTextActive: {
    color: '#fff',
  },
  list: {
    padding: 24,
    paddingTop: 8,
    paddingBottom: 40,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 32,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#f1f5f9',
    overflow: 'hidden',
    shadowColor: '#64748b',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.05,
    shadowRadius: 20,
    elevation: 4,
  },
  cardContent: {
    flexDirection: 'row',
    padding: 16,
    gap: 16,
  },
  thumb: {
    width: 100,
    height: 100,
    borderRadius: 20,
    backgroundColor: '#f8fafc',
  },
  rejectionBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginTop: 8,
    padding: 8,
    backgroundColor: '#fef2f2',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#fee2e2',
  },
  rejectionText: {
    fontSize: 10,
    fontWeight: '600',
    color: '#ef4444',
    flex: 1,
  },
  info: {
    flex: 1,
    justifyContent: 'center',
    gap: 6,
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  statusText: {
    fontSize: 8,
    fontWeight: '900',
    letterSpacing: 1,
  },
  date: {
    fontSize: 9,
    fontWeight: '700',
    color: '#cbd5e1',
  },
  title: {
    fontSize: 16,
    fontWeight: '900',
    color: '#1e293b',
  },
  price: {
    fontSize: 14,
    fontWeight: '700',
    color: '#2563eb',
  },
  stats: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 4,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statVal: {
    fontSize: 11,
    fontWeight: '700',
    color: '#94a3b8',
  },
  dot: {
    width: 3,
    height: 3,
    borderRadius: 2,
    backgroundColor: '#cbd5e1',
  },
  statLabel: {
    fontSize: 9,
    fontWeight: '900',
    color: '#cbd5e1',
    textTransform: 'uppercase',
  },
  actions: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
    backgroundColor: '#f8fafc',
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    paddingVertical: 16,
  },
  actionDivider: {
    width: 1,
    height: '60%',
    backgroundColor: '#f1f5f9',
    alignSelf: 'center',
  },
  actionText: {
    fontSize: 9,
    fontWeight: '900',
    color: '#64748b',
    letterSpacing: 1,
  },
  empty: {
    padding: 40,
    alignItems: 'center',
    marginTop: 40,
  },
  emptyIconContainer: {
    width: 100,
    height: 100,
    borderRadius: 40,
    backgroundColor: '#f8fafc',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 32,
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  emptyTitle: {
    fontSize: 12,
    fontWeight: '900',
    color: '#1e293b',
    letterSpacing: 2,
    marginBottom: 12,
  },
  emptyText: {
    fontSize: 14,
    color: '#64748b',
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 22,
    fontWeight: '500',
  },
  emptyBtn: {
    backgroundColor: '#2563eb',
    height: 60,
    paddingHorizontal: 32,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    shadowColor: '#2563eb',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 8,
  },
  emptyBtnText: {
    color: '#fff',
    fontWeight: '900',
    fontSize: 11,
    letterSpacing: 1.5,
  },
});

export default ManageListingsScreen;
