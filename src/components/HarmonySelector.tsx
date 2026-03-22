'use client';

import React from 'react';
import { harmonyRules, type HarmonyType, generateHarmonyColors } from '@/lib/colorHarmony';
import { cn } from '@/lib/utils';
import { Sparkles, Palette, GitBranch, Target, Layers, Circle, GitCommit } from 'lucide-react';

interface HarmonySelectorProps {
  selectedHarmony: HarmonyType;
  onSelect: (harmony: HarmonyType) => void;
  baseColor?: string;
  className?: string;
}

const harmonyIcons: Record<HarmonyType, React.ReactNode> = {
  complementary: <Target className="w-4 h-4" />,
  analogous: <GitBranch className="w-4 h-4" />,
  triadic: <Layers className="w-4 h-4" />,
  splitComplementary: <GitCommit className="w-4 h-4" />,
  tetradic: <Palette className="w-4 h-4" />,
  monochromatic: <Circle className="w-4 h-4" />,
  doubleSplit: <Sparkles className="w-4 h-4" />
};

export function HarmonySelector({
  selectedHarmony,
  onSelect,
  baseColor = '#FF5828',
  className
}: HarmonySelectorProps) {
  // 生成预览颜色
  const getPreviewColors = (harmonyType: HarmonyType): string[] => {
    return generateHarmonyColors(baseColor, harmonyType, 4);
  };

  return (
    <div className={cn("space-y-3", className)}>
      <div className="text-sm font-medium text-muted-foreground">
        选择配色方案
      </div>

      <div className="grid grid-cols-1 gap-2">
        {(Object.keys(harmonyRules) as HarmonyType[]).map((harmonyType) => {
          const rule = harmonyRules[harmonyType];
          const previewColors = getPreviewColors(harmonyType);
          const isSelected = selectedHarmony === harmonyType;

          return (
            <button
              key={harmonyType}
              onClick={() => onSelect(harmonyType)}
              className={cn(
                "flex items-center gap-3 p-3 rounded-xl border-2 transition-all duration-200 text-left",
                isSelected
                  ? "border-primary bg-primary/5 shadow-sm"
                  : "border-border bg-card hover:border-primary/30 hover:bg-muted/50"
              )}
            >
              {/* 配色预览 */}
              <div className="flex-shrink-0 w-12 h-12 rounded-lg overflow-hidden shadow-sm">
                <div
                  className="w-full h-full"
                  style={{
                    background: `linear-gradient(135deg, ${previewColors.join(', ')})`
                  }}
                />
              </div>

              {/* 文字信息 */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <span className={cn(
                    "text-primary",
                    isSelected && "text-primary"
                  )}>
                    {harmonyIcons[harmonyType]}
                  </span>
                  <span className="font-medium text-sm truncate">
                    {rule.name}
                  </span>
                </div>
                <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">
                  {rule.description}
                </p>
              </div>

              {/* 选中指示器 */}
              {isSelected && (
                <div className="flex-shrink-0 w-5 h-5 rounded-full bg-primary flex items-center justify-center">
                  <svg className="w-3 h-3 text-primary-foreground" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                  </svg>
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
