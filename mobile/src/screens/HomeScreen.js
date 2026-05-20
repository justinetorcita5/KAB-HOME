import React, { useState, useEffect } from 'react';
import { View, Text, FlatList, StyleSheet, ActivityIndicator, TextInput, TouchableOpacity, Modal, ScrollView, Image, Dimensions, Platform } from 'react-native';
import { Search, Filter, X, MapPin, Map as MapIcon, Star, Home as HomeIcon, Zap, Handshake, ArrowRight, Building, ChevronDown, CheckCircle2 } from 'lucide-react-native';
import client, { BASE_URL } from '../api/client';
import ListingCard from '../components/ListingCard';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');

const HomeScreen = ({ navigation }) => {
  const isWeb = Platform.OS === 'web';
  const [numColumns, setNumColumns] = useState(isWeb && (Dimensions.get('window')?.width || 0) > 768 ? 2 : 1);

  useEffect(() => {
    const updateLayout = () => {
      setNumColumns(isWeb && Dimensions.get('window').width > 768 ? 2 : 1);
    };
    const subscription = Dimensions.addEventListener('change', updateLayout);
    return () => subscription.remove();
  }, [isWeb]);
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState('');
  const [isFilterVisible, setIsFilterVisible] = useState(false);
  const [homeData, setHomeData] = useState({
    stats: { listings: 0, barangays: 0, inquiries: 0 },
    barangays: [],
    featured: [],
    reviews: []
  });
  const [filters, setFilters] = useState({
    type: '',
    price_min: '',
    price_max: '',
    gender: 'any',
    sort: 'newest',
  });

  const fetchHomeData = async () => {
    try {
      const res = await client.get('api/get-home-data.php');
      if (res.data.success) {
        setHomeData({
          stats: res.data.stats || { listings: 0, barangays: 0, inquiries: 0 },
          barangays: res.data.barangays || [],
          featured: res.data.featured || [],
          reviews: res.data.reviews || []
        });
      }
    } catch (err) {
      console.error('Error fetching home data:', err);
    }
  };

  const fetchListings = async (isRefreshing = false) => {
    if (isRefreshing) setRefreshing(true);
    try {
      let query = `?search=${search}`;
      if (filters.type) query += `&type=${filters.type}`;
      if (filters.price_min) query += `&price_min=${filters.price_min}`;
      if (filters.price_max) query += `&price_max=${filters.price_max}`;
      if (filters.gender !== 'any') query += `&gender=${filters.gender}`;
      if (filters.sort) query += `&sort=${filters.sort}`;

      const response = await client.get(`api/get-listings.php${query}`);
      if (response.data.success) {
        setListings(response.data.listings);
      }
    } catch (error) {
      console.error('Error fetching listings:', error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchHomeData();
    fetchListings();
  }, [filters.sort]); // Re-fetch when sort changes

  const handleSearch = () => {
    setLoading(true);
    fetchListings();
  };

  const applyFilters = () => {
    setIsFilterVisible(false);
    setLoading(true);
    fetchListings();
  };

  const resetFilters = () => {
    setFilters({
      type: '',
      price_min: '',
      price_max: '',
      gender: 'any',
    });
  };

  const renderHeader = () => (
    <View style={styles.headerComponent}>
      {/* Hero Section */}
      <View style={styles.heroSection}>
        <View style={styles.heroBackground}>
          <View style={styles.heroBlur1} />
          <View style={styles.heroBlur2} />
        </View>
        
        <View style={styles.heroContent}>
          <View style={styles.locationBadge}>
            <MapPin size={12} color="#2563eb" />
            <Text style={styles.locationBadgeText}>KABANKALAN CITY, NEGROS OCCIDENTAL</Text>
          </View>
          
          <Text style={styles.heroTitle}>
            Find Your Perfect <Text style={styles.heroTitleAccent}>Home</Text>
          </Text>
          <Text style={styles.heroSubtitle}>
            Browse verified boarding houses, apartments, and bedspaces.
          </Text>

          {/* Search Bar */}
          <View style={styles.searchBar}>
            <View style={styles.searchInner}>
              <Search size={18} color="#94a3b8" />
              <TextInput
                style={styles.heroSearchInput}
                placeholder="Search for a home..."
                value={search}
                onChangeText={setSearch}
                onSubmitEditing={handleSearch}
              />
            </View>
            <TouchableOpacity style={styles.heroFilterBtn} onPress={() => setIsFilterVisible(true)}>
              <Filter size={18} color="#2563eb" />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* Stats Section */}
      <View style={styles.statsContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.statsScroll}>
          <View style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: '#eff6ff' }]}>
              <Building size={20} color="#2563eb" />
            </View>
            <Text style={styles.statValue}>{homeData.stats.listings}+</Text>
            <Text style={styles.statLabel}>LISTINGS</Text>
          </View>
          <View style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: '#fff1f2' }]}>
              <MapPin size={20} color="#e11d48" />
            </View>
            <Text style={styles.statValue}>{homeData.stats.barangays}+</Text>
            <Text style={styles.statLabel}>BARANGAYS</Text>
          </View>
          <View style={styles.statCard}>
            <View style={[styles.statIcon, { backgroundColor: '#ecfdf5' }]}>
              <Handshake size={20} color="#059669" />
            </View>
            <Text style={styles.statValue}>{homeData.stats.inquiries}+</Text>
            <Text style={styles.statLabel}>SUCCESSES</Text>
          </View>
        </ScrollView>
      </View>

      {/* How It Works */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>HOW IT WORKS</Text>
        <Text style={styles.sectionSubtitle}>Simple steps to find your new home</Text>
        
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.howScroll}>
          {[
            { id: '01', title: 'SEARCH', desc: 'Browse by area and price.', icon: <Search size={20} color="#2563eb" />, bg: '#eff6ff' },
            { id: '02', title: 'VIEW', desc: 'See photos and reviews.', icon: <HomeIcon size={20} color="#e11d48" />, bg: '#fff1f2' },
            { id: '03', title: 'CONNECT', desc: 'Contact landlords directly.', icon: <Handshake size={20} color="#059669" />, bg: '#ecfdf5' }
          ].map((step, i) => (
            <View key={i} style={styles.stepCard}>
              <View style={[styles.stepIcon, { backgroundColor: step.bg }]}>
                {step.icon}
              </View>
              <Text style={styles.stepId}>{step.id}</Text>
              <Text style={styles.stepTitle}>{step.title}</Text>
              <Text style={styles.stepDesc}>{step.desc}</Text>
            </View>
          ))}
        </ScrollView>
      </View>

      <View style={styles.section}>
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>EXPLORE AREA</Text>
            <Text style={styles.sectionSubtitle}>FIND ON MAP</Text>
          </View>
          <TouchableOpacity onPress={() => navigation.navigate('MapFinder')}>
            <Text style={styles.viewAllBtn}>OPEN MAP</Text>
          </TouchableOpacity>
        </View>
      </View>

      <View style={[styles.section, { marginBottom: 0 }]}>
        <View style={styles.sectionHeader}>
          <View>
            <Text style={styles.sectionTitle}>FEATURED LISTINGS</Text>
            <Text style={styles.sectionSubtitle}>Handpicked premium stays</Text>
          </View>
          <TouchableOpacity onPress={() => {
            setFilters(prev => ({ ...prev, sort: 'featured' }));
            fetchListings();
          }}>
            <Text style={styles.viewAllBtn}>VIEW ALL</Text>
          </TouchableOpacity>
        </View>

        {homeData.featured.length > 0 && (
          <ScrollView 
            horizontal 
            showsHorizontalScrollIndicator={false} 
            contentContainerStyle={styles.featuredScroll}
          >
            {homeData.featured.map((item) => (
              <View key={item.id} style={styles.featuredCardWrapper}>
                <ListingCard 
                  listing={item} 
                  onPress={() => navigation.navigate('ListingDetail', { listingId: item.id })}
                />
              </View>
            ))}
          </ScrollView>
        )}
      </View>
    </View>
  );

  const renderFooter = () => (
    <View style={styles.footerComponent}>
      {/* Testimonials */}
      <View style={styles.section}>
        <Text style={styles.sectionTitle}>MEMBER VOICES</Text>
        <Text style={styles.sectionSubtitle}>Trusted by students & professionals</Text>
        
        {homeData.reviews.map((review, i) => (
          <View key={i} style={styles.reviewCard}>
            <View style={styles.stars}>
              {[...Array(5)].map((_, j) => (
                <Star key={j} size={12} color={j < review.rating ? '#f59e0b' : '#e2e8f0'} fill={j < review.rating ? '#f59e0b' : 'transparent'} />
              ))}
            </View>
            <Text style={styles.reviewText}>"{review.comment}"</Text>
            <View style={styles.reviewerInfo}>
              <View style={styles.reviewerAvatar}>
                <Text style={styles.reviewerInitial}>{review.reviewer_name[0]}</Text>
              </View>
              <View>
                <Text style={styles.reviewerName}>{review.reviewer_name}</Text>
                <Text style={styles.reviewListing}>{review.listing_title}</Text>
              </View>
            </View>
          </View>
        ))}
      </View>

      <View style={styles.footerBottom}>
        <Image source={{ uri: `${BASE_URL}assets/Capstone_logo.png` }} style={styles.footerLogo} resizeMode="contain" />
        <Text style={styles.copyright}>© 2026 KAB-HOME. All rights reserved.</Text>
      </View>
    </View>
  );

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
      <FlatList
        key={numColumns}
        numColumns={numColumns}
        data={listings}
        renderItem={({ item }) => (
          <View style={[styles.cardWrapper, numColumns > 1 && { width: '50%' }]}>
            <ListingCard 
              listing={item} 
              onPress={() => navigation.navigate('ListingDetail', { listingId: item.id })}
            />
          </View>
        )}
        keyExtractor={(item) => item.id.toString()}
        ListHeaderComponent={renderHeader}
        ListFooterComponent={renderFooter}
        contentContainerStyle={styles.listContent}
        onRefresh={() => fetchListings(true)}
        refreshing={refreshing}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Text style={styles.emptyText}>No listings found</Text>
          </View>
        }
      />

      <Modal
        visible={isFilterVisible}
        animationType="slide"
        transparent={true}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>FILTER PROPERTIES</Text>
              <TouchableOpacity onPress={() => setIsFilterVisible(false)}>
                <X size={24} color="#1e293b" />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.modalBody}>
              <Text style={styles.inputLabel}>SORT BY</Text>
              <View style={styles.filterOptions}>
                {[
                  { id: 'newest', label: 'NEWEST' },
                  { id: 'price_asc', label: 'PRICE: LOW → HIGH' },
                  { id: 'price_desc', label: 'PRICE: HIGH → LOW' },
                  { id: 'rating', label: 'HIGHEST RATED' }
                ].map((s) => (
                  <TouchableOpacity 
                    key={s.id}
                    style={[styles.filterOption, filters.sort === s.id && styles.filterOptionActive]}
                    onPress={() => setFilters({...filters, sort: s.id})}
                  >
                    <Text style={[styles.filterOptionText, filters.sort === s.id && styles.filterOptionTextActive]}>
                      {s.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.inputLabel}>PROPERTY TYPE</Text>
              <View style={styles.filterOptions}>
                {['boarding_house', 'apartment', 'bedspace'].map((type) => (
                  <TouchableOpacity 
                    key={type}
                    style={[styles.filterOption, filters.type === type && styles.filterOptionActive]}
                    onPress={() => setFilters({...filters, type: filters.type === type ? '' : type})}
                  >
                    <Text style={[styles.filterOptionText, filters.type === type && styles.filterOptionTextActive]}>
                      {type.replace('_', ' ')}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.inputLabel}>GENDER PREFERENCE</Text>
              <View style={styles.filterOptions}>
                {['any', 'male', 'female'].map((gender) => (
                  <TouchableOpacity 
                    key={gender}
                    style={[styles.filterOption, filters.gender === gender && styles.filterOptionActive]}
                    onPress={() => setFilters({...filters, gender})}
                  >
                    <Text style={[styles.filterOptionText, filters.gender === gender && styles.filterOptionTextActive]}>
                      {gender}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <Text style={styles.inputLabel}>PRICE RANGE (₱)</Text>
              <View style={styles.priceInputs}>
                <TextInput
                  style={[styles.input, { flex: 1 }]}
                  placeholder="Min"
                  value={filters.price_min}
                  onChangeText={(val) => setFilters({...filters, price_min: val})}
                  keyboardType="numeric"
                />
                <Text style={styles.priceDivider}>-</Text>
                <TextInput
                  style={[styles.input, { flex: 1 }]}
                  placeholder="Max"
                  value={filters.price_max}
                  onChangeText={(val) => setFilters({...filters, price_max: val})}
                  keyboardType="numeric"
                />
              </View>

              <View style={styles.modalFooter}>
                <TouchableOpacity style={styles.resetBtn} onPress={resetFilters}>
                  <Text style={styles.resetBtnText}>RESET</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.applyBtn} onPress={applyFilters}>
                  <Text style={styles.applyBtnText}>APPLY FILTERS</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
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
  headerComponent: {
    backgroundColor: '#fff',
  },
  heroSection: {
    padding: 24,
    paddingTop: 60,
    backgroundColor: '#fff',
    overflow: 'hidden',
  },
  heroBackground: {
    ...StyleSheet.absoluteFillObject,
    zIndex: -1,
  },
  heroBlur1: {
    position: 'absolute',
    top: -50,
    left: -50,
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: 'rgba(37, 99, 235, 0.12)', // Increased from 0.05
  },
  heroBlur2: {
    position: 'absolute',
    bottom: -50,
    right: -50,
    width: 250,
    height: 250,
    borderRadius: 125,
    backgroundColor: 'rgba(225, 29, 72, 0.15)', // Increased from 0.1
  },
  locationBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: '#eff6ff',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 100,
    alignSelf: 'flex-start',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#dbeafe',
  },
  locationBadgeText: {
    fontSize: 9,
    fontWeight: '900',
    color: '#1e40af',
    letterSpacing: 1.5,
    textTransform: 'uppercase',
  },
  heroTitle: {
    fontSize: 42,
    fontWeight: '900',
    color: '#1e293b',
    lineHeight: 48,
    marginBottom: 16,
    textTransform: 'uppercase',
    letterSpacing: -1,
  },
  heroTitleAccent: {
    color: '#2563eb',
  },
  heroSubtitle: {
    fontSize: 15,
    color: '#64748b',
    fontWeight: '600',
    marginBottom: 32,
    lineHeight: 24,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  searchBar: {
    flexDirection: 'row',
    gap: 12,
  },
  searchInner: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f8fafc',
    borderRadius: 24,
    paddingHorizontal: 20,
    height: 64,
    borderWidth: 1,
    borderColor: '#f1f5f9',
    shadowColor: '#2563eb',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.05,
    shadowRadius: 20,
    elevation: 2,
  },
  heroSearchInput: {
    flex: 1,
    marginLeft: 12,
    fontSize: 13,
    fontWeight: '900',
    color: '#1e293b',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  heroFilterBtn: {
    width: 64,
    height: 64,
    backgroundColor: '#eff6ff',
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#dbeafe',
  },
  statsContainer: {
    marginVertical: 40,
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
  },
  statIcon: {
    width: 56,
    height: 56,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  statValue: {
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
    marginBottom: 48,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 10,
    fontWeight: '900',
    color: '#94a3b8',
    letterSpacing: 3,
    marginBottom: 10,
    textTransform: 'uppercase',
  },
  sectionSubtitle: {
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
    letterSpacing: 1.5,
    textTransform: 'uppercase',
    backgroundColor: '#eff6ff',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 100,
  },
  featuredScroll: {
    paddingRight: 24,
    gap: 20,
    paddingBottom: 20,
    marginTop: 10,
  },
  featuredCardWrapper: {
    width: width * 0.85,
  },
  howScroll: {
    gap: 16,
    marginTop: 24,
  },
  stepCard: {
    width: width * 0.7,
    backgroundColor: '#fff',
    padding: 32,
    borderRadius: 40,
    borderWidth: 1,
    borderColor: '#f1f5f9',
    shadowColor: '#64748b',
    shadowOffset: { width: 0, height: 20 },
    shadowOpacity: 0.05,
    shadowRadius: 30,
    elevation: 5,
  },
  stepIcon: {
    width: 64,
    height: 64,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  stepId: {
    fontSize: 40,
    fontWeight: '900',
    color: '#f1f5f9',
    position: 'absolute',
    top: 32,
    right: 32,
  },
  stepTitle: {
    fontSize: 16,
    fontWeight: '900',
    color: '#1e293b',
    letterSpacing: 1.5,
    marginBottom: 10,
    textTransform: 'uppercase',
  },
  stepDesc: {
    fontSize: 14,
    color: '#64748b',
    fontWeight: '600',
    lineHeight: 22,
  },
  cardWrapper: {
    paddingHorizontal: 24,
  },
  listContent: {
    paddingBottom: 40,
  },
  reviewCard: {
    backgroundColor: '#f8fafc',
    padding: 24,
    borderRadius: 32,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  stars: {
    flexDirection: 'row',
    gap: 4,
    marginBottom: 16,
  },
  reviewText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#334155',
    lineHeight: 24,
    fontStyle: 'italic',
    marginBottom: 24,
  },
  reviewerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  reviewerAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#2563eb',
    justifyContent: 'center',
    alignItems: 'center',
  },
  reviewerInitial: {
    color: '#fff',
    fontWeight: '900',
  },
  reviewerName: {
    fontSize: 14,
    fontWeight: '900',
    color: '#0f172a',
  },
  reviewListing: {
    fontSize: 11,
    color: '#64748b',
    fontWeight: '500',
  },
  footerComponent: {
    marginTop: 20,
  },
  footerBottom: {
    padding: 40,
    alignItems: 'center',
    backgroundColor: '#0f172a',
    borderTopLeftRadius: 40,
    borderTopRightRadius: 40,
  },
  footerLogo: {
    width: 120,
    height: 40,
    marginBottom: 16,
    tintColor: '#fff',
  },
  copyright: {
    color: '#64748b',
    fontSize: 10,
    fontWeight: '600',
    letterSpacing: 1,
  },
  empty: {
    padding: 40,
    alignItems: 'center',
  },
  emptyText: {
    fontSize: 14,
    color: '#64748b',
    fontWeight: '900',
    letterSpacing: 1,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    padding: 24,
    maxHeight: '80%',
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
  inputLabel: {
    fontSize: 10,
    fontWeight: '900',
    color: '#94a3b8',
    letterSpacing: 1,
    marginBottom: 16,
  },
  filterOptions: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 32,
  },
  filterOption: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  filterOptionActive: {
    backgroundColor: '#2563eb',
    borderColor: '#2563eb',
  },
  filterOptionText: {
    fontSize: 12,
    fontWeight: '900',
    color: '#64748b',
    textTransform: 'uppercase',
  },
  filterOptionTextActive: {
    color: '#fff',
  },
  priceInputs: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    marginBottom: 40,
  },
  input: {
    height: 48,
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    paddingHorizontal: 16,
    borderWidth: 1,
    borderColor: '#f1f5f9',
    fontSize: 14,
    fontWeight: '600',
  },
  priceDivider: {
    color: '#94a3b8',
    fontWeight: '900',
  },
  modalFooter: {
    flexDirection: 'row',
    gap: 12,
  },
  resetBtn: {
    flex: 1,
    height: 56,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 16,
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  resetBtnText: {
    fontSize: 12,
    fontWeight: '900',
    color: '#64748b',
    letterSpacing: 1,
  },
  applyBtn: {
    flex: 2,
    height: 56,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 16,
    backgroundColor: '#2563eb',
  },
  applyBtnText: {
    fontSize: 12,
    fontWeight: '900',
    color: '#fff',
    letterSpacing: 1,
  },
});

export default HomeScreen;
