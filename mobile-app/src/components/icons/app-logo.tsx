import React, { useId } from 'react';
import Svg, { Defs, G, LinearGradient, Path, Stop, SvgProps } from 'react-native-svg';

export interface GradientStopConfig {
  offset: string | number;
  stopColor: string;
  stopOpacity?: number;
}

export interface AppLogoGradients {
  grad1?: [string, string] | GradientStopConfig[];
  grad2?: [string, string] | GradientStopConfig[];
  grad3?: [string, string] | GradientStopConfig[];
  grad4?: [string, string] | GradientStopConfig[];
  path2Color?: string;
}

export interface AppLogoProps extends Omit<SvgProps, 'color'> {
  /**
   * Primary icon size in pixels. Default is 40.
   * Maintains original aspect ratio (659.113 : 600).
   */
  size?: number;

  /**
   * Solid color override for the entire icon.
   * If provided, gradients are disabled and all paths are rendered in this color.
   */
  color?: string;

  /**
   * Two-color gradient pair [startColor, endColor] applied to all segments.
   * Example: `gradientColors={['#4ADE80', '#166534']}`
   */
  gradientColors?: [string, string] | { start: string; end: string };

  /**
   * Visual preset themes:
   * - 'original': Original grayscale/black gradient from SVG.
   * - 'brand': Recipeon botanical emerald & forest green gradient.
   * - 'monochrome': Solid monochrome fill (uses `color` or '#000000').
   * - 'white': Solid crisp white fill.
   */
  variant?: 'original' | 'brand' | 'monochrome' | 'white';

  /**
   * Fine-grained gradient overrides for individual paths.
   */
  gradients?: AppLogoGradients;
}

const ORIGINAL_ASPECT_RATIO = 659.113 / 600; // ~1.09852

export const AppLogo: React.FC<AppLogoProps> = ({
  size = 40,
  width,
  height,
  color,
  gradientColors,
  variant = 'original',
  gradients,
  ...svgProps
}) => {
  // Generate unique suffix to avoid SVG defs ID clashes across multiple instances
  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9]/g, '');

  const grad1Id = `recipeon-logo-grad1-${uid}`;
  const grad2Id = `recipeon-logo-grad2-${uid}`;
  const grad3Id = `recipeon-logo-grad3-${uid}`;
  const grad4Id = `recipeon-logo-grad4-${uid}`;

  // Dimensions computation
  const iconWidth = width ?? size;
  const iconHeight =
    height ?? (typeof width === 'number' ? width / ORIGINAL_ASPECT_RATIO : size / ORIGINAL_ASPECT_RATIO);

  // Check if monochrome solid fill is requested
  const isSolid = Boolean(color) || variant === 'white' || variant === 'monochrome';
  const solidColor = color ?? (variant === 'white' ? '#FFFFFF' : '#000000');

  // Compute gradient stops based on props & variants
  const customStart = Array.isArray(gradientColors) ? gradientColors[0] : gradientColors?.start;
  const customEnd = Array.isArray(gradientColors) ? gradientColors[1] : gradientColors?.end;

  const resolveStops = (
    customGrad: [string, string] | GradientStopConfig[] | undefined,
    defaultStops: GradientStopConfig[],
  ): GradientStopConfig[] => {
    if (customGrad) {
      if (Array.isArray(customGrad) && typeof customGrad[0] === 'string') {
        return [
          { offset: '0%', stopColor: customGrad[0] as string },
          { offset: '100%', stopColor: customGrad[1] as string },
        ];
      }
      return customGrad as GradientStopConfig[];
    }
    if (customStart && customEnd) {
      return [
        { offset: '0%', stopColor: customStart },
        { offset: '100%', stopColor: customEnd },
      ];
    }
    return defaultStops;
  };

  // Preset definitions
  const isBrand = variant === 'brand';

  const defaultGrad1: GradientStopConfig[] = isBrand
    ? [
        { offset: '0%', stopColor: '#4ADE80' },
        { offset: '100%', stopColor: '#166534' },
      ]
    : [
        { offset: '0%', stopColor: '#4d4d4d' },
        { offset: '100%', stopColor: '#000000' },
      ];

  const defaultGrad2: GradientStopConfig[] = isBrand
    ? [
        { offset: '0%', stopColor: '#DCFCE7' },
        { offset: '0.82%', stopColor: '#22C55E' },
        { offset: '100%', stopColor: '#14532D' },
      ]
    : [
        { offset: '0%', stopColor: '#ffffff' },
        { offset: '0.82%', stopColor: '#333333' },
        { offset: '100%', stopColor: '#000000' },
      ];

  const defaultGrad3: GradientStopConfig[] = isBrand
    ? [
        { offset: '0%', stopColor: '#34D399' },
        { offset: '100%', stopColor: '#065F46' },
      ]
    : [
        { offset: '0%', stopColor: '#666666' },
        { offset: '100%', stopColor: '#000000' },
      ];

  const defaultGrad4: GradientStopConfig[] = isBrand
    ? [
        { offset: '0%', stopColor: '#86EFAC' },
        { offset: '100%', stopColor: '#15803D' },
      ]
    : [
        { offset: '0%', stopColor: '#808080' },
        { offset: '100%', stopColor: '#000000' },
      ];

  const grad1Stops = resolveStops(gradients?.grad1, defaultGrad1);
  const grad2Stops = resolveStops(gradients?.grad2, defaultGrad2);
  const grad3Stops = resolveStops(gradients?.grad3, defaultGrad3);
  const grad4Stops = resolveStops(gradients?.grad4, defaultGrad4);

  const path2Fill = isSolid
    ? solidColor
    : (gradients?.path2Color ?? (customEnd ? customEnd : isBrand ? '#14532D' : '#000000'));

  const fill1 = isSolid ? solidColor : `url(#${grad1Id})`;
  const fill2 = path2Fill;
  const fill3 = isSolid ? solidColor : `url(#${grad2Id})`;
  const fill4 = isSolid ? solidColor : `url(#${grad3Id})`;
  const fill5 = isSolid ? solidColor : `url(#${grad4Id})`;

  return (
    <Svg
      width={iconWidth}
      height={iconHeight}
      viewBox="0 0 659.113 600"
      fill="none"
      {...svgProps}>
      {!isSolid && (
        <Defs>
          {/* Linear Gradient 1 */}
          <LinearGradient
            id={grad1Id}
            x1="93.734"
            y1="176.286"
            x2="591.602"
            y2="176.286"
            gradientUnits="userSpaceOnUse">
            {grad1Stops.map((stop, i) => (
              <Stop
                key={`g1-${i}`}
                offset={stop.offset}
                stopColor={stop.stopColor}
                stopOpacity={stop.stopOpacity ?? 1}
              />
            ))}
          </LinearGradient>

          {/* Linear Gradient 2 */}
          <LinearGradient
            id={grad2Id}
            x1="122.017"
            y1="467.646"
            x2="659.113"
            y2="467.646"
            gradientUnits="userSpaceOnUse">
            {grad2Stops.map((stop, i) => (
              <Stop
                key={`g2-${i}`}
                offset={stop.offset}
                stopColor={stop.stopColor}
                stopOpacity={stop.stopOpacity ?? 1}
              />
            ))}
          </LinearGradient>

          {/* Linear Gradient 3 */}
          <LinearGradient
            id={grad3Id}
            x1="64.394"
            y1="136.678"
            x2="379.508"
            y2="248.522"
            gradientUnits="userSpaceOnUse">
            {grad3Stops.map((stop, i) => (
              <Stop
                key={`g3-${i}`}
                offset={stop.offset}
                stopColor={stop.stopColor}
                stopOpacity={stop.stopOpacity ?? 1}
              />
            ))}
          </LinearGradient>

          {/* Linear Gradient 4 */}
          <LinearGradient
            id={grad4Id}
            x1="259.215"
            y1="172.861"
            x2="619.846"
            y2="172.861"
            gradientUnits="userSpaceOnUse">
            {grad4Stops.map((stop, i) => (
              <Stop
                key={`g4-${i}`}
                offset={stop.offset}
                stopColor={stop.stopColor}
                stopOpacity={stop.stopOpacity ?? 1}
              />
            ))}
          </LinearGradient>
        </Defs>
      )}

      <G id="Asset_2" data-name="Asset 2">
        <G>
          {/* Path 1 */}
          <Path
            d="M591.602 352.572 L591.602 352.572 L591.602 352.572 C438.9 319.082 216.346 145.9 179.989 0 C179.989 0 144.232 35.757 116.747 84.79 C168.386 156.304 234.897 217.076 310.815 262.111 C400.875 315.481 487.067 347.5 591.602 352.572 L591.602 352.572 C302.674 344.629 161.245 269.111 93.734 137.425 C99.401 118.942 107.61 101.131 116.747 84.79 C144.232 35.757 179.989 0 179.989 0 C216.346 145.9 438.9 319.082 591.602 352.572"
            fill={fill1}
          />

          {/* Path 2 */}
          <Path
            d="M163.31 528.979 C158.132 528.979 152.959 528.679 147.839 528.085 C139.098 527.084 130.424 525.222 122.017 522.752 L122.017 522.752 C47.5 460.912 0 367.646 0 263.31 C0 250.899 0.735 238.624 2.069 226.547 C2.069 226.547 98.4 289.929 299.671 335.293 C326.89 341.496 356.043 347.302 387.13 352.572 C444.053 362.27 501.707 365.993 553.447 365.993 C593.149 365.993 629.366 363.803 659.113 360.443 L659.113 360.443 C629.366 363.803 593.149 365.993 553.447 365.993 C501.707 365.993 444.053 362.27 387.13 352.572 C356.043 347.302 326.89 341.496 299.671 335.293 C299.608 372.051 292.468 408.809 278.592 442.835 C268.517 467.245 254.574 490.93 233.494 506.875 C213.585 521.915 188.406 528.979 163.31 528.979"
            fill={fill2}
          />

          {/* Path 3 */}
          <Path
            d="M336.695 600 C255.11 600 180.323 570.982 122.017 522.752 C130.424 525.222 139.098 527.084 147.839 528.085 C152.959 528.679 158.132 528.979 163.31 528.979 C188.406 528.979 213.585 521.915 233.494 506.875 C254.574 490.93 268.517 467.245 278.592 442.835 C292.468 408.809 299.608 372.051 299.671 335.293 C326.89 341.496 356.043 347.302 387.13 352.572 C444.053 362.27 501.707 365.993 553.447 365.993 C593.149 365.993 629.366 363.803 659.113 360.443 C617.419 499.004 488.866 600 336.695 600"
            fill={fill3}
          />

          {/* Path 4 */}
          <Path
            d="M591.602 352.572 L591.602 352.572 L591.602 352.572 L591.602 352.572 M591.602 352.572 C487.067 347.5 400.875 315.481 310.815 262.111 C234.897 217.076 168.386 156.304 116.747 84.79 C144.232 35.757 179.989 0 179.989 0 C216.346 145.9 438.9 319.082 591.602 352.572"
            fill={fill4}
          />

          {/* Path 5 */}
          <Path
            d="M286.845 68.241 C298.298 86.163 310.38 103.181 323.202 119.798 C335.975 136.458 349.401 152.485 363.242 168.647 C345.784 156.348 331.005 140.645 317.917 123.864 C305.091 106.918 293.599 88.532 286.845 68.241 Z M343.241 95.286 C354.337 110.395 366.418 124.637 378.699 139.272 C362.846 128.539 349.352 114.576 337.889 99.255 C326.571 83.823 317.139 66.858 311.458 48.579 C321.877 64.586 331.996 80.284 343.241 95.286 Z M363.131 75.044 C373.371 89.001 384.481 102.176 395.697 115.843 C380.908 106.067 368.386 93.178 357.779 79.018 C347.317 64.741 338.624 49.014 333.557 32.034 C343.362 46.741 352.746 61.202 363.131 75.044 Z M619.846 340.621 C550.097 319.798 414.079 209.993 395.373 169.116 C395.373 169.116 407.557 148.719 425.363 130.898 C431.416 124.84 431.643 115.084 425.769 108.857 C403.35 85.08 374.439 44.387 359.012 14.654 C354.617 6.188 344.126 2.625 335.622 6.943 C295.852 27.147 259.215 73.999 259.215 73.999 C317.265 181.034 493.14 312.435 619.846 340.621 Z"
            fill={fill5}
          />
        </G>
      </G>
    </Svg>
  );
};

export default AppLogo;
