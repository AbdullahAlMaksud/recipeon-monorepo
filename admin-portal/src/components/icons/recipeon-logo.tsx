import * as React from "react"

export interface RecipeonLogoProps extends React.SVGProps<SVGSVGElement> {
  size?: number | string
  variant?: "current" | "original" | "inverted"
}

export function RecipeonLogo({
  size,
  width,
  height,
  className,
  variant = "current",
  ...props
}: RecipeonLogoProps) {
  const reactId = React.useId()
  const safeId = reactId.replace(/:/g, "_")
  const grad1Id = `recipeon-grad-1-${safeId}`
  const grad2Id = `recipeon-grad-2-${safeId}`
  const grad3Id = `recipeon-grad-3-${safeId}`
  const grad4Id = `recipeon-grad-4-${safeId}`

  const finalWidth = size ?? width ?? 24
  const finalHeight = size ?? height ?? 24

  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 659.113 600"
      width={finalWidth}
      height={finalHeight}
      className={className}
      fill="none"
      aria-label="Recipeon Logo"
      {...props}
    >
      <defs>
        {variant === "current" && (
          <>
            <linearGradient
              id={grad1Id}
              x1="93.734"
              y1="176.286"
              x2="591.602"
              y2="176.286"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0" stopColor="currentColor" stopOpacity="0.45" />
              <stop offset="1" stopColor="currentColor" stopOpacity="1" />
            </linearGradient>

            <linearGradient
              id={grad2Id}
              x1="122.017"
              y1="467.646"
              x2="659.113"
              y2="467.646"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0" stopColor="currentColor" stopOpacity="0.1" />
              <stop offset="0.0082" stopColor="currentColor" stopOpacity="0.65" />
              <stop offset="1" stopColor="currentColor" stopOpacity="1" />
            </linearGradient>

            <linearGradient
              id={grad3Id}
              x1="64.394"
              y1="136.678"
              x2="379.508"
              y2="248.522"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0" stopColor="currentColor" stopOpacity="0.55" />
              <stop offset="1" stopColor="currentColor" stopOpacity="1" />
            </linearGradient>

            <linearGradient
              id={grad4Id}
              x1="259.215"
              y1="172.861"
              x2="619.846"
              y2="172.861"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0" stopColor="currentColor" stopOpacity="0.65" />
              <stop offset="1" stopColor="currentColor" stopOpacity="1" />
            </linearGradient>
          </>
        )}

        {variant === "original" && (
          <>
            <linearGradient
              id={grad1Id}
              x1="93.734"
              y1="176.286"
              x2="591.602"
              y2="176.286"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0" stopColor="#4d4d4d" />
              <stop offset="1" stopColor="#000000" />
            </linearGradient>

            <linearGradient
              id={grad2Id}
              x1="122.017"
              y1="467.646"
              x2="659.113"
              y2="467.646"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0" stopColor="#ffffff" />
              <stop offset="0.0082" stopColor="#333333" />
              <stop offset="1" stopColor="#000000" />
            </linearGradient>

            <linearGradient
              id={grad3Id}
              x1="64.394"
              y1="136.678"
              x2="379.508"
              y2="248.522"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0" stopColor="#666666" />
              <stop offset="1" stopColor="#000000" />
            </linearGradient>

            <linearGradient
              id={grad4Id}
              x1="259.215"
              y1="172.861"
              x2="619.846"
              y2="172.861"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0" stopColor="#808080" />
              <stop offset="1" stopColor="#000000" />
            </linearGradient>
          </>
        )}

        {variant === "inverted" && (
          <>
            <linearGradient
              id={grad1Id}
              x1="93.734"
              y1="176.286"
              x2="591.602"
              y2="176.286"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0" stopColor="#b2b2b2" />
              <stop offset="1" stopColor="#ffffff" />
            </linearGradient>

            <linearGradient
              id={grad2Id}
              x1="122.017"
              y1="467.646"
              x2="659.113"
              y2="467.646"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0" stopColor="#000000" />
              <stop offset="0.0082" stopColor="#cccccc" />
              <stop offset="1" stopColor="#ffffff" />
            </linearGradient>

            <linearGradient
              id={grad3Id}
              x1="64.394"
              y1="136.678"
              x2="379.508"
              y2="248.522"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0" stopColor="#999999" />
              <stop offset="1" stopColor="#ffffff" />
            </linearGradient>

            <linearGradient
              id={grad4Id}
              x1="259.215"
              y1="172.861"
              x2="619.846"
              y2="172.861"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0" stopColor="#808080" />
              <stop offset="1" stopColor="#ffffff" />
            </linearGradient>
          </>
        )}
      </defs>

      <g id="recipeon-logo-mark">
        <g>
          {/* Top curve */}
          <path
            d="M591.602 352.572 L591.602 352.572 L591.602 352.572 C438.9 319.082 216.346 145.9 179.989 0 C179.989 0 144.232 35.757 116.747 84.79 C168.386 156.304 234.897 217.076 310.815 262.111 C400.875 315.481 487.067 347.5 591.602 352.572 L591.602 352.572 C302.674 344.629 161.245 269.111 93.734 137.425 C99.401 118.942 107.61 101.131 116.747 84.79 C144.232 35.757 179.989 0 179.989 0 C216.346 145.9 438.9 319.082 591.602 352.572"
            fill={`url(#${grad1Id})`}
          />
          {/* Main bowl bottom */}
          <path
            d="M163.31 528.979 C158.132 528.979 152.959 528.679 147.839 528.085 C139.098 527.084 130.424 525.222 122.017 522.752 L122.017 522.752 C47.5 460.912 0 367.646 0 263.31 C0 250.899 0.735 238.624 2.069 226.547 C2.069 226.547 98.4 289.929 299.671 335.293 C326.89 341.496 356.043 347.302 387.13 352.572 C444.053 362.27 501.707 365.993 553.447 365.993 C593.149 365.993 629.366 363.803 659.113 360.443 L659.113 360.443 C629.366 363.803 593.149 365.993 553.447 365.993 C501.707 365.993 444.053 362.27 387.13 352.572 C356.043 347.302 326.89 341.496 299.671 335.293 C299.608 372.051 292.468 408.809 278.592 442.835 C268.517 467.245 254.574 490.93 233.494 506.875 C213.585 521.915 188.406 528.979 163.31 528.979"
            fill={variant === "current" ? "currentColor" : variant === "inverted" ? "#ffffff" : "#000000"}
          />
          {/* Bowl inner curvature */}
          <path
            d="M336.695 600 C255.11 600 180.323 570.982 122.017 522.752 C130.424 525.222 139.098 527.084 147.839 528.085 C152.959 528.679 158.132 528.979 163.31 528.979 C188.406 528.979 213.585 521.915 233.494 506.875 C254.574 490.93 268.517 467.245 278.592 442.835 C292.468 408.809 299.608 372.051 299.671 335.293 C326.89 341.496 356.043 347.302 387.13 352.572 C444.053 362.27 501.707 365.993 553.447 365.993 C593.149 365.993 629.366 363.803 659.113 360.443 C617.419 499.004 488.866 600 336.695 600"
            fill={`url(#${grad2Id})`}
          />
          {/* Steam swoosh */}
          <path
            d="M591.602 352.572 L591.602 352.572 L591.602 352.572 L591.602 352.572 M591.602 352.572 C487.067 347.5 400.875 315.481 310.815 262.111 C234.897 217.076 168.386 156.304 116.747 84.79 C144.232 35.757 179.989 0 179.989 0 C216.346 145.9 438.9 319.082 591.602 352.572"
            fill={`url(#${grad3Id})`}
          />
          {/* Spatula details and accent */}
          <path
            d="M286.845 68.241 C298.298 86.163 310.38 103.181 323.202 119.798 C335.975 136.458 349.401 152.485 363.242 168.647 C345.784 156.348 331.005 140.645 317.917 123.864 C305.091 106.918 293.599 88.532 286.845 68.241 Z M343.241 95.286 C354.337 110.395 366.418 124.637 378.699 139.272 C362.846 128.539 349.352 114.576 337.889 99.255 C326.571 83.823 317.139 66.858 311.458 48.579 C321.877 64.586 331.996 80.284 343.241 95.286 Z M363.131 75.044 C373.371 89.001 384.481 102.176 395.697 115.843 C380.908 106.067 368.386 93.178 357.779 79.018 C347.317 64.741 338.624 49.014 333.557 32.034 C343.362 46.741 352.746 61.202 363.131 75.044 Z M619.846 340.621 C550.097 319.798 414.079 209.993 395.373 169.116 C395.373 169.116 407.557 148.719 425.363 130.898 C431.416 124.84 431.643 115.084 425.769 108.857 C403.35 85.08 374.439 44.387 359.012 14.654 C354.617 6.188 344.126 2.625 335.622 6.943 C295.852 27.147 259.215 73.999 259.215 73.999 C317.265 181.034 493.14 312.435 619.846 340.621 Z"
            fill={`url(#${grad4Id})`}
          />
        </g>
      </g>
    </svg>
  )
}

export const RecipronLogo = RecipeonLogo
export const RecipeonIcon = RecipeonLogo
export default RecipeonLogo
