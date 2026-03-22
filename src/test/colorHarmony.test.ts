/**
 * 色彩和谐算法测试
 * 运行命令: npm test
 */

import {
  hexToHsl,
  hslToHex,
  generateHarmonyColors,
  getColorFromWheelPosition,
  getColorPositionOnWheel,
  getRecommendedHarmony,
  generateGradientPreview,
  harmonyRules,
  type HarmonyType
} from '@/lib/colorHarmony';

describe('Color Harmony Algorithm Tests', () => {
  
  describe('hexToHsl', () => {
    test('converts red hex to HSL correctly', () => {
      const result = hexToHsl('#FF0000');
      expect(result.h).toBe(0);
      expect(result.s).toBe(100);
      expect(result.l).toBe(50);
    });

    test('converts green hex to HSL correctly', () => {
      const result = hexToHsl('#00FF00');
      expect(result.h).toBe(120);
      expect(result.s).toBe(100);
      expect(result.l).toBe(50);
    });

    test('converts blue hex to HSL correctly', () => {
      const result = hexToHsl('#0000FF');
      expect(result.h).toBe(240);
      expect(result.s).toBe(100);
      expect(result.l).toBe(50);
    });

    test('converts white hex to HSL correctly', () => {
      const result = hexToHsl('#FFFFFF');
      expect(result.l).toBe(100);
    });

    test('converts black hex to HSL correctly', () => {
      const result = hexToHsl('#000000');
      expect(result.l).toBe(0);
    });

    test('handles short hex format', () => {
      const result = hexToHsl('#F00');
      expect(result.h).toBe(0);
      expect(result.s).toBe(100);
    });
  });

  describe('hslToHex', () => {
    test('converts HSL to red hex correctly', () => {
      const result = hslToHex(0, 100, 50);
      expect(result).toBe('#FF0000');
    });

    test('converts HSL to green hex correctly', () => {
      const result = hslToHex(120, 100, 50);
      expect(result).toBe('#00FF00');
    });

    test('converts HSL to blue hex correctly', () => {
      const result = hslToHex(240, 100, 50);
      expect(result).toBe('#0000FF');
    });

    test('handles hue wrapping', () => {
      const result1 = hslToHex(360, 100, 50);
      const result2 = hslToHex(0, 100, 50);
      expect(result1).toBe(result2);
    });

    test('handles negative hue', () => {
      const result = hslToHex(-60, 100, 50);
      expect(result).toBe('#FF00FF');
    });
  });

  describe('generateHarmonyColors', () => {
    test('generates complementary colors correctly', () => {
      const colors = generateHarmonyColors('#FF0000', 'complementary', 2);
      expect(colors).toHaveLength(2);
      // 红色的互补色应该是青色附近
      const secondColorHsl = hexToHsl(colors[1]);
      expect(secondColorHsl.h).toBeGreaterThan(170);
      expect(secondColorHsl.h).toBeLessThan(190);
    });

    test('generates analogous colors correctly', () => {
      const colors = generateHarmonyColors('#FF0000', 'analogous', 3);
      expect(colors).toHaveLength(3);
      // 类似色应该在红色附近
      colors.forEach(color => {
        const hsl = hexToHsl(color);
        expect(hsl.h).toBeGreaterThanOrEqual(330);
        expect(hsl.h).toBeLessThanOrEqual(30);
      });
    });

    test('generates triadic colors correctly', () => {
      const colors = generateHarmonyColors('#FF0000', 'triadic', 3);
      expect(colors).toHaveLength(3);
      // 三角色应该相隔120度
      const hues = colors.map(c => hexToHsl(c).h);
      expect(hues[0]).toBe(0);
      expect(hues[1]).toBe(120);
      expect(hues[2]).toBe(240);
    });

    test('generates monochromatic colors correctly', () => {
      const colors = generateHarmonyColors('#FF0000', 'monochromatic', 4);
      expect(colors).toHaveLength(4);
      // 单色方案色相应该相同
      colors.forEach(color => {
        const hsl = hexToHsl(color);
        expect(hsl.h).toBe(0);
      });
    });

    test('respects color count parameter', () => {
      const colors = generateHarmonyColors('#FF0000', 'tetradic', 2);
      expect(colors).toHaveLength(2);
    });
  });

  describe('getColorFromWheelPosition', () => {
    test('returns null for position outside wheel', () => {
      const result = getColorFromWheelPosition(500, 500, 150, 150, 100);
      expect(result).toBeNull();
    });

    test('returns color for valid position', () => {
      const result = getColorFromWheelPosition(150, 50, 150, 150, 100);
      expect(result).not.toBeNull();
      expect(result).toMatch(/^#[0-9A-F]{6}$/);
    });

    test('center returns white/gray', () => {
      const result = getColorFromWheelPosition(150, 150, 150, 150, 100);
      expect(result).not.toBeNull();
    });
  });

  describe('getColorPositionOnWheel', () => {
    test('calculates position for red correctly', () => {
      const pos = getColorPositionOnWheel('#FF0000', 100, 150, 150);
      // 红色在顶部 (hue=0)
      expect(pos.x).toBe(150);
      expect(pos.y).toBeLessThan(150);
    });

    test('calculates position for green correctly', () => {
      const pos = getColorPositionOnWheel('#00FF00', 100, 150, 150);
      // 绿色在右侧 (hue=120)
      expect(pos.x).toBeGreaterThan(150);
      expect(pos.y).toBeCloseTo(150, 0);
    });

    test('calculates position for blue correctly', () => {
      const pos = getColorPositionOnWheel('#0000FF', 100, 150, 150);
      // 蓝色在底部 (hue=240)
      expect(pos.x).toBeCloseTo(150, 0);
      expect(pos.y).toBeGreaterThan(150);
    });
  });

  describe('getRecommendedHarmony', () => {
    test('always includes complementary', () => {
      const recommendations = getRecommendedHarmony('#FF0000');
      expect(recommendations).toContain('complementary');
    });

    test('recommends monochromatic for low saturation', () => {
      const recommendations = getRecommendedHarmony('#808080');
      expect(recommendations).toContain('monochromatic');
    });

    test('returns array of harmony types', () => {
      const recommendations = getRecommendedHarmony('#FF5828');
      expect(Array.isArray(recommendations)).toBe(true);
      expect(recommendations.length).toBeGreaterThan(0);
      recommendations.forEach(rec => {
        expect(Object.keys(harmonyRules)).toContain(rec);
      });
    });
  });

  describe('generateGradientPreview', () => {
    test('returns transparent for empty array', () => {
      const result = generateGradientPreview([]);
      expect(result).toBe('transparent');
    });

    test('returns single color for one color', () => {
      const result = generateGradientPreview(['#FF0000']);
      expect(result).toBe('#FF0000');
    });

    test('generates gradient for multiple colors', () => {
      const result = generateGradientPreview(['#FF0000', '#00FF00', '#0000FF']);
      expect(result).toContain('linear-gradient');
      expect(result).toContain('#FF0000');
      expect(result).toContain('#00FF00');
      expect(result).toContain('#0000FF');
    });
  });

  describe('Color conversion round-trip', () => {
    test('hex -> hsl -> hex preserves color approximately', () => {
      const testColors = ['#FF0000', '#00FF00', '#0000FF', '#FFFF00', '#FF00FF', '#00FFFF'];
      testColors.forEach(color => {
        const hsl = hexToHsl(color);
        const backToHex = hslToHex(hsl.h, hsl.s, hsl.l);
        // 允许小范围误差
        expect(backToHex).toBe(color);
      });
    });
  });
});

// 运行测试的辅助函数
export function runTests() {
  console.log('🎨 色彩和谐算法测试开始...\n');
  
  // 测试颜色转换
  console.log('1. 测试颜色转换:');
  const testColors = ['#FF0000', '#00FF00', '#0000FF', '#FF5828'];
  testColors.forEach(color => {
    const hsl = hexToHsl(color);
    const backToHex = hslToHex(hsl.h, hsl.s, hsl.l);
    console.log(`  ${color} -> HSL(${hsl.h}, ${hsl.s}%, ${hsl.l}%) -> ${backToHex}`);
  });

  // 测试配色方案生成
  console.log('\n2. 测试配色方案生成 (基础色: #FF5828):');
  const harmonies: HarmonyType[] = ['complementary', 'analogous', 'triadic', 'monochromatic'];
  harmonies.forEach(harmony => {
    const colors = generateHarmonyColors('#FF5828', harmony, 4);
    console.log(`  ${harmonyRules[harmony].name}: ${colors.join(', ')}`);
  });

  // 测试智能推荐
  console.log('\n3. 测试智能推荐:');
  const recommendColors = ['#FF0000', '#00FF00', '#808080'];
  recommendColors.forEach(color => {
    const recommendations = getRecommendedHarmony(color);
    console.log(`  ${color} 推荐: ${recommendations.map(r => harmonyRules[r].name).join(', ')}`);
  });

  console.log('\n✅ 所有测试完成!');
}

// 如果直接运行此文件
if (typeof window !== 'undefined') {
  runTests();
}
