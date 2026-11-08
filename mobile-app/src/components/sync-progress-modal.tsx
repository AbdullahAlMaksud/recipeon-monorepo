import Ionicons from '@react-native-vector-icons/ionicons';
import React, { useEffect, useState } from 'react';
import { ActivityIndicator, Modal, Pressable, View } from 'react-native';
import { useTranslation } from 'react-i18next';
import Animated, {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { useUnistyles } from 'react-native-unistyles';

import { Text } from '@/components/shared';
import { toLocalizedNumber } from '@/lib/format';
import { syncService, useSync } from '@/services';

export const SyncProgressModal: React.FC = () => {
  const { t, i18n } = useTranslation();
  const { theme } = useUnistyles();
  const currentLang = i18n.language || 'bn';

  const {
    state,
    progress,
    message,
    isBootstrapComplete,
    showModal,
    closeProgressModal,
  } = useSync();

  const [isFirstLaunchChecking, setIsFirstLaunchChecking] = useState(false);
  const [isOfflineBlocked, setIsOfflineBlocked] = useState(false);
  const [isDismissed, setIsDismissed] = useState(false);
  const [isInitialBootstrap] = useState(() => !isBootstrapComplete);

  // Reanimated progress bar width
  const progressWidth = useSharedValue(0);

  useEffect(() => {
    progressWidth.value = withTiming(Math.min(100, Math.max(0, progress)), {
      duration: 350,
    });
  }, [progress, progressWidth]);

  const animatedProgressStyle = useAnimatedStyle(() => ({
    width: `${progressWidth.value}%`,
  }));

  // Reset dismissed state whenever a new sync begins
  useEffect(() => {
    if (state === 'syncing' || showModal) {
      setIsDismissed(false);
    }
  }, [state, showModal]);

  // Auto-dismiss modal 1200ms after reaching 100% success
  useEffect(() => {
    if (state === 'success' && progress >= 100) {
      const timer = setTimeout(() => {
        setIsDismissed(true);
        closeProgressModal();
      }, 1200);
      return () => clearTimeout(timer);
    }
  }, [state, progress, closeProgressModal]);

  // First launch check: if bootstrap is NOT complete, check connectivity and trigger sync
  useEffect(() => {
    let isMounted = true;

    async function evaluateFirstLaunch() {
      if (isBootstrapComplete) {
        setIsOfflineBlocked(false);
        return;
      }

      setIsFirstLaunchChecking(true);
      // Give server sufficient time to respond or wake up from cold start
      const isOnline = await syncService.checkApiHealth(3, 8000);

      if (!isMounted) return;

      if (isOnline) {
        setIsOfflineBlocked(false);
        setIsFirstLaunchChecking(false);
        syncService.sync({ force: true, full: true, showModal: true }).catch(() => {});
      } else {
        setIsOfflineBlocked(true);
        setIsFirstLaunchChecking(false);
        syncService.openProgressModal();
      }
    }

    evaluateFirstLaunch();

    return () => {
      isMounted = false;
    };
  }, [isBootstrapComplete]);

  const handleRetry = async () => {
    setIsFirstLaunchChecking(true);
    const isOnline = await syncService.checkApiHealth(2, 8000);
    setIsFirstLaunchChecking(false);

    if (isOnline) {
      setIsOfflineBlocked(false);
      await syncService.sync({
        force: true,
        full: !isBootstrapComplete,
        showModal: true,
      });
    } else {
      setIsOfflineBlocked(true);
    }
  };

  // Visibility logic:
  // - Show if showModal is explicitly true and not dismissed
  // - Show if syncing
  // - Show if initial bootstrap is incomplete (syncing, offline blocked, or error)
  // - Keep open during success state until dismissed
  const isInitialLaunchOngoing = isInitialBootstrap && !isBootstrapComplete;
  const isVisible =
    !isDismissed &&
    (showModal ||
      state === 'syncing' ||
      (state === 'success' && progress >= 100) ||
      (isInitialLaunchOngoing && (isOfflineBlocked || state === 'error')));

  if (!isVisible) return null;

  const isInitial = isInitialBootstrap && !isBootstrapComplete;

  return (
    <Modal
      visible={isVisible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={() => {
        if (!isInitial) {
          setIsDismissed(true);
          closeProgressModal();
        }
      }}>
      <View
        style={{
          flex: 1,
          backgroundColor: 'rgba(16, 23, 18, 0.72)',
          justifyContent: 'center',
          alignItems: 'center',
          padding: 24,
        }}>
        <View
          style={{
            width: '100%',
            maxWidth: 380,
            backgroundColor: theme.colors.surface,
            borderRadius: 24,
            padding: 24,
            borderWidth: 1.5,
            borderColor: theme.colors.border,
            alignItems: 'center',
            shadowColor: '#000000',
            shadowOffset: { width: 0, height: 8 },
            shadowOpacity: 0.15,
            shadowRadius: 16,
            elevation: 8,
          }}>
          {isOfflineBlocked ? (
            // ==========================================
            // FIRST LAUNCH OFFLINE BLOCKING STATE
            // ==========================================
            <>
              <View
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: 32,
                  backgroundColor: theme.colors.dangerSoft || '#FFEBEE',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: 16,
                }}>
                <Ionicons
                  name="cloud-offline-outline"
                  size={34}
                  color={theme.colors.danger || '#D32F2F'}
                />
              </View>

              <Text
                size="heading"
                weight="bold"
                style={{
                  textAlign: 'center',
                  marginBottom: 8,
                  fontSize: 20,
                  color: theme.colors.text,
                }}>
                {t('sync.networkRequiredTitle', 'ইন্টারনেট সংযোগ প্রয়োজন')}
              </Text>

              <Text
                size="body"
                tone="muted"
                style={{
                  textAlign: 'center',
                  lineHeight: 22,
                  marginBottom: 20,
                }}>
                {t(
                  'sync.networkRequiredDesc',
                  'প্রথমবার অ্যাপ ব্যবহারের জন্য প্রাথমিক রেসিপি ও উপকরণ ডাউনলোড করতে হবে। অনুগ্রহ করে আপনার ইন্টারনেট চালু করে আবার চেষ্টা করুন। একবার সিঙ্ক হলে পরবর্তীতে সম্পূর্ণ অফলাইনে অ্যাপ ব্যবহার করা যাবে।',
                )}
              </Text>

              <Pressable
                disabled={isFirstLaunchChecking}
                onPress={handleRetry}
                style={({ pressed }) => [
                  {
                    flexDirection: 'row',
                    alignItems: 'center',
                    justifyContent: 'center',
                    backgroundColor: theme.colors.primary,
                    width: '100%',
                    height: 50,
                    borderRadius: 25,
                    gap: 8,
                    opacity: pressed || isFirstLaunchChecking ? 0.8 : 1,
                  },
                ]}>
                {isFirstLaunchChecking ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <>
                    <Ionicons name="refresh" size={20} color="#FFFFFF" />
                    <Text weight="bold" style={{ color: '#FFFFFF', fontSize: 16 }}>
                      {t('common.retry', 'আবার চেষ্টা করুন')}
                    </Text>
                  </>
                )}
              </Pressable>
            </>
          ) : (
            // ==========================================
            // PROGRESS BAR & PERCENTAGE STATE
            // ==========================================
            <>
              <View
                style={{
                  width: 58,
                  height: 58,
                  borderRadius: 29,
                  backgroundColor: theme.colors.primarySoft,
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: 16,
                }}>
                {state === 'success' || progress >= 100 ? (
                  <Ionicons
                    name="checkmark-circle"
                    size={36}
                    color={theme.colors.primary}
                  />
                ) : state === 'error' ? (
                  <Ionicons
                    name="alert-circle-outline"
                    size={36}
                    color={theme.colors.danger}
                  />
                ) : (
                  <ActivityIndicator size="small" color={theme.colors.primary} />
                )}
              </View>

              <Text
                size="heading"
                weight="bold"
                style={{
                  textAlign: 'center',
                  marginBottom: 6,
                  fontSize: 19,
                  color: theme.colors.text,
                }}>
                {state === 'error'
                  ? t('sync.failedTitle', 'সিঙ্ক ব্যর্থ হয়েছে')
                  : state === 'success'
                  ? t('sync.completedTitle', 'সিঙ্ক সম্পন্ন!')
                  : isInitial
                  ? t('sync.bootstrapTitle', 'প্রাথমিক তথ্য প্রস্তুত হচ্ছে')
                  : t('sync.syncTitle', 'ডেটাবেজ আপডেট হচ্ছে')}
              </Text>

              {/* Percentage Display */}
              <Text
                weight="bold"
                style={{
                  fontSize: 32,
                  color:
                    state === 'error' ? theme.colors.danger : theme.colors.primary,
                  fontFamily: theme.fonts.bold,
                  marginVertical: 4,
                }}>
                {toLocalizedNumber(progress, currentLang)}%
              </Text>

              {/* Progress Bar Track */}
              <View
                style={{
                  width: '100%',
                  height: 10,
                  backgroundColor: theme.colors.surfaceMuted,
                  borderRadius: 5,
                  overflow: 'hidden',
                  marginVertical: 12,
                }}>
                <Animated.View
                  style={[
                    {
                      height: '100%',
                      backgroundColor:
                        state === 'error'
                          ? theme.colors.danger
                          : theme.colors.primary,
                      borderRadius: 5,
                    },
                    animatedProgressStyle,
                  ]}
                />
              </View>

              {/* Live Status Message */}
              <Text
                size="caption"
                tone="muted"
                style={{
                  textAlign: 'center',
                  lineHeight: 18,
                  marginBottom: 8,
                }}>
                {message ||
                  (state === 'syncing'
                    ? t('sync.syncingDesc', 'সার্ভার থেকে তথ্য সংগ্রহ করা হচ্ছে...')
                    : state === 'success'
                    ? t('sync.completedDesc', 'সিঙ্ক সফলভাবে সম্পন্ন হয়েছে!')
                    : t('sync.failedDesc', 'সিঙ্ক সম্পন্ন করা যায়নি।'))}
              </Text>

              <Text
                size="caption"
                style={{
                  textAlign: 'center',
                  fontSize: 11.5,
                  color: theme.colors.textSubtle,
                  marginTop: 4,
                }}>
                {t(
                  'sync.offlineGuarantee',
                  'একবার সিঙ্ক সম্পন্ন হলে পরবর্তীতে সম্পূর্ণ অফলাইনে অ্যাপটি ব্যবহার করা যাবে।',
                )}
              </Text>

              {/* Action Buttons: Retry if error, or Close if not mandatory initial */}
              {state === 'error' && (
                <View style={{ width: '100%', marginTop: 16, gap: 10 }}>
                  <Pressable
                    disabled={isFirstLaunchChecking}
                    onPress={handleRetry}
                    style={({ pressed }) => [
                      {
                        flexDirection: 'row',
                        alignItems: 'center',
                        justifyContent: 'center',
                        backgroundColor: theme.colors.primary,
                        width: '100%',
                        height: 46,
                        borderRadius: 23,
                        gap: 8,
                        opacity: pressed || isFirstLaunchChecking ? 0.8 : 1,
                      },
                    ]}>
                    {isFirstLaunchChecking ? (
                      <ActivityIndicator size="small" color="#FFFFFF" />
                    ) : (
                      <>
                        <Ionicons name="refresh" size={18} color="#FFFFFF" />
                        <Text weight="bold" style={{ color: '#FFFFFF', fontSize: 15 }}>
                          {t('common.retry', 'আবার চেষ্টা করুন')}
                        </Text>
                      </>
                    )}
                  </Pressable>

                  {!isInitial && (
                    <Pressable
                      onPress={() => {
                        setIsDismissed(true);
                        closeProgressModal();
                      }}
                      style={({ pressed }) => [
                        {
                          paddingVertical: 8,
                          alignItems: 'center',
                          opacity: pressed ? 0.7 : 1,
                        },
                      ]}>
                      <Text tone="muted" size="caption">
                        {t('common.dismiss', 'পরে চেষ্টা করব')}
                      </Text>
                    </Pressable>
                  )}
                </View>
              )}

              {/* Dismiss button when finished in manual mode */}
              {state === 'success' && !isInitial && (
                <Pressable
                  onPress={() => {
                    setIsDismissed(true);
                    closeProgressModal();
                  }}
                  style={({ pressed }) => [
                    {
                      marginTop: 16,
                      paddingVertical: 10,
                      paddingHorizontal: 24,
                      borderRadius: 20,
                      backgroundColor: theme.colors.surfaceMuted,
                      opacity: pressed ? 0.7 : 1,
                    },
                  ]}>
                  <Text weight="semibold" size="caption">
                    {t('common.done', 'ঠিক আছে')}
                  </Text>
                </Pressable>
              )}
            </>
          )}
        </View>
      </View>
    </Modal>
  );
};

export default SyncProgressModal;
