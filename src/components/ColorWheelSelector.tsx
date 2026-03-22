'use client';

import React, { useState, useRef, useEffect } from 'react';
import { cn } from '@/lib/utils';

interface ColorWheelSelectorProps {
  colors: string[];
  onColorsChange: (colors: string[]) => void;
  mode: 'free' | 'recommended';
  onModeChange: (mode: 'free' | 'recommended') => void;
}

const ColorWheelSelector: React.FC<ColorWheelSelectorProps> = ({
  colors,
  onColorsChange,
  mode,
  onModeChange
}) => {
  const wheelRef = useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [wheelSize, setWheelSize] = useState(300);

  useEffect(() => {
    const handleResize = () => {
      if (wheelRef.current) {
        const containerWidth = wheelRef.current.parentElement?.clientWidth || 300;
        const newSize = Math.min(containerWidth, 300);
        setWheelSize(newSize);
      }
    };

    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const generateColorWheel = (size: number) => {
    const canvas = document.createElement('canvas');
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    if (!ctx) return '';

    const centerX = size / 2;
    const centerY = size / 2;
    const radius = size / 2;

    for (let angle = 0; angle < 360; angle++) {
      const startAngle = (angle * Math.PI) / 180;
      const endAngle = ((angle + 1) * Math.PI) / 180;

      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.arc(centerX, centerY, radius, startAngle, endAngle);
      ctx.closePath();

      const hue = angle;
      const saturation = 100;
      const lightness = 50;
      ctx.fillStyle = `hsl(${hue}, ${saturation}%, ${lightness}%)`;
      ctx.fill();
    }

    return canvas.toDataURL('image/png');
  };

  const getColorFromPosition = (x: number, y: number) => {
    if (!wheelRef.current) return colors[activeIndex];

    const rect = wheelRef.current.getBoundingClientRect();
    const centerX = rect.left + wheelSize / 2;
    const centerY = rect.top + wheelSize / 2;

    const dx = x - centerX;
    const dy = y - centerY;
    const distance = Math.sqrt(dx * dx + dy * dy);
    const radius = wheelSize / 2;

    if (distance > radius) return colors[activeIndex];

    let angle = Math.atan2(dy, dx) * (180 / Math.PI);
    if (angle < 0) angle += 360;

    const saturation = (distance / radius) * 100;
    const lightness = 50;

    const hslToHex = (h: number, s: number, l: number) => {
      s /= 100;
      l /= 100;
      const k = (n: number) => (n + h / 30) % 12;
      const a = s * Math.min(l, 1 - l);
      const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
      return `#${Math.round(f(0) * 255).toString(16).padStart(2, '0')}${Math.round(f(8) * 255).toString(16).padStart(2, '0')}${Math.round(f(4) * 255).toString(16).padStart(2, '0')}`;
    };

    return hslToHex(angle, saturation, lightness);
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    setIsDragging(true);
    const color = getColorFromPosition(e.clientX, e.clientY);
    updateColor(color);
  };

  // 确保用户可以通过点击颜色pin来切换激活的颜色
  const handlePinClick = (index: number) => {
    setActiveIndex(index);
  };



  // 改进的色彩推荐算法
  const generateRecommendedColor = (baseColor: string) => {
    const hexToHsl = (hex: string) => {
      const r = parseInt(hex.slice(1, 3), 16) / 255;
      const g = parseInt(hex.slice(3, 5), 16) / 255;
      const b = parseInt(hex.slice(5, 7), 16) / 255;

      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);
      let h = 0;
      let s = 0;
      const l = (max + min) / 2;

      if (max !== min) {
        const d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        switch (max) {
          case r: h = (g - b) / d + (g < b ? 6 : 0); break;
          case g: h = (b - r) / d + 2; break;
          case b: h = (r - g) / d + 4; break;
        }
        h /= 6;
      }

      return { h: h * 360, s: s * 100, l: l * 100 };
    };

    const hslToHex = (h: number, s: number, l: number) => {
      s /= 100;
      l /= 100;
      const k = (n: number) => (n + h / 30) % 12;
      const a = s * Math.min(l, 1 - l);
      const f = (n: number) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
      return `#${Math.round(f(0) * 255).toString(16).padStart(2, '0')}${Math.round(f(8) * 255).toString(16).padStart(2, '0')}${Math.round(f(4) * 255).toString(16).padStart(2, '0')}`;
    };

    const hsl = hexToHsl(baseColor);
    
    // 高级色彩推荐算法
    // 1. 根据基础颜色的特性选择合适的色彩调和方案
    let recommendedHue: number;
    
    // 基于色彩理论的多种调和方案
    const schemes = {
      complementary: (h: number) => (h + 180) % 360, // 互补色
      analogous: (h: number) => (h + 30) % 360, // 类似色
      triadic: (h: number) => (h + 120) % 360, // 三元色
      splitComplementary: (h: number) => (h + 150) % 360, // 分裂互补色
      tetradic: (h: number) => (h + 90) % 360 // 四元色
    };
    
    // 根据基础颜色的色相和饱和度选择最佳方案
    if (hsl.s < 30) {
      // 低饱和度颜色，使用类似色方案
      recommendedHue = schemes.analogous(hsl.h);
    } else if (hsl.h >= 0 && hsl.h < 60) {
      // 红色和黄色区域，使用分裂互补色
      recommendedHue = schemes.splitComplementary(hsl.h);
    } else if (hsl.h >= 60 && hsl.h < 180) {
      // 绿色区域，使用三元色
      recommendedHue = schemes.triadic(hsl.h);
    } else {
      // 蓝色和紫色区域，使用互补色
      recommendedHue = schemes.complementary(hsl.h);
    }
    
    // 2. 根据基础颜色的亮度调整推荐颜色的亮度
    let recommendedLightness = hsl.l;
    if (hsl.l > 70) {
      // 如果基础颜色较亮，推荐颜色稍微暗一些
      recommendedLightness = Math.max(40, hsl.l - 20);
    } else if (hsl.l < 30) {
      // 如果基础颜色较暗，推荐颜色稍微亮一些
      recommendedLightness = Math.min(60, hsl.l + 20);
    } else {
      // 中等亮度，使用对比亮度
      recommendedLightness = hsl.l > 50 ? hsl.l - 15 : hsl.l + 15;
    }
    
    // 3. 根据基础颜色的饱和度调整推荐颜色的饱和度
    let recommendedSaturation = hsl.s;
    if (hsl.s > 80) {
      // 高饱和度颜色，推荐颜色稍微降低饱和度
      recommendedSaturation = Math.max(60, hsl.s - 15);
    } else if (hsl.s < 40) {
      // 低饱和度颜色，推荐颜色稍微提高饱和度
      recommendedSaturation = Math.min(70, hsl.s + 20);
    } else {
      // 中等饱和度，保持相似饱和度
      recommendedSaturation = hsl.s;
    }
    
    // 4. 确保颜色对比度适中
    const contrast = Math.abs(hsl.l - recommendedLightness);
    if (contrast < 20) {
      // 如果对比度不足，调整亮度差
      if (hsl.l > 50) {
        recommendedLightness = Math.max(30, hsl.l - 20);
      } else {
        recommendedLightness = Math.min(70, hsl.l + 20);
      }
    }
    
    return hslToHex(recommendedHue, recommendedSaturation, recommendedLightness);
  };

  const handleMouseMove = (e: MouseEvent) => {
    if (!isDragging) return;
    const color = getColorFromPosition(e.clientX, e.clientY);
    updateColor(color);
  };

  const handleMouseUp = () => {
    setIsDragging(false);
  };

  useEffect(() => {
    if (isDragging) {
      window.addEventListener('mousemove', handleMouseMove);
      window.addEventListener('mouseup', handleMouseUp);
      return () => {
        window.removeEventListener('mousemove', handleMouseMove);
        window.removeEventListener('mouseup', handleMouseUp);
      };
    }
  }, [isDragging]);

  const updateColor = (color: string) => {
    const newColors = [...colors];
    newColors[activeIndex] = color;
    
    if (mode === 'recommended' && colors.length > 1) {
      const recommendedColor = generateRecommendedColor(color);
      newColors[1] = recommendedColor;
    }
    
    onColorsChange(newColors);
  };



  const colorWheelUrl = generateColorWheel(wheelSize);

  const getPositionFromColor = (color: string) => {
    const hexToHsl = (hex: string) => {
      const r = parseInt(hex.slice(1, 3), 16) / 255;
      const g = parseInt(hex.slice(3, 5), 16) / 255;
      const b = parseInt(hex.slice(5, 7), 16) / 255;

      const max = Math.max(r, g, b);
      const min = Math.min(r, g, b);
      let h = 0;
      let s = 0;
      const l = (max + min) / 2;

      if (max !== min) {
        const d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        switch (max) {
          case r: h = (g - b) / d + (g < b ? 6 : 0); break;
          case g: h = (b - r) / d + 2; break;
          case b: h = (r - g) / d + 4; break;
        }
        h /= 6;
      }

      return { h: h * 360, s: s * 100, l: l * 100 };
    };

    const hsl = hexToHsl(color);
    const angle = (hsl.h * Math.PI) / 180;
    const radius = (hsl.s / 100) * (wheelSize / 2);
    const center = wheelSize / 2;

    const x = center + Math.cos(angle) * radius;
    const y = center + Math.sin(angle) * radius;

    return { x, y };
  };

  return (
    <div className="space-y-6">
      {/* Mode Selector */}
      <div className="flex items-center justify-center gap-4">
        <button
          onClick={() => onModeChange('free')}
          className={cn(
            'px-4 py-2 rounded-full text-sm font-medium transition-all',
            mode === 'free'
              ? 'bg-primary text-primary-foreground shadow-sm'
              : 'bg-muted text-muted-foreground hover:bg-muted/80'
          )}
        >
          自由选择
        </button>
        <button
          onClick={() => onModeChange('recommended')}
          className={cn(
            'px-4 py-2 rounded-full text-sm font-medium transition-all',
            mode === 'recommended'
              ? 'bg-primary text-primary-foreground shadow-sm'
              : 'bg-muted text-muted-foreground hover:bg-muted/80'
          )}
        >
          推荐选择
        </button>
      </div>

      {/* Color Wheel */}
      <div className="relative flex justify-center">
        <div
          ref={wheelRef}
          className="relative rounded-full border-4 border-border shadow-md cursor-crosshair"
          style={{ width: wheelSize, height: wheelSize }}
          onMouseDown={handleMouseDown}
        >
          <div
            className="absolute inset-0 rounded-full overflow-hidden"
            style={{
              backgroundImage: `url(${colorWheelUrl})`,
              backgroundSize: 'cover'
            }}
          />
          {/* Center white circle */}
          <div
            className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 rounded-full"
            style={{
              width: wheelSize * 0.3,
              height: wheelSize * 0.3,
              background: 'white',
              border: '2px solid hsl(var(--border))'
            }}
          />

          {/* Color Pins */}
          {colors.slice(0, 2).map((color, index) => {
            const position = getPositionFromColor(color);
            return (
              <div
                key={index}
                className={cn(
                  'absolute w-5 h-5 rounded-full border-2 transform -translate-x-1/2 -translate-y-1/2 cursor-pointer transition-all',
                  activeIndex === index
                    ? 'border-primary shadow-lg scale-110'
                    : 'border-white shadow-md'
                )}
                style={{
                  left: `${(position.x / wheelSize) * 100}%`,
                  top: `${(position.y / wheelSize) * 100}%`,
                  backgroundColor: color
                }}
                onClick={() => handlePinClick(index)}
              />
            );
          })}
        </div>
      </div>

      {/* Color Preview */}
      <div className="flex items-center justify-center gap-4">
        {colors.slice(0, 2).map((color, index) => (
          <div key={index} className="flex flex-col items-center gap-2">
            <div
              className={cn(
                'w-12 h-12 rounded-xl border-2 transition-all',
                activeIndex === index ? 'border-primary shadow-md' : 'border-border'
              )}
              style={{ backgroundColor: color }}
              onClick={() => handlePinClick(index)}
            />
            <input
              type="text"
              value={color.toUpperCase()}
              onChange={(e) => {
                const newColors = [...colors];
                newColors[index] = e.target.value;
                onColorsChange(newColors);
              }}
              className="w-24 font-mono text-sm text-center"
            />
          </div>
        ))}
      </div>

      {/* Gradient Preview */}
      <div
        className="h-16 rounded-xl border border-border shadow-sm"
        style={{
          background: `linear-gradient(135deg, ${colors.slice(0, 2).join(', ')})`
        }}
      />
    </div>
  );
};

export default ColorWheelSelector;