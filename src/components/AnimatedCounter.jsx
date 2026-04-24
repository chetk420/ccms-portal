import { useEffect, useState } from 'react';

/**
 * AnimatedCounter - Animates a number from 0 to the target value
 * @param {number} value - Target value
 * @param {number} duration - Animation duration in milliseconds
 * @param {number} decimals - Number of decimal places
 */
export default function AnimatedCounter({ value = 0, duration = 2000, decimals = 0 }) {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    let startTime;
    let animationFrameId;

    const animate = (currentTime) => {
      if (!startTime) startTime = currentTime;
      const progress = Math.min((currentTime - startTime) / duration, 1);
      const newValue = Math.floor(progress * value * Math.pow(10, decimals)) / Math.pow(10, decimals);
      setDisplayValue(newValue);

      if (progress < 1) {
        animationFrameId = requestAnimationFrame(animate);
      }
    };

    animationFrameId = requestAnimationFrame(animate);

    return () => cancelAnimationFrame(animationFrameId);
  }, [value, duration, decimals]);

  return (
    <span className="tabular-nums font-semibold">
      {displayValue.toFixed(decimals)}
    </span>
  );
}
