import React, { useState, useEffect } from 'react';
import { View, Text, Image, ScrollView, StyleSheet, ActivityIndicator, TouchableOpacity, Linking, Share, Modal, TextInput, Alert, Dimensions, Platform } from 'react-native';
import { MapPin, Star, Heart, Share2, Phone, MessageSquare, CheckCircle2, X, Info, Navigation, ExternalLink, ChevronLeft, ChevronRight, MessageCircle, AlertCircle } from 'lucide-react-native';
import client, { BASE_URL } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';

const { width } = Dimensions.get('window');

const ListingDetailScreen = ({ route, navigation }) => {
  const { listingId, id } = route.params;
  const targetId = listingId || id;
  const { user } = useAuth();
  const [listing, setListing] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isFavorited, setIsFavorited] = useState(false);
  const [showInquiry, setShowInquiry] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [activeImage, setActiveImage] = useState(0);
  const [inquiryData, setInquiryData] = useState({
    name: user?.fullname || user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    message: '',
    move_in_date: new Date().toISOString().split('T')[0],
  });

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

  useEffect(() => {
    const fetchDetail = async () => {
      setLoading(true);
      setError(null);
      const url = `api/get-listing-detail.php?id=${targetId}`;
      try {
        const res = await client.get(url);
        
        // Handle PHP notices/warnings that might be prepended to the JSON
        let data = res.data;
        if (typeof data === 'string' && data.includes('{"success"')) {
          try {
            const jsonPart = data.substring(data.indexOf('{"success"'));
            data = JSON.parse(jsonPart);
          } catch (e) {
            console.error('Failed to parse cleaned JSON:', e);
          }
        }

        if (data.success) {
          setListing(data.listing);
          setIsFavorited(!!data.listing.is_favorited);
        } else {
          setError(data.message || 'Listing not found');
        }
      } catch (err) {
        console.error('Error fetching detail:', err);
        setError('Connection error. Please check your network.');
      } finally {
        setLoading(false);
      }
    };
    if (targetId) {
      fetchDetail();
    } else {
      setError('Invalid listing ID');
      setLoading(false);
    }
  }, [targetId]);

  const handleCall = () => {
    if (listing?.landlord_phone) {
      Linking.openURL(`tel:${listing.landlord_phone}`);
    }
  };

  const handleDirections = () => {
    if (listing?.latitude && listing?.longitude) {
      const url = Platform.select({
        ios: `http://maps.apple.com/?daddr=${listing.latitude},${listing.longitude}`,
        android: `google.navigation:q=${listing.latitude},${listing.longitude}`,
      });
      Linking.openURL(url || `https://www.google.com/maps/dir/?api=1&destination=${listing.latitude},${listing.longitude}`);
    } else {
      Alert.alert('Error', 'Location coordinates not available for this property.');
    }
  };

  const handleGoogleMaps = () => {
    if (listing?.latitude && listing?.longitude) {
      const url = `https://www.google.com/maps/search/?api=1&query=${listing.latitude},${listing.longitude}`;
      Linking.openURL(url);
    } else {
      Alert.alert('Error', 'Location coordinates not available for this property.');
    }
  };

  const toggleFavorite = async () => {
    try {
      const res = await client.post('api/toggle-favorite.php', {
        listing_id: targetId,
        csrf_token: user?.csrf_token
      });
      if (res.data.success) {
        setIsFavorited(res.data.favorited);
      }
    } catch (err) {
      console.error('Error toggling favorite:', err);
    }
  };

  const handleShare = async () => {
    try {
      await Share.share({
        message: `Check out this listing on Kab-Home: ${listing.title} at ${listing.address}`,
      });
    } catch (error) {
      console.error(error.message);
    }
  };

  const submitInquiry = async () => {
    if (!inquiryData.message || inquiryData.message.length < 10) {
      Alert.alert('Error', 'Message must be at least 10 characters');
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        ...inquiryData,
        listing_id: targetId,
        csrf_token: user?.csrf_token
      };
      const res = await client.post('api/submit-inquiry.php', payload);
      if (res.data.success) {
        Alert.alert('Success', 'Your inquiry has been sent to the landlord!');
        setShowInquiry(false);
        setInquiryData({ ...inquiryData, message: '' });
      } else {
        Alert.alert('Error', res.data.message || 'Failed to submit inquiry');
      }
    } catch (err) {
      Alert.alert('Error', 'An unexpected error occurred');
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" color="#2563eb" />
      </View>
    );
  }

  if (error || !listing) {
    return (
      <View style={styles.centered}>
        <AlertCircle size={48} color="#ef4444" style={{ marginBottom: 16 }} />
        <Text style={styles.errorText}>{error || 'Listing not found'}</Text>
        <TouchableOpacity 
          style={{ marginTop: 24, paddingHorizontal: 20, paddingVertical: 10, backgroundColor: '#2563eb', borderRadius: 12 }}
          onPress={() => navigation.goBack()}
        >
          <Text style={{ color: '#fff', fontWeight: '900', fontSize: 12 }}>GO BACK</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const getImageUrl = (path) => {
    if (!path) return 'https://via.placeholder.com/800x500?text=No+Image';
    if (path.startsWith('http')) return path;
    if (path.startsWith('/')) {
      const domain = BASE_URL.split('/').slice(0, 3).join('/');
      return domain + path;
    }
    return `${BASE_URL}assets/uploads/${path}`;
  };

  const images = listing.images || [listing.primary_image];
  const currentImageUrl = getImageUrl(images[activeImage]);

  return (
    <View style={styles.container}>
      <View style={styles.watermarkContainer}>
        <Image 
          source={{ uri: `${BASE_URL}assets/Capstone_logo.png` }} 
          style={styles.watermark}
          resizeMode="contain"
        />
      </View>
      {/* Header Overlays */}
      <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
        <BlurView intensity={20} style={styles.headerBtnBlur}>
          <ChevronLeft size={24} color="#1e293b" />
        </BlurView>
      </TouchableOpacity>

      <View style={styles.headerActions}>
        <TouchableOpacity style={styles.headerActionBtn} onPress={handleShare}>
          <BlurView intensity={20} style={styles.headerBtnBlur}>
            <Share2 size={20} color="#1e293b" />
          </BlurView>
        </TouchableOpacity>
        <TouchableOpacity style={styles.headerActionBtn} onPress={toggleFavorite}>
          <BlurView intensity={20} style={styles.headerBtnBlur}>
            <Heart size={20} color={isFavorited ? '#ef4444' : '#1e293b'} fill={isFavorited ? '#ef4444' : 'transparent'} />
          </BlurView>
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollContent}>
        {/* Image Gallery */}
        <View style={styles.galleryContainer}>
          <Image source={{ uri: currentImageUrl }} style={styles.mainImage} />
          <View style={styles.galleryOverlay}>
            <View style={styles.typeBadge}>
              <Text style={styles.typeText}>{listing.type.replace('_', ' ')}</Text>
            </View>
            {listing.is_featured == 1 && (
              <View style={styles.featuredBadge}>
                <Star size={10} color="#fff" fill="#fff" />
                <Text style={styles.featuredText}>FEATURED</Text>
              </View>
            )}
          </View>
          
          {images.length > 1 && (
            <View style={styles.thumbnailsContainer}>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.thumbnailsScroll}>
                {images.map((img, i) => (
                  <TouchableOpacity key={i} onPress={() => setActiveImage(i)}>
                    <Image 
                      source={{ uri: getImageUrl(img) }} 
                      style={[styles.thumbnail, activeImage === i && styles.activeThumbnail]} 
                    />
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          )}
        </View>

        <View style={styles.mainCard}>
          <View style={styles.headerInfo}>
            <View style={styles.titleRow}>
              <Text style={styles.title}>{decodeHTMLEntities(listing.title)}</Text>
              <View style={styles.priceContainer}>
                <Text style={styles.priceValue}>₱{(listing.price_min || 0).toLocaleString()}</Text>
                <Text style={styles.pricePeriod}>/ MONTH</Text>
              </View>
            </View>
            
            <View style={styles.locationRow}>
              <MapPin size={16} color="#ef4444" />
              <Text style={styles.locationText}>{listing.address}</Text>
            </View>

            <View style={styles.metaStats}>
              <View style={styles.metaItem}>
                <View style={styles.stars}>
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} size={14} color={i < Math.floor(listing.avg_rating || 5) ? '#f59e0b' : '#e2e8f0'} fill={i < Math.floor(listing.avg_rating || 5) ? '#f59e0b' : 'transparent'} />
                  ))}
                </View>
                <Text style={styles.metaLabel}>{listing.avg_rating || '5.0'} (12 reviews)</Text>
              </View>
              <View style={styles.metaItem}>
                <Info size={14} color="#3b82f6" />
                <Text style={styles.metaLabel}>{(listing.views || 0).toLocaleString()} VIEWS</Text>
              </View>
            </View>
          </View>

          <View style={styles.statsGrid}>
            {[
              { label: 'SLOTS', value: listing.available_slots, icon: <CheckCircle2 size={18} color="#2563eb" />, bg: '#eff6ff' },
              { label: 'GENDER', value: listing.gender_preference.toUpperCase(), icon: <Info size={18} color="#e11d48" />, bg: '#fff1f2' },
              { label: 'TYPE', value: listing.type.split('_')[0].toUpperCase(), icon: <Star size={18} color="#f59e0b" />, bg: '#fef3c7' },
              { label: 'LISTED', value: '5 DAYS AGO', icon: <Info size={18} color="#059669" />, bg: '#ecfdf5' }
            ].map((stat, i) => (
              <View key={i} style={styles.statBox}>
                <View style={[styles.statIcon, { backgroundColor: stat.bg }]}>{stat.icon}</View>
                <Text style={styles.statValue}>{stat.value}</Text>
                <Text style={styles.statLabel}>{stat.label}</Text>
              </View>
            ))}
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>ABOUT THIS PROPERTY</Text>
            <Text style={styles.description}>{decodeHTMLEntities(listing.description)}</Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionTitle}>PREMIUM AMENITIES</Text>
            <View style={styles.amenitiesGrid}>
              {(listing.amenities || []).map((amenity, index) => (
                <View key={index} style={styles.amenityTag}>
                  <CheckCircle2 size={14} color="#059669" />
                  <Text style={styles.amenityText}>{amenity.toUpperCase()}</Text>
                </View>
              ))}
            </View>
          </View>

          {/* Landlord Card */}
          <View style={styles.landlordCard}>
            <Text style={styles.managedBy}>MANAGED BY</Text>
            <View style={styles.landlordInfo}>
              <View style={styles.landlordAvatar}>
                <Text style={styles.avatarText}>{listing.landlord_name?.[0]}</Text>
                {listing.landlord_verified && (
                  <View style={styles.verifiedIcon}>
                    <CheckCircle2 size={14} color="#2563eb" fill="#fff" />
                  </View>
                )}
              </View>
              <View>
                <Text style={styles.landlordName}>{listing.landlord_name}</Text>
                <Text style={styles.landlordSub}>Elite Landlord • Joined {listing.landlord_joined ? new Date(listing.landlord_joined).getFullYear() : '2024'}</Text>
              </View>
            </View>
            
            <View style={styles.landlordActions}>
              {user?.role !== 'admin' && (
                <TouchableOpacity style={styles.inquiryBtn} onPress={() => setShowInquiry(true)}>
                  <MessageCircle size={18} color="#fff" />
                  <Text style={styles.inquiryBtnText}>SEND INQUIRY</Text>
                </TouchableOpacity>
              )}
              <TouchableOpacity style={styles.phoneBtn} onPress={handleCall}>
                <Phone size={18} color="#059669" />
                <Text style={styles.phoneBtnText}>{listing.landlord_phone}</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Location Actions */}
          <View style={styles.locationCard}>
            <View style={styles.locationIconBg}>
              <Navigation size={40} color="rgba(255,255,255,0.1)" />
            </View>
            <Text style={styles.locationCardTitle}>LOCATION HUB</Text>
            <View style={styles.locationActions}>
              <TouchableOpacity style={styles.directionBtn} onPress={handleDirections}>
                <Navigation size={18} color="#fff" />
                <Text style={styles.directionBtnText}>GET DIRECTIONS</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.mapsBtn} onPress={handleGoogleMaps}>
                <ExternalLink size={18} color="#2563eb" />
                <Text style={styles.mapsBtnText}>GOOGLE MAPS</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Inquiry Modal */}
      <Modal visible={showInquiry} animationType="slide" transparent={true}>
        <View style={styles.modalOverlay}>
          <BlurView intensity={20} style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>SEND INQUIRY</Text>
              <TouchableOpacity onPress={() => setShowInquiry(false)}>
                <X size={24} color="#1e293b" />
              </TouchableOpacity>
            </View>
            
            <ScrollView style={styles.modalBody}>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>MESSAGE</Text>
                <TextInput
                  style={styles.textArea}
                  placeholder="I'm interested in this property..."
                  multiline
                  numberOfLines={6}
                  value={inquiryData.message}
                  onChangeText={(val) => setInquiryData({ ...inquiryData, message: val })}
                />
              </View>

              <TouchableOpacity 
                style={[styles.submitBtn, submitting && styles.submitBtnDisabled]} 
                onPress={submitInquiry}
                disabled={submitting}
              >
                {submitting ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.submitBtnText}>SEND MESSAGE</Text>
                )}
              </TouchableOpacity>
            </ScrollView>
          </BlurView>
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
  errorText: {
    fontSize: 14,
    fontWeight: '900',
    color: '#94a3b8',
    letterSpacing: 1,
  },
  scrollContent: {
    paddingBottom: 40,
  },
  backBtn: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 60 : 40,
    left: 20,
    zIndex: 100,
  },
  headerActions: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 60 : 40,
    right: 20,
    zIndex: 100,
    flexDirection: 'row',
    gap: 12,
  },
  headerBtnBlur: {
    width: 44,
    height: 44,
    borderRadius: 16,
    overflow: 'hidden',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.7)',
    borderWidth: 1,
    borderColor: '#fff',
  },
  galleryContainer: {
    height: 450,
    position: 'relative',
    backgroundColor: '#f1f5f9',
  },
  mainImage: {
    width: '100%',
    height: '100%',
    resizeMode: 'cover',
  },
  galleryOverlay: {
    position: 'absolute',
    top: Platform.OS === 'ios' ? 120 : 100,
    left: 20,
    gap: 8,
  },
  typeBadge: {
    backgroundColor: 'rgba(37, 99, 235, 0.9)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 100,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  typeText: {
    color: '#fff',
    fontSize: 10,
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 2,
  },
  featuredBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: 'rgba(251, 191, 36, 0.9)',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 100,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.2)',
  },
  featuredText: {
    color: '#78350f',
    fontSize: 10,
    fontWeight: '900',
    textTransform: 'uppercase',
    letterSpacing: 2,
  },
  thumbnailsContainer: {
    marginTop: 16,
  },
  thumbnailsScroll: {
    paddingHorizontal: 20,
    gap: 12,
  },
  thumbnail: {
    width: 80,
    height: 64,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: 'transparent',
    opacity: 0.6,
  },
  activeThumbnail: {
    borderColor: '#2563eb',
    opacity: 1,
  },
  mainCard: {
    backgroundColor: '#fff',
    borderRadius: 40,
    marginTop: -40,
    padding: 32,
    shadowColor: '#64748b',
    shadowOffset: { width: 0, height: -20 },
    shadowOpacity: 0.05,
    shadowRadius: 30,
    elevation: 10,
  },
  headerInfo: {
    marginBottom: 32,
    paddingBottom: 32,
    borderBottomWidth: 1,
    borderBottomColor: '#f1f5f9',
  },
  title: {
    fontSize: 32,
    fontWeight: '900',
    color: '#1e293b',
    marginBottom: 16,
    lineHeight: 38,
  },
  priceContainer: {
    flexDirection: 'row', 
    alignItems: 'baseline',
    gap: 4,
    marginBottom: 16,
  },
  priceValue: {
    fontSize: 36,
    fontWeight: '900', 
    color: '#2563eb',
    letterSpacing: -1,
  },
  pricePeriod: {
    fontSize: 10,
    fontWeight: '900',
    color: '#94a3b8',
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  locationText: {
    fontSize: 11,
    fontWeight: '900',
    color: '#94a3b8',
    textTransform: 'uppercase',
    letterSpacing: 1.5,
  },
  metaStats: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginTop: 16,
  },
  metaItem: {
    flexDirection: 'row',
    alignItems: 'center', 
    gap: 8,
  },
  stars: {
    flexDirection: 'row',
    gap: 2,
  },
  metaLabel: {
    fontSize: 14,
    fontWeight: '900',
    color: '#1e293b',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap', 
    gap: 12,
    marginBottom: 40,
  },
  statBox: {
    width: (width - 64 - 12) / 2,
    backgroundColor: '#f8fafc',
    padding: 16,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: '#f1f5f9', 
    alignItems: 'center',
  },
  statIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center', 
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 5,
  },
  statValue: {
    fontSize: 16,
    fontWeight: '900',
    color: '#1e293b', 
    textTransform: 'uppercase',
  },
  statLabel: {
    fontSize: 9,
    fontWeight: '900', 
    color: '#94a3b8',
    textTransform: 'uppercase',
    letterSpacing: 1.5, 
    marginTop: 4,
  },
  section: {
    marginBottom: 40,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '900', 
    color: '#1e293b',
    marginBottom: 20,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  description: {
    fontSize: 15,
    color: '#475569',
    lineHeight: 24,
    fontWeight: '600',
    backgroundColor: '#f8fafc',
    padding: 24, 
    borderRadius: 32,
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  amenitiesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  amenityTag: {
    width: (width - 64 - 12) / 2,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12, 
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#f1f5f9',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.03,
    shadowRadius: 10,
  },
  amenityText: {
    fontSize: 11,
    fontWeight: '900', 
    color: '#1e293b',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  landlordCard: {
    backgroundColor: '#fff',
    padding: 32, 
    borderRadius: 40,
    borderWidth: 1,
    borderColor: '#f1f5f9',
    alignItems: 'center',
    shadowColor: '#64748b',
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.05,
    shadowRadius: 30,
    elevation: 5, 
    marginBottom: 24,
  },
  managedBy: {
    fontSize: 10, 
    fontWeight: '900', 
    color: '#94a3b8',
    textTransform: 'uppercase', 
    letterSpacing: 3,
    marginBottom: 24,
    textAlign: 'center',
  },
  landlordInfo: {
    flexDirection: 'column', 
    alignItems: 'center',
    marginBottom: 16,
    justifyContent: 'center', 
  },
  landlordAvatar: {
    width: 96,
    height: 96, 
    borderRadius: 36,
    backgroundColor: '#2563eb', 
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 4, 
    borderColor: '#fff',
    shadowColor: '#2563eb',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    position: 'relative',
  },
  avatarText: {
    fontSize: 32,
    fontWeight: '900',
    color: '#fff',
  },
  verifiedIcon: {
    position: 'absolute',
    bottom: -4,
    right: -4,
    backgroundColor: '#fff',
    padding: 2,
    borderRadius: 100,
  },
  landlordName: {
    fontSize: 18,
    fontWeight: '900',
    color: '#0f172a',
  },
  landlordSub: {
    fontSize: 10,
    fontWeight: '900',
    color: '#94a3b8',
    letterSpacing: 1,
    marginTop: 4,
  },
  landlordActions: {
    gap: 12,
  },
  inquiryBtn: {
    backgroundColor: '#2563eb',
    height: 56,
    borderRadius: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
    shadowColor: '#2563eb',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 4,
  },
  inquiryBtnText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 1.5,
  },
  phoneBtn: {
    backgroundColor: '#fff',
    height: 56,
    borderRadius: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  phoneBtnText: {
    color: '#059669',
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 1.5,
  },
  locationCard: {
    backgroundColor: '#0f172a',
    borderRadius: 32,
    padding: 24,
    overflow: 'hidden',
    position: 'relative',
  },
  locationIconBg: {
    position: 'absolute',
    top: 0,
    right: 0,
    padding: 20,
  },
  locationCardTitle: {
    fontSize: 10,
    fontWeight: '900',
    color: '#64748b',
    letterSpacing: 2,
    marginBottom: 24,
  },
  locationActions: {
    gap: 12,
  },
  directionBtn: {
    backgroundColor: 'rgba(255,255,255,0.1)',
    height: 56,
    borderRadius: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.1)',
  },
  directionBtnText: {
    color: '#fff',
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 1.5,
  },
  mapsBtn: {
    backgroundColor: '#fff',
    height: 56,
    borderRadius: 16,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
  },
  mapsBtnText: {
    color: '#2563eb',
    fontSize: 11,
    fontWeight: '900',
    letterSpacing: 1.5,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    padding: 24,
    maxHeight: '80%',
    overflow: 'hidden',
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
  inputGroup: {
    marginBottom: 24,
  },
  inputLabel: {
    fontSize: 10,
    fontWeight: '900',
    color: '#94a3b8',
    letterSpacing: 1.5,
    marginBottom: 12,
  },
  textArea: {
    backgroundColor: '#f8fafc',
    borderRadius: 16,
    padding: 16,
    fontSize: 14,
    fontWeight: '600',
    color: '#1e293b',
    height: 150,
    textAlignVertical: 'top',
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  submitBtn: {
    backgroundColor: '#2563eb',
    height: 60,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#2563eb',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 20,
    elevation: 8,
  },
  submitBtnDisabled: {
    opacity: 0.7,
  },
  submitBtnText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '900',
    letterSpacing: 2,
  },
});

export default ListingDetailScreen;
