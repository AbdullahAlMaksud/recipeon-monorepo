import { View } from 'react-native';
import { Image } from 'expo-image';
import { useTranslation } from 'react-i18next';
import { StyleSheet } from 'react-native-unistyles';

import sproutIcon from '@/public/images/sprout.png';
import heroVeggies from '@/public/images/hero-veggies.png';
import { Text } from '@/components/text';

export function HomeHero() {
  const { t } = useTranslation();

  return (
    <View style={styles.heroCard}>
      <View style={styles.textContent}>
        <Text weight="bold" style={styles.title}>
          {t('home.heroTitle')}
        </Text>
        <View style={styles.subtitleRow}>
          <Text style={styles.subtitle}>
            {t('home.heroSubtitle')}
          </Text>
          <Image
            source={sproutIcon}
            style={styles.sproutIcon}
            contentFit="contain"
          />
        </View>
      </View>
      <Image
        source={heroVeggies}
        style={styles.heroImage}
        contentFit="cover"
        contentPosition="right center"
        transition={200}
      />
    </View>
  );
}

const styles = StyleSheet.create((theme) => ({
  heroCard: {
    position: 'relative',
    backgroundColor: theme.colors.heroBackground,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: theme.colors.heroBorder,
    overflow: 'hidden',
    minHeight: 156,
    justifyContent: 'center',
    shadowColor: theme.colors.shadow,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 2,
  },
  textContent: {
    width: '54%',
    paddingVertical: 18,
    paddingLeft: 18,
    paddingRight: 4,
    justifyContent: 'center',
    gap: 10,
    zIndex: 2,
  },
  title: {
    fontSize: 18.5,
    lineHeight: 23,
    fontFamily: theme.fonts.bold,
    color: theme.colors.heroTitle,
    letterSpacing: -0.2,
  },
  subtitleRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    flexWrap: 'wrap',
    gap: 6,
  },
  subtitle: {
    fontSize: 12.5,
    lineHeight: 17,
    fontFamily: theme.fonts.medium,
    color: theme.colors.heroSubtitle,
  },
  sproutIcon: {
    width: 16,
    height: 16,
    marginBottom: 1,
  },
  heroImage: {
    position: 'absolute',
    right: -2,
    top: -2,
    bottom: -2,
    height: '104%',
    aspectRatio: 911 / 896,
  },
}));
