import { cn } from "../utils/helpers";

/**
 * MotionWrapper - Adds motion graphics and animations to wrapped content
 * @param {ReactNode} children - Content to wrap with animations
 * @param {string} animation - Animation type: 'fade-up', 'slide-in-left', 'slide-in-right', 'bounce', 'scale', 'rotate', 'blur'
 * @param {number} delay - Animation delay in milliseconds
 * @param {string} className - Additional CSS classes
 */
export default function MotionWrapper({ 
  children, 
  animation = 'fade-up', 
  delay = 0,
  className = '',
  duration = 600
}) {
  const animationMap = {
    'fade-up': 'animate-fade-up',
    'slide-in-left': 'animate-slide-in-left',
    'slide-in-right': 'animate-slide-in-right',
    'bounce': 'animate-bounce-in',
    'scale': 'animate-scale-up',
    'rotate': 'animate-rotate-in',
    'blur': 'animate-blur-in',
    'float': 'animate-float-up',
    'wave': 'animate-wave',
  };

  const animationClass = animationMap[animation] || 'animate-fade-up';

  return (
    <div 
      className={cn(animationClass, className)}
      style={{
        animationDelay: `${delay}ms`,
        animationDuration: `${duration}ms`,
      }}
    >
      {children}
    </div>
  );
}
