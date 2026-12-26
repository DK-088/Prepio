import { Box } from '@mui/material';

export interface PrepPilotLogoProps {
  /** Size of the square logo badge in pixels */
  size?: number;
  /** Border radius of the rounded-square badge */
  radius?: number;
}

/**
 * Custom Prepio brand mark — Launch Ring (`o` + upward arrow).
 * Inspired by the Prepio wordmark's signature `o` with an upward-right growth arrow,
 * adapting automatically to the active color palette and Light/Dark mode.
 */
export function PrepPilotLogo({ size = 34, radius = 10 }: PrepPilotLogoProps) {
  const iconSize = Math.round(size * 0.68);

  return (
    <Box
      aria-hidden="true"
      sx={{
        width: size,
        height: size,
        borderRadius: `${radius}px`,
        backgroundColor: 'var(--pp-accent-emerald)',
        color: 'var(--pp-accent-emerald-text)',
        display: 'grid',
        placeItems: 'center',
        flexShrink: 0,
      }}
    >
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 24 24"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        {/* Bold open ring ("o") with gap at upper-right for arrow launch */}
        <path
          d="M11.6 5.2A7.2 7.2 0 1 0 17.6 13.8"
          stroke="currentColor"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
        {/* Upward-right growth arrow shooting out of the ring */}
        <path
          d="M9.6 14.4L18.4 5.6"
          stroke="currentColor"
          strokeWidth="2.7"
          strokeLinecap="round"
        />
        <path
          d="M13.6 4.4L20.4 3.6L19.6 10.4L13.6 4.4Z"
          fill="currentColor"
          stroke="currentColor"
          strokeWidth="0.6"
          strokeLinejoin="round"
        />
      </svg>
    </Box>
  );
}

export interface PrepioWordmarkProps {
  /** Width of the wordmark SVG in pixels */
  width?: number;
  /** Whether to show the "Learn • Practice • Excel" tagline */
  showTagline?: boolean;
}

/**
 * Full Prepio wordmark matching the uploaded brand logo,
 * rendered in `currentColor` (use inside a container with `color: 'var(--pp-sidebar-text)'`
 * for crisp white display across all 13 palettes and Light/Dark modes).
 */
export function PrepioWordmark({ width = 152, showTagline = true }: PrepioWordmarkProps) {
  const viewBoxHeight = showTagline ? 72 : 52;
  const height = Math.round((width * viewBoxHeight) / 210);

  return (
    <Box
      component="svg"
      role="img"
      aria-label={showTagline ? 'Prepio — Learn, Practice, Excel' : 'Prepio'}
      width={width}
      height={height}
      viewBox={`0 0 210 ${viewBoxHeight}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      sx={{ display: 'block', flexShrink: 0 }}
    >
      {/* "Prep" + dotless stem of "i" */}
      <text
        x="2"
        y="39"
        fill="currentColor"
        fontFamily="'Plus Jakarta Sans', system-ui, -apple-system, sans-serif"
        fontWeight="800"
        fontSize="44"
        letterSpacing="-1.2"
      >
        Prepı
      </text>

      {/* Crisp signature dot above the "i" */}
      <circle cx="131.5" cy="9.5" r="5.5" fill="currentColor" />

      {/* Open "o" ring with launch gap at top-right */}
      <path
        d="M161 17.5A12.2 12.2 0 1 0 172.8 31.8"
        stroke="currentColor"
        strokeWidth="8.2"
        strokeLinecap="round"
      />

      {/* Upward-right growth arrow shooting out of the "o" */}
      <path
        d="M159.5 29.8L179.5 11.2"
        stroke="currentColor"
        strokeWidth="5.4"
        strokeLinecap="round"
      />
      <path
        d="M170.5 9.2L187 7.5L183.5 23.5L170.5 9.2Z"
        fill="currentColor"
        stroke="currentColor"
        strokeWidth="1"
        strokeLinejoin="round"
      />

      {/* Tagline: Learn • Practice • Excel */}
      {showTagline && (
        <g fill="currentColor" opacity="0.9">
          <text
            x="4"
            y="64"
            fontFamily="'Plus Jakarta Sans', system-ui, -apple-system, sans-serif"
            fontWeight="500"
            fontSize="14.5"
            letterSpacing="0.3"
          >
            Learn
          </text>
          <circle cx="55.5" cy="59.5" r="2.6" />
          <text
            x="66"
            y="64"
            fontFamily="'Plus Jakarta Sans', system-ui, -apple-system, sans-serif"
            fontWeight="500"
            fontSize="14.5"
            letterSpacing="0.3"
          >
            Practice
          </text>
          <circle cx="134.5" cy="59.5" r="2.6" />
          <text
            x="145"
            y="64"
            fontFamily="'Plus Jakarta Sans', system-ui, -apple-system, sans-serif"
            fontWeight="500"
            fontSize="14.5"
            letterSpacing="0.3"
          >
            Excel
          </text>
        </g>
      )}
    </Box>
  );
}
