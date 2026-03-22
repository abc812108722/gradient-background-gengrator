'use client';

import React, { useRef, useEffect, useState, useCallback } from 'react';
import {
  getColorFromWheelPosition,
  getColorPositionOnWheel,
  generateHarmonyColors,
  harmonyRules,
  type HarmonyType,
  hexToHsl
} from '@/lib/colorHarmony';
import { cn } from '@/lib/utils';
import { Palette, Sparkles, Move } from 'lucide-react';

type SelectionMode = 'free' | 'recommend';

export interface ColorItem {
  color: string;
  mode: SelectionMode;
  harmonyType?: HarmonyType;
}

interface ColorWheelProps {
  colors: ColorItem[];
  onColorsChange: (colors: ColorItem[]) => void;
  className?: string;
}

const WHEEL_SIZE = 280;
const CENTER = WHEEL_SIZE / 2;
const RADIUS = WHEEL_SIZE / 2 - 10;

export function ColorWheel({
  colors,
  onColorsChange,
  className
}: ColorWheelProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeColorIndex, setActiveColorIndex] = useState<number | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

  // 绘制色轮
  const drawWheel = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, WHEEL_SIZE, WHEEL_SIZE);

    // 绘制色轮背景
    for (let angle = 0; angle < 360; angle++) {
      const startAngle = (angle - 90) * (Math.PI / 180);
      const endAngle = (angle - 89) * (Math.PI / 180);

      const gradient = ctx.createRadialGradient(
        CENTER, CENTER, 0,
        CENTER, CENTER, RADIUS
      );

      const hue = angle;
      gradient.addColorStop(0, '#ffffff');
      gradient.addColorStop(0.5, `hsl(${hue}, 100%, 50%)`);
      gradient.addColorStop(1, `hsl(${hue}, 100%, 25%)`);

      ctx.beginPath();
      ctx.moveTo(CENTER, CENTER);
      ctx.arc(CENTER, CENTER, RADIUS, startAngle, endAngle);
      ctx.closePath();
      ctx.fillStyle = gradient;
      ctx.fill();
    }

    // 绘制白色中心
    ctx.beginPath();
    ctx.arc(CENTER, CENTER, 8, 0, Math.PI * 2);
    ctx.fillStyle = '#ffffff';
    ctx.fill();
    ctx.strokeStyle = '#e5e5e5';
    ctx.lineWidth = 2;
    ctx.stroke();
  }, []);

  useEffect(() => {
    drawWheel();
  }, [drawWheel]);

  // 获取颜色在色轮上的位置
  const getPositionFromColor = useCallback((color: string) => {
    return getColorPositionOnWheel(color, RADIUS * 0.85, CENTER, CENTER);
  }, []);

  // 处理颜色选择/拖动
  const handleInteraction = useCallback((clientX: number, clientY: number) => {
    const container = containerRef.current;
    if (!container) return;

    const rect = container.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    const color = getColorFromWheelPosition(x, y, CENTER, CENTER, RADIUS);

    if (color && draggedIndex !== null) {
      const newColors = [...colors];
      const currentItem = newColors[draggedIndex];

      if (currentItem.mode === 'free') {
        // 自由选择模式：直接更新颜色
        newColors[draggedIndex] = { ...currentItem, color };
        onColorsChange(newColors);
      } else if (currentItem.mode === 'recommend' && currentItem.harmonyType) {
        // 推荐模式：基于新颜色生成和谐配色
        const harmonyColors = generateHarmonyColors(color, currentItem.harmonyType, 4);
        // 只更新当前索引对应的颜色
        newColors[draggedIndex] = { ...currentItem, color: harmonyColors[draggedIndex % harmonyColors.length] };
        onColorsChange(newColors);
      }
    }
  }, [colors, draggedIndex, onColorsChange]);

  // 鼠标事件处理
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    const container = containerRef.current;
    if (!container) return;

    const rect = container.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    // 检查是否点击了某个颜色点
    let clickedIndex: number | null = null;
    colors.forEach((item, index) => {
      const pos = getPositionFromColor(item.color);
      const distance = Math.sqrt((x - pos.x) ** 2 + (y - pos.y) ** 2);
      if (distance < 15) {
        clickedIndex = index;
      }
    });

    if (clickedIndex !== null) {
      setIsDragging(true);
      setDraggedIndex(clickedIndex);
      setActiveColorIndex(clickedIndex);
      e.preventDefault();
    } else {
      // 点击空白处添加新颜色
      const color = getColorFromWheelPosition(x, y, CENTER, CENTER, RADIUS);
      if (color && colors.length < 4) {
        onColorsChange([...colors, { color, mode: 'free' }]);
        setActiveColorIndex(colors.length);
      }
    }
  }, [colors, getPositionFromColor, onColorsChange]);

  const handleMouseMove = useCallback((e: React.MouseEvent) => {
    if (isDragging && draggedIndex !== null) {
      handleInteraction(e.clientX, e.clientY);
    }
  }, [isDragging, draggedIndex, handleInteraction]);

  const handleMouseUp = useCallback(() => {
    setIsDragging(false);
    setDraggedIndex(null);
  }, []);

  const handleMouseLeave = useCallback(() => {
    setIsDragging(false);
    setDraggedIndex(null);
  }, []);

  // 全局鼠标事件（确保拖动时也能捕获）
  useEffect(() => {
    const handleGlobalMouseMove = (e: MouseEvent) => {
      if (isDragging && draggedIndex !== null) {
        handleInteraction(e.clientX, e.clientY);
      }
    };

    const handleGlobalMouseUp = () => {
      setIsDragging(false);
      setDraggedIndex(null);
    };

    if (isDragging) {
      document.addEventListener('mousemove', handleGlobalMouseMove);
      document.addEventListener('mouseup', handleGlobalMouseUp);
    }

    return () => {
      document.removeEventListener('mousemove', handleGlobalMouseMove);
      document.removeEventListener('mouseup', handleGlobalMouseUp);
    };
  }, [isDragging, draggedIndex, handleInteraction]);

  // 切换颜色模式
  const toggleColorMode = useCallback((index: number) => {
    const newColors = [...colors];
    const currentItem = newColors[index];
    const newMode = currentItem.mode === 'free' ? 'recommend' : 'free';
    
    newColors[index] = {
      ...currentItem,
      mode: newMode,
      harmonyType: newMode === 'recommend' ? 'complementary' : undefined
    };
    
    onColorsChange(newColors);
  }, [colors, onColorsChange]);

  // 更改推荐模式
  const changeHarmonyType = useCallback((index: number, harmonyType: HarmonyType) => {
    const newColors = [...colors];
    const currentItem = newColors[index];
    
    // 基于当前颜色生成新的和谐配色
    const harmonyColors = generateHarmonyColors(currentItem.color, harmonyType, 4);
    
    newColors[index] = {
      ...currentItem,
      mode: 'recommend',
      harmonyType,
      color: harmonyColors[index % harmonyColors.length]
    };
    
    onColorsChange(newColors);
  }, [colors, onColorsChange]);

  // 移除颜色
  const removeColor = useCallback((index: number) => {
    const newColors = colors.filter((_, i) => i !== index);
    onColorsChange(newColors);
    if (activeColorIndex === index) {
      setActiveColorIndex(null);
    }
  }, [colors, activeColorIndex, onColorsChange]);

  // 获取推荐颜色的详细信息
  const getRecommendedColorInfo = useCallback((item: ColorItem, index: number) => {
    if (item.mode !== 'recommend' || !item.harmonyType) return null;
    
    const harmonyColors = generateHarmonyColors(item.color, item.harmonyType, 4);
    const recommendedColor = harmonyColors[index % harmonyColors.length];
    
    return {
      baseColor: item.color,
      recommendedColor,
      harmonyType: item.harmonyType
    };
  }, []);

  return (
    <div className={cn("flex flex-col items-center gap-4", className)}>
      {/* 色轮画布 */}
      <div ref={containerRef} className="relative">
        <canvas
          ref={canvasRef}
          width={WHEEL_SIZE}
          height={WHEEL_SIZE}
          className={cn(
            "rounded-full shadow-lg",
            isDragging ? "cursor-grabbing" : "cursor-crosshair"
          )}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUp}
          onMouseLeave={handleMouseLeave}
        />

        {/* 颜色标记点 */}
        {colors.map((item, index) => {
          const pos = getPositionFromColor(item.color);
          const hsl = hexToHsl(item.color);
          const isActive = activeColorIndex === index;
          const isRecommend = item.mode === 'recommend';

          return (
            <div
              key={`color-dot-${index}`}
              className={cn(
                "absolute rounded-full border-2 shadow-md transition-all duration-200",
                isActive ? "z-20 scale-125" : "z-10",
                isDragging && draggedIndex === index ? "cursor-grabbing" : "cursor-grab",
                isRecommend ? "border-yellow-400" : "border-white"
              )}
              style={{
                backgroundColor: item.color,
                left: pos.x - 10,
                top: pos.y - 10,
                width: 20,
                height: 20,
                boxShadow: isActive ? `0 0 0 4px ${item.color}40` : `0 0 0 2px ${item.color}40`
              }}
              onMouseDown={(e) => {
                e.stopPropagation();
                setIsDragging(true);
                setDraggedIndex(index);
                setActiveColorIndex(index);
              }}
              title={`颜色 ${index + 1}: ${item.color} (H:${hsl.h}° S:${hsl.s}%) - ${isRecommend ? '推荐模式' : '自由选择'}`}
            >
              {isRecommend && (
                <div className="absolute -top-1 -right-1 w-3 h-3 bg-yellow-400 rounded-full flex items-center justify-center">
                  <Sparkles className="w-2 h-2 text-white" />
                </div>
              )}
            </div>
          );
        })}

        {/* 中心指示器 */}
        <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full border-2 border-gray-300 pointer-events-none" />
      </div>

      {/* 颜色列表 */}
      <div className="w-full space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-muted-foreground">
            颜色列表 ({colors.length}/4)
          </span>
          <span className="text-xs text-muted-foreground">
            点击色轮添加，拖动圆点调整
          </span>
        </div>

        <div className="space-y-2">
          {colors.length === 0 ? (
            <div className="text-sm text-muted-foreground italic text-center py-4">
              点击色轮添加颜色...
            </div>
          ) : (
            colors.map((item, index) => {
              const hsl = hexToHsl(item.color);
              const isActive = activeColorIndex === index;
              const recommendInfo = getRecommendedColorInfo(item, index);

              return (
                <div
                  key={`color-item-${index}`}
                  className={cn(
                    "group flex items-center gap-3 p-3 rounded-xl border-2 transition-all",
                    isActive
                      ? "border-primary bg-primary/5"
                      : "border-border bg-card hover:border-primary/30"
                  )}
                  onClick={() => setActiveColorIndex(index)}
                >
                  {/* 颜色指示器 */}
                  <div
                    className="w-10 h-10 rounded-full border-2 border-white shadow-md flex-shrink-0"
                    style={{ backgroundColor: item.color }}
                  />

                  {/* 颜色信息 */}
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-sm font-medium">{item.color}</span>
                      <span className="text-xs text-muted-foreground">
                        H:{hsl.h}° S:{hsl.s}%
                      </span>
                    </div>
                    <div className="text-xs text-muted-foreground mt-0.5">
                      {item.mode === 'free' ? (
                        '自由选择'
                      ) : (
                        <span>
                          推荐: {harmonyRules[item.harmonyType || 'complementary'].name}
                          {recommendInfo && recommendInfo.recommendedColor !== item.color && (
                            <span className="ml-1 text-yellow-600">
                              (基于 {recommendInfo.baseColor} 推荐)
                            </span>
                          )}
                        </span>
                      )}
                    </div>
                    {/* 显示推荐的具体颜色 */}
                    {item.mode === 'recommend' && recommendInfo && (
                      <div className="flex items-center gap-2 mt-1.5">
                        <span className="text-xs text-muted-foreground">推荐颜色:</span>
                        <div className="flex items-center gap-1">
                          <div
                            className="w-4 h-4 rounded-full border border-border"
                            style={{ backgroundColor: recommendInfo.recommendedColor }}
                          />
                          <span className="text-xs font-mono">{recommendInfo.recommendedColor}</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* 模式切换 */}
                  <div className="flex items-center gap-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleColorMode(index);
                      }}
                      className={cn(
                        "flex items-center gap-1 px-2 py-1 rounded-lg text-xs font-medium transition-colors",
                        item.mode === 'free'
                          ? "bg-muted text-muted-foreground hover:bg-primary/10"
                          : "bg-yellow-100 text-yellow-700 hover:bg-yellow-200"
                      )}
                      title={item.mode === 'free' ? '切换到推荐模式' : '切换到自由选择'}
                      type="button"
                    >
                      {item.mode === 'free' ? (
                        <><Palette className="w-3 h-3" /> 自由</>
                      ) : (
                        <><Sparkles className="w-3 h-3" /> 推荐</>
                      )}
                    </button>

                    {/* 推荐模式选择 */}
                    {item.mode === 'recommend' && (
                      <select
                        value={item.harmonyType || 'complementary'}
                        onChange={(e) => {
                          e.stopPropagation();
                          changeHarmonyType(index, e.target.value as HarmonyType);
                        }}
                        onClick={(e) => e.stopPropagation()}
                        className="text-xs px-2 py-1 rounded-lg border border-border bg-background"
                      >
                        {Object.entries(harmonyRules).map(([key, rule]) => (
                          <option key={key} value={key}>{rule.name}</option>
                        ))}
                      </select>
                    )}

                    {/* 删除按钮 */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        removeColor(index);
                      }}
                      className="p-1.5 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded-lg transition-colors"
                      type="button"
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* 提示 */}
      <div className="flex items-center gap-4 text-xs text-muted-foreground">
        <div className="flex items-center gap-1">
          <Move className="w-3 h-3" />
          <span>拖动颜色圆点调整</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-3 h-3 rounded-full border border-yellow-400 bg-yellow-400/20" />
          <span>黄色边框 = 推荐模式</span>
        </div>
      </div>
    </div>
  );
}
