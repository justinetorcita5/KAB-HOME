import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, ActivityIndicator, TouchableOpacity, RefreshControl, Image, Dimensions, Modal, ScrollView, Alert, Linking, TextInput } from 'react-native';
import { MessageSquare, Calendar, ChevronRight, Inbox, ArrowRight, Trash2, CheckCircle, User, Phone, Mail, X } from 'lucide-react-native';
import client, { BASE_URL } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { BlurView } from 'expo-blur';

const { width } = Dimensions.get('window');

const InquiriesScreen = ({ navigation }) => {
  const [inquiries, setInquiries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedInquiry, setSelectedInquiry] = useState(null);
  const [isDetailVisible, setIsDetailVisible] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [isReplying, setIsReplying] = useState(false);
  const { user, fetchNewInquiryCount } = useAuth();

  const decodeHTMLEntities = (text) => {
    if (!text) return '';
    const entities = {
      '&#039;': "'",
      '&quot;': '"',
      '&amp;': '&',
      '&lt;': '<',
      '&gt;': '>',
      '&#39;': "'"
    };
    return text.replace(/&#?\w+;/g, (match) => entities[match] || match);
  };

  const fetchInquiries = async (isRefreshing = false) => {
    if (isRefreshing) setRefreshing(true);
    try {
      const response = await client.get('api/get-inquiries.php');
      
      let data = response.data;
      // Handle PHP notices/warnings that might be prepended to the JSON
      if (typeof data === 'string' && data.includes('{"success"')) {
        try {
          const jsonPart = data.substring(data.indexOf('{"success"'));
          data = JSON.parse(jsonPart);
        } catch (e) {
          console.error('Failed to parse cleaned JSON:', e);
        }
      }

      if (data.success) {
        setInquiries(data.inquiries);
        // Refresh global notification count
        fetchNewInquiryCount();
      } else {
        console.warn('API returned success false:', data);
      }
    } catch (error) {
      console.error('Full inquiry fetch error:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const handleAction = async (inquiryId, action) => {
    try {
      const response = await client.post('api/manage-inquiry-action.php', {
        inquiry_id: inquiryId,
        action: action
      });
      
      let data = response.data;
      // Handle PHP notices/warnings prepended to JSON
      if (typeof data === 'string' && data.includes('{"success"')) {
        try {
          data = JSON.parse(data.substring(data.indexOf('{"success"')));
        } catch (e) {
          console.error('Action parse error:', e);
        }
      }

      if (data.success) {
        // Update local state instead of full fetch for smoother UI
        setInquiries(prev => prev.map(inq => 
          inq.id === inquiryId ? { ...inq, status: action === 'read' ? 'read' : inq.status } : inq
        ));
        if (action === 'delete') {
          setInquiries(prev => prev.filter(inq => inq.id !== inquiryId));
        }
        
        // Also refresh global count after action
        fetchNewInquiryCount();
      } else {
        Alert.alert('Error', data.error || 'Action failed');
      }
    } catch (error) {
      console.error(`Inquiry ${action} error:`, error);
      Alert.alert('Error', 'Something went wrong');
    }
  };

  const openInquiryDetail = (inquiry) => {
    setSelectedInquiry(inquiry);
    setIsDetailVisible(true);
    setReplyText('');
    
    // Automatic mark as read for landlords/admins
    if (inquiry.status === 'new' && (user?.role === 'landlord' || user?.role === 'admin' || user?.role === 'owner')) {
      handleAction(inquiry.id, 'read');
    }
  };

  const sendReply = async () => {
    if (!replyText.trim()) {
      Alert.alert('Error', 'Please enter a reply message');
      return;
    }

    setIsReplying(true);
    try {
      const response = await client.post('api/manage-inquiry-action.php', {
        inquiry_id: selectedInquiry.id,
        action: 'reply',
        reply: replyText.trim()
      });

      if (response.data.success) {
        Alert.alert('Success', 'Reply sent successfully');
        setInquiries(prev => prev.map(inq => 
          inq.id === selectedInquiry.id ? { ...inq, status: 'replied', reply: replyText.trim(), replied_at: new Date().toISOString() } : inq
        ));
        setIsDetailVisible(false);
        setReplyText('');
      } else {
        Alert.alert('Error', response.data.error || 'Failed to send reply');
      }
    } catch (error) {
      console.error('Reply error:', error);
      Alert.alert('Error', 'Something went wrong while sending reply');
    } finally {
      setIsReplying(false);
    }
  };

  const confirmDelete = (inquiryId) => {
    Alert.alert(
      'Delete Inquiry',
      'Are you sure you want to delete this inquiry? This action cannot be undone.',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Delete', 
          style: 'destructive',
          onPress: () => handleAction(inquiryId, 'delete')
        }
      ]
    );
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

    const isLandlordView = user?.role === 'landlord' || user?.role === 'admin' || user?.role === 'owner';

    return (
      <View style={styles.card}>
        <TouchableOpacity 
          style={styles.cardMain}
          onPress={() => openInquiryDetail(item)}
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

          {isLandlordView && (
            <View style={styles.senderCard}>
              <View style={styles.senderHeader}>
                <User size={14} color="#64748b" />
                <Text style={styles.senderLabel}>SENDER DETAILS</Text>
              </View>
              <Text style={styles.senderName}>{item.name}</Text>
              <View style={styles.senderContactRow}>
                <View style={styles.contactItem}>
                  <Phone size={12} color="#94a3b8" />
                  <Text style={styles.contactText}>{item.phone}</Text>
                </View>
                <View style={styles.contactItem}>
                  <Mail size={12} color="#94a3b8" />
                  <Text style={styles.contactText}>{item.email}</Text>
                </View>
              </View>
            </View>
          )}

          <View style={styles.messageBox}>
            <View style={styles.messageHeader}>
              <MessageSquare size={14} color="#64748b" />
              <Text style={styles.messageLabel}>MESSAGE</Text>
            </View>
            <Text style={styles.message} numberOfLines={3}>"{decodeHTMLEntities(item.message)}"</Text>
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

        <View style={styles.quickActions}>
          {item.status === 'new' && (user?.role === 'landlord' || user?.role === 'admin') && (
            <TouchableOpacity 
              style={[styles.quickActionBtn, styles.readBtn]}
              onPress={() => handleAction(item.id, 'read')}
            >
              <CheckCircle size={16} color="#16a34a" />
              <Text style={[styles.quickActionText, { color: '#16a34a' }]}>MARK AS READ</Text>
            </TouchableOpacity>
          )}
          <TouchableOpacity 
            style={[styles.quickActionBtn, styles.deleteBtn]}
            onPress={() => confirmDelete(item.id)}
          >
            <Trash2 size={16} color="#ef4444" />
            <Text style={[styles.quickActionText, { color: '#ef4444' }]}>DELETE</Text>
          </TouchableOpacity>
        </View>
      </View>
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
      <View style={styles.watermarkContainer}>
        <Image 
          source={{ uri: `${BASE_URL}assets/Capstone_logo.png` }} 
          style={styles.watermark}
          resizeMode="contain"
        />
      </View>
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

      {/* Inquiry Detail Modal */}
      <Modal
        visible={isDetailVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setIsDetailVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>INQUIRY DETAILS</Text>
              <TouchableOpacity onPress={() => setIsDetailVisible(false)}>
                <X size={24} color="#1e293b" />
              </TouchableOpacity>
            </View>

            {selectedInquiry && (
              <ScrollView style={styles.modalBody} showsVerticalScrollIndicator={false}>
                {/* Property Section */}
                <TouchableOpacity 
                  style={styles.modalPropertyCard}
                  onPress={() => {
                    setIsDetailVisible(false);
                    navigation.navigate('ListingDetail', { listingId: selectedInquiry.listing_id });
                  }}
                >
                  <View style={styles.propertyInfo}>
                    <Text style={styles.propertyLabel}>PROPERTY</Text>
                    <Text style={styles.propertyTitle}>{selectedInquiry.listing_title}</Text>
                  </View>
                  <ChevronRight size={20} color="#2563eb" />
                </TouchableOpacity>

                {/* Sender Section */}
                <View style={styles.modalSection}>
                  <Text style={styles.modalSectionTitle}>SENDER INFORMATION</Text>
                  <View style={styles.detailRow}>
                    <User size={18} color="#94a3b8" />
                    <View>
                      <Text style={styles.detailLabel}>NAME</Text>
                      <Text style={styles.detailValue}>{selectedInquiry.name}</Text>
                    </View>
                  </View>
                  
                  <TouchableOpacity 
                    style={styles.detailRow}
                    onPress={() => Linking.openURL(`tel:${selectedInquiry.phone}`)}
                  >
                    <Phone size={18} color="#94a3b8" />
                    <View>
                      <Text style={styles.detailLabel}>PHONE</Text>
                      <Text style={[styles.detailValue, { color: '#2563eb' }]}>{selectedInquiry.phone}</Text>
                    </View>
                  </TouchableOpacity>

                  <TouchableOpacity 
                    style={styles.detailRow}
                    onPress={() => Linking.openURL(`mailto:${selectedInquiry.email}`)}
                  >
                    <Mail size={18} color="#94a3b8" />
                    <View>
                      <Text style={styles.detailLabel}>EMAIL</Text>
                      <Text style={[styles.detailValue, { color: '#2563eb' }]}>{selectedInquiry.email}</Text>
                    </View>
                  </TouchableOpacity>
                </View>

                {/* Message Section */}
                <View style={styles.modalSection}>
                  <Text style={styles.modalSectionTitle}>MESSAGE</Text>
                  <View style={styles.modalMessageBox}>
                    <Text style={styles.modalMessage}>{decodeHTMLEntities(selectedInquiry.message)}</Text>
                  </View>
                  <Text style={styles.modalDate}>Sent on {new Date(selectedInquiry.created_at).toLocaleString()}</Text>
                </View>

                {/* Reply Section */}
                {(selectedInquiry.reply || (user?.role === 'landlord' || user?.role === 'owner' || user?.role === 'admin')) && (
                  <View style={styles.modalSection}>
                    <Text style={styles.modalSectionTitle}>REPLY</Text>
                    {selectedInquiry.reply ? (
                      <View style={[styles.modalMessageBox, { backgroundColor: '#f0fdf4', borderColor: '#bbf7d0' }]}>
                        <Text style={[styles.modalMessage, { color: '#166534' }]}>{decodeHTMLEntities(selectedInquiry.reply)}</Text>
                        <Text style={[styles.modalDate, { marginTop: 8 }]}>Replied on {new Date(selectedInquiry.replied_at).toLocaleString()}</Text>
                      </View>
                    ) : (
                      <View>
                        <TextInput
                          style={styles.replyInput}
                          placeholder="Type your reply here..."
                          multiline
                          numberOfLines={4}
                          value={replyText}
                          onChangeText={setReplyText}
                        />
                        <TouchableOpacity 
                          style={[styles.replyBtn, isReplying && { opacity: 0.7 }]}
                          onPress={sendReply}
                          disabled={isReplying}
                        >
                          {isReplying ? (
                            <ActivityIndicator color="#fff" size="small" />
                          ) : (
                            <>
                              <Text style={styles.replyBtnText}>SEND REPLY</Text>
                              <ArrowRight size={16} color="#fff" />
                            </>
                          )}
                        </TouchableOpacity>
                      </View>
                    )}
                  </View>
                )}

                <View style={styles.modalFooter}>
                  <TouchableOpacity 
                    style={styles.closeBtn}
                    onPress={() => setIsDetailVisible(false)}
                  >
                    <Text style={styles.closeBtnText}>CLOSE</Text>
                  </TouchableOpacity>
                </View>
              </ScrollView>
            )}
          </View>
        </View>
      </Modal>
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
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#f1f5f9',
    shadowColor: '#64748b',
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.05,
    shadowRadius: 30,
    elevation: 5,
    overflow: 'hidden',
  },
  cardMain: {
    padding: 24,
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
  senderCard: {
    backgroundColor: '#eff6ff',
    padding: 16,
    borderRadius: 20,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#dbeafe',
  },
  senderHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  senderLabel: {
    fontSize: 9,
    fontWeight: '900',
    color: '#1e40af',
    letterSpacing: 1,
  },
  senderName: {
    fontSize: 16,
    fontWeight: '900',
    color: '#1e3a8a',
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  senderContactRow: {
    flexDirection: 'row',
    gap: 16,
  },
  contactItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  contactText: {
    fontSize: 11,
    color: '#64748b',
    fontWeight: '700',
  },
  messageHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    marginBottom: 8,
  },
  messageLabel: {
    fontSize: 9,
    fontWeight: '900',
    color: '#64748b',
    letterSpacing: 1,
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
    borderRadius: 12,
  },
  actionLinkText: {
    fontSize: 9,
    fontWeight: '900',
    color: '#2563eb',
    letterSpacing: 1,
  },
  quickActions: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
    backgroundColor: '#fafafa',
  },
  quickActionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    gap: 8,
  },
  quickActionText: {
    fontSize: 10,
    fontWeight: '900',
    letterSpacing: 1,
  },
  readBtn: {
    borderRightWidth: 1,
    borderRightColor: '#f1f5f9',
  },
  deleteBtn: {
    // No extra style needed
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
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff', 
    borderTopLeftRadius: 40,
    borderTopRightRadius: 40,
    padding: 24,
    maxHeight: '90%',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 32,
  },
  modalTitle: {
    fontSize: 12,
    fontWeight: '900', 
    color: '#0f172a',
    letterSpacing: 2,
  },
  modalPropertyCard: {
    backgroundColor: '#f8fafc',
    padding: 20,
    borderRadius: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 32,
    borderWidth: 1, 
    borderColor: '#f1f5f9',
  },
  propertyLabel: {
    fontSize: 9,
    fontWeight: '900', 
    color: '#94a3b8',
    letterSpacing: 1.5,
    marginBottom: 4,
  },
  propertyTitle: {
    fontSize: 16, 
    fontWeight: '900',
    color: '#1e293b',
    textTransform: 'uppercase',
  },
  modalSection: {
    marginBottom: 32,
  },
  modalSectionTitle: {
    fontSize: 10,
    fontWeight: '900',
    color: '#94a3b8',
    letterSpacing: 1.5,
    marginBottom: 20,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginBottom: 16,
  },
  detailLabel: {
    fontSize: 9,
    fontWeight: '900', 
    color: '#94a3b8',
    letterSpacing: 1,
  },
  detailValue: {
    fontSize: 14,
    fontWeight: '700', 
    color: '#1e293b',
  },
  modalMessageBox: {
    backgroundColor: '#eff6ff',
    padding: 24,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#dbeafe',
  },
  modalMessage: {
    fontSize: 15,
    color: '#1e40af',
    lineHeight: 24, 
    fontWeight: '600',
  },
  modalDate: {
    fontSize: 11, 
    color: '#94a3b8',
    marginTop: 12, 
    fontWeight: '600',
  },
  modalFooter: {
    marginTop: 16,
    marginBottom: 32,
  },
  closeBtn: {
    height: 64,
    backgroundColor: '#1e293b',
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center', 
  },
  closeBtnText: {
    color: '#fff', 
    fontSize: 12, 
    fontWeight: '900', 
    letterSpacing: 2,
  },
  replyInput: {
    backgroundColor: '#f8fafc',
    borderRadius: 24,
    padding: 20,
    fontSize: 14,
    fontWeight: '600',
    color: '#1e293b',
    borderWidth: 1,
    borderColor: '#f1f5f9',
    minHeight: 120,
    textAlignVertical: 'top',
    marginBottom: 16,
  },
  replyBtn: {
    backgroundColor: '#2563eb',
    height: 64,
    borderRadius: 24,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    shadowColor: '#2563eb',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 8,
  },
  replyBtnText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
});

export default InquiriesScreen;
