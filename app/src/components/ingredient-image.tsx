import { Image, type ImageStyle } from 'expo-image';
import React, { useState } from 'react';
import { StyleProp, View, type ViewStyle } from 'react-native';
import { useUnistyles } from 'react-native-unistyles';

import fallbackIngredient from '@/public/images/fallback/ingredients.png';

export interface IngredientImageProps {
  uri?: string | null;
  alt?: string;
  style?: StyleProp<ImageStyle>;
  containerStyle?: StyleProp<ViewStyle>;
  fallbackIconSize?: number;
}

export const IngredientImage: React.FC<IngredientImageProps> = ({
  uri,
  alt,
  style,
  containerStyle,
}) => {
  const { theme } = useUnistyles();
  const [hasError, setHasError] = useState(false);

  const cleanUri = uri && typeof uri === 'string' ? uri.trim() : '';
  const isInvalidUrl =
    !cleanUri ||
    cleanUri.includes('/OWNER/') ||
    cleanUri.startsWith('image/') ||
    cleanUri.startsWith('/image/');
  const shouldRenderImage = !isInvalidUrl && !hasError;

  if (shouldRenderImage) {
    return (
      <Image
        source={{ uri: cleanUri }}
        style={style}
        contentFit="cover"
        transition={200}
        accessibilityLabel={alt}
        onError={() => setHasError(true)}
      />
    );
  }

  return (
    <View
      style={[
        {
          backgroundColor: theme.colors.surfaceMuted || '#F8FAFC',
          alignItems: 'center',
          justifyContent: 'center',
          overflow: 'hidden',
        },
        style as any,
        containerStyle,
      ]}>
      <Image
        source={fallbackIngredient}
        style={{ width: '100%', height: '100%' }}
        contentFit="cover"
        accessibilityLabel={alt || 'Ingredient placeholder'}
      />
    </View>
  );
};
