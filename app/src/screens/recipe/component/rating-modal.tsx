import Ionicons from '@react-native-vector-icons/ionicons';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  TouchableWithoutFeedback,
  View,
} from 'react-native';
import { useTranslation } from 'react-i18next';
import { useUnistyles } from 'react-native-unistyles';

import { Text } from '@/components/shared';
import { toLocalizedNumber } from '@/lib/format';

interface RatingModalProps {
  visible: boolean;
  recipeName: string;
  currentRating: number;
  averageRating: number;
  ratingCount: number;
  currentLang: string;
  isSubmitting: boolean;
  onClose: () => void;
  onSubmit: (rating: number) => Promise<{ success: boolean; message?: string } | void>;
}

const RATING_LABELS_BN: Record<number, string> = {
  1: 'পছন্দ হয়নি',
  2: 'মোটামুটি',
  3: 'ভালো লেগেছে',
  4: 'খুব ভালো!',
  5: 'অসাধারণ / চমৎকার!',
};

const RATING_LABELS_EN: Record<number, string> = {
  1: 'Disliked it',
  2: 'It was okay',
  3: 'Liked it',
  4: 'Really good!',
  5: 'Amazing / Loved it!',
};

export const RatingModal: React.FC<RatingModalProps> = ({
  visible,
  recipeName,
  currentRating,
  averageRating,
  ratingCount,
  currentLang,
  isSubmitting,
  onClose,
  onSubmit,
}) => {
  const { t } = useTranslation();
  const { theme } = useUnistyles();

  const [selectedRating, setSelectedRating] = useState<number>(currentRating || 5);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);
  const [isSuccess, setIsSuccess] = useState(false);

  useEffect(() => {
    if (visible) {
      setSelectedRating(currentRating > 0 ? currentRating : 5);
      setFeedbackMessage(null);
      setIsSuccess(false);
    }
  }, [visible, currentRating]);

  const handleSelectStar = (star: number) => {
    setSelectedRating(star);
    setFeedbackMessage(null);
  };

  const handleSubmit = async () => {
    try {
      const res = await onSubmit(selectedRating);
      setIsSuccess(true);
      if (res && typeof res === 'object' && res.message) {
        setFeedbackMessage(res.message);
      } else {
        setFeedbackMessage(
          currentLang === 'en'
            ? 'Rating saved successfully!'
            : 'আপনার রেটিং সংরক্ষিত হয়েছে!',
        );
      }

      // Auto close after brief success display
      setTimeout(() => {
        onClose();
      }, 1200);
    } catch (err: any) {
      setIsSuccess(false);
      setFeedbackMessage(
        err?.message || (currentLang === 'en' ? 'Failed to save rating' : 'রেটিং সেভ করতে সমস্যা হয়েছে'),
      );
    }
  };

  const ratingLabel =
    currentLang === 'en'
      ? RATING_LABELS_EN[selectedRating] || ''
      : RATING_LABELS_BN[selectedRating] || '';

  const isUpdating = currentRating > 0;

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={onClose}>
      <TouchableWithoutFeedback onPress={onClose}>
        <View
          style={{
            flex: 1,
            backgroundColor: 'rgba(15, 23, 18, 0.65)',
            justifyContent: 'center',
            alignItems: 'center',
            padding: 24,
          }}>
          <TouchableWithoutFeedback onPress={(e) => e.stopPropagation()}>
            <View
              style={{
                width: '100%',
                maxWidth: 380,
                backgroundColor: theme.colors.surface,
                borderRadius: 24,
                padding: 24,
                borderWidth: 1,
                borderColor: theme.colors.border,
                shadowColor: '#000000',
                shadowOffset: { width: 0, height: 10 },
                shadowOpacity: 0.18,
                shadowRadius: 20,
                elevation: 10,
              }}>
              {/* Top Row: Title + Close Icon */}
              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  marginBottom: 6,
                }}>
                <Text size="heading" weight="bold" style={{ fontSize: 18 }}>
                  {isUpdating
                    ? currentLang === 'en'
                      ? 'Update Rating'
                      : 'রেটিং পরিবর্তন করুন'
                    : currentLang === 'en'
                      ? 'Rate Recipe'
                      : 'রেসিপিতে রেটিং দিন'}
                </Text>

                <Pressable
                  onPress={onClose}
                  hitSlop={10}
                  accessibilityRole="button"
                  accessibilityLabel="Close"
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: 16,
                    backgroundColor: theme.colors.surfaceMuted,
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}>
                  <Ionicons name="close" size={18} color={theme.colors.textMuted} />
                </Pressable>
              </View>

              {/* Recipe Title */}
              <Text
                size="small"
                tone="muted"
                numberOfLines={1}
                style={{ marginBottom: 16 }}>
                {recipeName}
              </Text>

              {/* Overall Community Rating Summary */}
              {averageRating > 0 && (
                <View
                  style={{
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 6,
                    backgroundColor: theme.colors.surfaceMuted,
                    paddingHorizontal: 12,
                    paddingVertical: 8,
                    borderRadius: 10,
                    marginBottom: 20,
                  }}>
                  <Ionicons name="star" size={16} color="#F59E0B" />
                  <Text weight="semibold" size="small">
                    {averageRating.toFixed(1)} / ৫.০
                  </Text>
                  <Text size="caption" tone="muted">
                    ({toLocalizedNumber(ratingCount, currentLang)}{' '}
                    {currentLang === 'en' ? 'ratings' : 'জন রেটিং দিয়েছেন'})
                  </Text>
                </View>
              )}

              {/* Star Selection Row */}
              <View
                style={{
                  flexDirection: 'row',
                  justifyContent: 'center',
                  alignItems: 'center',
                  gap: 12,
                  marginVertical: 12,
                }}>
                {[1, 2, 3, 4, 5].map((star) => {
                  const isFilled = star <= selectedRating;
                  return (
                    <Pressable
                      key={star}
                      onPress={() => handleSelectStar(star)}
                      disabled={isSubmitting || isSuccess}
                      hitSlop={8}
                      accessibilityRole="button"
                      accessibilityLabel={`${star} stars`}
                      style={({ pressed }) => ({
                        transform: [{ scale: pressed ? 0.88 : 1 }],
                        padding: 2,
                      })}>
                      <Ionicons
                        name={isFilled ? 'star' : 'star-outline'}
                        size={38}
                        color={isFilled ? '#F59E0B' : theme.colors.border}
                      />
                    </Pressable>
                  );
                })}
              </View>

              {/* Star Rating Label & Previous Rating Display */}
              <View style={{ alignItems: 'center', minHeight: 44, justifyContent: 'center' }}>
                <Text
                  weight="bold"
                  size="body"
                  style={{ color: '#D97706', fontSize: 16 }}>
                  {ratingLabel}
                </Text>

                {currentRating > 0 && !isSuccess && (
                  <Text size="caption" tone="muted" style={{ marginTop: 2 }}>
                    {currentLang === 'en'
                      ? `Your current rating: ${currentRating} ★`
                      : `আপনার আগের রেটিং: ${toLocalizedNumber(currentRating, currentLang)} ★`}
                  </Text>
                )}
              </View>

              {/* Status/Feedback message */}
              {feedbackMessage && (
                <View
                  style={{
                    backgroundColor: isSuccess ? '#ECFDF5' : '#FFFBEB',
                    paddingHorizontal: 12,
                    paddingVertical: 8,
                    borderRadius: 8,
                    marginTop: 10,
                    marginBottom: 4,
                    borderWidth: 1,
                    borderColor: isSuccess ? '#A7F3D0' : '#FDE68A',
                    flexDirection: 'row',
                    alignItems: 'center',
                    gap: 6,
                  }}>
                  <Ionicons
                    name={isSuccess ? 'checkmark-circle' : 'information-circle'}
                    size={16}
                    color={isSuccess ? '#059669' : '#D97706'}
                  />
                  <Text
                    size="caption"
                    weight="medium"
                    style={{
                      color: isSuccess ? '#059669' : '#B45309',
                      flex: 1,
                    }}>
                    {feedbackMessage}
                  </Text>
                </View>
              )}

              {/* Submit Button */}
              <Pressable
                onPress={handleSubmit}
                disabled={isSubmitting || isSuccess}
                style={({ pressed }) => [
                  {
                    marginTop: 18,
                    backgroundColor: theme.colors.primary,
                    height: 48,
                    borderRadius: 14,
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: 8,
                    opacity: pressed || isSubmitting ? 0.85 : 1,
                  },
                ]}>
                {isSubmitting ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : isSuccess ? (
                  <>
                    <Ionicons name="checkmark" size={20} color="#FFFFFF" />
                    <Text weight="bold" style={{ color: '#FFFFFF', fontSize: 15 }}>
                      {currentLang === 'en' ? 'Saved' : 'সংরক্ষিত হয়েছে'}
                    </Text>
                  </>
                ) : (
                  <>
                    <Ionicons name="star" size={18} color="#FFFFFF" />
                    <Text weight="bold" style={{ color: '#FFFFFF', fontSize: 15 }}>
                      {isUpdating
                        ? currentLang === 'en'
                          ? 'Update Rating'
                          : 'রেটিং আপডেট করুন'
                        : currentLang === 'en'
                          ? 'Submit Rating'
                          : 'রেটিং জমা দিন'}
                    </Text>
                  </>
                )}
              </Pressable>
            </View>
          </TouchableWithoutFeedback>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );
};
