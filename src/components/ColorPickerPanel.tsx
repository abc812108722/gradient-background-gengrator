'use client';

import React, { useState, useEffect, useCallback } from 'react';
import { ColorWheel, type ColorItem } from './ColorWheel';
import { type HarmonyType, getRecommendedHarmony, generateGradientPreview } from '@/lib/colorHarmony';
import { cn } from '@/lib/utils';
import { Lightbulb, Wand2 } from 'lucide-react';

interface ColorPickerPanelProps {
  colors: string[];
  onColorsChange: (colors: string[]) => void;
  className?: string;
}

export function ColorPickerPanel({ colors, onColorsChange, className }: ColorPickerPanelProps) {
  // 将外部颜色数组转换为内部 ColorItem 数组
  const [colorItems, setColorItems] = useState<ColorItem[]>(
    colors.map(color => ({ color, mode: 'free' }))
  );

  // 当外部颜色变化时同步
  useEffect(() => {
    setColorItems(prev => {
      // 保留现有的 mode 和 harmonyType 设置
      const newItems = colors.map((color, index) => ({
        color,
        mode: prev[index]?.mode || 'free',
        harmonyType: prev[index]?.harmonyType
      }));
      return newItems;
    });
  }, [colors]);

  // 当内部颜色变化时通知外部
  const handleColorItemsChange = useCallback((newItems: ColorItem[]) => {
    setColorItems(newItems);
    onColorsChange(newItems.map(item => item.color));
  }, [onColorsChange]);

  // 获取智能推荐
  const getRecommendations = useCallback(() => {
    if (colorItems.length === 0) return [];
    return getRecommendedHarmony(colorItems[0].color);
  }, [colorItems]);

  const recommendations = getRecommendations();

  // 应用推荐方案到所有推荐模式的颜色
  const applyRecommendationToAll = useCallback((harmonyType: HarmonyType) => {
    if (colorItems.length === 0) return;
    
    const baseColor = colorItems[0].color;
    const harmonyColors = generateHarmonyColorsFunc(baseColor, harmonyType, 4);
    
    const newItems = colorItems.map((item, index) => ({
      ...item,
      color: item.mode === 'recommend' ? harmonyColors[index % harmonyColors.length] : item.color,
      harmonyType: item.mode === 'recommend' ? harmonyType : item.harmonyType
    }));
    
    handleColorItemsChange(newItems);
  }, [colorItems, handleColorItemsChange]);

  return (
    <div className={cn("space-y-6", className)}>
      {/* 色轮组件 */}
      <div className="bg-card rounded-2xl border border-border p-6">
        <ColorWheel
          colors={colorItems}
          onColorsChange={handleColorItemsChange}
        />
      </div>

      {/* 智能推荐提示 */}
      {colorItems.length > 0 && recommendations.length > 0 && (
        <div className="bg-primary/5 rounded-2xl border border-primary/20 p-4">
          <div className="flex items-start gap-3">
            <div className="p-2 bg-primary/10 rounded-lg">
              <Lightbulb className="w-5 h-5 text-primary" />
            </div>
            <div className="flex-1">
              <h4 className="font-medium text-sm">智能配色建议</h4>
              <p className="text-xs text-muted-foreground mt-1">
                基于第一个颜色，推荐以下配色方案（将应用到所有推荐模式的颜色）：
              </p>
              <div className="flex flex-wrap gap-2 mt-3">
                {recommendations.slice(0, 3).map((harmony) => (
                  <button
                    key={harmony}
                    onClick={() => applyRecommendationToAll(harmony)}
                    className="px-3 py-1.5 bg-background border border-border rounded-lg text-xs font-medium hover:border-primary/50 hover:bg-primary/5 transition-colors"
                    type="button"
                  >
                    <Wand2 className="w-3 h-3 inline mr-1" />
                    应用{harmony === 'complementary' ? '互补色' :
                         harmony === 'analogous' ? '类似色' :
                         harmony === 'triadic' ? '三角色' :
                         harmony === 'splitComplementary' ? '分裂互补' :
                         harmony === 'tetradic' ? '四角色' :
                         harmony === 'monochromatic' ? '单色' : '双分裂'}方案
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 颜色预览 */}
      {colorItems.length > 0 && (
        <div className="bg-card rounded-2xl border border-border p-6">
          <div className="text-sm font-medium text-muted-foreground mb-3">
            渐变预览
          </div>
          <div
            className="w-full h-20 rounded-xl shadow-inner"
            style={{ background: generateGradientPreview(colorItems.map(item => item.color)) }}
          />
        </div>
      )}
    </div>
  );
}

// 辅助函数
function generateHarmonyColorsFunc(baseColor: string, harmonyType: HarmonyType, count: number): string[] {
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { generateHarmonyColors: gen } = require('@/lib/colorHarmony');
  return gen(baseColor, harmonyType, count);
}
