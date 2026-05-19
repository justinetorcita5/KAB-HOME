import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, ActivityIndicator, TouchableOpacity, RefreshControl, Image, Dimensions } from 'react-native';
import { MessageSquare, Calendar, ChevronRight, Inbox, ArrowRight } from 'lucide-react-native';
import client, { BASE_URL } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { BlurView } from 'expo-blur';

const { width } = Dimensions.get('window');

const InquiriesScreen = ({ navigation }) => {
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const { user } = useAuth();

  const fetchInquiries = async (isRefreshing = false) => {
    if (isRefreshing) setRefreshing(true);
    try {
      const response = await client.get('api/get-inquiries.php');
      if (response.data.success) {
        setInquiries(response.data.inquiries);
      }
    } catch (error) {
      if (error.response?.status !== 401) {
        console.error('Error fetching inquiries:', error);
      }
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      fetchInquiries();
    });
    return unsubscribe;
  }, [navigation]);

  const getStatusStyle = (status) => {
    switch (status?.toLowerCase()) {
      case 'new': return { bg: '#eff6ff', text: '#2563eb', label: 'NEW INQUIRY' };
      case 'replied': return { bg: '#f0fdf4', text: '#16a34a', label: 'REPLIED' };
      case 'closed': return { bg: '#f8fafc', text: '#64748b', label: 'CLOSED' };
      default: return { bg: '#f1f5f9', text: '#475569', label: 'PENDING' };
    }
  };

  const renderInquiryItem = ({ item }) => {
    const statusStyle = getStatusStyle(item.status);
    const date = new Date(item.created_at).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });

    return (
      <TouchableOpacity 
        style={styles.card}
        onPress={() => navigation.navigate('ListingDetail', { listingId: item.listing_id })}
        activeOpacity={0.8}
      >
        <View style={styles.cardHeader}>
          <View style={styles.titleContainer}>
            <Text style={styles.listingTitle} numberOfLines={1}>{item.listing_title}</Text>
            <View style={[styles.statusBadge, { backgroundColor: statusStyle.bg }]}>
              <Text style={[styles.statusText, { color: statusStyle.text }]}>{statusStyle.label}</Text>
            </View>
          </View>
        </View>

        <View style={styles.messageBox}>
          <Text style={styles.message} numberOfLines={3}>"{item.message}"</Text>
        </View>

        <View style={styles.cardFooter}>
          <View style={styles.dateContainer}>
            <Calendar size={12} color="#94a3b8" />
            <Text style={styles.dateText}>{date.toUpperCase()}</Text>
          </View>
          <View style={styles.actionLink}>
            <Text style={styles.actionLinkText}>VIEW PROPERTY</Text>
            <ArrowRight size={12} color="#2563eb" />
          </View>
        </View>
      </TouchableOpacity>
    );
  };

  if (loading && !refreshing) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerSubtitle}>YOUR CONVERSATIONS</Text>
        <Text style={styles.headerTitle}>Inquiries</Text>
      </View>

      <FlatList
        data={inquiries}
        renderItem={renderInquiryItem}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={() => fetchInquiries(true)} color="#2563eb" />
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <View style={styles.emptyIconContainer}>
              <Inbox size={48} color="#cbd5e1" />
            </View>
            <Text style={styles.emptyTitle}>NO INQUIRIES YET</Text>
            <Text style={styles.emptyText}>Start exploring properties and contact landlords to find your next home.</Text>
            <TouchableOpacity 
              style={styles.browseBtn}
              onPress={() => navigation.navigate('Home')}
            >
              <Text style={styles.browseBtnText}>EXPLORE LISTINGS</Text>
              <ArrowRight size={18} color="#fff" />
            </TouchableOpacity>
          </View>
        }
      />
    </View>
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
  header: {
    padding: 24,
    paddingTop: 60,
    backgroundColor: '#fff',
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
  listContent: {
    padding: 24,
    paddingTop: 0,
    paddingBottom: 40,
  },
  card: {
    backgroundColor: '#fff',
    borderRadius: 32,
    padding: 24,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#f1f5f9',
    shadowColor: '#64748b',
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.05,
    shadowRadius: 30,
    elevation: 5,
  },
  cardHeader: {
    marginBottom: 20,
  },
  titleContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    gap: 12,
  },
  listingTitle: {
    fontSize: 18,
    fontWeight: '900',
    color: '#1e293b',
    flex: 1,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 100,
  },
  statusText: {
    fontSize: 9,
    fontWeight: '900',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
  messageBox: {
    backgroundColor: '#f8fafc',
    padding: 20,
    borderRadius: 24,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  message: {
    fontSize: 14,
    color: '#475569',
    lineHeight: 20,
    fontWeight: '600',
    fontStyle: 'italic',
  },
  cardFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
  },
  dateContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dateText: {
    fontSize: 10,
    fontWeight: '900',
    color: '#94a3b8',
    letterSpacing: 1,
  },
  actionLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#eff6ff',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 100,
  },
  actionLinkText: {
    fontSize: 10,
    fontWeight: '900',
    color: '#2563eb',
    letterSpacing: 1,
  },
  empty: {
    padding: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 40,
  },
  emptyIconContainer: {
    width: 120,
    height: 120,
    borderRadius: 48,
    backgroundColor: '#f8fafc',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 32,
    borderWidth: 1,
    borderColor: '#f1f5f9',
    shadowColor: '#64748b',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.05,
    shadowRadius: 20,
    elevation: 2,
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: '#1e293b',
    letterSpacing: 2,
    textTransform: 'uppercase',
    marginBottom: 12,
  },
  emptyText: {
    fontSize: 14,
    color: '#94a3b8',
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 22,
    fontWeight: '600',
  },
  browseBtn: {
    backgroundColor: '#2563eb',
    height: 64,
    paddingHorizontal: 32,
    borderRadius: 24,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    shadowColor: '#2563eb',
    shadowOffset: { width: 0, height: 15 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 8,
  },
  browseBtnText: {
    color: '#fff',
    fontWeight: '900',
    fontSize: 12,
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
});

export default InquiriesScreen;
