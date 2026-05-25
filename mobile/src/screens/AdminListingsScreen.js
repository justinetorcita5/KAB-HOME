import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, Image, ActivityIndicator, Alert, RefreshControl, ScrollView, Dimensions, Platform } from 'react-native';
import { Building, CheckCircle2, XCircle, MapPin, DollarSign, Clock, ChevronLeft, Eye, ExternalLink } from 'lucide-react-native';
import client, { BASE_URL } from '../api/client';

const { width } = Dimensions.get('window');

const AdminListingsScreen = ({ navigation }) => {
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filterStatus, setFilterStatus] = useState('pending');
  const [processingId, setProcessingId] = useState(null);

  const fetchListings = async (isRefreshing = false) => {
    if (isRefreshing) setRefreshing(true);
    try {
      const res = await client.get('backend/api/properties.php?action=list_all');
      if (res.data.success) {
        setListings(res.data.properties);
      }
    } catch (err) {
      console.error('Error fetching listings:', err);
      Alert.alert('Error', 'Failed to load listings');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchListings();
  }, []);

  const handleAction = async (id, action) => {
    if (action === 'reject') {
      if (Platform.OS === 'ios') {
        Alert.prompt(
          'Reject Listing',
          'Please provide a reason for rejection:',
          [
            { text: 'Cancel', style: 'cancel' },
            {
              text: 'Reject',
              style: 'destructive',
              onPress: async (reason) => {
                if (!reason) {
                  Alert.alert('Error', 'Rejection reason is required.');
                  return;
                }
                performAction(id, 'reject', reason);
              }
            }
          ],
          'plain-text'
        );
      } else {
        // Android fallback: Just ask for confirmation and use a default reason or no reason
        Alert.alert(
          'Reject Listing',
          'Are you sure you want to reject this listing?',
          [
            { text: 'Cancel', style: 'cancel' },
            { 
              text: 'Reject', 
              style: 'destructive', 
              onPress: () => performAction(id, 'reject', 'Does not meet requirements') 
            }
          ]
        );
      }
    } else {
      Alert.alert(
        'Approve Listing',
        'Are you sure you want to approve this listing?',
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Yes', onPress: () => performAction(id, 'approve') }
        ]
      );
    }
  };

  const performAction = async (id, action, reason = null) => {
    setProcessingId(id);
    try {
      const res = await client.post(`backend/api/properties.php?action=${action}`, {
        id: id,
        reason: reason
      });
      if (res.data.success) {
        setListings(prev => prev.map(l => 
          l.id === id ? { ...l, status: action === 'approve' ? 'approved' : 'rejected', rejection_reason: reason } : l
        ));
      }
    } catch (err) {
      console.error(`Error ${action}ing listing:`, err);
      Alert.alert('Error', 'Action failed');
    } finally {
      setProcessingId(null);
    }
  };

  const getImageUrl = (path) => {
    if (!path) return 'https://via.placeholder.com/300x200';
    if (path.startsWith('http')) return path;
    return `${BASE_URL}assets/uploads/${path}`;
  };

  const filteredListings = listings.filter(l => 
    filterStatus === 'all' || l.status === filterStatus
  );

  const renderListing = ({ item }) => (
    <View style={styles.card}>
      <View style={styles.cardTop}>
        <Image source={{ uri: getImageUrl(item.primary_image || item.thumbnail) }} style={styles.thumbnail} />
        <View style={[styles.statusBadge, 
          item.status === 'pending' ? styles.bgAmber : 
          item.status === 'approved' ? styles.bgEmerald : styles.bgRose
        ]}>
          <Text style={styles.statusText}>{item.status.toUpperCase()}</Text>
        </View>
      </View>
      
      <View style={styles.cardContent}>
        <Text style={styles.title} numberOfLines={1}>{item.title}</Text>
        
        <View style={styles.metaRow}>
          <View style={styles.metaItem}>
            <MapPin size={12} color="#94a3b8" />
            <Text style={styles.metaText}>{item.barangay_name || 'Kabankalan'}</Text>
          </View>
          <View style={styles.metaItem}>
            <DollarSign size={12} color="#059669" />
            <Text style={styles.priceText}>{Number(item.price_min).toLocaleString()}</Text>
          </View>
        </View>

        <View style={styles.ownerInfo}>
          <View style={styles.ownerAvatar}>
            <Text style={styles.ownerInitial}>{item.owner_name?.charAt(0)}</Text>
          </View>
          <View>
            <Text style={styles.ownerLabel}>OWNER</Text>
            <Text style={styles.ownerName}>{item.owner_name}</Text>
          </View>
        </View>

        <View style={styles.actions}>
          <TouchableOpacity 
            style={styles.detailBtn}
            onPress={() => navigation.navigate('ListingDetail', { listingId: item.id })}
          >
            <ExternalLink size={18} color="#64748b" />
          </TouchableOpacity>

          {item.status === 'pending' && (
            <View style={styles.approvalActions}>
              <TouchableOpacity 
                style={[styles.actionBtn, styles.btnReject]}
                onPress={() => handleAction(item.id, 'reject')}
                disabled={processingId === item.id}
              >
                <XCircle size={18} color="#ef4444" />
                <Text style={styles.btnRejectText}>REJECT</Text>
              </TouchableOpacity>
              <TouchableOpacity 
                style={[styles.actionBtn, styles.btnApprove]}
                onPress={() => handleAction(item.id, 'approve')}
                disabled={processingId === item.id}
              >
                {processingId === item.id ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <>
                    <CheckCircle2 size={18} color="#fff" />
                    <Text style={styles.btnApproveText}>APPROVE</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          )}

          {item.status !== 'pending' && (
            <TouchableOpacity 
              style={[styles.actionBtn, styles.btnReset]}
              onPress={() => handleAction(item.id, item.status === 'approved' ? 'reject' : 'approve')}
              disabled={processingId === item.id}
            >
              <Text style={styles.btnResetText}>
                {item.status === 'approved' ? 'REVOKE APPROVAL' : 'APPROVE NOW'}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </View>
    </View>
  );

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
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <ChevronLeft size={24} color="#1e293b" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>LISTING APPROVALS</Text>
      </View>

      <View style={styles.filterContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filterScroll}>
          {['pending', 'approved', 'rejected', 'all'].map(status => (
            <TouchableOpacity 
              key={status}
              style={[styles.filterTab, filterStatus === status && styles.filterTabActive]}
              onPress={() => setFilterStatus(status)}
            >
              <Text style={[styles.filterTabText, filterStatus === status && styles.filterTabActiveText]}>
                {status.toUpperCase()}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      <FlatList
        data={filteredListings}
        renderItem={renderListing}
        keyExtractor={item => item.id.toString()}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => fetchListings(true)} color="#2563eb" />
        }
        ListEmptyComponent={
          !loading && (
            <View style={styles.emptyContainer}>
              <Building size={48} color="#e2e8f0" />
              <Text style={styles.emptyText}>No listings found</Text>
            </View>
          )
        }
      />
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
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
    flexDirection: 'row',
    alignItems: 'center',
    padding: 24,
    paddingTop: 48,
    backgroundColor: '#fff',
  },
  backBtn: {
    padding: 4,
    marginRight: 12,
  },
  headerTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: '#1e293b',
    letterSpacing: 1,
  },
  filterContainer: {
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  filterScroll: {
    paddingHorizontal: 16,
    paddingBottom: 16,
    gap: 8,
  },
  filterTab: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 12,
    backgroundColor: '#f1f5f9',
  },
  filterTabActive: {
    backgroundColor: '#1e293b',
  },
  filterTabText: {
    fontSize: 10,
    fontWeight: '900',
    color: '#64748b',
    letterSpacing: 1,
  },
  filterTabActiveText: {
    color: '#fff',
  },
  list: {
    padding: 16,
    paddingBottom: 40,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 24,
    marginBottom: 16,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: '#f1f5f9',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  cardTop: {
    height: 160,
    position: 'relative',
  },
  thumbnail: {
    width: '100%',
    height: '100%',
  },
  statusBadge: {
    position: 'absolute',
    top: 12,
    left: 12,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
  },
  bgAmber: { backgroundColor: '#fffbeb', borderColor: '#d97706' },
  bgEmerald: { backgroundColor: '#ecfdf5', borderColor: '#10b981' },
  bgRose: { backgroundColor: '#fff1f2', borderColor: '#e11d48' },
  statusText: {
    fontSize: 10,
    fontWeight: '900',
    color: '#1e293b',
  },
  cardContent: {
    padding: 20,
  },
  title: {
    fontSize: 18,
    fontWeight: '900',
    color: '#1e293b',
    textTransform: 'uppercase',
    marginBottom: 8,
  },
  metaRow: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 16,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  metaText: {
    fontSize: 10,
    fontWeight: '900',
    color: '#94a3b8',
    textTransform: 'uppercase',
  },
  priceText: {
    fontSize: 12,
    fontWeight: '900',
    color: '#059669',
  },
  ownerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#f8fafc',
    borderRadius: 16,
    marginBottom: 20,
  },
  ownerAvatar: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  ownerInitial: {
    fontSize: 14,
    fontWeight: '900',
    color: '#64748b',
  },
  ownerLabel: {
    fontSize: 8,
    fontWeight: '900',
    color: '#94a3b8',
    letterSpacing: 1,
  },
  ownerName: {
    fontSize: 11,
    fontWeight: '900',
    color: '#475569',
    textTransform: 'uppercase',
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  detailBtn: {
    padding: 12,
    borderRadius: 12,
    backgroundColor: '#f1f5f9',
  },
  approvalActions: {
    flex: 1,
    flexDirection: 'row',
    gap: 8,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 12,
    borderRadius: 12,
  },
  btnApprove: {
    backgroundColor: '#059669',
  },
  btnApproveText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1,
  },
  btnReject: {
    backgroundColor: '#fff',
    borderWidth: 1,
    borderColor: '#fee2e2',
  },
  btnRejectText: {
    color: '#ef4444',
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1,
  },
  btnReset: {
    flex: 1,
    backgroundColor: '#f1f5f9',
    paddingVertical: 12,
  },
  btnResetText: {
    fontSize: 10,
    fontWeight: '900',
    color: '#64748b',
    letterSpacing: 1,
  },
  emptyContainer: {
    padding: 60,
    alignItems: 'center',
    gap: 16,
  },
  emptyText: {
    fontSize: 14,
    fontWeight: '900',
    color: '#cbd5e1',
    textTransform: 'uppercase',
    letterSpacing: 2,
  }
});

export default AdminListingsScreen;
