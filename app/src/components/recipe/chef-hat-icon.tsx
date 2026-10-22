import React from 'react';
import Svg, { Path } from 'react-native-svg';

interface ChefHatIconProps {
  size?: number;
  color?: string;
}

/**
 * Clean SVG Chef Hat icon (guaranteeing NO emoji is used)
 */
export const ChefHatIcon: React.FC<ChefHatIconProps> = ({ size = 22, color = '#FFFFFF' }) => {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      <Path
        d="M6 19H18V21H6V19ZM18.5 17H5.5C4.67 17 4 16.33 4 15.5C4 14.88 4.38 14.34 4.93 14.12C4.36 13.53 4 12.81 4 12C4 10.34 5.34 9 7 9C7.38 9 7.74 9.07 8.07 9.2C8.61 7.33 10.15 6 12 6C13.85 6 15.39 7.33 15.93 9.2C16.26 9.07 16.62 9 17 9C18.66 9 20 10.34 20 12C20 12.81 19.64 13.53 19.07 14.12C19.62 14.34 20 14.88 20 15.5C20 16.33 19.33 17 18.5 17ZM7 11C6.45 11 6 11.45 6 12C6 12.55 6.45 13 7 13C7.28 13 7.53 12.89 7.71 12.71L8.41 12L8.71 12.94C8.9 13.55 9.47 14 10.11 14H13.89C14.53 14 15.1 13.55 15.29 12.94L15.59 12L16.29 12.71C16.47 12.89 16.72 13 17 13C17.55 13 18 12.55 18 12C18 11.45 17.55 11 17 11C16.63 11 16.3 11.2 16.12 11.53L15.32 13H8.68L7.88 11.53C7.7 11.2 7.37 11 7 11ZM12 8C10.9 8 10 8.9 10 10V11H14V10C14 8.9 13.1 8 12 8Z"
        fill={color}
      />
    </Svg>
  );
};
