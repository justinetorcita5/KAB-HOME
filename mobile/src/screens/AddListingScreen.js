import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity, Image, ActivityIndicator, Alert, Dimensions, Platform } from 'react-native';
import { 
  ChevronLeft, 
  ArrowRight, 
  CheckCircle2, 
  Info, 
  MapPin, 
  ListChecks, 
  Eye, 
  Plus, 
  X, 
  Upload, 
  Wifi, 
  Wind, 
  Droplets, 
  Zap, 
  ShieldCheck, 
  Camera,
  ParkingCircle,
  ChefHat,
  Shirt,
  Video,
  Utensils,
  TreePine,
  Dog,
  Armchair
} from 'lucide-react-native';
import * as ImagePicker from 'expo-image-picker';
import client, { BASE_URL } from '../api/client';
import { useAuth } from '../context/AuthContext';
import { LinearGradient } from 'expo-linear-gradient';

const { width } = Dimensions.get('window');
const { height } = Dimensions.get('window');

const AMENITY_OPTIONS = [
  { id: 'wifi', label: 'WiFi', icon: Wifi },
  { id: 'aircon', label: 'Air-con', icon: Wind },
  { id: 'parking', label: 'Parking', icon: ParkingCircle },
  { id: 'water', label: 'Water', icon: Droplets },
  { id: 'electric', label: 'Electric', icon: Zap },
  { id: 'kitchen', label: 'Kitchen', icon: ChefHat },
  { id: 'laundry', label: 'Laundry', icon: Shirt },
  { id: 'cctv', label: 'CCTV', icon: Video },
  { id: 'security', label: 'Security', icon: ShieldCheck },
  { id: 'meals', label: 'Meals', icon: Utensils },
  { id: 'garden', label: 'Garden', icon: TreePine },
  { id: 'pet_friendly', label: 'Pet Friendly', icon: Dog },
  { id: 'furnished', label: 'Furnished', icon: Armchair },
];

const PROPERTY_TYPES = [
  { id: 'boarding_house', label: 'Boarding House' },
  { id: 'apartment', label: 'Apartment' },
  { id: 'bedspace', label: 'Bedspace' },
];

const AddListingScreen = ({ route, navigation }) => {
  const listingId = route.params?.listingId;
  const isEditing = !!listingId;
  const { user } = useAuth();
  const [currentStep, setCurrentStep] = useState(1);
  const [loading, setLoading] = useState(false);
  const [barangays, setBarangays] = useState([]);
  const [existingImages, setExistingImages] = useState([]); // Images already on server
  
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: '',
    gender_preference: 'any',
    price_min: '',
    price_max: '',
    available_slots: '1',
    barangay_id: '',
    address: '',
    latitude: '9.9836',
    longitude: '122.8136',
    amenities: []
  });

  const [images, setImages] = useState([]); // New images to upload
  const [isAddingBarangay, setIsAddingBarangay] = useState(false);
  const [newBarangayName, setNewBarangayName] = useState('');

  useEffect(() => {
    const fetchBarangays = async () => {
      try {
        const res = await client.get('api/get-home-data.php');
        if (res.data.success) setBarangays(res.data.barangays);
      } catch (err) {
        console.error('Failed to load barangays:', err);
      }
    };
    fetchBarangays();

    if (isEditing) {
      const fetchListingData = async () => {
        setLoading(true);
        try {
          const res = await client.get(`api/get-listing-edit-data.php?id=${listingId}`);
          if (res.data.success) {
            const l = res.data.listing;
            setFormData({
              title: l.title || '',
              description: l.description || '',
              type: l.type || '',
              gender_preference: l.gender_preference || 'any',
              price_min: l.price_min?.toString() || '',
              price_max: l.price_max?.toString() || '',
              available_slots: l.available_slots?.toString() || '1',
              barangay_id: l.barangay_id?.toString() || '',
              address: l.address || '',
              latitude: l.latitude?.toString() || '9.9836',
              longitude: l.longitude?.toString() || '122.8136',
              amenities: typeof l.amenities === 'string' ? JSON.parse(l.amenities) : (l.amenities || [])
            });
            setExistingImages(res.data.images || []);
          }
        } catch (err) {
          console.error('Failed to load listing for edit:', err);
          Alert.alert('Error', 'Could not load listing details.');
        } finally {
          setLoading(false);
        }
      };
      fetchListingData();
    }
  }, [listingId, isEditing]);

  const handleAddNewBarangay = async () => {
    if (!newBarangayName.trim()) return;
    setLoading(true);
    try {
      const res = await client.post('api/add-barangay.php', {
        name: newBarangayName,
        latitude: formData.latitude,
        longitude: formData.longitude
      });
      
      if (res.data.success) {
        const newB = { 
          id: res.data.id, 
          name: res.data.name, 
          latitude: res.data.latitude, 
          longitude: res.data.longitude 
        };
        setBarangays(prev => [...prev, newB].sort((a, b) => a.name.localeCompare(b.name)));
        setFormData(prev => ({ ...prev, barangay_id: res.data.id.toString() }));
        setIsAddingBarangay(false);
        setNewBarangayName('');
        Alert.alert('Success', 'New barangay added successfully!');
      } else {
        Alert.alert('Error', res.data.error || 'Failed to add barangay');
      }
    } catch (err) {
      console.error('Add barangay error:', err);
      Alert.alert('Error', 'Network error. Could not add barangay.');
    } finally {
      setLoading(false);
    }
  };

  const pickImage = async () => {
    if (images.length >= 5) {
      Alert.alert('Limit Reached', 'Maximum 5 images allowed');
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.8,
    });

    if (!result.canceled) {
      setImages([...images, result.assets[0]]);
    }
  };

  const removeImage = (index) => {
    const newImages = [...images];
    newImages.splice(index, 1);
    setImages(newImages);
  };

  const toggleAmenity = (id) => {
    setFormData(prev => ({
      ...prev,
      amenities: prev.amenities.includes(id)
        ? prev.amenities.filter(a => a !== id)
        : [...prev.amenities, id]
    }));
  };

  const validateStep = () => {
    if (currentStep === 1) {
      if (!formData.title || !formData.type || !formData.price_min || !formData.available_slots) {
        Alert.alert('Missing Info', 'Please fill in Title, Property Type, Price, and Available Slots.');
        return false;
      }
    } else if (currentStep === 2) {
      if (!formData.barangay_id || !formData.address) {
        Alert.alert('Missing Info', 'Please select a barangay and provide address.');
        return false;
      }
    }
    return true;
  };

  const removeExistingImage = async (imgId) => {
    Alert.alert(
      'Remove Image',
      'Are you sure you want to remove this image?',
      [
        { text: 'Cancel', style: 'cancel' },
        { 
          text: 'Remove', 
          style: 'destructive',
          onPress: async () => {
            try {
              const res = await client.post('api/manage-listing-action.php', {
                action: 'delete_image',
                image_id: imgId,
                listing_id: listingId
              });
              if (res.data.success) {
                setExistingImages(prev => prev.filter(img => img.id !== imgId));
              }
            } catch (err) {
              Alert.alert('Error', 'Failed to remove image');
            }
          }
        }
      ]
    );
  };

  const handleSubmit = async () => {
    if (images.length === 0 && existingImages.length === 0) {
      Alert.alert('Missing Images', 'Please upload at least one image of your property.');
      return;
    }

    setLoading(true);
    try {
      const data = new FormData();
      
      // Basic fields
      Object.keys(formData).forEach(key => {
        if (key === 'amenities') {
          data.append(key, JSON.stringify(formData[key]));
        } else {
          data.append(key, formData[key]);
        }
      });

      if (isEditing) {
        data.append('id', listingId);
      }

      // Handle images for both Web and Mobile
      for (let i = 0; i < images.length; i++) {
        const image = images[i];
        if (Platform.OS === 'web') {
          const response = await fetch(image.uri);
          const blob = await response.blob();
          data.append('images[]', blob, `listing_${Date.now()}_${i}.jpg`);
        } else {
          const uri = Platform.OS === 'ios' ? image.uri.replace('file://', '') : image.uri;
          data.append('images[]', {
            uri,
            type: 'image/jpeg',
            name: `listing_${Date.now()}_${i}.jpg`,
          });
        }
      }

      const endpoint = isEditing ? 'api/update-listing.php' : 'api/add-listing.php';
      const res = await client.post(endpoint, data, {
        headers: { 
          'Content-Type': 'multipart/form-data'
        }
      });

      if (res.data.success) {
        Alert.alert('Success', isEditing ? 'Listing updated successfully!' : 'Property submitted for review!', [
          { text: 'OK', onPress: () => navigation.navigate('ManageListings') }
        ]);
      } else {
        Alert.alert('Error', res.data.error || res.data.message || 'Failed to submit');
      }
    } catch (err) {
      console.error('Submission error:', err);
      Alert.alert('Error', 'Submission failed. Please check your network or try again.');
    } finally {
      setLoading(false);
    }
  };

  const steps = [
    { id: 1, label: 'BASIC', icon: Info },
    { id: 2, label: 'LOCATION', icon: MapPin },
    { id: 3, label: 'IMAGES', icon: Camera },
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
          <Text style={styles.headerSubtitle}>{isEditing ? 'EDIT PROPERTY' : 'NEW PROPERTY'}</Text>
          <Text style={styles.headerTitle}>{isEditing ? 'Edit Listing' : 'Add Listing'}</Text>
        </View>
        <View style={{ width: 44 }} />
      </View>

      {/* Progress Stepper */}
      <View style={styles.stepperContainer}>
        <View style={styles.stepperLine}>
          <View style={[styles.stepperProgress, { width: `${((currentStep - 1) / (steps.length - 1)) * 100}%` }]} />
        </View>
        {steps.map(step => (
          <View key={step.id} style={styles.stepItem}>
            <View style={[styles.stepCircle, currentStep >= step.id && styles.stepCircleActive]}>
              {currentStep > step.id ? <CheckCircle2 size={16} color="#fff" /> : <Text style={[styles.stepText, currentStep >= step.id && styles.stepTextActive]}>{step.id}</Text>}
            </View>
            <Text style={[styles.stepLabel, currentStep >= step.id && styles.stepLabelActive]}>{step.label}</Text>
          </View>
        ))}
      </View>

      <ScrollView style={styles.formScroll} showsVerticalScrollIndicator={false} contentContainerStyle={styles.formContent}>
        {currentStep === 1 && (
          <View style={styles.stepContent}>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>LISTING TITLE *</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. Modern Studio near City Hall"
                value={formData.title}
                onChangeText={val => setFormData({...formData, title: val})}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>PROPERTY TYPE *</Text>
              <View style={styles.optionsGrid}>
                {PROPERTY_TYPES.map(t => (
                  <TouchableOpacity 
                    key={t.id}
                    style={[styles.optionChip, formData.type === t.id && styles.optionChipActive]}
                    onPress={() => setFormData({...formData, type: t.id})}
                  >
                    <Text style={[styles.optionText, formData.type === t.id && styles.optionTextActive]}>{t.label.toUpperCase()}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.row}>
              <View style={[styles.inputGroup, { flex: 1 }]}>
                <Text style={styles.label}>MIN PRICE *</Text>
                <TextInput
                  style={styles.input}
                  placeholder="1500"
                  keyboardType="numeric"
                  value={formData.price_min}
                  onChangeText={val => setFormData({...formData, price_min: val})}
                />
              </View>
              <View style={[styles.inputGroup, { flex: 1 }]}>
                <Text style={styles.label}>MAX PRICE</Text>
                <TextInput
                  style={styles.input}
                  placeholder="3000"
                  keyboardType="numeric"
                  value={formData.price_max}
                  onChangeText={val => setFormData({...formData, price_max: val})}
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>AVAILABLE SLOTS *</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g. 1"
                keyboardType="numeric"
                value={formData.available_slots}
                onChangeText={val => setFormData({...formData, available_slots: val})}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>DESCRIPTION</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Tell us more about the property..."
                multiline
                numberOfLines={4}
                value={formData.description}
                onChangeText={val => setFormData({...formData, description: val})}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>GENDER PREFERENCE</Text>
              <View style={styles.optionsGrid}>
                {[
                  { id: 'any', label: 'ANY' },
                  { id: 'male', label: 'MALE ONLY' },
                  { id: 'female', label: 'FEMALE ONLY' }
                ].map(g => (
                  <TouchableOpacity 
                    key={g.id}
                    style={[styles.optionChip, formData.gender_preference === g.id && styles.optionChipActive]}
                    onPress={() => setFormData({...formData, gender_preference: g.id})}
                  >
                    <Text style={[styles.optionText, formData.gender_preference === g.id && styles.optionTextActive]}>{g.label}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>AMENITIES</Text>
              <View style={styles.amenitiesGrid}>
                {AMENITY_OPTIONS.map(a => (
                  <TouchableOpacity 
                    key={a.id}
                    style={[styles.amenityChip, formData.amenities.includes(a.id) && styles.amenityChipActive]}
                    onPress={() => toggleAmenity(a.id)}
                  >
                    <a.icon size={16} color={formData.amenities.includes(a.id) ? '#fff' : '#64748b'} />
                    <Text style={[styles.amenityText, formData.amenities.includes(a.id) && styles.amenityTextActive]}>{a.label.toUpperCase()}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>
        )}

        {currentStep === 2 && (
          <View style={styles.stepContent}>
            <View style={styles.inputGroup}>
              <View style={styles.rowBetween}>
                <Text style={styles.label}>SELECT BARANGAY *</Text>
                <TouchableOpacity onPress={() => setIsAddingBarangay(!isAddingBarangay)}>
                  <Text style={styles.addNewText}>{isAddingBarangay ? 'CANCEL' : '+ ADD NEW'}</Text>
                </TouchableOpacity>
              </View>
              
              {isAddingBarangay ? (
                <View style={styles.addNewBarangay}>
                  <TextInput
                    style={[styles.input, { flex: 1 }]}
                    placeholder="Enter barangay name"
                    value={newBarangayName}
                    onChangeText={setNewBarangayName}
                    autoFocus
                  />
                  <TouchableOpacity 
                    style={styles.saveBarangayBtn}
                    onPress={handleAddNewBarangay}
                    disabled={loading}
                  >
                    {loading ? <ActivityIndicator size="small" color="#fff" /> : <CheckCircle2 size={20} color="#fff" />}
                  </TouchableOpacity>
                </View>
              ) : (
                <View style={styles.barangayGrid}>
                  {barangays.map(b => (
                    <TouchableOpacity 
                      key={b.id}
                      style={[styles.optionChip, formData.barangay_id === b.id.toString() && styles.optionChipActive]}
                      onPress={() => setFormData({...formData, barangay_id: b.id.toString()})}
                    >
                      <Text style={[styles.optionText, formData.barangay_id === b.id.toString() && styles.optionTextActive]}>{b.name.toUpperCase()}</Text>
                    </TouchableOpacity>
                  ))}
                </View>
              )}
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>EXACT ADDRESS *</Text>
              <TextInput
                style={styles.input}
                placeholder="St. Address, Purok, etc."
                value={formData.address}
                onChangeText={val => setFormData({...formData, address: val})}
              />
            </View>
          </View>
        )}

        {currentStep === 3 && (
          <View style={styles.stepContent}>
            <Text style={styles.label}>PROPERTY PHOTOS (MAX 5) *</Text>
            <View style={styles.imageGrid}>
              {/* Existing Images */}
              {existingImages.map((img, i) => {
                const imgPath = img.image_path.split('/').pop();
                const fullUrl = `${BASE_URL}assets/uploads/${imgPath}`;
                return (
                  <View key={`existing-${i}`} style={styles.imageContainer}>
                    <Image 
                      source={{ uri: fullUrl }} 
                      style={styles.previewImage} 
                    />
                    <TouchableOpacity style={styles.removeImgBtn} onPress={() => removeExistingImage(img.id)}>
                      <X size={12} color="#fff" />
                    </TouchableOpacity>
                  </View>
                );
              })}
              
              {/* New Images */}
              {images.map((img, i) => (
                <View key={`new-${i}`} style={styles.imageContainer}>
                  <Image source={{ uri: img.uri }} style={styles.previewImage} />
                  <TouchableOpacity style={styles.removeImgBtn} onPress={() => removeImage(i)}>
                    <X size={12} color="#fff" />
                  </TouchableOpacity>
                </View>
              ))}
              
              {(images.length + existingImages.length) < 5 && (
                <TouchableOpacity style={styles.uploadBtn} onPress={pickImage}>
                  <Upload size={24} color="#2563eb" />
                  <Text style={styles.uploadText}>UPLOAD</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        )}
      </ScrollView>

      <View style={styles.footer}>
        {currentStep > 1 && (
          <TouchableOpacity style={styles.prevBtn} onPress={() => setCurrentStep(currentStep - 1)}>
            <Text style={styles.prevBtnText}>BACK</Text>
          </TouchableOpacity>
        )}
        <TouchableOpacity 
          style={styles.nextBtn} 
          onPress={() => {
            if (currentStep < 3) {
              if (validateStep()) setCurrentStep(currentStep + 1);
            } else {
              handleSubmit();
            }
          }}
          disabled={loading}
        >
          {loading ? <ActivityIndicator color="#fff" /> : (
            <>
              <Text style={styles.nextBtnText}>{currentStep === 3 ? 'SUBMIT LISTING' : 'NEXT STEP'}</Text>
              <ArrowRight size={18} color="#fff" />
            </>
          )}
        </TouchableOpacity>
      </View>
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
  stepperContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 40,
    marginBottom: 32,
    position: 'relative',
  },
  stepperLine: {
    position: 'absolute',
    top: 18,
    left: 60,
    right: 60,
    height: 2,
    backgroundColor: '#f1f5f9',
  },
  stepperProgress: {
    height: '100%',
    backgroundColor: '#2563eb',
  },
  stepItem: {
    alignItems: 'center',
    gap: 8,
  },
  stepCircle: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#fff',
    borderWidth: 2,
    borderColor: '#f1f5f9',
    justifyContent: 'center',
    alignItems: 'center',
  },
  stepCircleActive: {
    backgroundColor: '#2563eb',
    borderColor: '#2563eb',
  },
  stepText: {
    fontSize: 12,
    fontWeight: '900',
    color: '#cbd5e1',
  },
  stepTextActive: {
    color: '#fff',
  },
  stepLabel: {
    fontSize: 8,
    fontWeight: '900',
    color: '#cbd5e1',
    letterSpacing: 1,
  },
  stepLabelActive: {
    color: '#2563eb',
  },
  formScroll: {
    flex: 1,
  },
  formContent: {
    padding: 24,
    paddingBottom: 100,
  },
  stepContent: {
    gap: 24,
  },
  inputGroup: {
    gap: 12,
  },
  label: {
    fontSize: 10,
    fontWeight: '900',
    color: '#94a3b8',
    letterSpacing: 1.5,
    marginLeft: 4,
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  addNewText: {
    fontSize: 10,
    fontWeight: '900',
    color: '#2563eb',
    letterSpacing: 1,
  },
  addNewBarangay: {
    flexDirection: 'row',
    gap: 12,
    alignItems: 'center', 
  },
  saveBarangayBtn: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: '#059669', 
    justifyContent: 'center',
    alignItems: 'center',
  },
  input: {
    backgroundColor: '#f8fafc',
    borderRadius: 16,
    padding: 16,
    fontSize: 14,
    fontWeight: '600',
    color: '#1e293b',
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  textArea: {
    height: 120,
    textAlignVertical: 'top',
  },
  row: {
    flexDirection: 'row',
    gap: 16,
  },
  optionsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  optionChip: {
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  optionChipActive: {
    backgroundColor: '#2563eb',
    borderColor: '#2563eb',
  },
  optionText: {
    fontSize: 10,
    fontWeight: '900',
    color: '#64748b',
  },
  optionTextActive: {
    color: '#fff',
  },
  amenitiesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  amenityChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 12,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: '#f8fafc',
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  amenityChipActive: {
    backgroundColor: '#059669',
    borderColor: '#059669',
  },
  amenityText: {
    fontSize: 9,
    fontWeight: '900',
    color: '#64748b',
  },
  amenityTextActive: {
    color: '#fff',
  },
  barangayGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  imageGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  imageContainer: {
    position: 'relative',
  },
  previewImage: {
    width: (width - 72) / 3,
    height: (width - 72) / 3,
    borderRadius: 16,
    backgroundColor: '#f8fafc',
  },
  removeImgBtn: {
    position: 'absolute',
    top: -6,
    right: -4,
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: '#ef4444',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#fff',
  },
  uploadBtn: {
    width: (width - 72) / 3,
    height: (width - 72) / 3,
    borderRadius: 16,
    backgroundColor: '#eff6ff',
    borderWidth: 2,
    borderColor: '#dbeafe',
    borderStyle: 'dashed',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 8,
  },
  uploadText: {
    fontSize: 9,
    fontWeight: '900',
    color: '#2563eb',
    letterSpacing: 1,
  },
  footer: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 24,
    paddingBottom: Platform.OS === 'ios' ? 40 : 24,
    backgroundColor: '#fff',
    flexDirection: 'row',
    gap: 12,
    borderTopWidth: 1,
    borderTopColor: '#f1f5f9',
  },
  prevBtn: {
    flex: 1,
    height: 56,
    borderRadius: 16,
    backgroundColor: '#f8fafc',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#f1f5f9',
  },
  prevBtnText: {
    fontSize: 12,
    fontWeight: '900',
    color: '#64748b',
    letterSpacing: 1,
  },
  nextBtn: {
    flex: 2,
    height: 56,
    borderRadius: 16,
    backgroundColor: '#2563eb',
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 12,
    shadowColor: '#2563eb',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.2,
    shadowRadius: 16,
    elevation: 8,
  },
  nextBtnText: {
    fontSize: 12,
    fontWeight: '900',
    color: '#fff',
    letterSpacing: 1,
  },
});

export default AddListingScreen;
