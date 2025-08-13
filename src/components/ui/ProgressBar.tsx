import { Progress } from "@/components/ui/progress";
import { cn } from "@/lib/utils";

interface ProgressBarProps {
  value: number; // 0-100
  showPercentage?: boolean;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

const sizeConfig = {
  sm: 'h-2',
  md: 'h-3',
  lg: 'h-4'
};

export function ProgressBar({ 
  value, 
  showPercentage = true, 
  className,
  size = 'md'
}: ProgressBarProps) {
  const clampedValue = Math.min(Math.max(value, 0), 100);
  
  return (
    <div className={cn("w-full", className)}>
      <div className="flex items-center justify-between mb-1">
        {showPercentage && (
          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
            {Math.round(clampedValue)}%
          </span>
        )}
      </div>
      <Progress 
        value={clampedValue} 
        className={cn("w-full", sizeConfig[size])}
      />
    </div>
  );
}