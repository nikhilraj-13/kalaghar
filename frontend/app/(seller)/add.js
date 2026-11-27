import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Switch,
  TouchableOpacity,
  Image,
  Alert,
  KeyboardAvoidingView,
  Platform,
  StyleSheet,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { api, uploadImage } from '../../services/api';
import { validateProduct } from '../../utils/validation';
import { useApp } from '../../context/AppContext';
import { C, FONT, CATEGORIES } from '../../constants/theme';
import { Btn, Field, Chip, Err } from '../../components/ui';

export default function AddProductScreen() {
  const router = useRouter();
  const { session } = useApp();
  const [photo, setPhoto] = useState(null);
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Pottery');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('');
  const [story, setStory] = useState('');
  const [handmadeConfirmed, setHandmadeConfirmed] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [busy, setBusy] = useState(false);

  async function pickPhoto() {
    setServerError('');
    if (Platform.OS !== 'web') {
      const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        Alert.alert(
          'Permission needed',
          'Please allow photo library access to upload a product picture.'
        );
        return;
      }
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ['images'],
      allowsEditing: true,
      aspect: [4, 3],
      quality: 0.85,
    });

    if (!result.canceled && result.assets?.[0]) {
      setPhoto(result.assets[0]);
    }
  }

  function resetForm() {
    setPhoto(null);
    setName('');
    setCategory('Pottery');
    setPrice('');
    setStock('');
    setStory('');
    setHandmadeConfirmed(false);
    setErrors({});
    setServerError('');
  }

  async function handlePublish() {
    if (busy) return;
    setServerError('');
    const nextErrors = validateProduct({
      name,
      price,
      stock,
      story,
      handmadeConfirmed,
    });
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setBusy(true);
    try {
      let imagePath = '';
      if (photo) {
        imagePath = await uploadImage(photo, session?.token);
      }

      await api('/api/products', {
        method: 'POST',
        body: {
          name: name.trim(),
          category,
          price: Math.round(Number(price)),
          stock: Number(stock.trim()),
          story: story.trim(),
          image: imagePath,
          handmadeConfirmed,
        },
        token: session?.token,
      });

      Alert.alert('Published!', 'Your handmade craft is now live in the shop.');
      resetForm();
      router.navigate('/(seller)');
    } catch (err) {
      setServerError(err.message || 'Could not publish product.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        style={styles.screen}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
      >
        <Text style={styles.heading}>List a handmade product</Text>
        <Err message={serverError} />

        <View style={styles.card}>
          <Text style={styles.catLabel}>Product photo</Text>
          {photo ? (
            <View style={styles.previewWrap}>
              <Image
                source={{ uri: photo.uri }}
                style={styles.previewImg}
                resizeMode="cover"
              />
              <View style={styles.photoActions}>
                <TouchableOpacity
                  onPress={pickPhoto}
                  style={styles.photoActionBtn}
                >
                  <Ionicons name="image-outline" size={15} color={C.ink} />
                  <Text style={styles.photoActionText}>Change photo</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => setPhoto(null)}
                  style={styles.photoActionBtn}
                >
                  <Ionicons name="trash-outline" size={15} color={C.error} />
                  <Text style={[styles.photoActionText, { color: C.error }]}>
                    Remove
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : (
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={pickPhoto}
              style={styles.uploadBox}
            >
              <View style={styles.uploadIconCircle}>
                <Ionicons name="camera-outline" size={24} color={C.primary} />
              </View>
              <Text style={styles.uploadTitle}>Upload product photo</Text>
              <Text style={styles.uploadSub}>
                Tap to choose a JPG or PNG from your device
              </Text>
            </TouchableOpacity>
          )}

          <Field
            label="Product name"
            value={name}
            onChangeText={setName}
            placeholder="Hand-Carved Rosewood Spice Box"
            maxLength={60}
            error={errors.name}
          />

          <Text style={styles.catLabel}>Category</Text>
          <View style={styles.catRow}>
            {CATEGORIES.map((cat) => (
              <Chip
                key={cat}
                label={cat}
                selected={category === cat}
                onPress={() => setCategory(cat)}
                style={styles.catChip}
              />
            ))}
          </View>

          <View style={styles.twoCol}>
            <Field
              label="Price (₹)"
              value={price}
              onChangeText={setPrice}
              placeholder="1450"
              keyboardType="number-pad"
              error={errors.price}
              style={styles.halfField}
            />

            <Field
              label="Stock"
              value={stock}
              onChangeText={setStock}
              placeholder="10"
              keyboardType="number-pad"
              error={errors.stock}
              style={styles.halfField}
            />
          </View>

          <Field
            label="Your story (how it's made)"
            rightLabel={`${story.length} / 300`}
            value={story}
            onChangeText={setStory}
            placeholder="Describe the materials, craft technique, and heritage..."
            multiline
            maxLength={300}
            error={errors.story}
          />

          <View style={styles.divider} />

          <View style={styles.switchRow}>
            <Text style={styles.switchLabel}>
              I confirm this item is handmade by me or my cooperative.
            </Text>
            <Switch
              value={handmadeConfirmed}
              onValueChange={setHandmadeConfirmed}
              trackColor={{ false: C.line, true: C.sage }}
              thumbColor="#FFFFFF"
            />
          </View>
          {errors.handmade ? (
            <Text style={styles.handmadeErr}>{errors.handmade}</Text>
          ) : null}
        </View>

        <Btn
          title="Publish listing"
          onPress={handlePublish}
          loading={busy}
          disabled={busy}
          style={styles.publishBtn}
        />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: C.bg },
  screen: { flex: 1, backgroundColor: C.bg },
  content: {
    padding: 16,
    paddingTop: 8,
    paddingBottom: 36,
  },
  heading: {
    fontFamily: FONT.displayBold,
    fontSize: 22,
    color: C.ink,
    marginBottom: 14,
  },
  card: {
    backgroundColor: C.card,
    borderRadius: 20,
    padding: 16,
    borderWidth: 1,
    borderColor: C.line,
    marginBottom: 16,
  },
  uploadBox: {
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: C.line,
    backgroundColor: C.bg,
    borderRadius: 16,
    paddingVertical: 20,
    paddingHorizontal: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  uploadIconCircle: {
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: C.primaryTint,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  uploadTitle: {
    fontFamily: FONT.bold,
    fontSize: 14,
    color: C.ink,
    marginBottom: 2,
  },
  uploadSub: {
    fontFamily: FONT.body,
    fontSize: 12,
    color: C.muted,
    textAlign: 'center',
  },
  previewWrap: {
    marginBottom: 16,
  },
  previewImg: {
    width: '100%',
    height: 170,
    borderRadius: 14,
    backgroundColor: C.bg,
  },
  photoActions: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 8,
  },
  photoActionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: C.bg,
    borderWidth: 1,
    borderColor: C.line,
    borderRadius: 10,
    paddingVertical: 8,
  },
  photoActionText: {
    fontFamily: FONT.semibold,
    fontSize: 13,
    color: C.ink,
  },
  catLabel: {
    fontFamily: FONT.semibold,
    fontSize: 13,
    color: C.ink,
    marginBottom: 8,
  },
  catRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
    marginBottom: 14,
  },
  catChip: {
    marginRight: 0,
  },
  twoCol: {
    flexDirection: 'row',
    gap: 12,
  },
  halfField: {
    flex: 1,
  },
  divider: {
    height: 1,
    backgroundColor: C.line,
    marginBottom: 14,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  switchLabel: {
    flex: 1,
    fontFamily: FONT.medium,
    fontSize: 13,
    color: C.ink,
    lineHeight: 19,
  },
  handmadeErr: {
    fontFamily: FONT.medium,
    fontSize: 12,
    color: C.error,
    marginTop: 8,
  },
  publishBtn: {
    width: '100%',
  },
});
