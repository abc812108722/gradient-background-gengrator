/**
 * 色彩和谐算法 - 基于色彩理论的颜色推荐系统
 * 支持多种配色方案：互补色、类似色、三角色、分裂互补色、四角色、单色
 */

export type HarmonyType =
  | 'complementary'   // 互补色
  | 'analogous'       // 类似色/邻近色
  | 'triadic'         // 三角色
  | 'splitComplementary' // 分裂互补色
  | 'tetradic'        // 四角色/矩形
  | 'monochromatic'   // 单色
  | 'doubleSplit';    // 双分裂互补

export interface HarmonyRule {
  name: string;
  description: string;
  angles: number[];
}

export const harmonyRules: Record<HarmonyType, HarmonyRule> = {
  complementary: {
    name: '互补色',
    description: '色轮上相对的两种颜色，对比强烈',
    angles: [0, 180]
  },
  analogous: {
    name: '类似色',
    description: '色轮上相邻的颜色，和谐统一',
    angles: [0, 30, -30]
  },
  triadic: {
    name: '三角色',
    description: '色轮上等距的三种颜色，平衡活泼',
    angles: [0, 120, 240]
  },
  splitComplementary: {
    name: '分裂互补色',
    description: '一种颜色与其互补色两侧的颜色',
    angles: [0, 150, 210]
  },
  tetradic: {
    name: '四角色',
    description: '色轮上矩形分布的四种颜色',
    angles: [0, 90, 180, 270]
  },
  monochromatic: {
    name: '单色',
    description: '同一色相的不同明度和饱和度',
    angles: [0]
  },
  doubleSplit: {
    name: '双分裂互补',
    description: '两对互补色的组合',
    angles: [0, 30, 180, 210]
  }
};

/**
 * 将十六进制颜色转换为HSL
 */
export function hexToHsl(hex: string): { h: number; s: number; l: number } {
  let r = 0, g = 0, b = 0;

  if (hex.length === 4) {
    r = parseInt('0x' + hex[1] + hex[1]);
    g = parseInt('0x' + hex[2] + hex[2]);
    b = parseInt('0x' + hex[3] + hex[3]);
  } else if (hex.length === 7) {
    r = parseInt('0x' + hex[1] + hex[2]);
    g = parseInt('0x' + hex[3] + hex[4]);
    b = parseInt('0x' + hex[5] + hex[6]);
  }

  r /= 255;
  g /= 255;
  b /= 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0, s = 0, l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);

    switch (max) {
      case r: h = ((g - b) / d + (g < b ? 6 : 0)) / 6; break;
      case g: h = ((b - r) / d + 2) / 6; break;
      case b: h = ((r - g) / d + 4) / 6; break;
    }
  }

  return {
    h: Math.round(h * 360),
    s: Math.round(s * 100),
    l: Math.round(l * 100)
  };
}

/**
 * 将HSL转换为十六进制颜色
 */
export function hslToHex(h: number, s: number, l: number): string {
  h = h % 360;
  if (h < 0) h += 360;
  s = Math.max(0, Math.min(100, s));
  l = Math.max(0, Math.min(100, l));

  const sNorm = s / 100;
  const lNorm = l / 100;

  const c = (1 - Math.abs(2 * lNorm - 1)) * sNorm;
  const x = c * (1 - Math.abs((h / 60) % 2 - 1));
  const m = lNorm - c / 2;

  let r = 0, g = 0, b = 0;

  if (h >= 0 && h < 60) {
    r = c; g = x; b = 0;
  } else if (h >= 60 && h < 120) {
    r = x; g = c; b = 0;
  } else if (h >= 120 && h < 180) {
    r = 0; g = c; b = x;
  } else if (h >= 180 && h < 240) {
    r = 0; g = x; b = c;
  } else if (h >= 240 && h < 300) {
    r = x; g = 0; b = c;
  } else {
    r = c; g = 0; b = x;
  }

  const toHex = (n: number) => {
    const hex = Math.round((n + m) * 255).toString(16);
    return hex.length === 1 ? '0' + hex : hex;
  };

  return `#${toHex(r)}${toHex(g)}${toHex(b)}`.toUpperCase();
}

/**
 * 根据和谐类型生成配色方案
 */
export function generateHarmonyColors(
  baseColor: string,
  harmonyType: HarmonyType,
  colorCount: number = 4
): string[] {
  const baseHsl = hexToHsl(baseColor);
  const rule = harmonyRules[harmonyType];
  const colors: string[] = [];

  if (harmonyType === 'monochromatic') {
    // 单色方案：变化明度和饱和度
    const variations = [
      { s: baseHsl.s, l: Math.min(95, baseHsl.l + 35) },
      { s: baseHsl.s, l: Math.min(85, baseHsl.l + 20) },
      { s: baseHsl.s, l: baseHsl.l },
      { s: Math.max(20, baseHsl.s - 20), l: Math.max(15, baseHsl.l - 25) }
    ];

    for (let i = 0; i < Math.min(colorCount, variations.length); i++) {
      colors.push(hslToHex(baseHsl.h, variations[i].s, variations[i].l));
    }
  } else {
    // 其他方案：基于角度偏移
    const angles = rule.angles;
    for (let i = 0; i < Math.min(colorCount, angles.length); i++) {
      const newHue = (baseHsl.h + angles[i] + 360) % 360;
      colors.push(hslToHex(newHue, baseHsl.s, baseHsl.l));
    }
  }

  return colors;
}

/**
 * 获取色轮上的所有颜色（用于绘制色轮）
 */
export function generateColorWheel(steps: number = 360): string[] {
  const colors: string[] = [];
  for (let i = 0; i < steps; i++) {
    colors.push(hslToHex(i, 100, 50));
  }
  return colors;
}

/**
 * 计算色轮上的位置（用于在色轮上标记颜色）
 */
export function getColorPositionOnWheel(
  color: string,
  radius: number,
  centerX: number,
  centerY: number
): { x: number; y: number } {
  const hsl = hexToHsl(color);
  const angleRad = (hsl.h - 90) * (Math.PI / 180); // -90度使0度在顶部
  const distance = (hsl.s / 100) * radius * 0.9; // 饱和度决定距离中心的距离

  return {
    x: centerX + Math.cos(angleRad) * distance,
    y: centerY + Math.sin(angleRad) * distance
  };
}

/**
 * 根据点击位置计算颜色
 */
export function getColorFromWheelPosition(
  x: number,
  y: number,
  centerX: number,
  centerY: number,
  radius: number
): string | null {
  const dx = x - centerX;
  const dy = y - centerY;
  const distance = Math.sqrt(dx * dx + dy * dy);

  if (distance > radius) return null;

  let angle = Math.atan2(dy, dx) * (180 / Math.PI);
  angle = (angle + 90 + 360) % 360; // 转换使0度在顶部

  const saturation = Math.min(100, (distance / radius) * 100);

  return hslToHex(angle, saturation, 50);
}

/**
 * 智能推荐最佳配色方案
 */
export function getRecommendedHarmony(baseColor: string): HarmonyType[] {
  const hsl = hexToHsl(baseColor);

  // 根据色相推荐不同的方案
  const recommendations: HarmonyType[] = [];

  // 互补色总是推荐
  recommendations.push('complementary');

  // 根据饱和度推荐
  if (hsl.s > 50) {
    recommendations.push('analogous');
    recommendations.push('splitComplementary');
  } else {
    recommendations.push('triadic');
  }

  // 根据明度推荐
  if (hsl.l > 40 && hsl.l < 70) {
    recommendations.push('tetradic');
  }

  // 低饱和度推荐单色
  if (hsl.s < 40) {
    recommendations.push('monochromatic');
  }

  return recommendations;
}

/**
 * 生成渐变预览颜色
 */
export function generateGradientPreview(colors: string[]): string {
  if (colors.length === 0) return 'transparent';
  if (colors.length === 1) return colors[0];

  const stops = colors.map((color, index) => {
    const percentage = (index / (colors.length - 1)) * 100;
    return `${color} ${percentage}%`;
  });

  return `linear-gradient(135deg, ${stops.join(', ')})`;
}
