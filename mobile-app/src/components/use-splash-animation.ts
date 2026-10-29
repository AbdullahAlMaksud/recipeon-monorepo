import { useCallback, useEffect, useState } from 'react';
import { Animated, Easing } from 'react-native';

const easeInOut = Easing.inOut(Easing.quad);
const easeOut = Easing.out(Easing.cubic);

export function useSplashAnimation(isReady: boolean, isDark: boolean, onFinish?: () => void) {
  const [isExiting, setIsExiting] = useState(false);

  // Animated values initialized via useState for React 19 compliance
  const [containerOpacity] = useState(() => new Animated.Value(1));
  const [containerScale] = useState(() => new Animated.Value(1));

  const [potScale] = useState(() => new Animated.Value(0.85));
  const [potOpacity] = useState(() => new Animated.Value(0));
  const [potFloat] = useState(() => new Animated.Value(0));
  const [shadowScale] = useState(() => new Animated.Value(1));

  const [glowScale] = useState(() => new Animated.Value(0.9));
  const [glowOpacity] = useState(() => new Animated.Value(0.35));

  const [textOpacity] = useState(() => new Animated.Value(0));
  const [textTranslateY] = useState(() => new Animated.Value(18));

  const [badgeOpacity] = useState(() => new Animated.Value(0));
  const [pulseDot] = useState(() => new Animated.Value(0.4));

  const [steam1Y] = useState(() => new Animated.Value(0));
  const [steam1Op] = useState(() => new Animated.Value(0));
  const [steam2Y] = useState(() => new Animated.Value(0));
  const [steam2Op] = useState(() => new Animated.Value(0));

  useEffect(() => {
    // 1. Entrance animation
    Animated.parallel([
      Animated.timing(potOpacity, { toValue: 1, duration: 450, easing: easeOut, useNativeDriver: true }),
      Animated.spring(potScale, { toValue: 1, friction: 6, tension: 40, useNativeDriver: true }),
      Animated.timing(textOpacity, { toValue: 1, duration: 600, delay: 200, easing: easeOut, useNativeDriver: true }),
      Animated.timing(textTranslateY, { toValue: 0, duration: 600, delay: 200, easing: easeOut, useNativeDriver: true }),
      Animated.timing(badgeOpacity, { toValue: 1, duration: 500, delay: 450, easing: easeOut, useNativeDriver: true }),
    ]).start();

    // 2. Simmer loop
    const simmerLoop = Animated.loop(
      Animated.sequence([
        Animated.parallel([
          Animated.timing(potFloat, { toValue: -7, duration: 1100, easing: easeInOut, useNativeDriver: true }),
          Animated.timing(shadowScale, { toValue: 0.88, duration: 1100, easing: easeInOut, useNativeDriver: true }),
        ]),
        Animated.parallel([
          Animated.timing(potFloat, { toValue: 0, duration: 1100, easing: easeInOut, useNativeDriver: true }),
          Animated.timing(shadowScale, { toValue: 1, duration: 1100, easing: easeInOut, useNativeDriver: true }),
        ]),
      ]),
    );
    simmerLoop.start();

    // 3. Glow loop
    const glowLoop = Animated.loop(
      Animated.sequence([
        Animated.parallel([
          Animated.timing(glowScale, { toValue: 1.15, duration: 1300, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
          Animated.timing(glowOpacity, { toValue: isDark ? 0.6 : 0.7, duration: 1300, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        ]),
        Animated.parallel([
          Animated.timing(glowScale, { toValue: 0.95, duration: 1300, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
          Animated.timing(glowOpacity, { toValue: isDark ? 0.25 : 0.35, duration: 1300, easing: Easing.inOut(Easing.sin), useNativeDriver: true }),
        ]),
      ]),
    );
    glowLoop.start();

    // 4. Dot pulse
    const dotLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulseDot, { toValue: 1, duration: 700, useNativeDriver: true }),
        Animated.timing(pulseDot, { toValue: 0.3, duration: 700, useNativeDriver: true }),
      ]),
    );
    dotLoop.start();

    // 5. Steam wisps
    const steam1Loop = Animated.loop(
      Animated.sequence([
        Animated.parallel([
          Animated.timing(steam1Y, { toValue: -28, duration: 1600, easing: Easing.out(Easing.quad), useNativeDriver: true }),
          Animated.sequence([
            Animated.timing(steam1Op, { toValue: 0.7, duration: 500, useNativeDriver: true }),
            Animated.timing(steam1Op, { toValue: 0, duration: 1100, useNativeDriver: true }),
          ]),
        ]),
        Animated.timing(steam1Y, { toValue: 0, duration: 0, useNativeDriver: true }),
      ]),
    );
    steam1Loop.start();

    let steam2Loop: Animated.CompositeAnimation | null = null;
    const steam2Timer = setTimeout(() => {
      steam2Loop = Animated.loop(
        Animated.sequence([
          Animated.parallel([
            Animated.timing(steam2Y, { toValue: -34, duration: 1800, easing: Easing.out(Easing.quad), useNativeDriver: true }),
            Animated.sequence([
              Animated.timing(steam2Op, { toValue: 0.55, duration: 600, useNativeDriver: true }),
              Animated.timing(steam2Op, { toValue: 0, duration: 1200, useNativeDriver: true }),
            ]),
          ]),
          Animated.timing(steam2Y, { toValue: 0, duration: 0, useNativeDriver: true }),
        ]),
      );
      steam2Loop.start();
    }, 700);

    return () => {
      simmerLoop.stop();
      glowLoop.stop();
      dotLoop.stop();
      steam1Loop.stop();
      if (steam2Loop) steam2Loop.stop();
      clearTimeout(steam2Timer);
    };
  }, [
    isDark,
    badgeOpacity,
    glowOpacity,
    glowScale,
    potFloat,
    potOpacity,
    potScale,
    pulseDot,
    shadowScale,
    steam1Op,
    steam1Y,
    steam2Op,
    steam2Y,
    textOpacity,
    textTranslateY,
  ]);

  const dismissSplash = useCallback(() => {
    setIsExiting((prev) => {
      if (prev) return true;

      Animated.parallel([
        Animated.timing(containerOpacity, {
          toValue: 0,
          duration: 420,
          easing: easeInOut,
          useNativeDriver: true,
        }),
        Animated.timing(containerScale, {
          toValue: 1.05,
          duration: 420,
          easing: easeOut,
          useNativeDriver: true,
        }),
      ]).start(() => {
        onFinish?.();
      });

      return true;
    });
  }, [containerOpacity, containerScale, onFinish]);

  useEffect(() => {
    if (!isReady) return;

    const timer = setTimeout(() => {
      dismissSplash();
    }, 1400);

    return () => clearTimeout(timer);
  }, [isReady, dismissSplash]);

  return {
    isExiting,
    dismissSplash,
    containerOpacity,
    containerScale,
    potScale,
    potOpacity,
    potFloat,
    shadowScale,
    glowScale,
    glowOpacity,
    textOpacity,
    textTranslateY,
    badgeOpacity,
    pulseDot,
    steam1Y,
    steam1Op,
    steam2Y,
    steam2Op,
  };
}
